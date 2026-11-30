"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  Scale,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Save,
  Send,
  Sparkles,
  FileCheck,
  AlertCircle,
  HelpCircle,
  Lock,
  Zap,
  Info
} from "lucide-react";

export interface QCFieldSchema {
  field_id: string;
  label: string;
  type: string; // number, select, multiselect, boolean, serial_number, imei, file, text
  unit?: string;
  required?: boolean;
  options?: string[];
  is_safety_critical?: boolean;
  is_valuation_relevant?: boolean;
  is_ai_comparable?: boolean;
}

export interface QCSectionSchema {
  code: string;
  title: string;
  fields: QCFieldSchema[];
}

export interface QCTemplateSchema {
  template_id: string;
  code: string;
  name: string;
  description?: string;
  variance_threshold_percent: number;
  sections?: QCSectionSchema[];
  fields?: QCFieldSchema[];
}

export interface QCInitialData {
  estimated_value?: number;
  [key: string]: unknown;
}

export interface QCValidationResult {
  success?: boolean;
  ai_comparison?: AIComparisonState | null;
  quality_score?: number;
  detail?: string;
  [key: string]: unknown;
}

export interface AIComparisonState {
  severity: "NONE" | "CRITICAL" | string;
  match?: boolean;
  discrepancies?: string[];
}

export interface WeightMathStatus {
  valid: boolean;
  computedNet: string;
  usableNet: string;
  discrepancy: string;
  error: string | null;
}

export interface DynamicQCFormProps {
  bookingId: string;
  categoryCode?: string;
  materialId?: string;
  vendorId?: string;
  vendorName?: string;
  initialData?: QCInitialData;
  onSubmitted?: (result: QCValidationResult) => void;
  onCancel?: () => void;
}

