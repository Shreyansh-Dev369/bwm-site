"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  KeyRound,
  LifeBuoy,
  MapPin,
  MessageSquare,
  Navigation,
  PhoneCall,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { b2cApi, B2CBooking } from "@/lib/b2c-api";
import { SearchingPartnerIllustration } from "@/components/bwm-illustrations";

interface PickupTrackingCardProps {
  booking: B2CBooking;
  customerName: string;
  onRefresh: () => void;
  defaultExpanded?: boolean;
}

const TIMELINE_MILESTONES = [
  { key: "SEARCHING", step: 3, label: "Finding Partner" },
  { key: "ASSIGNED", step: 4, label: "Assigned" },
  { key: "EN_ROUTE", step: 5, label: "En Route" },
  { key: "ARRIVED", step: 6, label: "Arrived" },
  { key: "INSPECTION", step: 7, label: "Weighing" },
  { key: "OFFER", step: 8, label: "Final Offer" },
  { key: "HANDOVER", step: 10, label: "Settled" },
];

const OTP_ELIGIBLE_STATUSES = new Set([
  "CREATED",
  "VENDOR_SEARCHING",
  "VENDOR_ASSIGNED",
  "PICKUP_SCHEDULED",
  "VENDOR_EN_ROUTE",
  "ARRIVED",
]);

function getNextActionSummary(booking: B2CBooking): { title: string; detail: string } {
  const s = booking.status;
  if (s === "NO_VENDOR_AVAILABLE") {
    return {
      title: "We're still finding the right pickup partner.",
      detail:
        "Nearby vehicles suited for your item weight and size may be busy right now. You can retry the search or cancel with no fee.",
    };
  }
  if (s === "VENDOR_SEARCHING" || s === "CREATED") {
    return {
      title: "Matching a nearby pickup vehicle",
      detail: "Once a partner accepts, you'll see their vehicle details and live arrival updates here.",
    };
  }
  if (s === "VENDOR_ASSIGNED" || s === "PICKUP_SCHEDULED") {
    return {
      title: "Partner confirmed for your pickup",
      detail: "Your collector is preparing to head over. Keep items accessible for doorstep weighing.",
    };
  }
  if (s === "VENDOR_EN_ROUTE") {
    return {
      title: "Driver is on the way",
      detail: "Have your Arrival OTP ready to share only after the partner reaches your doorstep.",
    };
  }
  if (s === "ARRIVED") {
    return {
      title: "Driver has arrived at your door",
      detail: "Share your 4-digit Arrival OTP with the partner to start physical weighing & inspection.",
    };
  }
  if (s === "QC_STARTED" || s === "PICKUP_IN_PROGRESS") {
    return {
      title: "Physical weighing & inspection in progress",
      detail: "Your partner is weighing items on a calibrated scale and preparing the final valuation.",
    };
  }
  if (s === "PRICE_SUBMITTED" || s === "QC_COMPLETED") {
    return {
      title: "Review final doorstep valuation",
      detail: "Confirm the verified weight and final offer below to approve handover and settlement.",
    };
  }
  if (s === "CUSTOMER_ACCEPTED") {
    return {
      title: "Offer accepted — finalizing handover",
      detail: "Hand over items to your partner while they complete instant settlement confirmation.",
    };
  }
  if (s === "CUSTOMER_REJECTED" || s === "RETENTION") {
    return {
      title: "Valuation declined — awaiting next update",
      detail: "Your partner can submit a revised offer or you may contact support / cancel free of charge.",
    };
  }
  if (s === "COMPLETED" || s === "CLOSED" || s === "PAYMENT_COMPLETED") {
    return {
      title: "Pickup & settlement complete",
      detail: "Items handed over and payout recorded in your Wallet ledger.",
    };
  }
  return {
    title: booking.stage_info?.label || s.replaceAll("_", " "),
    detail: "Status updates appear here automatically.",
  };
}

