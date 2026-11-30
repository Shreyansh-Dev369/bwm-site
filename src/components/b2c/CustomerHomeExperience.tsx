"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  History,
  Home,
  Layers,
  MapPin,
  Minus,
  Plus,
  Recycle,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import {
  b2cApi,
  B2CBooking,
  B2CCategorySummary,
  B2CMaterialItem,
  CustomerSettlementHistory,
  PickupEstimateSummary,
} from "@/lib/b2c-api";
import { useBwmRealtime } from "@/lib/use-bwm-realtime";
import { PhotoAndCatalogSelector, SelectedPickupItem } from "./PhotoAndCatalogSelector";
import { PickupTrackingCard } from "./PickupTrackingCard";
import { BwmAppShell, BwmNavItem } from "./BwmAppShell";
import {
  EmptyStateIllustration,
  MaterialCategorySpotIllustration,
} from "@/components/bwm-illustrations";
import "./bwm-b2c.css";

type CustomerTab = "home" | "sell" | "pickups" | "wallet" | "profile";

interface PickupAddressState {
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

const DEFAULT_CUSTOMER = {
  id: "USR_AARAV_1001",
  name: "Aarav Mehta",
  phone: "+91 98200 12345",
  email: "aarav@bwm.local",
};

const DEFAULT_ADDRESS: PickupAddressState = {
  label: "Home • Powai",
  line1: "Flat 402, Green Meadows, Crescent Rd",
  city: "Mumbai",
  state: "Maharashtra",
  pincode: "400072",
  lat: 19.1197,
  lng: 72.9051,
};

const FALLBACK_CATEGORIES: B2CCategorySummary[] = [
  { category_key: "EWASTE", category_label: "E-Waste & Tech", items_count: 2 },
  { category_key: "METAL", category_label: "Metals & Copper", items_count: 2 },
  { category_key: "PAPER", category_label: "Paper & Cartons", items_count: 1 },
  { category_key: "PLASTIC", category_label: "HDPE & Plastics", items_count: 1 },
  { category_key: "APPLIANCES", category_label: "Home Appliances", items_count: 1 },
];

const FALLBACK_ITEMS: B2CMaterialItem[] = [
  {
    material_code: "LAPTOP_USED",
    category_key: "EWASTE",
    category_label: "E-Waste & Tech",
    display_name: "Old Laptop / Notebook",
    description: "Working or non-working laptops, ultrabooks & chargers",
    unit_label: "unit",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 2.2,
    min_weight_kg: 1.2,
    max_weight_kg: 3.5,
    volume_liters: 4,
    min_vehicle_type: "TWO_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 300,
    indicative_rate_max: 450,
    rate_unit: "unit",
    popular_rank: 1,
  },
  {
    material_code: "SMARTPHONE_OLD",
    category_key: "EWASTE",
    category_label: "E-Waste & Tech",
    display_name: "Smartphones & Tablets",
    description: "Used phones, tablets & small personal electronics",
    unit_label: "unit",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 0.25,
    min_weight_kg: 0.15,
    max_weight_kg: 0.6,
    volume_liters: 1,
    min_vehicle_type: "TWO_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 90,
    indicative_rate_max: 160,
    rate_unit: "unit",
    popular_rank: 2,
  },
  {
    material_code: "COPPER_WIRE",
    category_key: "METAL",
    category_label: "Metals & Copper",
    display_name: "Copper Wire & Cables",
    description: "Insulated or bare household copper wiring & coils",
    unit_label: "kg",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 1,
    min_weight_kg: 0.5,
    max_weight_kg: 50,
    volume_liters: 2,
    min_vehicle_type: "TWO_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 380,
    indicative_rate_max: 440,
    rate_unit: "kg",
    popular_rank: 3,
  },
  {
    material_code: "ALUMINIUM_SCRAP",
    category_key: "METAL",
    category_label: "Metals & Copper",
    display_name: "Aluminium Utensils & Frames",
    description: "Clean aluminium scrap, frames & cookware",
    unit_label: "kg",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 1,
    min_weight_kg: 0.5,
    max_weight_kg: 60,
    volume_liters: 4,
    min_vehicle_type: "THREE_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 145,
    indicative_rate_max: 175,
    rate_unit: "kg",
    popular_rank: 4,
  },
  {
    material_code: "CARDBOARD_MIX",
    category_key: "PAPER",
    category_label: "Paper & Cartons",
    display_name: "Cardboard Cartons & Books",
    description: "Dry corrugated shipping boxes, newspapers & old books",
    unit_label: "kg",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 1,
    min_weight_kg: 1,
    max_weight_kg: 100,
    volume_liters: 6,
    min_vehicle_type: "TWO_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 12,
    indicative_rate_max: 16,
    rate_unit: "kg",
    popular_rank: 5,
  },
  {
    material_code: "PLASTIC_HDPE",
    category_key: "PLASTIC",
    category_label: "HDPE & Plastics",
    display_name: "Rigid Plastic & Bottles",
    description: "Sorted HDPE bottles, crates & household containers",
    unit_label: "kg",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 1,
    min_weight_kg: 1,
    max_weight_kg: 60,
    volume_liters: 8,
    min_vehicle_type: "TWO_WHEELER",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 22,
    indicative_rate_max: 30,
    rate_unit: "kg",
    popular_rank: 6,
  },
  {
    material_code: "AC_APPLIANCE",
    category_key: "APPLIANCES",
    category_label: "Home Appliances",
    display_name: "Split AC / Refrigerator",
    description: "Large household cooling & laundry appliances",
    unit_label: "unit",
    condition_options: ["GOOD", "FAIR", "SCRAP"],
    avg_weight_kg: 38,
    min_weight_kg: 22,
    max_weight_kg: 75,
    volume_liters: 180,
    min_vehicle_type: "MINI_TRUCK",
    is_available_b2c: true,
    specialist_only: false,
    indicative_rate_min: 1400,
    indicative_rate_max: 2400,
    rate_unit: "unit",
    popular_rank: 7,
  },
];

export function CustomerHomeExperience({ initialTab }: { initialTab?: CustomerTab } = {}) {
  const [activeTab, setActiveTab] = useState<CustomerTab>(() => {
    if (initialTab) return initialTab;
    if (typeof window !== "undefined") {
      try {
        const p = new URLSearchParams(window.location.search).get("tab");
        if (p === "home" || p === "sell" || p === "pickups" || p === "wallet" || p === "profile") {
          return p as CustomerTab;
        }
      } catch {}
    }
    return "home";
  });
  const [sellEntryMode, setSellEntryMode] = useState<"camera" | "browse">("camera");
  const [sellInitialCategory, setSellInitialCategory] = useState<string>("ALL");
  const [receiptBooking, setReceiptBooking] = useState<B2CBooking | null>(null);
  const [backendOfflinePreview, setBackendOfflinePreview] = useState(false);

  // Core data initialized with high-fidelity fallback catalog and updated from backend
  const [categories, setCategories] = useState<B2CCategorySummary[]>(FALLBACK_CATEGORIES);
  const [catalogItems, setCatalogItems] = useState<B2CMaterialItem[]>(FALLBACK_ITEMS);
  const [popularItems, setPopularItems] = useState<B2CMaterialItem[]>(FALLBACK_ITEMS);
  const [restrictedItems, setRestrictedItems] = useState<B2CMaterialItem[]>([]);
  const [bookings, setBookings] = useState<B2CBooking[]>([]);
  const [settlements, setSettlements] = useState<CustomerSettlementHistory | null>(null);
  const [notifications, setNotifications] = useState<
    Array<{ id: string; title: string; body: string; created_at: string }>
  >([]);

  // Location & serviceability state
  const [address, setAddress] = useState<PickupAddressState>(DEFAULT_ADDRESS);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [serviceability, setServiceability] = useState<{
    serviceable: boolean;
    count: number;
    eta: number | null;
  } | null>(null);

  // Selected items, pickup estimation & checkout
  const [selectedItems, setSelectedItems] = useState<SelectedPickupItem[]>([]);
  const [aiExecutionId, setAiExecutionId] = useState<string | undefined>(undefined);
  const [estimate, setEstimate] = useState<PickupEstimateSummary | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [pickupMode, setPickupMode] = useState<"IMMEDIATE_PICKUP" | "SCHEDULED_SLOT">(
    "IMMEDIATE_PICKUP"
  );
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  });
  const [scheduledSlot, setScheduledSlot] = useState("Instant Pickup (Within 30 mins)");
  const [submittingPickup, setSubmittingPickup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showNotifs, setShowNotifs] = useState(false);

  const loadAllCustomerData = useCallback(async () => {
    try {
      const [catRes, bRes, finRes, addrRes, notifRes] = await Promise.all([
        b2cApi.getCatalogueItems(),
        b2cApi.getCustomerBookings(DEFAULT_CUSTOMER.id),
        b2cApi.getCustomerSettlements(DEFAULT_CUSTOMER.id),
        b2cApi.getSavedAddresses(DEFAULT_CUSTOMER.id).catch(() => null),
        b2cApi.getNotifications(DEFAULT_CUSTOMER.id).catch(() => null),
      ]);

      setCategories(catRes.categories || []);
      setCatalogItems(catRes.items || []);
      setPopularItems(catRes.popular_items || []);
      setRestrictedItems(catRes.restricted_items || []);
      setBookings(bRes.bookings || []);
      setSettlements(finRes);
      setBackendOfflinePreview(false);
      setErrorMessage(null);

      if (addrRes?.addresses?.length) {
        const def = addrRes.addresses.find((a) => a.is_default) || addrRes.addresses[0];
        setAddress({
          label: def.label,
          line1: def.line1,
          city: def.city,
          state: def.state,
          pincode: def.pincode,
          lat: def.lat || 19.1197,
          lng: def.lng || 72.9051,
        });
      }
      if (notifRes?.notifications) {
        setNotifications(notifRes.notifications);
      }
    } catch {
      setBackendOfflinePreview(true);
      setCategories((prev) => (prev.length > 0 ? prev : FALLBACK_CATEGORIES));
      setCatalogItems((prev) => (prev.length > 0 ? prev : FALLBACK_ITEMS));
      setPopularItems((prev) => (prev.length > 0 ? prev : FALLBACK_ITEMS));
      setErrorMessage(
        "Live backend API is currently offline — showing reference material catalogue preview. Start the FastAPI backend to submit live pickups."
      );
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAllCustomerData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAllCustomerData]);

  // Consume deep-link ?tab=... and homepage multi-item pickup basket from sessionStorage
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get("tab");
        if (
          tabParam === "home" ||
          tabParam === "sell" ||
          tabParam === "pickups" ||
          tabParam === "wallet" ||
          tabParam === "profile"
        ) {
          setActiveTab(tabParam);
        }

        const raw = window.sessionStorage.getItem("bwm_prefill_items");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const stamp = Date.now();
            const prefilled: SelectedPickupItem[] = parsed
              .filter((x) => x && typeof x.product_name === "string")
              .map((x, idx) => ({
                id: `PRE_${stamp}_${idx}`,
                material_code: String(x.material_code || `ITEM_${idx}`),
                category_key: String(x.category_key || "EWASTE"),
                category_label: String(x.category_label || "Scrap & E-Waste"),
                product_name: String(x.product_name),
                quantity: Math.max(1, Number(x.quantity) || 1),
                condition: "GOOD",
                unit_label: String(x.unit_label || "unit"),
                indicative_rate_min:
                  typeof x.indicative_rate_min === "number" ? x.indicative_rate_min : null,
                indicative_rate_max:
                  typeof x.indicative_rate_max === "number" ? x.indicative_rate_max : null,
              }));
            if (prefilled.length > 0) {
              setSelectedItems(prefilled);
              setSellEntryMode("browse");
              setActiveTab("sell");
              setStatusMessage(
                `Loaded ${prefilled.length} item group(s) from your homepage estimate. Review & confirm pickup.`
              );
            }
          }
          window.sessionStorage.removeItem("bwm_prefill_items");
        }
      } catch {
        // Ignore malformed URL or storage state
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  // Check real serviceability whenever address changes
  useEffect(() => {
    b2cApi
      .checkServiceability(address.pincode, address.lat, address.lng)
      .then((res) =>
        setServiceability({
          serviceable: res.serviceable,
          count: res.available_vendors_count,
          eta: res.estimated_arrival_minutes,
        })
      )
      .catch(() => setServiceability(null));
  }, [address.pincode, address.lat, address.lng]);

  // Live Pickup Estimation whenever selected items or location change
  useEffect(() => {
    if (selectedItems.length === 0) return;
    let cancelled = false;
    const tId = setTimeout(() => {
      if (!cancelled) setEstimating(true);
    }, 0);
    b2cApi
      .estimatePickup({
        items: selectedItems.map((it) => ({
          material_code: it.material_code,
          category_key: it.category_key,
          label: it.product_name,
          quantity: it.quantity,
          condition: it.condition,
        })),
        pincode: address.pincode,
        lat: address.lat,
        lng: address.lng,
      })
      .then((res) => {
        if (!cancelled) setEstimate(res.estimate);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setEstimating(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(tId);
    };
  }, [selectedItems, address.pincode, address.lat, address.lng]);

  const activeEstimate = selectedItems.length > 0 ? estimate : null;

  const activeBookings = useMemo(
    () =>
      bookings.filter(
        (b) => !["COMPLETED", "CLOSED", "CANCELLED", "FAILED"].includes(b.status)
      ),
    [bookings]
  );

  const pastBookings = useMemo(
    () =>
      bookings.filter((b) =>
        ["COMPLETED", "CLOSED", "CANCELLED", "FAILED"].includes(b.status)
      ),
    [bookings]
  );

  // Derive recently used catalog items dynamically from real past bookings
  const recentItems = useMemo(() => {
    const names = new Set<string>();
    bookings.slice(0, 6).forEach((b) =>
      b.items.forEach((it) => names.add(it.product_name.toLowerCase()))
    );
    return catalogItems.filter((c) => names.has(c.display_name.toLowerCase())).slice(0, 4);
  }, [bookings, catalogItems]);

  // Real-time WebSocket updates + resilient polling fallback when an active pickup exists
  const primaryActive = activeBookings[0];
  const { wsConnected } = useBwmRealtime({
    role: "CUSTOMER",
    entityId: DEFAULT_CUSTOMER.id,
    bookingId: primaryActive?.id,
    enabled: true,
    pollIntervalMs: activeBookings.length > 0 ? 4500 : 15000,
    onEvent: () => {
      loadAllCustomerData();
    },
    onPoll: () => {
      if (activeBookings.length > 0) loadAllCustomerData();
    },
  });

  const handleConfirmPickupRequest = async () => {
    if (selectedItems.length === 0) return;
    setSubmittingPickup(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const payload = {
        customer_id: DEFAULT_CUSTOMER.id,
        customer_name: DEFAULT_CUSTOMER.name,
        customer_phone: DEFAULT_CUSTOMER.phone,
        customer_email: DEFAULT_CUSTOMER.email,
        customer_type: "INDIVIDUAL",
        commercial_model: "BWM_PURCHASE",
        pickup_mode: pickupMode === "IMMEDIATE_PICKUP" ? "IMMEDIATE" : "SCHEDULED",
        auto_dispatch: true,
        ai_execution_id: aiExecutionId,
        scheduled_date: scheduledDate,
        scheduled_slot:
          pickupMode === "IMMEDIATE_PICKUP" ? "Instant Pickup" : scheduledSlot,
        pickup_address: {
          label: address.label,
          line1: address.line1,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          lat: address.lat,
          lng: address.lng,
          contact_name: DEFAULT_CUSTOMER.name,
          contact_phone: DEFAULT_CUSTOMER.phone,
        },
        items: selectedItems.map((it) => {
          const midRate =
            it.indicative_rate_min != null && it.indicative_rate_max != null
              ? (it.indicative_rate_min + it.indicative_rate_max) / 2
              : 0;
          return {
            category_id: it.category_key,
            category_name: it.category_label,
            product_name: it.product_name,
            variant_name: it.unit_label,
            material_code: it.material_code,
            ai_detected: Boolean(it.ai_detected),
            declared_quantity: it.quantity,
            declared_condition: it.condition,
            estimated_unit_price: midRate,
            estimated_total_price: Number((midRate * it.quantity).toFixed(2)),
          };
        }),
      };

      const res = await b2cApi.createPickup(payload);
      setSelectedItems([]);
      setEstimate(null);
      setAiExecutionId(undefined);
      setStatusMessage(
        `Pickup #${res.booking.booking_number} confirmed! Arrival OTP: ${res.booking.arrival_otp}`
      );
      setActiveTab("home");
      await loadAllCustomerData();
    } catch (e: unknown) {
      setErrorMessage(
        e instanceof Error ? e.message : "Failed to schedule pickup. Please review items & location."
      );
    } finally {
      setSubmittingPickup(false);
    }
  };

  const quickOpenSell = (
    entryMode: "camera" | "browse",
    preselectItem?: B2CMaterialItem,
    categoryFilter = "ALL"
  ) => {
    setSellEntryMode(entryMode);
    setSellInitialCategory(categoryFilter);
    if (preselectItem) {
      setSelectedItems((prev) => {
        const exists = prev.find((p) => p.material_code === preselectItem.material_code);
        if (exists) {
          return prev.map((p) =>
            p.material_code === preselectItem.material_code ? { ...p, quantity: p.quantity + 1 } : p
          );
        }
        return [
          ...prev,
          {
            id: `SEL_${preselectItem.material_code}_${Date.now()}`,
            material_code: preselectItem.material_code,
            category_key: preselectItem.category_key,
            category_label: preselectItem.category_label,
            product_name: preselectItem.display_name,
            quantity: 1,
            condition: preselectItem.condition_options?.[0] || "GOOD",
            unit_label: preselectItem.unit_label,
            indicative_rate_min: preselectItem.indicative_rate_min ?? null,
            indicative_rate_max: preselectItem.indicative_rate_max ?? null,
            rate_unit: preselectItem.rate_unit,
          },
        ];
      });
    }
    setActiveTab("sell");
  };

  const navItems: Array<BwmNavItem<CustomerTab>> = [
    { id: "home", label: "Home", icon: Home },
    { id: "sell", label: "Sell", icon: Camera, badge: selectedItems.length || undefined },
    { id: "pickups", label: "Pickups", icon: History, badge: activeBookings.length || undefined },
    { id: "wallet", label: "Wallet", icon: Wallet },
    { id: "profile", label: "Profile", icon: UserRound },
  ];

  const headerContent = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href="/"
          title="Back to BWM Home"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#152922] text-[#4ade80]"
        >
          <Recycle className="h-4.5 w-4.5" />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-serif text-[15px] font-bold tracking-tight text-[#152922]">
              BWM · R-Cube
            </span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                backendOfflinePreview
                  ? "bg-amber-500"
                  : wsConnected
                  ? "bg-emerald-600"
                  : "bg-amber-500"
              }`}
              title={
                backendOfflinePreview
                  ? "Reference Preview (Backend Offline)"
                  : wsConnected
                  ? "Live WebSocket Connected"
                  : "Auto-refresh Sync"
              }
            />
          </div>
          <button
            type="button"
            onClick={() => setShowLocationModal(true)}
            className="flex max-w-[190px] items-center gap-1 truncate text-left text-xs text-[#54665f] hover:text-[#152922] sm:max-w-xs"
          >
            <MapPin className="h-3 w-3 shrink-0 text-[#b45309]" />
            <span className="truncate">
              {address.label} · {address.pincode}
            </span>
            <span className="shrink-0 font-semibold text-[#152922] underline">Edit</span>
          </button>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href="/dashboard/vendor/b2c"
          className="hidden min-h-[38px] items-center rounded-full border border-[#e6dfd3] bg-white px-3 text-xs font-semibold text-[#152922] hover:bg-[#eef4f1] sm:inline-flex"
        >
          Partner App
        </Link>
        <button
          type="button"
          onClick={() => setShowNotifs((s) => !s)}
          aria-label="Notifications"
          className="bwm-touch-btn relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e6dfd3] bg-white text-[#152922]"
        >
          <Bell className="h-4 w-4" />
          {notifications.length > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#b45309]" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <BwmAppShell
      header={headerContent}
      headerVariant="light"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      accent="emerald"
    >
      <div className="space-y-5">
        {showNotifs && (
          <div className="rounded-2xl border border-[#e6dfd3] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-[#152922]">
              <span>Recent Pickup Updates</span>
              <button
                type="button"
                onClick={() => setShowNotifs(false)}
                className="text-[#54665f] underline"
              >
                Close
              </button>
            </div>
            <div className="mt-2.5 divide-y divide-[#efe9de]">
              {notifications.length === 0 ? (
                <p className="py-2 text-xs text-[#54665f]">No notifications yet.</p>
              ) : (
                notifications.slice(0, 5).map((n) => (
                  <div key={n.id} className="py-2 text-xs">
                    <div className="font-semibold text-[#152922]">{n.title}</div>
                    <div className="text-[#54665f]">{n.body}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#eef4f1] px-4 py-3 text-xs font-medium text-[#152922]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803d]" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl bg-[#fef6ee] px-4 py-3 text-xs text-[#7c3f11]">
            {errorMessage}
          </div>
        )}

        {/* TAB 1: CUSTOMER HOME */}
        {activeTab === "home" && (
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
            {/* Left 8-col: Main Operational Flow & Discovery */}
            <div className="lg:col-span-8 space-y-6">
              {/* Active Pickup Spotlight */}
              {primaryActive &&
                (["NO_VENDOR_AVAILABLE", "ARRIVED", "PRICE_SUBMITTED"].includes(
                  primaryActive.status
                ) ? (
                  <section className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h2 className="text-xs font-bold tracking-wider text-[#b45309] uppercase">
                        Action Needed · Doorstep Pickup
                      </h2>
                      {activeBookings.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("pickups")}
                          className="text-xs font-semibold text-[#152922] underline shrink-0"
                        >
                          View all {activeBookings.length} active
                        </button>
                      )}
                    </div>
                    <PickupTrackingCard
                      booking={primaryActive}
                      customerName={DEFAULT_CUSTOMER.name}
                      onRefresh={loadAllCustomerData}
                    />
                  </section>
                ) : (
                  <section className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#d5e2da] bg-[#eef4f1] px-3.5 py-2.5 sm:px-4 sm:py-3">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#152922] text-[#4ade80]">
                        <Truck className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#152922]">
                            #{primaryActive.booking_number}
                          </span>
                          <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                            {primaryActive.stage_info?.label ||
                              primaryActive.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-[#54665f] sm:text-xs">
                          {primaryActive.scheduled_slot || "Instant Pickup"} · PIN{" "}
                          {primaryActive.pincode || primaryActive.pickup_address?.pincode || "—"}
                          {activeBookings.length > 1
                            ? ` (+${activeBookings.length - 1} more)`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("pickups")}
                      className="bwm-touch-btn inline-flex shrink-0 items-center gap-1 rounded-full bg-[#152922] px-3 py-2 text-xs font-bold text-[#4ade80] transition hover:bg-[#1f3b31]"
                    >
                      <span>Track</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </section>
                ))}

              {/* Primary Focal Hero Panel */}
              <section className="bwm-focal-panel overflow-hidden p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/90">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#4ade80]" />
                    <span>
                      {address.city} · PIN {address.pincode}
                    </span>
                  </span>
                  {serviceability && (
                    <span className="rounded-full bg-white/10 px-2.5 py-1 font-medium text-white">
                      {serviceability.serviceable
                        ? `${serviceability.count} partner${serviceability.count === 1 ? "" : "s"} nearby${
                            serviceability.eta ? ` · ~${serviceability.eta} min` : ""
                          }`
                        : "Checking availability"}
                    </span>
                  )}
                </div>

                <h1
                  className="mt-4 text-2xl leading-tight font-bold tracking-tight sm:text-3xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Give your old materials a <span className="italic text-[#4ade80]">new purpose.</span>
                </h1>
                <p className="mt-2 max-w-xl text-xs leading-relaxed text-stone-200 sm:text-sm">
                  Snap photos or browse categories for an indicative estimate. A matched B2C partner
                  weighs items in person at your doorstep before final valuation and settlement.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => quickOpenSell("camera")}
                    className="bwm-touch-btn flex items-center justify-center gap-2 rounded-xl bg-[#4ade80] px-5 py-3 text-sm font-bold text-[#152922] transition hover:bg-[#b9dc67]"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Photograph Items</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickOpenSell("browse")}
                    className="bwm-touch-btn flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#152922] transition hover:bg-stone-100"
                  >
                    <Layers className="h-4 w-4" />
                    <span>Browse Material Catalogue</span>
                  </button>
                </div>
              </section>

              {/* Tap-to-Browse Categories */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#152922]">Browse by Category</h2>
                  <span className="text-[11px] font-medium text-[#54665f]">R-Cube (R3) Accepted</span>
                </div>
                <div className="bwm-no-scrollbar flex gap-2.5 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
                  {categories.map((cat) => (
                    <button
                      key={cat.category_key}
                      type="button"
                      onClick={() => quickOpenSell("browse", undefined, cat.category_key)}
                      className="bwm-touch-btn flex shrink-0 items-center gap-2 rounded-2xl border border-[#e6dfd3] bg-white px-3 py-2 text-left transition hover:border-[#152922]/30 hover:bg-[#f5faf6] md:shrink"
                    >
                      <MaterialCategorySpotIllustration categoryKey={cat.category_key} size={30} />
                      <div className="min-w-0">
                        <div className="whitespace-nowrap text-xs leading-snug font-bold text-[#152922] md:whitespace-normal">
                          {cat.category_label}
                        </div>
                        <div className="text-[11px] text-[#54665f]">{cat.items_count} item(s)</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Popular Recyclables */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#152922]">Popular Items Accepted</h2>
                  <button
                    type="button"
                    onClick={() => quickOpenSell("browse")}
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#15803d]"
                  >
                    <span>Full Catalogue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {popularItems.slice(0, 8).map((item) => (
                    <button
                      key={item.material_code}
                      type="button"
                      onClick={() => quickOpenSell("browse", item)}
                      className="bwm-touch-btn flex flex-col justify-between rounded-2xl border border-[#e6dfd3] bg-white p-3.5 text-left transition hover:border-[#152922]/30 hover:bg-[#f5faf6]"
                    >
                      <div>
                        <span className="text-[10px] font-bold tracking-wide text-[#b45309] uppercase">
                          {item.category_label}
                        </span>
                        <div className="mt-1 text-sm font-bold text-[#152922]">
                          {item.display_name}
                        </div>
                      </div>
                      <div className="mt-2.5 text-xs font-semibold text-[#15803d]">
                        {item.indicative_rate_min != null && item.indicative_rate_max != null
                          ? `~₹${item.indicative_rate_min}–${item.indicative_rate_max}/${item.rate_unit}`
                          : "Doorstep quote"}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Transparent Valuation Explainer - Editorial 3-Step Physical Inspection Card */}
              <section className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-[#152922]">Physical Doorstep Valuation Standard</h2>
                  <span className="text-[11px] font-semibold text-[#15803d] bg-[#eaf6ef] px-2.5 py-0.5 rounded-full">
                    CPCB Calibrated Scales
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#faf8f5] border border-[#f0eae1]">
                    <div className="w-7 h-7 rounded-lg bg-[#eef4f1] text-[#15803d] font-bold text-xs flex items-center justify-center mb-2">
                      01
                    </div>
                    <div className="font-bold text-xs text-[#152922]">Digital Tare Zeroing</div>
                    <p className="text-[11px] text-[#54665f] mt-1 leading-relaxed">
                      Partner zeroes the calibrated digital scale in front of you. Tare weight deducted.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#faf8f5] border border-[#f0eae1]">
                    <div className="w-7 h-7 rounded-lg bg-[#fef3c7] text-[#b45309] font-bold text-xs flex items-center justify-center mb-2">
                      02
                    </div>
                    <div className="font-bold text-xs text-[#152922]">Live Weight &amp; Purity</div>
                    <p className="text-[11px] text-[#54665f] mt-1 leading-relaxed">
                      Exact kilograms logged live on your screen. Rates locked to daily approved benchmark.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#faf8f5] border border-[#f0eae1]">
                    <div className="w-7 h-7 rounded-lg bg-[#e0f2fe] text-[#0369a1] font-bold text-xs flex items-center justify-center mb-2">
                      03
                    </div>
                    <div className="font-bold text-xs text-[#152922]">Instant UPI Cashout</div>
                    <p className="text-[11px] text-[#54665f] mt-1 leading-relaxed">
                      One-tap approval on your phone. Money sent directly to bank before partner leaves.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Right 4-col: Operational Widgets, Financial Ledger & Trust */}
            <div className="lg:col-span-4 space-y-5 mt-6 lg:mt-0">
              {/* Account & Serviceability Card */}
              <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#efe9de]">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-[#152922] text-[#4ade80] font-bold text-xs flex items-center justify-center">
                      AM
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#152922]">{DEFAULT_CUSTOMER.name}</div>
                      <div className="text-[10px] text-[#54665f]">{DEFAULT_CUSTOMER.phone}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#eaf6ef] text-[#15803d]">
                    Verified Individual
                  </span>
                </div>

                <div className="mt-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#54665f] flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#b45309]" /> Pickup Area
                    </span>
                    <span className="font-semibold text-[#152922]">{address.city} · {address.pincode}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#54665f] flex items-center gap-1.5">
                      <Truck size={13} className="text-[#15803d]" /> Fleet Availability
                    </span>
                    <span className="font-bold text-[#15803d]">
                      {serviceability?.serviceable ? `${serviceability.count} EV Vehicles Active` : "Online"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Financial Wallet Summary Strip */}
              <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#54665f] uppercase tracking-wider">
                    Settlement Ledger
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("wallet")}
                    className="text-xs font-bold text-[#15803d] hover:underline"
                  >
                    View Wallet →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-[#f0eae1]">
                    <div className="text-[10px] font-semibold text-[#54665f]">Total Settled</div>
                    <div className="text-lg font-black text-[#152922] mt-0.5">
                      ₹{(settlements?.total_settled_inr ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf8f5] border border-[#f0eae1]">
                    <div className="text-[10px] font-semibold text-[#54665f]">Pickups Done</div>
                    <div className="text-lg font-black text-[#152922] mt-0.5">
                      {settlements?.completed_pickups_count ?? pastBookings.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Environmental Circularity Card */}
              <div className="rounded-2xl border border-[#d5e2da] bg-gradient-to-br from-[#f0f8f3] to-[#e6f4ec] p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#166534] mb-2">
                  <ShieldCheck size={16} /> 100% Zero-Landfill Guarantee
                </div>
                <p className="text-xs text-[#355246] leading-relaxed">
                  Every gram of material handed over through BWM by R-Cube (R3) receives an official State Pollution Control Board Form-6 electronic manifest.
                </p>
                <div className="mt-3 pt-3 border-t border-[#d2e7db] flex items-center justify-between text-[11px] font-semibold text-[#166534]">
                  <span>Authorized Recycler</span>
                  <span>CPCB / MPCB Valid</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SELL / PHOTO AI + CATALOG + ESTIMATOR + REQUEST PICKUP */}
        {activeTab === "sell" && (
          <div className="space-y-5">
            <PhotoAndCatalogSelector
              categories={categories}
              itemsCatalog={catalogItems}
              popularItems={popularItems}
              restrictedItems={restrictedItems}
              recentItems={recentItems}
              pincode={address.pincode}
              selectedItems={selectedItems}
              onChangeSelectedItems={setSelectedItems}
              onAiExecutionLinked={setAiExecutionId}
              initialMode={sellEntryMode}
              initialCategory={sellInitialCategory}
              onModeChange={setSellEntryMode}
              onCategoryChange={setSellInitialCategory}
            />

            {/* Confirmed Items + Smart Pickup Estimation & Request Dispatch */}
            {selectedItems.length > 0 && (
              <section className="space-y-4 rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-6">
                <div className="flex items-center justify-between border-b border-[#efe9de] pb-3">
                  <h2 className="text-base font-bold text-[#152922]">
                    Confirm Items &amp; Estimate ({selectedItems.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedItems([])}
                    className="text-xs font-medium text-red-700 underline"
                  >
                    Clear All
                  </button>
                </div>

                <div className="divide-y divide-[#efe9de]">
                  {selectedItems.map((it) => (
                    <div
                      key={it.id}
                      className="flex flex-wrap items-center justify-between gap-2.5 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-[#152922]">
                            {it.product_name}
                          </span>
                          {it.ai_detected && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#eef4f1] px-2 py-0.5 text-[10px] font-semibold text-[#152922]">
                              <Sparkles className="h-2.5 w-2.5" /> AI
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-[#54665f]">
                          Condition:{" "}
                          <select
                            value={it.condition}
                            onChange={(e) =>
                              setSelectedItems((prev) =>
                                prev.map((p) =>
                                  p.id === it.id ? { ...p, condition: e.target.value } : p
                                )
                              )
                            }
                            className="rounded-lg border border-[#dfd6c7] bg-[#faf8f5] px-2 py-0.5 text-xs"
                          >
                            <option value="GOOD">Good</option>
                            <option value="FAIR">Fair</option>
                            <option value="SCRAP">Scrap / Non-working</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${it.product_name}`}
                          onClick={() =>
                            setSelectedItems((prev) =>
                              prev
                                .map((p) =>
                                  p.id === it.id ? { ...p, quantity: p.quantity - 1 } : p
                                )
                                .filter((p) => p.quantity > 0)
                            )
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#dfd6c7] bg-[#faf8f5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{it.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${it.product_name}`}
                          onClick={() =>
                            setSelectedItems((prev) =>
                              prev.map((p) =>
                                p.id === it.id ? { ...p, quantity: p.quantity + 1 } : p
                              )
                            )
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#dfd6c7] bg-[#faf8f5]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete item"
                          onClick={() =>
                            setSelectedItems((prev) => prev.filter((p) => p.id !== it.id))
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pickup Estimation Summary */}
                <div className="rounded-2xl bg-[#f4f7f4] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide text-[#152922] uppercase">
                      Pickup Estimate
                    </span>
                    {estimating && (
                      <span className="text-[11px] text-[#54665f]">Recalculating...</span>
                    )}
                  </div>

                  {activeEstimate && (
                    <div className="mt-3 space-y-3">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div>
                          <div className="text-[11px] text-[#54665f]">Approx. Weight</div>
                          <div className="text-sm font-bold text-[#152922]">
                            {activeEstimate.estimated_weight_kg_min}–
                            {activeEstimate.estimated_weight_kg_max} kg
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#54665f]">Vehicle Tier</div>
                          <div className="text-sm font-bold text-[#152922]">
                            {activeEstimate.recommended_vehicle_label}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#54665f]">Loading Time</div>
                          <div className="text-sm font-bold text-[#152922]">
                            ~{activeEstimate.estimated_loading_minutes} min
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#54665f]">Indicative Range</div>
                          <div className="text-sm font-bold text-[#15803d]">
                            {activeEstimate.indicative_value_min != null &&
                            activeEstimate.indicative_value_max != null
                              ? `₹${Math.round(activeEstimate.indicative_value_min)}–₹${Math.round(
                                  activeEstimate.indicative_value_max
                                )}`
                              : "Quoted on site"}
                          </div>
                        </div>
                      </div>

                      {activeEstimate.special_handling_requirements?.length > 0 && (
                        <div className="text-xs font-medium text-[#152922]">
                          Handling:{" "}
                          {activeEstimate.special_handling_requirements
                            .map((h) => h.replaceAll("_", " "))
                            .join(" · ")}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dfe8e0] pt-2.5 text-xs">
                        <span className="text-[#54665f]">
                          Pickup at: <strong className="text-[#152922]">{address.line1}</strong>
                        </span>
                        <span className="font-semibold text-[#152922]">
                          {activeEstimate.nearby_matching_vendors_count ?? 0} vehicle-matched
                          partner(s) online
                        </span>
                      </div>

                      <p className="text-[11px] leading-relaxed text-[#54665f]">
                        {activeEstimate.disclaimer}
                      </p>
                    </div>
                  )}
                </div>

                {/* Instant vs Scheduled Option */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPickupMode("IMMEDIATE_PICKUP")}
                    className={`bwm-touch-btn rounded-xl border p-3 text-left transition ${
                      pickupMode === "IMMEDIATE_PICKUP"
                        ? "border-[#152922] bg-[#152922] text-white"
                        : "border-[#e6dfd3] bg-[#faf8f5] text-[#152922]"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Truck className="h-4 w-4" />
                      <span>Instant Dispatch</span>
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">
                      Connect nearby matching partner now
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickupMode("SCHEDULED_SLOT")}
                    className={`bwm-touch-btn rounded-xl border p-3 text-left transition ${
                      pickupMode === "SCHEDULED_SLOT"
                        ? "border-[#152922] bg-[#152922] text-white"
                        : "border-[#e6dfd3] bg-[#faf8f5] text-[#152922]"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Clock className="h-4 w-4" />
                      <span>Schedule Later Slot</span>
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">Choose date &amp; time window</div>
                  </button>
                </div>

                {pickupMode === "SCHEDULED_SLOT" && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#dfd6c7] bg-[#faf8f5] px-3 py-2 text-sm"
                    />
                    <select
                      value={scheduledSlot}
                      onChange={(e) => setScheduledSlot(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#dfd6c7] bg-[#faf8f5] px-3 py-2 text-sm"
                    >
                      <option>09:00 AM – 11:00 AM</option>
                      <option>11:00 AM – 01:00 PM</option>
                      <option>02:00 PM – 04:00 PM</option>
                      <option>04:00 PM – 06:00 PM</option>
                    </select>
                  </div>
                )}

                <button
                  type="button"
                  disabled={submittingPickup}
                  onClick={handleConfirmPickupRequest}
                  className="bwm-touch-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#b45309] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#994507] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>
                    {submittingPickup
                      ? "Dispatching to Nearby Partners..."
                      : "Request Pickup Now"}
                  </span>
                </button>
              </section>
            )}
          </div>
        )}

        {/* TAB 3: ACTIVE & PAST PICKUPS (Redesigned Vertically Flowing Experience) */}
        {activeTab === "pickups" && (
          <div className="space-y-6">
            {activeBookings.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-base font-bold text-[#152922]">
                    Active Pickups ({activeBookings.length})
                  </h2>
                  <span className="text-xs text-[#54665f]">Live status</span>
                </div>
                <div className="space-y-3.5">
                  {activeBookings.map((bk) => (
                    <PickupTrackingCard
                      key={bk.id}
                      booking={bk}
                      customerName={DEFAULT_CUSTOMER.name}
                      onRefresh={loadAllCustomerData}
                      defaultExpanded={false}
                    />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#152922]">Pickup History</h2>
              {pastBookings.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-[#e6dfd3] bg-white p-6 text-center text-sm text-[#54665f]">
                  <EmptyStateIllustration variant="pickups" />
                  <div className="font-bold text-[#152922]">No completed or past pickups yet</div>
                  <p className="mx-auto max-w-xs text-xs">
                    Photograph old laptops, copper wire, paper, or appliances to book your first
                    doorstep pickup.
                  </p>
                  <button
                    type="button"
                    onClick={() => quickOpenSell("camera")}
                    className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#152922] px-4 py-2 text-xs font-bold text-[#4ade80]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Start First Pickup</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#efe9de] overflow-hidden rounded-2xl border border-[#e6dfd3] bg-white">
                  {pastBookings.map((bk) => (
                    <button
                      key={bk.id}
                      type="button"
                      onClick={() => setReceiptBooking(bk)}
                      className="bwm-touch-btn flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[#faf8f5]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#152922]">
                          <span>#{bk.booking_number}</span>
                          <span className="rounded-full bg-[#f4efe6] px-2 py-0.5 text-[11px] font-semibold text-[#54665f]">
                            {bk.stage_info?.label || bk.status}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#54665f]">
                          {bk.items.map((i) => `${i.declared_quantity}× ${i.product_name}`).join(", ")}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#54665f]">
                          {bk.scheduled_date} ·{" "}
                          {bk.dispatch_meta?.verified_weight_kg
                            ? `Verified ${bk.dispatch_meta.verified_weight_kg} kg`
                            : bk.assigned_vendor_name || "No partner"}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-bold text-[#15803d]">
                          {bk.final_value != null
                            ? `₹${bk.final_value.toLocaleString("en-IN")}`
                            : bk.status === "CANCELLED"
                            ? "Cancelled"
                            : `~₹${bk.estimated_value.toLocaleString("en-IN")}`}
                        </div>
                        <div className="text-[11px] font-semibold text-[#54665f]">
                          {bk.settlement_status || bk.payment_status} · Receipt →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 4: SETTLEMENTS & WALLET */}
        {activeTab === "wallet" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="bwm-focal-panel p-5">
                <div className="text-xs text-stone-300">Total Payouts Settled</div>
                <div className="mt-1 text-3xl font-bold">
                  ₹{(settlements?.total_settled_inr ?? 0).toLocaleString("en-IN")}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Verified scale settlements only</span>
                </div>
              </div>
              <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5">
                <div className="text-xs font-semibold text-[#54665f]">Pending Handover Settlement</div>
                <div className="mt-1 text-2xl font-bold text-[#152922]">
                  ₹{(settlements?.pending_settlement_inr ?? 0).toLocaleString("en-IN")}
                </div>
                <div className="mt-2 text-xs text-[#54665f]">
                  Released when collector confirms handover.
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6dfd3] bg-white p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#152922]">Settlement Ledger</h2>
              <div className="mt-3">
                {(settlements?.payouts || []).length === 0 ? (
                  <div className="space-y-2 py-4 text-center">
                    <EmptyStateIllustration variant="wallet" />
                    <p className="text-xs font-medium text-[#54665f]">
                      No settled payouts yet. Your verified doorstep settlements and digital
                      receipts will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#efe9de]">
                    {settlements?.payouts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between py-3 text-xs first:pt-0 last:pb-0"
                      >
                        <div>
                          <div className="font-semibold text-[#152922]">
                            Pickup #{p.booking_number}
                          </div>
                          <div className="text-[#54665f]">Ref: {p.reference}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-[#15803d]">
                            +₹{p.amount.toLocaleString("en-IN")}
                          </div>
                          <div className="font-semibold text-emerald-700">{p.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PROFILE & SUPPORT */}
        {activeTab === "profile" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#152922] text-[#4ade80]">
                  <UserRound className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-[#152922]">
                    {DEFAULT_CUSTOMER.name}
                  </h2>
                  <p className="truncate text-xs text-[#54665f]">
                    {DEFAULT_CUSTOMER.phone} · {DEFAULT_CUSTOMER.email}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe9de] pt-3.5 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[#152922]">Default Pickup Address</div>
                  <div className="mt-0.5 text-[#54665f]">
                    {address.line1}, {address.city}, {address.state} - {address.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(true)}
                  className="bwm-touch-btn rounded-xl border border-[#e6dfd3] bg-[#faf8f5] px-3.5 py-1.5 font-semibold text-[#152922]"
                >
                  Edit
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5 text-xs leading-relaxed text-[#54665f]">
              <h3 className="text-sm font-bold text-[#152922]">
                BWM · R-Cube (R3) Trust &amp; Safety Standards
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4">
                <li>Your personal phone number stays masked from pickup drivers.</li>
                <li>Share your 4-digit Arrival OTP only once the partner reaches your door.</li>
                <li>
                  Final weight and offer are agreed in person before handover — never committed from
                  a photo.
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/dashboard/vendor/b2c"
                  className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl bg-[#eef4f1] px-4 py-2 font-semibold text-[#152922]"
                >
                  <Truck className="h-4 w-4" />
                  <span>Open B2C Partner App</span>
                </Link>
                <Link
                  href="/"
                  className="bwm-touch-btn inline-flex items-center gap-1.5 rounded-xl border border-[#e6dfd3] bg-white px-4 py-2 font-semibold text-[#152922]"
                >
                  <Home className="h-4 w-4" />
                  <span>BWM Home</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Digital Pickup Receipt Modal */}
      {receiptBooking && (
        <div className="bwm-modal-backdrop" onClick={() => setReceiptBooking(null)}>
          <div className="bwm-modal-sheet max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-[#efe9de] pb-3">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[#15803d] uppercase">
                  BWM · R-Cube (R3) Digital Receipt
                </div>
                <h2 className="text-lg font-bold text-[#152922]">
                  Pickup #{receiptBooking.booking_number}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="bwm-touch-btn rounded-xl border border-[#e6dfd3] px-3 py-1.5 text-xs font-semibold text-[#152922]"
              >
                Close
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#54665f]">Status</span>
                <span className="font-bold text-[#152922]">
                  {receiptBooking.stage_info?.label || receiptBooking.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#54665f]">Scheduled</span>
                <span className="font-semibold text-[#152922]">
                  {receiptBooking.scheduled_date} · {receiptBooking.scheduled_slot}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#54665f]">Verified Weight</span>
                <span className="font-bold text-[#152922]">
                  {receiptBooking.dispatch_meta?.verified_weight_kg != null
                    ? `${receiptBooking.dispatch_meta.verified_weight_kg} kg`
                    : "Pending / Not weighed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#54665f]">Settlement Value</span>
                <span className="font-bold text-[#15803d]">
                  {receiptBooking.final_value != null
                    ? `₹${receiptBooking.final_value.toLocaleString("en-IN")}`
                    : `~₹${receiptBooking.estimated_value.toLocaleString("en-IN")} (Indicative)`}
                </span>
              </div>
              <div className="rounded-xl bg-[#faf8f5] p-3">
                <div className="mb-1 font-bold text-[#152922]">Items</div>
                <ul className="space-y-1 text-[#54665f]">
                  {receiptBooking.items.map((item) => (
                    <li key={item.id}>
                      {item.declared_quantity}× {item.product_name} ({item.declared_condition})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Location Modal */}
      {showLocationModal && (
        <div className="bwm-modal-backdrop" onClick={() => setShowLocationModal(false)}>
          <div className="bwm-modal-sheet max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-[#152922]">Set Pickup Location</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              <input
                type="text"
                value={address.label}
                onChange={(e) => setAddress({ ...address, label: e.target.value })}
                placeholder="Address label (e.g. Home)"
                className="min-h-[44px] w-full rounded-xl border border-[#dfd6c7] px-3 py-2"
              />
              <input
                type="text"
                value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                placeholder="Flat, House No., Building, Street"
                className="min-h-[44px] w-full rounded-xl border border-[#dfd6c7] px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="City"
                  className="min-h-[44px] w-full rounded-xl border border-[#dfd6c7] px-3 py-2"
                />
                <input
                  type="text"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  placeholder="Pincode"
                  className="min-h-[44px] w-full rounded-xl border border-[#dfd6c7] px-3 py-2"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
                {[
                  { label: "Powai", pin: "400072", lat: 19.1197, lng: 72.9051 },
                  { label: "Andheri East", pin: "400059", lat: 19.1136, lng: 72.8697 },
                  { label: "Ghatkopar", pin: "400086", lat: 19.0865, lng: 72.9089 },
                ].map((preset) => (
                  <button
                    key={preset.pin}
                    type="button"
                    onClick={() =>
                      setAddress({
                        ...address,
                        label: `Home • ${preset.label}`,
                        pincode: preset.pin,
                        lat: preset.lat,
                        lng: preset.lng,
                      })
                    }
                    className="rounded-full border border-[#dfd6c7] bg-[#faf8f5] px-3 py-1.5 font-medium text-[#152922]"
                  >
                    {preset.label} ({preset.pin})
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await b2cApi.saveAddress({
                      user_id: DEFAULT_CUSTOMER.id,
                      ...address,
                      contact_name: DEFAULT_CUSTOMER.name,
                      contact_phone: DEFAULT_CUSTOMER.phone,
                    });
                  } catch {
                    // non-blocking
                  }
                  setShowLocationModal(false);
                }}
                className="bwm-touch-btn flex-1 rounded-xl bg-[#152922] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Save Location
              </button>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="bwm-touch-btn rounded-xl border border-[#dfd6c7] px-4 py-2.5 text-sm font-medium text-[#54665f]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </BwmAppShell>
  );
}