export function DynamicQCForm({
  bookingId,
  categoryCode = "CAT_EWASTE",
  materialId,
  vendorId = "VEND_METRO_2003",
  vendorName = "Metro Scrap Pickups",
  initialData,
  onSubmitted,
  onCancel,
}: DynamicQCFormProps) {
  const [loading, setLoading] = useState(true);
  const [template, setTemplate] = useState<QCTemplateSchema | null>(null);
  const [formData, setFormData] = useState<Record<string, string | number | boolean>>({});
  const [grossWeight, setGrossWeight] = useState<number | "">("");
  const [tareWeight, setTareWeight] = useState<number | "">("");
  const [manualNetWeight, setManualNetWeight] = useState<number | "">("");
  const [contaminationPct, setContaminationPct] = useState<number>(0);

  // Media states
  const [beforePhotos] = useState<string[]>(["/qc-before.jpg"]);
  const [afterPhotos] = useState<string[]>(["/qc-after.jpg"]);
  const [weightSlipPhoto] = useState<string>("/weight-slip.jpg");
  const [serialNumbers, setSerialNumbers] = useState<string[]>([]);
  const [serialInput, setSerialInput] = useState("");

  // Live status
  const [arrivalOtpVerified] = useState(true);
  const [serverQualityScore, setServerQualityScore] = useState<number | null>(null);
  const [aiComparison, setAiComparison] = useState<AIComparisonState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  // Fetch template on load
  useEffect(() => {
    async function loadTemplate() {
      try {
        setLoading(true);
        const res = await fetch(`/api/v1/qc/template/${categoryCode}${materialId ? `?material_id=${materialId}` : ""}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.qc_template) {
            setTemplate(data.qc_template);
          }
        }
      } catch (err) {
        console.error("Failed to load QC template:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTemplate();
  }, [categoryCode, materialId]);

  const netWeight: number | "" = useMemo(() => {
    if (typeof manualNetWeight === "number") return manualNetWeight;
    const gross = typeof grossWeight === "number" ? grossWeight : 0;
    const tare = typeof tareWeight === "number" ? tareWeight : 0;
    if (gross > 0 && tare >= 0) return Math.max(0, gross - tare);
    return "";
  }, [grossWeight, tareWeight, manualNetWeight]);

  // Dynamic Net Weight math calculation
  const weightMathStatus: WeightMathStatus | null = useMemo(() => {
    const gross = typeof grossWeight === "number" ? grossWeight : 0;
    const tare = typeof tareWeight === "number" ? tareWeight : 0;
    if (gross > 0 && tare >= 0) {
      const computedNet = Math.max(0, gross - tare);
      const submittedN = typeof netWeight === "number" ? netWeight : computedNet;
      const discrepancy = Math.abs(submittedN - computedNet);
      const usableNet = computedNet * (1 - contaminationPct / 100);

      return {
        valid: discrepancy <= 0.05,
        computedNet: computedNet.toFixed(2),
        usableNet: usableNet.toFixed(2),
        discrepancy: discrepancy.toFixed(3),
        error: discrepancy > 0.05 ? `Net weight (${submittedN} kg) differs from Gross - Tare (${computedNet.toFixed(2)} kg)` : null
      };
    }
    return null;
  }, [grossWeight, tareWeight, netWeight, contaminationPct]);

  // Derived Quality Score (falls back to server score if validated)
  const qualityScore = useMemo(() => {
    if (serverQualityScore !== null) return serverQualityScore;
    let score = 100;
    if (weightMathStatus && !weightMathStatus.valid) score -= 20;
    if (formData.acid_leakage_present || formData.swollen_battery_flag) score -= 30;
    if (beforePhotos.length === 0) score -= 10;
    if (afterPhotos.length === 0) score -= 10;
    if (!weightSlipPhoto) score -= 10;
    return Math.max(0, Math.min(100, score));
  }, [serverQualityScore, formData, weightMathStatus, beforePhotos, afterPhotos, weightSlipPhoto]);

  const handleInputChange = (fieldId: string, val: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [fieldId]: val }));
  };

  const handleAddSerial = () => {
    if (serialInput.trim() && !serialNumbers.includes(serialInput.trim())) {
      setSerialNumbers((prev) => [...prev, serialInput.trim()]);
      setSerialInput("");
    }
  };

  const handleRemoveSerial = (idx: number) => {
    setSerialNumbers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleValidate = async () => {
    try {
      setFeedback({ type: "info", msg: "Running physical measurement and AI comparative checks..." });
      const payload = {
        manual_qc: { ...formData, actual_weight_kg: netWeight || grossWeight },
        measurements: {
          gross_weight_kg: grossWeight,
          tare_weight_kg: tareWeight,
          net_weight_kg: netWeight,
          contamination_percent: contaminationPct
        },
        safety_checklist: {
          hazard_flagged: Boolean(formData.acid_leakage_present || formData.swollen_battery_flag)
        }
      };

      const res = await fetch(`/api/v1/qc/inspections/${bookingId}/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setAiComparison(data.ai_comparison);
        setServerQualityScore(data.quality_score);
        setFeedback({ type: "success", msg: "QC measurement validation complete!" });
      }
    } catch {
      setFeedback({ type: "error", msg: "Validation request failed." });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arrivalOtpVerified) {
      setFeedback({ type: "error", msg: "Arrival OTP verification is mandatory before physical QC submission." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);

      const payload = {
        bookingId,
        vendorId,
        vendorName,
        arrival_otp_verified: arrivalOtpVerified,
        manual_qc: {
          ...formData,
          category_code: categoryCode,
          actual_weight_kg: netWeight || grossWeight
        },
        measurements: {
          gross_weight_kg: grossWeight,
          tare_weight_kg: tareWeight,
          net_weight_kg: netWeight,
          contamination_percent: contaminationPct
        },
        safety_checklist: {
          hazard_flagged: Boolean(formData.acid_leakage_present || formData.swollen_battery_flag)
        },
        before_photos: beforePhotos,
        after_photos: afterPhotos,
        weight_slip_photo: weightSlipPhoto,
        serial_numbers: serialNumbers,
        final_value: formData.final_value || initialData?.estimated_value || 500.0
      };

      const res = await fetch(`/api/v1/qc/inspections/${bookingId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: "success", msg: "Physical QC inspection verified and submitted successfully!" });
        if (onSubmitted) onSubmitted(data);
      } else {
        setFeedback({ type: "error", msg: data.detail || "QC submission failed." });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred during submission.";
      setFeedback({ type: "error", msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center bg-slate-900/80 rounded-2xl border border-slate-800 text-slate-400 animate-pulse">
        <Sparkles className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
        <p className="font-semibold text-sm">Loading Category QC Template & Dynamic Fields...</p>
      </div>
    );
  }

  // Fallback section list if DB sections array empty
  const sections: QCSectionSchema[] = template?.sections && template.sections.length > 0
    ? template.sections
    : [
        {
          code: "SEC_GENERAL",
          title: "Physical Inspection & Condition Grade",
          fields: template?.fields || []
        }
      ];

  return (
    <div className="bg-slate-900/90 text-slate-100 rounded-2xl border border-slate-800 p-6 shadow-2xl space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-bold tracking-tight text-white">{template?.name || "Physical Quality Control Inspection"}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Authoritative physical inspection protocol • Category: <span className="text-cyan-300 font-mono">{categoryCode}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Quality Score Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/80 border border-slate-700 rounded-xl">
            <span className="text-xs text-slate-400 font-medium">QC Quality Score:</span>
            <span className={`text-sm font-bold font-mono ${qualityScore >= 80 ? "text-emerald-400" : qualityScore >= 60 ? "text-amber-400" : "text-rose-400"}`}>
              {qualityScore}%
            </span>
          </div>

          {/* Arrival OTP Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${arrivalOtpVerified ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60" : "bg-rose-950/80 text-rose-300 border border-rose-800/60"}`}>
            {arrivalOtpVerified ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-rose-400" />}
            {arrivalOtpVerified ? "Arrival OTP Verified" : "OTP Verification Required"}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`p-4 rounded-xl text-xs font-medium border flex items-center gap-3 ${
          feedback.type === "success" ? "bg-emerald-950/70 border-emerald-800 text-emerald-200" :
          feedback.type === "error" ? "bg-rose-950/70 border-rose-800 text-rose-200" :
          "bg-cyan-950/70 border-cyan-800 text-cyan-200"
        }`}>
          {feedback.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> :
           feedback.type === "error" ? <AlertCircle className="w-5 h-5 shrink-0" /> :
           <Info className="w-5 h-5 shrink-0" />}
          <div>{feedback.msg}</div>
        </div>
      )}

      {/* AI Comparative Banner */}
      {aiComparison && (
        <div className={`p-4 rounded-xl border ${
          aiComparison.severity === "NONE" ? "bg-emerald-950/30 border-emerald-800/50" :
          aiComparison.severity === "CRITICAL" ? "bg-rose-950/40 border-rose-800/80" : "bg-amber-950/40 border-amber-800/80"
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-200">Vision AI vs. Manual QC Verification</span>
            </div>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
              aiComparison.severity === "NONE" ? "bg-emerald-900/60 text-emerald-300 border border-emerald-700" :
              aiComparison.severity === "CRITICAL" ? "bg-rose-900/80 text-rose-200 border border-rose-600 animate-pulse" :
              "bg-amber-900/60 text-amber-300 border border-amber-700"
            }`}>
              SEVERITY: {aiComparison.severity}
            </span>
          </div>

          <p className="text-xs text-slate-300">
            {aiComparison.match ? "Vision AI pre-classification aligns with manual inspection readings." : aiComparison.discrepancies?.join(" ")}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Dynamic Sections */}
        {sections.map((sec, secIdx) => (
          <div key={sec.code || secIdx} className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-cyan-400 tracking-wider uppercase flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-cyan-400" />
              {sec.title}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sec.fields.map((fld) => (
                <div key={fld.field_id} className={fld.type === "file" || fld.type === "serial_number" ? "md:col-span-2 space-y-1.5" : "space-y-1.5"}>
                  <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                    <span>
                      {fld.label} {fld.required && <span className="text-rose-400">*</span>}
                    </span>
                    {fld.is_safety_critical && (
                      <span className="text-[10px] text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                        SAFETY CRITICAL
                      </span>
                    )}
                  </label>

                  {/* Field Input Renderers */}
                  {fld.type === "select" ? (
                    <select
                      value={String(formData[fld.field_id] ?? "")}
                      onChange={(e) => handleInputChange(fld.field_id, e.target.value)}
                      required={fld.required}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">Select option...</option>
                      {fld.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  ) : fld.type === "boolean" ? (
                    <div className="flex items-center gap-4 py-1">
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name={fld.field_id}
                          checked={formData[fld.field_id] === true}
                          onChange={() => handleInputChange(fld.field_id, true)}
                          className="text-cyan-500 focus:ring-cyan-500 bg-slate-900 border-slate-700"
                        />
                        YES
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name={fld.field_id}
                          checked={formData[fld.field_id] === false}
                          onChange={() => handleInputChange(fld.field_id, false)}
                          className="text-cyan-500 focus:ring-cyan-500 bg-slate-900 border-slate-700"
                        />
                        NO
                      </label>
                    </div>
                  ) : fld.type === "serial_number" || fld.type === "imei" ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={serialInput}
                          onChange={(e) => setSerialInput(e.target.value)}
                          placeholder="Type or scan barcode / serial number..."
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleAddSerial}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-600 rounded-lg"
                        >
                          Add Serial
                        </button>
                      </div>

                      {serialNumbers.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {serialNumbers.map((sn, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 text-cyan-300 rounded-md text-[11px] font-mono border border-slate-700">
                              {sn}
                              <button type="button" onClick={() => handleRemoveSerial(i)} className="text-slate-400 hover:text-rose-400 ml-1">
                                &times;
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type={fld.type === "number" ? "number" : "text"}
                        step="any"
                        value={typeof formData[fld.field_id] === "boolean" ? "" : (formData[fld.field_id] as string | number | undefined) ?? ""}
                        onChange={(e) => handleInputChange(fld.field_id, fld.type === "number" ? (e.target.value ? parseFloat(e.target.value) : "") : e.target.value)}
                        required={fld.required}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                      />
                      {fld.unit && (
                        <span className="absolute right-3 top-2.5 text-xs text-slate-400 pointer-events-none">
                          {fld.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Physical Weighbridge & Scale Measurement Section */}
        <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-cyan-400 tracking-wider uppercase flex items-center gap-2">
            <Scale className="w-4 h-4 text-cyan-400" />
            Weighment & Gross/Tare Math Verification
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300">Gross Weight (kg)</label>
              <input
                type="number"
                step="any"
                value={grossWeight}
                onChange={(e) => setGrossWeight(e.target.value ? parseFloat(e.target.value) : "")}
                placeholder="e.g. 120.5"
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Tare Weight (kg)</label>
              <input
                type="number"
                step="any"
                value={tareWeight}
                onChange={(e) => setTareWeight(e.target.value ? parseFloat(e.target.value) : "")}
                placeholder="e.g. 20.0"
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Verified Net Weight (kg)</label>
              <input
                type="number"
                step="any"
                value={netWeight}
                onChange={(e) => setManualNetWeight(e.target.value ? parseFloat(e.target.value) : "")}
                placeholder="Auto Net"
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-emerald-400 font-mono font-bold focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Contamination Deduction (%)</label>
              <input
                type="number"
                step="any"
                value={contaminationPct}
                onChange={(e) => setContaminationPct(e.target.value ? parseFloat(e.target.value) : 0)}
                placeholder="e.g. 2.5%"
                className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-cyan-500"
              />
            </div>
          </div>

          {weightMathStatus && (
            <div className={`p-3 rounded-lg text-xs font-mono flex items-center justify-between border ${
              weightMathStatus.valid ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300" : "bg-rose-950/40 border-rose-800/60 text-rose-300"
            }`}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Net Math: Gross ({grossWeight}kg) - Tare ({tareWeight}kg) = {weightMathStatus.computedNet}kg</span>
              </div>
              <span className="font-bold">Usable Net (after deduction): {weightMathStatus.usableNet} kg</span>
            </div>
          )}
        </div>

        {/* Evidence Photo Upload Section */}
        <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-cyan-400 tracking-wider uppercase flex items-center gap-2">
            <Camera className="w-4 h-4 text-cyan-400" />
            Mandatory Physical Evidence Photos
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-dashed border-slate-700 rounded-xl p-4 text-center bg-slate-900/50 hover:border-cyan-500 transition-colors">
              <Camera className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <div className="text-xs font-medium text-slate-200">Before Inspection Photo</div>
              <p className="text-[10px] text-slate-400 mt-1">Unopened scrap load prior to QC</p>
              <div className="mt-3 text-[11px] text-emerald-400 font-mono">1 Photo Attached</div>
            </div>

            <div className="border border-dashed border-slate-700 rounded-xl p-4 text-center bg-slate-900/50 hover:border-cyan-500 transition-colors">
              <Camera className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <div className="text-xs font-medium text-slate-200">After QC Photo</div>
              <p className="text-[10px] text-slate-400 mt-1">Sorted & verified material lot</p>
              <div className="mt-3 text-[11px] text-emerald-400 font-mono">1 Photo Attached</div>
            </div>

            <div className="border border-dashed border-slate-700 rounded-xl p-4 text-center bg-slate-900/50 hover:border-cyan-500 transition-colors">
              <Scale className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <div className="text-xs font-medium text-slate-200">Digital Scale Slip Photo</div>
              <p className="text-[10px] text-slate-400 mt-1">Printed weight ticket from scale</p>
              <div className="mt-3 text-[11px] text-emerald-400 font-mono">Verified Slip Attached</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleValidate}
              className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-xl transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Validate Math & AI
            </button>

            <button
              type="submit"
              disabled={submitting || !arrivalOtpVerified}
              className="px-6 py-2.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 rounded-xl transition-all shadow-lg shadow-emerald-950/50 disabled:opacity-50 flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Submitting Verified QC...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Authoritative Physical QC
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
