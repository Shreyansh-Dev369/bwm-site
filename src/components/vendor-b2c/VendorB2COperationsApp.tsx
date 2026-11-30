"use client";

import { ChangeEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Camera,
  CheckCircle2,
  Clock,
  FileCheck2,
  Home,
  IndianRupee,
  KeyRound,
  MapPin,
  MessageSquare,
  Navigation,
  PhoneCall,
  Plus,
  Power,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Truck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";
import { b2cApi, B2CBooking, VendorWorkspaceResponse } from "@/lib/b2c-api";
import { useBwmRealtime } from "@/lib/use-bwm-realtime";
import { BwmAppShell, BwmNavItem } from "../b2c/BwmAppShell";
import "../b2c/bwm-b2c.css";

type VendorTab = "dispatch" | "fleet" | "earnings" | "profile";

const DEMO_PARTNERS = [
  { id: "VEND_METRO_2003", label: "Metro Eco (EV 3W & Mini-Truck)" },
  { id: "VEND_GREEN_2004", label: "GreenWheels (2W & Cart)" },
  { id: "VEND_SAHYADRI_2005", label: "Sahyadri (Pickup Truck)" },
];

export function VendorB2COperationsApp({ initialTab }: { initialTab?: VendorTab } = {}) {
  const [vendorId, setVendorId] = useState("VEND_METRO_2003");
  const [activeTab, setActiveTab] = useState<VendorTab>(() => {
    if (initialTab) return initialTab;
    if (typeof window !== "undefined") {
      try {
        const p = new URLSearchParams(window.location.search).get("tab");
        if (p === "dispatch" || p === "fleet" || p === "earnings" || p === "profile") {
          return p as VendorTab;
        }
      } catch {}
    }
    return "dispatch";
  });
  const [workspace, setWorkspace] = useState<VendorWorkspaceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Per-job interactive form state
  const [otpByBooking, setOtpByBooking] = useState<Record<string, string>>({});
  const [weightByBooking, setWeightByBooking] = useState<Record<string, string>>({});
  const [offerByBooking, setOfferByBooking] = useState<Record<string, string>>({});
  const [notesByBooking, setNotesByBooking] = useState<Record<string, string>>({});
  const [payoutModeByBooking, setPayoutModeByBooking] = useState<Record<string, string>>({});
  const [inspectionPhotosByBooking, setInspectionPhotosByBooking] = useState<Record<string, string[]>>({});
  const [radiusInput, setRadiusInput] = useState<string>("12");
  const [capacityInput, setCapacityInput] = useState<string>("6");
  const [chatOpenId, setChatOpenId] = useState<string | null>(null);
  const [chatMsgs, setChatMsgs] = useState<
    Array<{ id: string; sender_name: string; sender_role: string; sanitized_text: string }>
  >([]);
  const [chatDraft, setChatDraft] = useState("");
  const [callBanner, setCallBanner] = useState<string | null>(null);

  // Vehicle Registration Form
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vehType, setVehType] = useState("EV_THREE_WHEELER");
  const [vehName, setVehName] = useState("");
  const [vehReg, setVehReg] = useState("");
  const [vehPayload, setVehPayload] = useState("400");
  const [vehVol, setVehVol] = useState("1400");
  const [vehDriver, setVehDriver] = useState("");
  const [vehDriverPhone, setVehDriverPhone] = useState("+91 98200 11223");
  const [vehCats, setVehCats] = useState<string[]>([
    "PAPER",
    "PLASTIC",
    "METAL",
    "EWASTE",
    "APPLIANCES",
  ]);
  const [noLargeAppliances, setNoLargeAppliances] = useState(false);

  // Countdown elapsed tick state (seconds since workspace refresh)
  const [elapsedSec, setElapsedSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const loadWorkspace = useCallback(async () => {
    try {
      const ws = await b2cApi.getVendorWorkspace(vendorId);
      setWorkspace(ws);
      setRadiusInput(String(ws.vendor.service_radius_km));
      setCapacityInput(String(ws.vendor.capacity));
      setElapsedSec(0);
      setErrorMsg(null);
    } catch (e: unknown) {
      setErrorMsg(
        e instanceof Error
          ? `${e.message} (Ensure FastAPI backend is running for live B2C dispatch)`
          : "Failed to load B2C partner workspace"
      );
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  const handleInspectionPhotoUpload = async (
    bookingId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const urls: string[] = [];
    for (const f of Array.from(files).slice(0, 3)) {
      const url = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve("");
        reader.readAsDataURL(f);
      });
      if (url) urls.push(url);
    }
    setInspectionPhotosByBooking((prev) => ({
      ...prev,
      [bookingId]: [...(prev[bookingId] || []), ...urls].slice(0, 3),
    }));
    e.target.value = "";
  };

  useEffect(() => {
    const id = setTimeout(() => {
      setLoading(true);
      void loadWorkspace();
    }, 0);
    return () => clearTimeout(id);
  }, [loadWorkspace]);

  const { wsConnected } = useBwmRealtime({
    role: "VENDOR",
    entityId: vendorId,
    enabled: true,
    pollIntervalMs: 4500,
    onEvent: () => {
      loadWorkspace();
    },
    onPoll: () => {
      loadWorkspace();
    },
  });

  useEffect(() => {
    if (!chatOpenId) return;
    b2cApi
      .getChatMessages(chatOpenId)
      .then((res) => setChatMsgs(res.messages || []))
      .catch(() => {});
  }, [chatOpenId]);

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusyMsg(label);
    setErrorMsg(null);
    setToastMsg(null);
    try {
      await fn();
      await loadWorkspace();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : `Action failed: ${label}`);
    } finally {
      setBusyMsg(null);
    }
  };

  const handleToggleOnline = () => {
    if (!workspace) return;
    const next = !workspace.vendor.online_status;
    runAction(next ? "Going Online..." : "Going Offline...", async () => {
      await b2cApi.setVendorOnlineStatus(vendorId, next);
      setToastMsg(next ? "You are ONLINE and eligible for smart dispatch." : "You are OFFLINE.");
    });
  };

  const handleShareGpsPin = (bookingId: string) => {
    if (!navigator.geolocation) {
      setErrorMsg("Device GPS unavailable in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await runAction("Sharing Live Pin...", async () => {
          await b2cApi.shareDriverLocation(
            bookingId,
            true,
            pos.coords.latitude,
            pos.coords.longitude
          );
          setToastMsg("Real device GPS coordinates shared with customer.");
        });
      },
      () => {
        setErrorMsg("Location permission declined. Tracking continues via arrival milestones.");
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleAddVehicleSubmit = async () => {
    await runAction("Saving Vehicle...", async () => {
      await b2cApi.saveVendorVehicle(vendorId, {
        vehicle_type: vehType,
        display_name: vehName || undefined,
        registration_number: vehReg || undefined,
        max_payload_kg: Number(vehPayload) || 350,
        usable_volume_liters: Number(vehVol) || 1200,
        supported_categories: vehCats,
        operational_restrictions: noLargeAppliances ? { no_large_appliances: true } : {},
        assigned_driver_name: vehDriver || workspace?.vendor.display_name,
        assigned_driver_phone: vehDriverPhone,
        driver_available: true,
        is_active: true,
      });
      setShowAddVehicle(false);
      setVehName("");
      setVehReg("");
      setToastMsg("Vehicle capacity profile saved and active for dispatch.");
    });
  };

  const renderActiveJobCard = (job: B2CBooking) => {
    const meta = job.dispatch_meta;
    const otpVal = otpByBooking[job.id] ?? "";
    const wtVal =
      weightByBooking[job.id] ??
      (meta?.estimated_weight_kg ? String(meta.estimated_weight_kg) : "");
    const offerVal =
      offerByBooking[job.id] ?? (job.estimated_value ? String(job.estimated_value) : "");
    const notesVal = notesByBooking[job.id] ?? "";
    const payMode = payoutModeByBooking[job.id] ?? "UPI_INSTANT";

    return (
      <article
        key={job.id}
        className="space-y-3.5 rounded-2xl border border-[#e6dfd3] bg-white p-4 shadow-[0_2px_10px_rgba(21,41,34,0.04)] sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#efe9de] pb-3">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef4f1] px-2.5 py-1 text-xs font-bold text-[#152922]">
              <Truck className="h-3.5 w-3.5 shrink-0" />
              <span>{job.stage_info?.label || job.status}</span>
            </span>
            <h3 className="mt-1.5 text-base font-bold text-[#152922]">
              Pickup #{job.booking_number}
            </h3>
            <p className="text-xs text-[#54665f]">
              {job.customer_name} · {job.pickup_address?.line1 || job.pickup_address?.area_name} (
              {job.pincode})
            </p>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold text-[#152922]">
              {meta?.assigned_vehicle_label || "Assigned Vehicle"}
            </div>
            <div className="text-[#54665f]">Est. ~{meta?.estimated_weight_kg ?? 0} kg</div>
          </div>
        </div>

        {/* Item Summary (flat hairline row instead of heavy nested box) */}
        <div className="border-t border-[#efe9de] pt-2.5 text-xs text-[#152922]">
          <span className="font-semibold text-[#54665f]">Declared items: </span>
          <span className="font-medium text-[#152922]">
            {job.items
              .map((it) => `${it.declared_quantity}× ${it.product_name} (${it.declared_condition})`)
              .join(", ")}
          </span>
        </div>

        {/* Step Controls */}
        {(job.status === "VENDOR_ASSIGNED" || job.status === "PICKUP_SCHEDULED") && (
          <button
            type="button"
            disabled={busyMsg !== null}
            onClick={() =>
              runAction("Starting Journey...", async () => {
                await b2cApi.startDriverJourney(job.id, vendorId);
                setToastMsg("Customer notified that you are en route.");
              })
            }
            className="bwm-touch-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152922] px-4 py-3 text-sm font-bold text-white hover:bg-[#1e3a31]"
          >
            <Navigation className="h-4 w-4" />
            <span>Start Journey to Customer</span>
          </button>
        )}

        {job.status === "VENDOR_EN_ROUTE" && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleShareGpsPin(job.id)}
              className="bwm-touch-btn flex items-center justify-center gap-2 rounded-2xl border border-[#152922]/25 bg-[#eef4f1] px-4 py-3 text-xs font-bold text-[#152922]"
            >
              <MapPin className="h-4 w-4" />
              <span>Share Current GPS Pin</span>
            </button>
            <button
              type="button"
              disabled={busyMsg !== null}
              onClick={() =>
                runAction("Marking Arrived...", async () => {
                  await b2cApi.markDriverArrived(job.id);
                  setToastMsg("Marked Arrived! Ask customer for their 4-digit OTP.");
                })
              }
              className="bwm-touch-btn flex items-center justify-center gap-2 rounded-2xl bg-[#b45309] px-4 py-3 text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Mark Arrived at Doorstep</span>
            </button>
          </div>
        )}

        {job.status === "ARRIVED" && (
          <div className="space-y-2.5 rounded-xl bg-[#fdf6ec] p-3.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#152922]">
              <KeyRound className="h-4 w-4 text-[#b45309]" />
              <span>Enter Customer 4-Digit Arrival OTP</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={otpVal}
                onChange={(e) => setOtpByBooking({ ...otpByBooking, [job.id]: e.target.value })}
                placeholder="0000"
                aria-label="Customer 4-digit Arrival OTP"
                className="w-24 rounded-xl border border-[#d6ccbc] bg-white px-2.5 py-2.5 text-center font-mono text-base font-bold tracking-[0.2em] sm:w-28"
              />
              <button
                type="button"
                disabled={busyMsg !== null}
                onClick={() =>
                  runAction("Verifying OTP...", async () => {
                    await b2cApi.verifyOtpAndStartInspection(job.id, otpVal);
                    setToastMsg("OTP Verified! Begin weighing & physical inspection.");
                  })
                }
                className="bwm-touch-btn min-w-[160px] flex-1 rounded-xl bg-[#152922] px-4 py-2.5 text-xs font-bold text-white"
              >
                Verify &amp; Start Inspection
              </button>
            </div>
          </div>
        )}

        {(job.status === "QC_STARTED" ||
          job.status === "PICKUP_IN_PROGRESS" ||
          job.status === "CUSTOMER_REJECTED") && (
          <div className="space-y-3 rounded-2xl border border-[#152922]/25 bg-[#faf8f5] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#152922]">
              <Scale className="h-4 w-4 text-[#b45309]" />
              <span>Physical Scale Weight &amp; Final Valuation</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#575c58]">
                  Verified Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={wtVal}
                  onChange={(e) =>
                    setWeightByBooking({ ...weightByBooking, [job.id]: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#d6ccbc] bg-white px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#575c58]">
                  Final Offer (₹)
                </label>
                <input
                  type="number"
                  step="1"
                  value={offerVal}
                  onChange={(e) =>
                    setOfferByBooking({ ...offerByBooking, [job.id]: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#d6ccbc] bg-white px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>
            <input
              type="text"
              value={notesVal}
              onChange={(e) =>
                setNotesByBooking({ ...notesByBooking, [job.id]: e.target.value })
              }
              placeholder="Inspection condition notes (e.g. Dry clean lot, scale verified)"
              className="w-full rounded-xl border border-[#d6ccbc] bg-white px-3 py-2 text-xs"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#152922]/30 bg-white px-3 py-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#152922]">
                <Camera className="h-3.5 w-3.5 text-[#b45309]" />
                <span>
                  Attach QC Photo ({(inspectionPhotosByBooking[job.id] || []).length}/3)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleInspectionPhotoUpload(job.id, e)}
                />
              </label>
              {(inspectionPhotosByBooking[job.id] || []).length > 0 && (
                <span className="text-[11px] font-semibold text-[#15803d]">
                  ✓ Photo(s) ready
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={busyMsg !== null}
              onClick={() =>
                runAction("Submitting Final Valuation...", async () => {
                  await b2cApi.submitInspectionOffer(job.id, {
                    verified_weight_kg: Number(wtVal),
                    final_offer_amount: Number(offerVal),
                    notes: notesVal || "Doorstep scale inspection completed",
                    inspection_photos: inspectionPhotosByBooking[job.id] || undefined,
                  });
                  setToastMsg("Final offer sent to customer for confirmation.");
                })
              }
              className="bwm-touch-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#b45309] px-4 py-3 text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Send Final Offer to Customer</span>
            </button>
          </div>
        )}

        {job.status === "PRICE_SUBMITTED" && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950">
            Waiting for customer to accept ₹{Number(job.final_value || 0).toLocaleString("en-IN")}{" "}
            in their app before loading items.
          </div>
        )}

        {job.status === "CUSTOMER_ACCEPTED" && (
          <div className="space-y-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5">
            <div className="text-xs font-bold text-emerald-950">
              Customer accepted ₹{Number(job.final_value || 0).toLocaleString("en-IN")}! Confirm
              handover &amp; payout mode:
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={payMode}
                onChange={(e) =>
                  setPayoutModeByBooking({ ...payoutModeByBooking, [job.id]: e.target.value })
                }
                className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-[#152922]"
              >
                <option value="UPI_INSTANT">Instant UPI Settlement</option>
                <option value="CASH_HANDOVER">Cash at Doorstep</option>
                <option value="BANK_TRANSFER">IMPS / Bank Transfer</option>
              </select>
              <button
                type="button"
                disabled={busyMsg !== null}
                onClick={() =>
                  runAction("Completing Handover & Settlement...", async () => {
                    await b2cApi.confirmHandoverAndSettle(job.id, payMode);
                    setToastMsg("Handover & Settlement Completed! Vehicle capacity freed.");
                  })
                }
                className="bwm-touch-btn flex-1 rounded-xl bg-[#152922] px-4 py-2.5 text-xs font-bold text-white"
              >
                Confirm Handover &amp; Settle
              </button>
            </div>
          </div>
        )}

        {/* Masked Call & Chat Controls */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={async () => {
              const res = await b2cApi.initiateMaskedCall(job.id, vendorId, "VENDOR");
              setCallBanner(`${res.virtual_bridge_number} — ${res.notice}`);
            }}
            className="bwm-touch-btn flex-1 rounded-xl border border-[#d6ccbc] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#152922]"
          >
            <PhoneCall className="mr-1.5 inline h-3.5 w-3.5" />
            Masked Call
          </button>
          <button
            type="button"
            onClick={() => setChatOpenId((cur) => (cur === job.id ? null : job.id))}
            className="bwm-touch-btn flex-1 rounded-xl border border-[#d6ccbc] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#152922]"
          >
            <MessageSquare className="mr-1.5 inline h-3.5 w-3.5" />
            Protected Chat
          </button>
        </div>

        {chatOpenId === job.id && (
          <div className="rounded-xl border border-[#e6dfd3] bg-[#faf8f5] p-3">
            <div className="max-h-36 space-y-1.5 overflow-y-auto">
              {chatMsgs.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3 py-2 text-xs ${
                    m.sender_role === "VENDOR"
                      ? "ml-6 bg-[#152922] text-white"
                      : "mr-6 border border-[#e6dfd3] bg-white"
                  }`}
                >
                  <div className="text-[10px] opacity-75">{m.sender_name}</div>
                  <div>{m.sanitized_text}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder="Update customer..."
                className="flex-1 rounded-xl border border-[#dfd6c7] bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                aria-label="Send message"
                onClick={async () => {
                  const text = chatDraft.trim();
                  if (!text) return;
                  setChatDraft("");
                  await b2cApi.sendChatMessage({
                    booking_id: job.id,
                    sender_id: vendorId,
                    sender_name: workspace?.vendor.display_name || "BWM Partner",
                    sender_role: "VENDOR",
                    text,
                  });
                  const hist = await b2cApi.getChatMessages(job.id);
                  setChatMsgs(hist.messages || []);
                }}
                className="bwm-touch-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#152922] text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  const navItems: Array<BwmNavItem<VendorTab>> = [
    {
      id: "dispatch",
      label: "Jobs",
      icon: Briefcase,
      badge:
        (workspace?.incoming_requests?.length || 0) + (workspace?.active_jobs?.length || 0) ||
        undefined,
    },
    { id: "fleet", label: "Vehicles", icon: Truck },
    { id: "earnings", label: "Earnings", icon: Wallet },
    { id: "profile", label: "Profile", icon: UserRound },
  ];

  const headerContent = (
    <div className="space-y-2 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4ade80] text-[#152922]"
            title="BWM Home"
          >
            <Home className="h-4 w-4" />
          </Link>
          <span className="truncate font-[family-name:var(--font-display)] text-[15px] font-bold">
            BWM Partner Ops · R-Cube
          </span>
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              wsConnected ? "bg-emerald-400" : "bg-amber-300"
            }`}
          />
        </div>
        <button
          type="button"
          onClick={handleToggleOnline}
          disabled={!workspace || busyMsg !== null}
          className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition sm:hidden ${
            workspace?.vendor.online_status
              ? "bg-[#4ade80] text-[#152922]"
              : "bg-stone-300 text-[#14261f]"
          }`}
        >
          <Power className="h-3.5 w-3.5" />
          <span>{workspace?.vendor.online_status ? "ONLINE" : "OFFLINE"}</span>
        </button>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
        <select
          value={vendorId}
          onChange={(e) => setVendorId(e.target.value)}
          className="w-full max-w-[260px] rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-emerald-100 outline-none sm:w-auto sm:max-w-[175px] lg:max-w-[250px]"
        >
          {DEMO_PARTNERS.map((p) => (
            <option key={p.id} value={p.id} className="text-[#14261f]">
              {p.label}
            </option>
          ))}
        </select>
        <Link
          href="/dashboard/user"
          className="hidden min-h-[38px] items-center rounded-full bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 sm:inline-flex"
        >
          Customer App
        </Link>
        <button
          type="button"
          onClick={handleToggleOnline}
          disabled={!workspace || busyMsg !== null}
          className={`bwm-touch-btn hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition sm:inline-flex ${
            workspace?.vendor.online_status
              ? "bg-[#4ade80] text-[#152922]"
              : "bg-stone-300 text-[#14261f]"
          }`}
        >
          <Power className="h-3.5 w-3.5" />
          <span>{workspace?.vendor.online_status ? "ONLINE" : "OFFLINE"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <BwmAppShell
      header={headerContent}
      headerVariant="forest"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      accent="amber"
    >
      <div className="space-y-4">
        {busyMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-[#152922] px-4 py-2.5 text-xs font-medium text-white">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            <span>{busyMsg}</span>
          </div>
        )}
        {toastMsg && (
          <div className="rounded-xl bg-[#eef4f1] px-4 py-3 text-xs font-medium text-[#152922]">
            {toastMsg}
          </div>
        )}
        {callBanner && (
          <div className="rounded-xl border border-[#e6dfd3] bg-white px-4 py-3 text-xs text-[#152922]">
            {callBanner}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-900">{errorMsg}</div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#e6dfd3] bg-white p-8 text-center text-sm font-medium text-[#54665f]">
            Loading B2C partner operations workspace...
          </div>
        ) : !workspace ? (
          <div className="space-y-3 rounded-2xl border border-[#e6dfd3] bg-white p-6 text-center text-sm text-[#54665f]">
            <div className="font-bold text-[#152922]">B2C Partner Workspace Unavailable</div>
            <p className="text-xs">
              Could not reach the backend API. Start the FastAPI server to manage live dispatch,
              vehicles, and doorstep settlements.
            </p>
            <button
              type="button"
              onClick={loadWorkspace}
              className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-4 py-2 text-xs font-bold text-[#4ade80]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : (
          <>
            {/* Executive Operational Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e6dfd3] rounded-2xl border border-[#e6dfd3] bg-white shadow-xs">
              <div className="p-3.5 sm:p-4">
                <div className="text-[10px] font-bold text-[#54665f] uppercase tracking-wider">Status</div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${
                      workspace.vendor.online_status
                        ? "bg-[#16a34a] shadow-[0_0_8px_rgba(22,163,74,0.6)]"
                        : "bg-stone-400"
                    }`}
                  />
                  <span className="text-base font-black text-[#152922]">
                    {workspace.vendor.online_status ? "ONLINE" : "OFFLINE"}
                  </span>
                </div>
              </div>

              <div className="p-3.5 sm:p-4">
                <div className="text-[10px] font-bold text-[#54665f] uppercase tracking-wider">Active Capacity</div>
                <div className="mt-1 text-base font-black text-[#152922]">
                  {workspace.vendor.current_load} / {workspace.vendor.capacity} <span className="text-xs font-semibold text-[#54665f]">jobs</span>
                </div>
              </div>

              <div className="p-3.5 sm:p-4">
                <div className="text-[10px] font-bold text-[#54665f] uppercase tracking-wider">Coverage Radius</div>
                <div className="mt-1 text-base font-black text-[#152922]">
                  {workspace.vendor.service_radius_km} <span className="text-xs font-semibold text-[#54665f]">km</span>
                </div>
              </div>

              <div className="p-3.5 sm:p-4">
                <div className="text-[10px] font-bold text-[#54665f] uppercase tracking-wider">CPCB Trust Score</div>
                <div className="mt-1 text-base font-black text-[#15803d]">
                  {workspace.vendor.trust_score}% <span className="text-xs font-bold text-[#166534]">Verified</span>
                </div>
              </div>
            </div>

            {/* TAB 1: DISPATCH & ACTIVE JOBS */}
            {activeTab === "dispatch" && (
              <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start space-y-6 lg:space-y-0">
                {/* Left 6-col: Incoming Dispatch Queue & Operational Controls */}
                <div className="lg:col-span-6 space-y-5">
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold tracking-wider text-[#b45309] uppercase flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#b45309] animate-pulse" />
                        Incoming Dispatch Requests ({workspace.incoming_requests?.length || 0})
                      </h2>
                      <button
                        type="button"
                        onClick={loadWorkspace}
                        className="inline-flex min-h-[32px] items-center gap-1 text-xs font-semibold text-[#152922] hover:text-[#15803d]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {(workspace.incoming_requests?.length || 0) === 0 ? (
                      <div className="rounded-2xl border border-[#e6dfd3] bg-white p-6 text-center shadow-xs">
                        <div className="w-10 h-10 rounded-full bg-[#f4efe6] text-[#152922] flex items-center justify-center mx-auto mb-2.5">
                          <Truck size={18} />
                        </div>
                        <div className="font-bold text-xs text-[#152922]">
                          {workspace.vendor.online_status
                            ? "Fleet Standing By · Listening for Nearby Pickups"
                            : "Offline — Switch to ONLINE to Receive Dispatches"}
                        </div>
                        <p className="mt-1 text-[11px] text-[#54665f] max-w-sm mx-auto leading-relaxed">
                          {workspace.vendor.online_status
                            ? "New doorstep requests in your 12 km radius will appear here with vehicle weight matches and live countdowns."
                            : "Enable your status to begin receiving real-time doorstep collection leads."}
                        </p>
                      </div>
                    ) : (
                      (workspace.incoming_requests || []).map((req, idx) => {
                        const remaining = Number.isFinite(Number(req.seconds_remaining))
                          ? `${Math.max(0, Number(req.seconds_remaining) - elapsedSec)}s`
                          : "Live";
                        const waveLabel = [
                          `Wave ${req.current_wave ?? 1}`,
                          req.approx_distance_km != null ? `${req.approx_distance_km} km` : null,
                          req.eta_minutes != null ? `~${req.eta_minutes} min ETA` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ");
                        const titleArea = req.area_name || "Doorstep Pickup Zone";
                        return (
                          <div
                            key={req.lead_id || `lead-${idx}`}
                            className="space-y-3 rounded-2xl border border-[#e8d5b7] bg-[#fefaf3] p-4 shadow-sm"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#b45309] border border-[#e8d5b7]">
                                  {waveLabel}
                                </span>
                                <h3 className="mt-1.5 text-base font-bold text-[#152922]">
                                  {titleArea} ({req.pincode})
                                </h3>
                                <p className="text-xs text-[#54665f] mt-0.5">
                                  {[
                                    req.category_summary || null,
                                    req.estimated_weight_kg != null ? `~${req.estimated_weight_kg} kg` : null,
                                    req.recommended_vehicle_label
                                      ? `Vehicle: ${req.recommended_vehicle_label}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              </div>
                              <div className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-[#b45309] border border-[#e8d5b7]">
                                <Clock className="h-3.5 w-3.5" />
                                <span>{remaining}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                              <button
                                type="button"
                                disabled={busyMsg !== null}
                                onClick={() =>
                                  runAction("Accepting Pickup...", async () => {
                                    await b2cApi.acceptPickupRequest(req.lead_id, vendorId);
                                    setToastMsg(`Accepted Pickup #${req.booking_number}!`);
                                  })
                                }
                                className="bwm-touch-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#152922] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1f3b31] transition"
                              >
                                <CheckCircle2 className="h-4 w-4 text-[#4ade80]" />
                                <span>Accept Pickup</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyMsg !== null}
                                onClick={() =>
                                  runAction("Declining...", async () => {
                                    await b2cApi.rejectPickupRequest(
                                      req.lead_id,
                                      vendorId,
                                      "Busy with another pickup"
                                    );
                                    setToastMsg("Request declined & passed to next nearby partner.");
                                  })
                                }
                                className="bwm-touch-btn flex items-center justify-center gap-1.5 rounded-xl border border-[#e6dfd3] bg-white px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 transition"
                              >
                                <XCircle className="h-4 w-4" />
                                <span>Decline</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </section>
                </div>

                {/* Right 6-col: Active Assigned Pickups & Physical Inspection */}
                <div className="lg:col-span-6 space-y-5">
                  <section className="space-y-3">
                    <h2 className="text-xs font-bold tracking-wider text-[#152922] uppercase flex items-center justify-between">
                      <span>Active Assigned Pickups ({workspace.active_jobs?.length || 0})</span>
                      <span className="text-[10px] font-semibold text-[#54665f] hidden sm:inline">
                        Doorstep Scale &amp; QC
                      </span>
                    </h2>

                    {(workspace.active_jobs?.length || 0) === 0 ? (
                      <div className="rounded-2xl border border-[#e6dfd3] bg-white p-6 text-center shadow-xs">
                        <div className="w-10 h-10 rounded-full bg-[#eaf6ef] text-[#15803d] flex items-center justify-center mx-auto mb-2.5">
                          <CheckCircle2 size={18} />
                        </div>
                        <div className="font-bold text-xs text-[#152922]">
                          No Active Pickup in Progress
                        </div>
                        <p className="mt-1 text-[11px] text-[#54665f] max-w-sm mx-auto leading-relaxed">
                          Accept an incoming dispatch request to start driver routing, doorstep OTP verification, and physical scale weighing.
                        </p>
                      </div>
                    ) : (
                      (workspace.active_jobs || []).map(renderActiveJobCard)
                    )}
                  </section>
                </div>
              </div>
            )}

            {/* TAB 2: REGISTERED VEHICLES & DRIVER CAPACITY */}
            {activeTab === "fleet" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#152922]">
                    Registered Vehicles &amp; Capacity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddVehicle((s) => !s)}
                    className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Vehicle</span>
                  </button>
                </div>

                {showAddVehicle && (
                  <div className="space-y-3 rounded-2xl border border-[#e6dfd3] bg-white p-4">
                    <h3 className="text-sm font-bold text-[#152922]">Register Pickup Vehicle</h3>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <select
                        value={vehType}
                        onChange={(e) => {
                          const t = e.target.value;
                          setVehType(t);
                          const spec = workspace.vehicle_catalog?.[t];
                          if (spec) {
                            setVehPayload(String(spec.default_max_payload_kg));
                            setVehVol(String(spec.default_volume_liters));
                          }
                        }}
                        className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                      >
                        {Object.entries(workspace.vehicle_catalog || {}).map(([key, spec]) => (
                          <option key={key} value={key}>
                            {spec.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={vehName}
                        onChange={(e) => setVehName(e.target.value)}
                        placeholder="Vehicle Name (e.g. Tata Ace CNG)"
                        className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={vehReg}
                        onChange={(e) => setVehReg(e.target.value)}
                        placeholder="Reg No. (e.g. MH-03-XY-1234)"
                        className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={vehPayload}
                          onChange={(e) => setVehPayload(e.target.value)}
                          placeholder="Max kg"
                          className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                        />
                        <input
                          type="number"
                          value={vehVol}
                          onChange={(e) => setVehVol(e.target.value)}
                          placeholder="Volume L"
                          className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        value={vehDriver}
                        onChange={(e) => setVehDriver(e.target.value)}
                        placeholder="Assigned Driver Name"
                        className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={vehDriverPhone}
                        onChange={(e) => setVehDriverPhone(e.target.value)}
                        placeholder="Driver Phone"
                        className="min-h-[44px] rounded-xl border border-[#dfd6c7] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs font-medium text-[#54665f]">Supported Categories:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES", "COOLING", "BATTERY"].map(
                          (cat) => {
                            const selected = vehCats.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() =>
                                  setVehCats((prev) =>
                                    prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
                                  )
                                }
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                  selected
                                    ? "bg-[#152922] text-white"
                                    : "border border-[#dfd6c7] bg-[#faf8f5] text-[#54665f]"
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[#54665f]">
                      <input
                        type="checkbox"
                        checked={noLargeAppliances}
                        onChange={(e) => setNoLargeAppliances(e.target.checked)}
                      />
                      Restrict large appliances (fridge/washing machine/AC)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddVehicleSubmit}
                      className="bwm-touch-btn w-full rounded-xl bg-[#b45309] py-2.5 text-sm font-bold text-white"
                    >
                      Save Vehicle Profile
                    </button>
                  </div>
                )}

                <div className="divide-y divide-[#efe9de] overflow-hidden rounded-2xl border border-[#e6dfd3] bg-white">
                  {workspace.vehicles.map((v) => (
                    <div key={v.id} className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="rounded-full bg-[#eef4f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#152922]">
                            {v.vehicle_type_label}
                          </span>
                          <h3 className="mt-1 text-base font-bold text-[#152922]">
                            {v.display_name}
                          </h3>
                          <p className="text-xs text-[#54665f]">
                            {v.registration_number || "No registration needed"} · Driver:{" "}
                            {v.assigned_driver_name || "Unassigned"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            runAction("Updating Driver Availability...", async () => {
                              await b2cApi.saveVendorVehicle(vendorId, {
                                vehicle_id: v.id,
                                vehicle_type: v.vehicle_type,
                                driver_available: !v.driver_available,
                              });
                            })
                          }
                          className={`bwm-touch-btn rounded-full px-3 py-1 text-xs font-bold ${
                            v.driver_available
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {v.driver_available ? "Driver Available" : "Driver Unavailable"}
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#faf8f5] p-3 text-xs">
                        <div>
                          <div className="text-[#54665f]">Payload Left</div>
                          <div className="font-bold text-[#152922]">
                            {v.remaining_payload_kg} / {v.max_payload_kg} kg
                          </div>
                        </div>
                        <div>
                          <div className="text-[#54665f]">Volume</div>
                          <div className="font-bold text-[#152922]">
                            {Math.round(v.usable_volume_liters)} L
                          </div>
                        </div>
                        <div>
                          <div className="text-[#54665f]">Cargo Box</div>
                          <div className="font-bold text-[#152922]">
                            {v.cargo_length_cm}×{v.cargo_width_cm}×{v.cargo_height_cm}cm
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 text-[11px] text-[#54665f]">
                        Categories: {(v.supported_categories || []).join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: EARNINGS & COMPLETED HISTORY */}
            {activeTab === "earnings" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="bwm-focal-panel p-5">
                    <div className="flex items-center gap-1.5 text-xs text-stone-300">
                      <IndianRupee className="h-3.5 w-3.5" />
                      <span>Completed Pickups Value</span>
                    </div>
                    <div className="mt-1 text-2xl font-bold">
                      ₹{workspace.wallet.total_settled_value.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5">
                    <div className="text-xs font-medium text-[#54665f]">Partner Wallet Balance</div>
                    <div className="mt-1 text-2xl font-bold text-[#152922]">
                      ₹{workspace.wallet.available_balance.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-5">
                  <h2 className="text-sm font-bold text-[#152922]">
                    Completed Pickups ({workspace.completed_jobs.length})
                  </h2>
                  {workspace.completed_jobs.length === 0 ? (
                    <p className="mt-2 text-xs text-[#54665f]">No completed B2C pickups yet.</p>
                  ) : (
                    <div className="mt-3 divide-y divide-[#efe9de]">
                      {workspace.completed_jobs.map((cj) => (
                        <div
                          key={cj.id}
                          className="flex items-center justify-between py-3 text-xs first:pt-0 last:pb-0"
                        >
                          <div>
                            <div className="font-bold text-[#152922]">
                              #{cj.booking_number} · {cj.stage_info?.label || cj.status}
                            </div>
                            <div className="text-[#54665f]">
                              {cj.scheduled_date} · Verified{" "}
                              {cj.dispatch_meta?.verified_weight_kg ?? "--"} kg
                            </div>
                          </div>
                          <div className="font-bold text-[#15803d]">
                            ₹{Number(cj.final_value ?? cj.estimated_value ?? 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: PROFILE, SERVICE SETTINGS & B2C DOCUMENTS */}
            {activeTab === "profile" && (
              <div className="space-y-4">
                <div className="space-y-3 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#15803d] uppercase">
                        B2C Partner Profile · {workspace.vendor.approval_status}
                      </div>
                      <h2 className="text-base font-bold text-[#152922]">
                        {workspace.vendor.display_name}
                      </h2>
                      <div className="text-xs text-[#54665f]">{workspace.vendor.legal_name}</div>
                    </div>
                    <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold text-[#166534]">
                      Performance {workspace.vendor.performance_score}%
                    </span>
                  </div>

                  <div className="border-t border-[#efe9de] pt-3 text-xs">
                    <div className="font-semibold text-[#152922]">Serviceable Pincodes</div>
                    <div className="mt-1 text-[#54665f]">
                      {(workspace.vendor.service_pincodes || []).join(" · ") || "Configured via hub"}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-[#152922]">Dispatch Radius &amp; Capacity</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#54665f]">
                        Service Radius (km)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={radiusInput}
                        onChange={(e) => setRadiusInput(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#dfd6c7] bg-[#faf8f5] px-3 py-2 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#54665f]">
                        Max Concurrent Jobs
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={capacityInput}
                        onChange={(e) => setCapacityInput(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#dfd6c7] bg-[#faf8f5] px-3 py-2 text-sm font-bold"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyMsg !== null}
                    onClick={() =>
                      runAction("Updating Dispatch Settings...", async () => {
                        await b2cApi.updateVendorSettings(vendorId, {
                          service_radius_km: Number(radiusInput) || 10,
                          capacity: Number(capacityInput) || 5,
                        });
                        setToastMsg("Service radius and job capacity updated.");
                      })
                    }
                    className="bwm-touch-btn w-full rounded-xl bg-[#152922] px-4 py-2.5 text-xs font-bold text-[#4ade80]"
                  >
                    Save Dispatch Settings
                  </button>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#152922]">
                    <FileCheck2 className="h-4 w-4 text-[#15803d]" />
                    <span>B2C Partner Documents &amp; Drivers</span>
                  </div>
                  <div className="divide-y divide-[#efe9de]">
                    {[
                      { label: "Aadhaar / Govt Photo ID", status: "Verified" },
                      { label: "PAN Card", status: "Verified" },
                      { label: "Bank Proof / UPI Settlement", status: "Verified" },
                      { label: "Local Trade / Vehicle RC", status: "Active" },
                    ].map((doc) => (
                      <div
                        key={doc.label}
                        className="flex items-center justify-between py-2.5 text-xs first:pt-0 last:pb-0"
                      >
                        <span className="font-medium text-[#152922]">{doc.label}</span>
                        <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  {workspace.drivers.length > 0 && (
                    <div className="border-t border-[#efe9de] pt-3">
                      <div className="mb-1.5 text-xs font-bold text-[#152922]">Registered Drivers</div>
                      <div className="divide-y divide-[#efe9de]">
                        {workspace.drivers.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between py-2 text-xs first:pt-0 last:pb-0"
                          >
                            <span className="font-semibold text-[#152922]">{d.name}</span>
                            <span className="text-[#54665f]">
                              {d.masked_phone} · {d.availability_status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 pt-2 text-[11px] font-medium text-[#54665f]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#15803d]" />
                    <span>BWM by R-Cube (R3) B2C Doorstep Operations</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </BwmAppShell>
  );
}
