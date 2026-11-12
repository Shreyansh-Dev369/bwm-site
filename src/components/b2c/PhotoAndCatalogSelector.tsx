"use client";

import { ChangeEvent, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Minus,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { MaterialCategorySpotIllustration } from "@/components/bwm-illustrations";
import {
  b2cApi,
  B2CCategorySummary,
  B2CMaterialItem,
  VisionIdentifiedItem,
  VisionIntelligenceResponse,
} from "@/lib/b2c-api";

export interface SelectedPickupItem {
  id: string;
  material_code: string;
  category_key: string;
  category_label: string;
  product_name: string;
  quantity: number;
  condition: string;
  unit_label: string;
  ai_detected?: boolean;
  confidence?: number;
  indicative_rate_min?: number | null;
  indicative_rate_max?: number | null;
  rate_unit?: string;
}

interface PhotoAndCatalogSelectorProps {
  categories: B2CCategorySummary[];
  itemsCatalog: B2CMaterialItem[];
  popularItems: B2CMaterialItem[];
  restrictedItems: B2CMaterialItem[];
  recentItems: B2CMaterialItem[];
  pincode: string;
  selectedItems: SelectedPickupItem[];
  onChangeSelectedItems: (items: SelectedPickupItem[]) => void;
  onAiExecutionLinked?: (executionId: string) => void;
  initialMode?: "camera" | "browse";
  initialCategory?: string;
  onModeChange?: (mode: "camera" | "browse") => void;
  onCategoryChange?: (category: string) => void;
}

async function compressImageFileToDataUrl(file: File, maxDim = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image"));
    reader.onload = () => {
      const src = String(reader.result || "");
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || maxDim) * scale));
        const h = Math.max(1, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function PhotoAndCatalogSelector({
  categories,
  itemsCatalog,
  popularItems,
  restrictedItems,
  recentItems,
  pincode,
  selectedItems,
  onChangeSelectedItems,
  onAiExecutionLinked,
  initialMode = "camera",
  initialCategory = "ALL",
  onModeChange,
  onCategoryChange,
}: PhotoAndCatalogSelectorProps) {
  const [internalMode, setInternalMode] = useState<"camera" | "browse">(initialMode);
  const [internalCategory, setInternalCategory] = useState<string>(initialCategory);

  const mode = onModeChange ? initialMode : internalMode;
  const setMode = onModeChange ?? setInternalMode;
  const activeCategory = onCategoryChange ? initialCategory : internalCategory;
  const setActiveCategory = onCategoryChange ?? setInternalCategory;
  const [searchQuery, setSearchQuery] = useState("");
  const [photos, setPhotos] = useState<Array<{ id: string; dataUrl: string; name: string }>>([]);
  const [photoHint, setPhotoHint] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<VisionIntelligenceResponse | null>(null);
  const [aiDraftCards, setAiDraftCards] = useState<VisionIdentifiedItem[]>([]);

  const idSeed = useId();
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const replaceIdxRef = useRef<number | null>(null);
  const photoCounterRef = useRef(0);

  const itemsByCode = useMemo(() => {
    const map = new Map<string, B2CMaterialItem>();
    itemsCatalog.forEach((it) => map.set(it.material_code, it));
    return map;
  }, [itemsCatalog]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return itemsCatalog.filter((it) => {
      if (activeCategory !== "ALL" && it.category_key !== activeCategory) return false;
      if (q && !it.display_name.toLowerCase().includes(q) && !(it.description || "").toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [itemsCatalog, activeCategory, searchQuery]);

  const handleFilesChosen = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setAiError(null);

    try {
      const processed: Array<{ id: string; dataUrl: string; name: string }> = [];
      for (const f of Array.from(fileList).slice(0, 6)) {
        const dataUrl = await compressImageFileToDataUrl(f);
        photoCounterRef.current += 1;
        processed.push({
          id: `PH_${idSeed}_${photoCounterRef.current}`,
          dataUrl,
          name: f.name,
        });
      }

      if (replaceIdxRef.current !== null && processed.length > 0) {
        const idx = replaceIdxRef.current;
        replaceIdxRef.current = null;
        setPhotos((prev) => prev.map((p, i) => (i === idx ? processed[0] : p)));
      } else {
        setPhotos((prev) => [...prev, ...processed].slice(0, 6));
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Failed to load selected photo");
    } finally {
      e.target.value = "";
    }
  };

  const runPhotoAnalysis = async () => {
    if (photos.length === 0) {
      setAiError("Please capture or upload at least one photo of your items.");
      return;
    }
    setAnalyzing(true);
    setAiError(null);
    try {
      const res = await b2cApi.analyzePhotos({
        image_urls: photos.map((p) => p.dataUrl),
        query: photoHint,
        pincode,
      });
      setAiResult(res);
      setAiDraftCards(res.vision_ai_analysis.identified_items || []);
      if (onAiExecutionLinked && res.execution_record_id) {
        onAiExecutionLinked(res.execution_record_id);
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Unable to analyze uploaded photos right now.");
    } finally {
      setAnalyzing(false);
    }
  };

  const updateAiCard = (itemId: string, patch: Partial<VisionIdentifiedItem>) => {
    setAiDraftCards((prev) =>
      prev.map((card) => {
        if (card.item_id !== itemId) return card;
        const next = { ...card, ...patch };
        if (patch.material_code) {
          const catSpec = itemsByCode.get(patch.material_code);
          if (catSpec) {
            next.label = catSpec.display_name;
            next.category_key = catSpec.category_key;
            next.category_label = catSpec.category_label;
            next.indicative_rate_min = catSpec.indicative_rate_min ?? null;
            next.indicative_rate_max = catSpec.indicative_rate_max ?? null;
            next.rate_unit = catSpec.rate_unit;
            next.is_ambiguous = false;
          }
        }
        return next;
      })
    );
  };

  const confirmAiCardsIntoPickup = async () => {
    if (aiResult && aiDraftCards.length > 0 && aiResult.execution_record_id) {
      const firstOriginal = aiResult.vision_ai_analysis.identified_items?.[0]?.material_code;
      const firstEdited = aiDraftCards[0]?.material_code;
      if (firstOriginal && firstEdited && firstOriginal !== firstEdited) {
        b2cApi
          .submitAiFeedback({
            execution_record_id: aiResult.execution_record_id,
            corrected_material_code: firstEdited,
            correction_reason: "Customer confirmed corrected item category",
            user_id: "USR_AARAV_1001",
          })
          .catch(() => {});
      }
    }

    const merged = [...selectedItems];
    for (const card of aiDraftCards) {
      if (card.is_unsupported_or_hazardous) continue;
      const spec = itemsByCode.get(card.material_code);
      const existingIdx = merged.findIndex(
        (m) => m.material_code === card.material_code && m.condition === "GOOD"
      );
      if (existingIdx >= 0) {
        merged[existingIdx] = {
          ...merged[existingIdx],
          quantity: merged[existingIdx].quantity + Math.max(1, card.estimated_count),
          ai_detected: true,
        };
      } else {
        merged.push({
          id: `SEL_${card.material_code}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          material_code: card.material_code,
          category_key: card.category_key || spec?.category_key || "GENERAL",
          category_label: card.category_label || spec?.category_label || "Household Item",
          product_name: card.label || spec?.display_name || "Recyclable Item",
          quantity: Math.max(1, card.estimated_count),
          condition: spec?.condition_options?.[0] || "GOOD",
          unit_label: card.unit_label || spec?.unit_label || "unit",
          ai_detected: true,
          confidence: card.classification_confidence,
          indicative_rate_min: card.indicative_rate_min ?? spec?.indicative_rate_min ?? null,
          indicative_rate_max: card.indicative_rate_max ?? spec?.indicative_rate_max ?? null,
          rate_unit: card.rate_unit || spec?.rate_unit || "kg",
        });
      }
    }
    onChangeSelectedItems(merged);
  };

  const upsertCatalogItem = (spec: B2CMaterialItem, delta: number) => {
    const next = [...selectedItems];
    const idx = next.findIndex((s) => s.material_code === spec.material_code);
    if (idx >= 0) {
      const updatedQty = next[idx].quantity + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], quantity: updatedQty };
      }
    } else if (delta > 0) {
      next.push({
        id: `SEL_${spec.material_code}`,
        material_code: spec.material_code,
        category_key: spec.category_key,
        category_label: spec.category_label,
        product_name: spec.display_name,
        quantity: delta,
        condition: spec.condition_options?.[0] || "GOOD",
        unit_label: spec.unit_label,
        ai_detected: false,
        indicative_rate_min: spec.indicative_rate_min ?? null,
        indicative_rate_max: spec.indicative_rate_max ?? null,
        rate_unit: spec.rate_unit,
      });
    }
    onChangeSelectedItems(next);
  };

  const getQtyForCode = (code: string) =>
    selectedItems.filter((s) => s.material_code === code).reduce((acc, s) => acc + s.quantity, 0);

  return (
    <div className="space-y-4">
      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[#e6dfd3] bg-[#f4efe6] p-1">
        <button
          type="button"
          onClick={() => setMode("camera")}
          className={`bwm-touch-btn flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition sm:gap-2 sm:px-3 sm:text-sm ${
            mode === "camera"
              ? "bg-[#152922] text-white shadow-sm"
              : "text-[#54665f] hover:text-[#152922]"
          }`}
        >
          <Camera className="h-4 w-4 shrink-0" />
          <span>Photo Scan</span>
        </button>
        <button
          type="button"
          onClick={() => setMode("browse")}
          className={`bwm-touch-btn flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition sm:gap-2 sm:px-3 sm:text-sm ${
            mode === "browse"
              ? "bg-[#152922] text-white shadow-sm"
              : "text-[#54665f] hover:text-[#152922]"
          }`}
        >
          <ImagePlus className="h-4 w-4 shrink-0" />
          <span>Browse Items</span>
        </button>
      </div>

      {/* Valuation Transparency Note */}
      <p className="rounded-xl bg-[#eef4f1] px-3.5 py-2.5 text-xs leading-relaxed text-[#2b4841]">
        <strong className="font-bold text-[#152922]">Indicative only:</strong> Photos help identify
        items. Final weight, purity, and payout are confirmed at your doorstep on a calibrated scale.
      </p>

      {/* METHOD A: CAMERA & PHOTO UPLOAD */}
      {mode === "camera" && (
        <div className="space-y-4 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-[#152922]">Snap or Upload Item Photos</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#575c58]">
              Photograph one or more recyclables. BWM AI identifies materials &amp; suggests editable
              counts before pickup estimation.
            </p>
          </div>

          {/* Hidden Camera & Gallery File Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={handleFilesChosen}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFilesChosen}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                replaceIdxRef.current = null;
                cameraInputRef.current?.click();
              }}
              className="bwm-touch-btn flex items-center justify-center gap-2 rounded-2xl bg-[#152922] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1e3a31]"
            >
              <Camera className="h-4 w-4" />
              <span>Open Camera</span>
            </button>
            <button
              type="button"
              onClick={() => {
                replaceIdxRef.current = null;
                galleryInputRef.current?.click();
              }}
              className="bwm-touch-btn flex items-center justify-center gap-2 rounded-2xl border border-[#152922]/20 bg-[#eef4f1] px-4 py-3 text-sm font-semibold text-[#152922] transition hover:bg-[#dfece6]"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload from Gallery ({photos.length}/6)</span>
            </button>
          </div>

          {photos.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-2xl border border-[#e5ddd0] bg-[#faf8f5]"
                  >
                    <Image
                      unoptimized
                      width={320}
                      height={180}
                      src={photo.dataUrl}
                      alt={photo.name}
                      className="h-28 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          replaceIdxRef.current = idx;
                          galleryInputRef.current?.click();
                        }}
                        className="font-medium text-[#152922] underline-offset-2 hover:underline"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        aria-label="Remove photo"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#575c58]">
                  Optional note on items in photos (helps separate bundled items)
                </label>
                <input
                  type="text"
                  value={photoHint}
                  onChange={(e) => setPhotoHint(e.target.value)}
                  placeholder="e.g. 8 plastic bottles, 1 ceiling fan, cardboard bundle"
                  className="w-full rounded-xl border border-[#e5ddd0] bg-[#faf8f5] px-3 py-2.5 text-sm text-[#161816] outline-none focus:border-[#152922]"
                />
              </div>

              <button
                type="button"
                disabled={analyzing}
                onClick={runPhotoAnalysis}
                className="bwm-touch-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#b45309] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#994507] disabled:opacity-60"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Identifying Materials...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Identify Items from {photos.length} Photo(s)</span>
                  </>
                )}
              </button>
            </div>
          )}

          {aiError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {aiError}
            </div>
          )}

          {/* AI Results & Editable Cards */}
          {aiResult && (
            <div className="space-y-3 border-t border-[#e5ddd0] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#152922]">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>
                    Photo Quality:{" "}
                    {aiResult.vision_ai_analysis.quality_report?.quality_status || "Checked"}
                  </span>
                </span>
                <span className="rounded-full bg-[#fdf4ea] px-2.5 py-1 text-[11px] font-medium text-[#b45309]">
                  Customer Confirmation Required
                </span>
              </div>

              {aiResult.vision_ai_analysis.quality_report?.is_blurry ||
              aiResult.vision_ai_analysis.quality_report?.is_dark ? (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {aiResult.vision_ai_analysis.quality_report.quality_guidance ||
                      "Lighting or sharpness is low — verify detected materials below or retake photo."}
                  </span>
                </div>
              ) : null}

              {(aiResult.vision_ai_analysis.unsupported_items || []).length > 0 && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Restricted / Unsupported Items Excluded</span>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {aiResult.vision_ai_analysis.unsupported_items.map((u) => (
                      <li key={u.item_id}>
                        <strong>{u.label}:</strong>{" "}
                        {u.unsupported_reason ||
                          "Blocked from standard household pickup. Use authorized municipal specialist disposal."}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2.5">
                {aiDraftCards.map((card) => (
                  <div
                    key={card.item_id}
                    className="rounded-2xl border border-[#e5ddd0] bg-[#faf8f5] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <label className="block text-[11px] font-medium text-[#575c58]">
                          Identified Material (editable)
                        </label>
                        <select
                          value={card.material_code}
                          onChange={(e) =>
                            updateAiCard(card.item_id, { material_code: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#d6ccbc] bg-white px-2.5 py-2 text-sm font-medium text-[#152922]"
                        >
                          {itemsCatalog.map((opt) => (
                            <option key={opt.material_code} value={opt.material_code}>
                              {opt.display_name} ({opt.category_label})
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove identified item"
                        onClick={() =>
                          setAiDraftCards((prev) => prev.filter((c) => c.item_id !== card.item_id))
                        }
                        className="mt-5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#575c58] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#575c58]">Qty:</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateAiCard(card.item_id, {
                              estimated_count: Math.max(1, card.estimated_count - 1),
                            })
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6ccbc] bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">
                          {card.estimated_count}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateAiCard(card.item_id, {
                              estimated_count: card.estimated_count + 1,
                            })
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6ccbc] bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right text-xs">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 font-medium ${
                            card.is_ambiguous
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {Math.round((card.classification_confidence || 0.7) * 100)}% match
                          {card.is_ambiguous ? " • Please verify" : ""}
                        </span>
                        {card.indicative_value_range_inr && (
                          <div className="mt-1 font-medium text-[#152922]">
                            Indicative: ₹{card.indicative_value_range_inr[0]}–₹
                            {card.indicative_value_range_inr[1]}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#e5ddd0] bg-[#eef4f1] p-3 text-[11px] leading-relaxed text-[#152922]">
                {aiResult.vision_ai_analysis.guardrail_notice}
              </div>

              {aiDraftCards.length > 0 && (
                <button
                  type="button"
                  onClick={confirmAiCardsIntoPickup}
                  className="bwm-touch-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152922] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1e3a31]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirm &amp; Add {aiDraftCards.length} Item(s) to Pickup</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* METHOD B: MANUAL CATEGORY & POPULAR ITEM SELECTION */}
      {mode === "browse" && (
        <div className="space-y-4 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold text-[#152922] sm:text-lg">
              Select Items to Sell / Recycle
            </h2>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search newspaper, bottles, fridge, laptop..."
              className="min-h-[44px] w-full rounded-xl border border-[#dfd6c7] bg-[#faf8f5] px-3 py-2 text-sm outline-none focus:border-[#152922] sm:w-64"
            />
          </div>

          {recentItems.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-semibold tracking-wide text-[#575c58] uppercase">
                Recently Sold by You
              </div>
              <div className="flex flex-wrap gap-2">
                {recentItems.map((it) => (
                  <button
                    key={it.material_code}
                    type="button"
                    onClick={() => upsertCatalogItem(it, 1)}
                    className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-full border border-[#d6ccbc] bg-[#faf8f5] px-3 py-1.5 text-xs font-medium text-[#152922] hover:bg-[#eef4f1]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#b45309]" />
                    <span>{it.display_name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="bwm-no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory("ALL")}
              className={`bwm-touch-btn shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                activeCategory === "ALL"
                  ? "bg-[#152922] text-white"
                  : "border border-[#e6dfd3] bg-[#faf8f5] text-[#54665f]"
              }`}
            >
              All ({itemsCatalog.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.category_key}
                type="button"
                onClick={() => setActiveCategory(cat.category_key)}
                className={`bwm-touch-btn shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  activeCategory === cat.category_key
                    ? "bg-[#152922] text-white"
                    : "border border-[#e6dfd3] bg-[#faf8f5] text-[#54665f]"
                }`}
              >
                {cat.category_label}
              </button>
            ))}
          </div>

          {/* Configurable Catalogue List */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(filteredCatalog.length > 0 ? filteredCatalog : popularItems).map((spec) => {
              const qty = getQtyForCode(spec.material_code);
              return (
                <div
                  key={spec.material_code}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 transition ${
                    qty > 0
                      ? "border-[#152922]/40 bg-[#eef4f1]/60"
                      : "border-[#efe9de] bg-[#faf8f5]/70"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <MaterialCategorySpotIllustration categoryKey={spec.category_key} size={34} />
                        <div>
                          <span className="text-[11px] font-bold text-[#b45309]">
                            {spec.category_label}
                          </span>
                          <h3 className="text-sm font-bold text-[#152922]">{spec.display_name}</h3>
                        </div>
                      </div>
                      {spec.indicative_rate_min !== null &&
                        spec.indicative_rate_min !== undefined && (
                          <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-[#152922]">
                            ₹{spec.indicative_rate_min}–{spec.indicative_rate_max}/{spec.rate_unit}
                          </span>
                        )}
                    </div>
                    {spec.description && (
                      <p className="mt-1 text-xs leading-relaxed text-[#575c58]">
                        {spec.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                    <span className="text-[11px] text-[#575c58]">
                      ~{spec.avg_weight_kg} kg / {spec.unit_label}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => upsertCatalogItem(spec, 1)}
                        className="bwm-touch-btn inline-flex items-center gap-1 rounded-xl bg-[#152922] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1e3a31]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => upsertCatalogItem(spec, -1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#152922]/30 bg-white text-[#152922]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-[#152922]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => upsertCatalogItem(spec, 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#152922] text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {restrictedItems.length > 0 && (
            <div className="rounded-2xl border border-[#e5ddd0] bg-[#fdf4ea] p-3.5 text-xs text-[#575c58]">
              <div className="font-semibold text-[#b45309]">
                Restricted Materials (Not Collected via Standard Pickup)
              </div>
              <p className="mt-1">
                {restrictedItems.map((r) => r.display_name).join(" • ")} — routed only to authorized
                hazardous waste facilities.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