function getStatusPillStyle(status: string): string {
  if (status === "NO_VENDOR_AVAILABLE" || status === "CUSTOMER_REJECTED") {
    return "bg-[#f5efe6] text-[#7c4a15]";
  }
  if (status === "PRICE_SUBMITTED" || status === "ARRIVED") {
    return "bg-[#fef3c7] text-[#92400e]";
  }
  if (status === "COMPLETED" || status === "CLOSED" || status === "CUSTOMER_ACCEPTED") {
    return "bg-[#dcfce7] text-[#166534]";
  }
  if (status === "CANCELLED" || status === "FAILED") {
    return "bg-stone-100 text-stone-700";
  }
  return "bg-[#eef4f1] text-[#152922]";
}

export function PickupTrackingCard({
  booking,
  customerName,
  onRefresh,
  defaultExpanded = false,
}: PickupTrackingCardProps) {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showDetails, setShowDetails] = useState(defaultExpanded);
  const [showAllStepsMobile, setShowAllStepsMobile] = useState(false);
  const [otpCopied, setOtpCopied] = useState(false);
  const [supportNotice, setSupportNotice] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; sender_name: string; sender_role: string; sanitized_text: string; blocked: boolean }>
  >([]);
  const [chatText, setChatText] = useState("");
  const [callBanner, setCallBanner] = useState<string | null>(null);
  const [waveSecondsLeft, setWaveSecondsLeft] = useState<number | null>(null);
  const [showReschedule, setShowReschedule] = useState(false);
  const [reschedDate, setReschedDate] = useState(
    booking.scheduled_date || new Date().toISOString().slice(0, 10)
  );
  const [reschedSlot, setReschedSlot] = useState(booking.scheduled_slot || "11:00 AM – 01:00 PM");

  const stageStep = booking.stage_info?.step ?? 3;
  const dispatchMeta = booking.dispatch_meta;
  const offerAmount = booking.final_value ?? booking.estimated_value;
  const nextAction = useMemo(() => getNextActionSummary(booking), [booking]);

  // Display OTP strictly when state & security rules permit it (never expose post-verification/terminal)
  const canShowOtp = Boolean(
    booking.arrival_otp && OTP_ELIGIBLE_STATUSES.has(booking.status)
  );

  // Determine active milestone index cleanly
  const currentMilestoneIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < TIMELINE_MILESTONES.length; i++) {
      if (stageStep >= TIMELINE_MILESTONES[i].step) idx = i;
    }
    return idx;
  }, [stageStep]);

  useEffect(() => {
    const expIso = dispatchMeta?.wave_expires_at;
    if (!expIso || booking.status !== "VENDOR_SEARCHING") return;
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(expIso).getTime() - Date.now()) / 1000));
      setWaveSecondsLeft(diff);
    };
    const initId = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, [dispatchMeta?.wave_expires_at, booking.status]);

  const activeCountdownSeconds =
    booking.status === "VENDOR_SEARCHING" && dispatchMeta?.wave_expires_at ? waveSecondsLeft : null;

  useEffect(() => {
    if (!showChat) return;
    b2cApi
      .getChatMessages(booking.id)
      .then((res) => setChatMessages(res.messages || []))
      .catch(() => {});
  }, [showChat, booking.id]);

  const handleCopyOtp = async () => {
    if (!booking.arrival_otp) return;
    try {
      await navigator.clipboard.writeText(booking.arrival_otp);
      setOtpCopied(true);
      setTimeout(() => setOtpCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted WebView
    }
  };

  const handleEscalateSearch = async () => {
    setBusyAction("escalate");
    setErrorMsg(null);
    try {
      await b2cApi.escalateDispatch(booking.id);
      onRefresh();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Could not expand partner search");
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancelBooking = async () => {
    setBusyAction("cancel");
    setErrorMsg(null);
    try {
      await b2cApi.cancelBooking(booking.id, "Cancelled by customer from active tracker");
      onRefresh();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Could not cancel booking");
    } finally {
      setBusyAction(null);
    }
  };

  const handleOfferDecision = async (decision: "ACCEPT" | "REJECT") => {
    setBusyAction(decision);
    setErrorMsg(null);
    try {
      await b2cApi.submitCustomerOfferDecision(
        booking.id,
        decision,
        decision === "REJECT" ? rejectReason || "Price below expectation" : undefined
      );
      setShowRejectBox(false);
      onRefresh();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Could not submit your decision");
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendChat = async () => {
    const txt = chatText.trim();
    if (!txt) return;
    setChatText("");
    try {
      const res = await b2cApi.sendChatMessage({
        booking_id: booking.id,
        sender_id: booking.customer_id,
        sender_name: customerName,
        sender_role: "CUSTOMER",
        text: txt,
      });
      if (res.blocked && res.warning) {
        setErrorMsg(res.warning);
      }
      const hist = await b2cApi.getChatMessages(booking.id);
      setChatMessages(hist.messages || []);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to send message");
    }
  };

  const handleMaskedCall = async () => {
    try {
      const res = await b2cApi.initiateMaskedCall(booking.id, booking.customer_id, "CUSTOMER");
      setCallBanner(`${res.virtual_bridge_number} — ${res.notice}`);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Masked call bridge unavailable");
    }
  };

  const locationSummary = [
    booking.pickup_address?.area_name || booking.pickup_address?.label || booking.pickup_address?.city,
    booking.pincode ? `PIN ${booking.pincode}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const handleReschedule = async () => {
    setBusyAction("reschedule");
    setErrorMsg(null);
    try {
      await b2cApi.rescheduleBooking(booking.id, reschedDate, reschedSlot, "Rescheduled by customer");
      setShowReschedule(false);
      onRefresh();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Could not reschedule pickup");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <article className="rounded-2xl border border-[#e6dfd3] bg-white p-4 shadow-[0_2px_10px_rgba(21,41,34,0.04)] sm:p-5">
      {/* 1. Booking Header: Status + Reference + Date/Time + Location + Subordinate OTP */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold leading-snug ${getStatusPillStyle(
                booking.status
              )}`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  booking.status === "NO_VENDOR_AVAILABLE"
                    ? "bg-[#b45309]"
                    : "bg-emerald-600"
                }`}
              />
              <span>{booking.stage_info?.label || booking.status}</span>
            </span>

            <span className="text-xs font-semibold text-[#54665f]">
              #{booking.booking_number}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#54665f]">
            <span className="inline-flex items-center gap-1 font-medium text-[#152922]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#54665f]" />
              <span>
                {booking.scheduled_date} · {booking.scheduled_slot}
              </span>
            </span>
            {locationSummary && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                <span>{locationSummary}</span>
              </span>
            )}
          </div>
        </div>

        {/* Subordinate, compact Arrival OTP chip (only when booking state permits) */}
        {canShowOtp && (
          <button
            type="button"
            onClick={handleCopyOtp}
            title="Copy Arrival OTP"
            className="bwm-touch-btn inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#e6dfd3] bg-[#faf8f5] px-3 py-1.5 text-left transition hover:border-[#152922]/30"
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
            <div className="leading-tight">
              <div className="text-[10px] font-semibold text-[#54665f]">Arrival OTP</div>
              <div className="font-mono text-sm font-bold tracking-wider text-[#152922]">
                {booking.arrival_otp}
              </div>
            </div>
            {otpCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#54665f]" />
            )}
          </button>
        )}
      </div>

      {/* 2. Readable Progress Timeline (Vertical on mobile <640px, Horizontal Stepper on >=640px) */}
      <div className="border-t border-[#efe9de] pt-3.5">
        {/* Mobile Compact Vertical Timeline */}
        <div className="sm:hidden">
          <div className="space-y-2">
            {(showAllStepsMobile
              ? TIMELINE_MILESTONES
              : TIMELINE_MILESTONES.filter(
                  (_, idx) =>
                    idx === currentMilestoneIdx ||
                    idx === currentMilestoneIdx - 1 ||
                    idx === currentMilestoneIdx + 1
                )
            ).map((m) => {
              const idx = TIMELINE_MILESTONES.findIndex((x) => x.key === m.key);
              const isCompleted = idx < currentMilestoneIdx;
              const isCurrent = idx === currentMilestoneIdx;
              return (
                <div key={m.key} className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                    {isCompleted ? (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#eef4f1] text-[#15803d]">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    ) : isCurrent ? (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#152922] ring-4 ring-[#dcfce7]" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-[#d9d2c5]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-xs leading-snug">
                    <span
                      className={
                        isCurrent
                          ? "font-bold text-[#152922]"
                          : isCompleted
                          ? "font-medium text-[#54665f]"
                          : "text-[#8a9690]"
                      }
                    >
                      {m.label}
                    </span>
                    {isCurrent && (
                      <span className="ml-1.5 text-[11px] font-semibold text-[#15803d]">
                        · Current
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setShowAllStepsMobile((v) => !v)}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#54665f] hover:text-[#152922]"
          >
            <span>{showAllStepsMobile ? "Hide full timeline" : "View all 7 stages"}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${showAllStepsMobile ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* Tablet / Desktop Readable Horizontal Stepper (never truncated) */}
        <div className="hidden sm:grid sm:grid-cols-7 sm:gap-1.5">
          {TIMELINE_MILESTONES.map((m, idx) => {
            const isCompleted = idx < currentMilestoneIdx;
            const isCurrent = idx === currentMilestoneIdx;
            return (
              <div key={m.key} className="flex flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <div
                    className={`h-[2px] flex-1 ${
                      idx === 0
                        ? "bg-transparent"
                        : idx <= currentMilestoneIdx
                        ? "bg-[#152922]"
                        : "bg-[#e6dfd3]"
                    }`}
                  />
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isCurrent
                        ? "bg-[#152922] text-white ring-4 ring-[#dcfce7]"
                        : isCompleted
                        ? "bg-[#dcfce7] text-[#15803d]"
                        : "bg-[#f4efe6] text-[#8a9690]"
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" strokeWidth={2.5} /> : idx + 1}
                  </span>
                  <div
                    className={`h-[2px] flex-1 ${
                      idx === TIMELINE_MILESTONES.length - 1
                        ? "bg-transparent"
                        : idx < currentMilestoneIdx
                        ? "bg-[#152922]"
                        : "bg-[#e6dfd3]"
                    }`}
                  />
                </div>
                <span
                  className={`mt-1.5 px-0.5 text-[11px] leading-tight ${
                    isCurrent
                      ? "font-bold text-[#152922]"
                      : isCompleted
                      ? "font-medium text-[#54665f]"
                      : "text-[#8a9690]"
                  }`}
                >
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Current State & Next Expected Action */}
      {booking.status !== "NO_VENDOR_AVAILABLE" && (
        <div className="mt-3.5 border-t border-[#efe9de] pt-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#152922]">{nextAction.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#54665f]">{nextAction.detail}</p>
            </div>
            {booking.status === "VENDOR_SEARCHING" && activeCountdownSeconds !== null && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#faf8f5] px-2.5 py-1 text-xs font-semibold text-[#152922]">
                <Clock className="h-3 w-3 text-[#b45309]" />
                <span>
                  Wave {dispatchMeta?.current_wave ?? 1} · {activeCountdownSeconds}s
                </span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Calm, Compact No-Partner-Available Waiting State */}
      {booking.status === "NO_VENDOR_AVAILABLE" && (
        <div className="mt-3.5 border-t border-[#efe9de] pt-3.5">
          <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] p-3.5 sm:p-4">
            <div className="shrink-0">
              <SearchingPartnerIllustration size={44} />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-[#152922]">
                We&apos;re still finding the right pickup partner.
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#54665f]">
                No matching nearby partner has accepted yet — vehicles sized for{" "}
                {dispatchMeta?.estimated_weight_kg ?? "your"} kg may be busy or offline. You can
                retry the search or cancel with zero fee.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleEscalateSearch}
                  className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1e3a31] disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{busyAction === "escalate" ? "Searching..." : "Retry search"}</span>
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleCancelBooking}
                  className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl border border-[#dfd6c7] bg-white px-3.5 py-2 text-xs font-semibold text-[#54665f] transition hover:text-red-700 disabled:opacity-60"
                >
                  <span>{busyAction === "cancel" ? "Cancelling..." : "Cancel request (no fee)"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Searching Actions */}
      {booking.status === "VENDOR_SEARCHING" && (
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleEscalateSearch}
              className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1e3a31] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busyAction === "escalate" ? "animate-spin" : ""}`} />
              <span>Retry Search</span>
            </button>
            <button
              type="button"
              onClick={() => setShowReschedule((v) => !v)}
              className="bwm-touch-btn rounded-xl border border-[#e6dfd3] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#152922] hover:bg-[#eef4f1]"
            >
              Reschedule
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleCancelBooking}
              className="bwm-touch-btn rounded-xl border border-[#f3d9d9] bg-[#fff9f9] px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              Cancel
            </button>
          </div>

          {showReschedule && (
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#e6dfd3] bg-[#faf8f5] p-3 sm:grid-cols-3">
              <input
                type="date"
                value={reschedDate}
                onChange={(e) => setReschedDate(e.target.value)}
                className="min-h-[44px] rounded-lg border border-[#d6ccbc] bg-white px-2.5 py-2 text-xs"
              />
              <select
                value={reschedSlot}
                onChange={(e) => setReschedSlot(e.target.value)}
                className="min-h-[44px] rounded-lg border border-[#d6ccbc] bg-white px-2.5 py-2 text-xs"
              >
                <option>09:00 AM – 11:00 AM</option>
                <option>11:00 AM – 01:00 PM</option>
                <option>02:00 PM – 04:00 PM</option>
                <option>04:00 PM – 06:00 PM</option>
              </select>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleReschedule}
                className="bwm-touch-btn rounded-lg bg-[#152922] px-3 py-2 text-xs font-bold text-white"
              >
                Save New Slot
              </button>
            </div>
          )}
        </div>
      )}

      {/* Assigned Partner Strip (open hairline row instead of heavy nested box) */}
      {booking.assigned_vendor_name && (
        <div className="mt-3.5 space-y-2.5 border-t border-[#efe9de] pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4f1] text-[#152922]">
                <Truck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-[#152922]">
                  {dispatchMeta?.assigned_driver_name || booking.assigned_vendor_name}
                </div>
                <div className="text-xs text-[#54665f]">
                  {dispatchMeta?.assigned_vehicle_label || "Verified Pickup Vehicle"}
                  {dispatchMeta?.assigned_vehicle_reg ? ` · ${dispatchMeta.assigned_vehicle_reg}` : ""}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMaskedCall}
                className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl border border-[#e6dfd3] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#152922] hover:bg-[#eef4f1]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Call</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChat((v) => !v)}
                className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-3 py-2 text-xs font-semibold text-white"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Chat</span>
              </button>
            </div>
          </div>

          {callBanner && (
            <div className="rounded-xl bg-[#eef4f1] px-3 py-2 text-xs text-[#152922]">
              {callBanner}
            </div>
          )}

          {dispatchMeta?.live_location_available &&
          dispatchMeta.driver_lat != null &&
          dispatchMeta.driver_lng != null ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f0fdf4] px-3 py-2 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-900">
                <Navigation className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  Live Driver Pin: {dispatchMeta.driver_lat.toFixed(4)},{" "}
                  {dispatchMeta.driver_lng.toFixed(4)}
                </span>
              </div>
              <a
                href={`https://maps.google.com/?q=${dispatchMeta.driver_lat},${dispatchMeta.driver_lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#152922] underline"
              >
                <MapPin className="h-3.5 w-3.5" />
                Open Map
              </a>
            </div>
          ) : null}
        </div>
      )}

      {/* Physical Inspection & Final Offer Approval */}
      {booking.status === "PRICE_SUBMITTED" && (
        <div className="mt-3.5 space-y-3 rounded-2xl border border-[#e8d5b7] bg-[#fef9f0] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#152922]">
              <Scale className="h-4 w-4 text-[#b45309]" />
              <span>Doorstep Physical Inspection Offer</span>
            </div>
            <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400e]">
              Approval Needed
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-3">
            <div>
              <div className="text-[11px] text-[#54665f]">Verified Weight</div>
              <div className="text-base font-bold text-[#152922]">
                {dispatchMeta?.verified_weight_kg ?? "--"} kg
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#54665f]">Partner Final Offer</div>
              <div className="text-base font-bold text-[#15803d]">
                ₹{Number(offerAmount || 0).toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          {dispatchMeta?.inspection_notes && (
            <p className="text-xs text-[#54665f]">Note: {dispatchMeta.inspection_notes}</p>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => handleOfferDecision("ACCEPT")}
              className="bwm-touch-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#152922] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1e3a31]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Accept &amp; Confirm Handover</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => setShowRejectBox((v) => !v)}
              className="bwm-touch-btn inline-flex items-center justify-center gap-2 rounded-xl border border-[#e6dfd3] bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <XCircle className="h-4 w-4" />
              <span>Decline Offer</span>
            </button>
          </div>

          {showRejectBox && (
            <div className="space-y-2 rounded-xl bg-white p-3">
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason (e.g. price lower than market rate)"
                className="w-full rounded-lg border border-[#d6ccbc] px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleOfferDecision("REJECT")}
                className="bwm-touch-btn rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white"
              >
                Confirm Decline
              </button>
            </div>
          )}
        </div>
      )}

      {booking.status === "CUSTOMER_ACCEPTED" && (
        <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#f0fdf4] p-3 text-xs font-medium text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803d]" />
          <span>
            Offer approved! Hand over items to {booking.assigned_vendor_name} — partner is finalizing
            instant settlement.
          </span>
        </div>
      )}

      {/* Masked Chat Drawer */}
      {showChat && (
        <div className="mt-3.5 rounded-xl border border-[#e6dfd3] bg-[#faf8f5] p-3">
          <div className="mb-2 text-[11px] font-semibold text-[#54665f]">
            BWM Protected Chat (phone numbers &amp; off-platform links masked)
          </div>
          <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {chatMessages.length === 0 ? (
              <div className="text-xs text-[#54665f]">No messages yet.</div>
            ) : (
              chatMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3 py-2 text-xs ${
                    m.sender_role === "CUSTOMER"
                      ? "ml-6 bg-[#152922] text-white"
                      : "mr-6 border border-[#e6dfd3] bg-white text-[#14261f]"
                  }`}
                >
                  <div className="text-[10px] opacity-75">{m.sender_name}</div>
                  <div>{m.sanitized_text}</div>
                </div>
              ))
            )}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Message partner (e.g. near gate 2)"
              className="flex-1 rounded-xl border border-[#d6ccbc] bg-white px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleSendChat}
              aria-label="Send message"
              className="bwm-touch-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#152922] text-white"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Footer Row: View Details + Contact Support */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe9de] pt-2.5 text-xs">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[#152922] hover:text-[#15803d]"
        >
          <span>{showDetails ? "Hide details" : `View details (${booking.items.length} item${booking.items.length === 1 ? "" : "s"})`}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${showDetails ? "rotate-180" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={() =>
            setSupportNotice((prev) =>
              prev
                ? null
                : "BWM Support Desk: +91-8655113333 or info@bwmgroup.in (Quote #" +
                  booking.booking_number +
                  ")"
            )
          }
          className="inline-flex min-h-[36px] items-center gap-1 font-medium text-[#54665f] hover:text-[#152922]"
        >
          <LifeBuoy className="h-3.5 w-3.5" />
          <span>Support</span>
        </button>
      </div>

      {showDetails && (
        <div className="mt-2 space-y-2 border-t border-[#efe9de] pt-2.5 text-xs text-[#54665f]">
          {booking.pickup_address?.line1 && (
            <div>
              <span className="font-semibold text-[#152922]">Address: </span>
              {booking.pickup_address.line1}
              {booking.pickup_address.city ? `, ${booking.pickup_address.city}` : ""}
            </div>
          )}
          <div>
            <span className="font-semibold text-[#152922]">Declared items: </span>
            {booking.items.map((it) => `${it.declared_quantity}× ${it.product_name}`).join(", ")}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span>
              Indicative est.:{" "}
              <strong className="text-[#152922]">
                ₹{Number(booking.estimated_value || 0).toLocaleString("en-IN")}
              </strong>
            </span>
            {dispatchMeta?.estimated_weight_kg ? (
              <span>Est. weight: {dispatchMeta.estimated_weight_kg} kg</span>
            ) : null}
          </div>
        </div>
      )}

      {supportNotice && (
        <div className="mt-2.5 rounded-xl bg-[#faf8f5] px-3 py-2 text-xs text-[#152922]">
          {supportNotice}
        </div>
      )}

      {errorMsg && (
        <div className="mt-2.5 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800">
          {errorMsg}
        </div>
      )}
    </article>
  );
}
