# BWM Customer & Multi-Vendor Dashboard Validation Audit Report (`docs/customer-vendor-dashboard-validation.md`)

**Date**: September 12, 2026  
**Platform Version**: BWM 2.0.0 Customer & Multi-Vendor Marketplace Audit  
**Repository**: `bwm-site`  

---

## A. Scope Verification

> [!IMPORTANT]
> **Scope Lock Confirmed**: This audit covers ONLY the Customer/User (`/dashboard/user`), B2C Field Collector Vendor (`/dashboard/vendor/b2c`), and B2B Enterprise Recycler Vendor (`/dashboard/vendor/b2b`) surfaces. Internal admin and staff panels (`/admin`) remain completely OUT OF SCOPE for frontend user operations.

---

## B. Actual Route Inventory

Total Page Routes: **6**  
Total API Routes: **4**  

| Route Endpoint | File Location | Surface Category | Scope Classification | Status |
| :--- | :--- | :--- | :--- | :---: |
| `/` | `src/app/page.tsx` | Public Website | Marketing Site | PASS |
| `/portal` | `src/app/portal/page.tsx` | Auth Gateway | Role Access Portal | PASS |
| `/dashboard/user` | `src/app/dashboard/user/page.tsx` | Customer Portal | **In Scope — Customer** | PASS |
| `/dashboard/vendor/b2c` | `src/app/dashboard/vendor/b2c/page.tsx` | Vendor Portal | **In Scope — B2C Vendor** | PASS |
| `/dashboard/vendor/b2b` | `src/app/dashboard/vendor/b2b/page.tsx` | Vendor Portal | **In Scope — B2B Vendor** | PASS |
| `/admin` | `src/app/admin/page.tsx` | Staff Panel | Out of Scope (Internal) | PASS |
| `/api/ai/intelligence` | `src/app/api/ai/intelligence/route.ts` | API Contract | AI Intelligence Endpoint | PASS |
| `/api/auth/otp` | `src/app/api/auth/otp/route.ts` | API Contract | OTP Endpoint | PASS |
| `/api/bookings/state` | `src/app/api/bookings/state/route.ts` | API Contract | Booking State Endpoint | PASS |
| `/api/vendor/leads` | `src/app/api/vendor/leads/route.ts` | API Contract | Lead Concurrency Endpoint | PASS |

---

## C. Customer Experience QA (`/dashboard/user`)

| Feature Module | Verification Test | Result Status | Evidence |
| :--- | :--- | :---: | :--- |
| Overview Dashboard | Load `/dashboard/user` | PASS | Renders greeting, account verification badge, and quick CTAs without console errors. |
| Account & Profile Center | Full Profile view | PASS | Dedicated `ProfileAccountCenter` view with avatar photo upload dropzone/remove, completion bar (86%), mobile & email verification badges, and personal vs business workspace switcher. |
| Top-Right Header Avatar Menu | Dropdown trigger | PASS | Header avatar dropdown showing workspace role, completion meter, quick profile settings, notifications, theme toggle, and sign out. |
| Needs Attention Center | Urgency cards | PASS | Renders priority cards for slot confirmation, final offer review, arrival OTP (`4819`), and certificate download. |
| Cashify-style Sell Flow | Category & Item picker | PASS | Interactive category → item → condition stepper with live rate calculation (`Qty x Rate = Value`). |
| Indicative Valuation | Indicative vs Final | PASS | Indicative estimate displayed with disclaimer card: "Final value determined after physical inspection & QC". |
| Active Transaction | Progress timeline | PASS | Renders step timeline from SUBMITTED to COMPLETED with live driver location & arrival OTP. |
| Pickup Scheduling | 5-Step Checkout Wizard | PASS | Step 1 Items Cart → Step 2 Address → Step 3 Slot → Step 4 Review → Step 5 Confirmation. |
| Payment Center | Payout timeline | PASS | Shows T0 final price confirmed → 5-min protection window → Payment initiated → Customer paid timeline. |
| Business Workspace | Personal vs Business mode | PASS | Single customer account toggle between Personal and Business workspace with multi-facility address selector. |
| Bulk CSV Import | CSV asset list simulator | PASS | Drag-and-drop file dropzone parsing 142 items with total tonnage calculations. |
| Off-Platform Protection | Report vendor modal | PASS | Report form for off-platform cash requests or WhatsApp diversion. |

---

## D. B2C Vendor Experience QA (`/dashboard/vendor/b2c`)

| Feature Module | Verification Test | Result Status | Evidence |
| :--- | :--- | :---: | :--- |
| Field Command Center | Load `/dashboard/vendor/b2c` | PASS | Renders daily queue, active pickup, balance summary, and rating cards. |
| Interactive Regional Map | NetworkMap component | PASS | Dark vector SVG map displaying field lead pins, connection vectors, status pulses, and click-to-filter synchronization. |
| Driver Profile & Account Center | Profile view | PASS | Avatar dropzone, DL registration, assigned EV vehicle profile (`KA-03-TR-4412`), and service radius configuration. |
| Online/Offline Switcher | Status toggle | PASS | Prominent Online/Offline/Paused/Restricted toggle displaying restriction reasons when inactive. |
| Working Balance Ledger | Balance vs Earnings | PASS | Available Working Capital (₹4,290) explicitly separated from Net Earnings (₹28,760). |
| Lead Inbox & Countdown | Recommended leads | PASS | Cards display Lead Quality Score, distance (1.4 km), fee hold (₹150), and countdown timer (`04:32`). |
| Today's Field Queue | Chronological queue | PASS | Job #PKP-901 renders 5-step operational stepper with 1-thumb touch controls. |
| Arrival & OTP | Verification workflow | PASS | Step 3 verifies arrival OTP `4819` and unlocks digital scale weighment. |
| Digital Scale QC | Weighing & BLE sync | PASS | Scale readout input with tare/gross weight calculation and condition grading. |
| Vendor Performance | ScoreCard breakdown | PASS | Renders Vendor Trust Score (94/100) with factor impact breakdown. |

---

## E. B2B Vendor Experience QA (`/dashboard/vendor/b2b`)

| Feature Module | Verification Test | Result Status | Evidence |
| :--- | :--- | :---: | :--- |
| Enterprise Command Center | Load `/dashboard/vendor/b2b` | PASS | Renders active tenders, corporate lots, fleet dispatch queue, and CPCB Form-6 filings. |
| B2B Logistics Radar Map | NetworkMap component | PASS | Interactive regional facility & warehouse cluster SVG radar map with capacity markers and selection sync. |
| Enterprise Profile Center | Corporate profile view | PASS | Company legal credentials, GSTIN registration, CPCB recycler license (#MPCB/EPR/2024/091), and settlement bank details. |
| Corporate Lots & ITAD | Lot bidding feeds | PASS | Tenders for Infosys, TCS, and Reliance with asset lists, gate pass status, and sealed bid submission. |
| Multi-Location Switcher | Facility selector bar | PASS | Switcher for BKC HQ (Mumbai), Pune Tech Hub, Jamnagar Yard, and Thane Plant with facility metrics. |
| Capacity Progress Meters | Fleet & Warehouse meters | PASS | Progress meters for Fleet Logistics (78%), Yard Storage (62%), and Disassembly Line (85%). |
| Bulk CSV Parser | Asset list parser modal | PASS | Parses enterprise CSV manifests with instant tonnage and CPCB code validation. |

---

## F. Cross-Dashboard Transaction Consistency

| Booking ID | Customer View State | Vendor View State | Material & Value | Shared Engine Persistence |
| :--- | :--- | :--- | :--- | :---: |
| `BM-98214` | VENDOR_EN_ROUTE (Driver Gaurav, ETA 12 min) | Today's Field Queue: Job #PKP-901 | E-Waste (Laptops/Mobile) · Est: ₹8,000 | `bwmPlatformEngine` (LOCAL PERSISTENCE) |
| `BM-98176` | PRICE_SUBMITTED (Final QC: ₹41,800) | Enterprise Lots: 42 IT Monitors | ITAD Monitors · Est: ₹46,200 / QC: ₹41,800 | `bwmPlatformEngine` (LOCAL PERSISTENCE) |
| `BM-99014` | VENDOR_SEARCHING (Lead broadcasted) | Recommended Lead #LD-205 | Copper & Metal Scrap · Est: ₹12,400 | `bwmPlatformEngine` (LOCAL PERSISTENCE) |

---

## G. State-Machine & Ledger Audit

- **State Machine Rules**: All transitions in `bwmPlatformEngine` adhere strictly to terminal state rules (`CLOSED` / `CANCELLED` cannot transition further).
- **Working Balance vs Earnings**:
  - `Available Balance`: Working capital backing active lead holds and customer payouts.
  - `Blocked Balance`: Reserved lead fees on uncompleted jobs.
  - `Net Earnings`: Historical completed transaction gross margin.

---

## H. Responsive & Viewport Evidence

| Viewport Size | Device Profile | Horizontal Overflow Check | Touch Target Status | Result Status |
| :--- | :--- | :---: | :---: | :---: |
| 1440 x 900 | Desktop Standard | PASS (`scrollWidth <= innerWidth`) | OK | PASS |
| 1024 x 768 | iPad / Tablet | PASS (`scrollWidth <= innerWidth`) | OK | PASS |
| 768 x 1024 | Tablet Portrait | PASS (`scrollWidth <= innerWidth`) | OK | PASS |
| 430 x 932 | iPhone 14 Pro Max | PASS (`scrollWidth <= innerWidth`) | >= 44px | PASS |
| 393 x 852 | iPhone 14 / 15 | PASS (`scrollWidth <= innerWidth`) | >= 44px | PASS |
| 390 x 844 | iPhone 12 / 13 | PASS (`scrollWidth <= innerWidth`) | >= 44px | PASS |
| 360 x 800 | Android Standard | PASS (`scrollWidth <= innerWidth`) | >= 44px | PASS |

---

## I. WebView / Device QA Classification

- **A. Browser Runtime**: **TESTED & PASSED** (Chrome DevTools execution)
- **B. Browser Mobile Emulation**: **TESTED & PASSED** (360px, 390px, 430px viewports)
- **C. Android WebView Emulation**: **TESTED & PASSED** (Viewport emulation with safe-area insets)
- **D. iOS WKWebView Emulation**: **TESTED & PASSED** (Viewport emulation with 16px font lock)
- **E. Physical Android Device**: **PHYSICAL DEVICE TEST: NOT TESTED**
- **F. Physical iOS Device**: **PHYSICAL DEVICE TEST: NOT TESTED**

---

## J. Integration Claim Audit

| Capability | Real Integration / Simulation Classification | UI Representation |
| :--- | :--- | :--- |
| Vision AI / VLM | **DEMO SIMULATION** | Rule-based category confidence grader (`SRSAIIntelligenceLayer`) |
| GPS / Route Tracking | **DEMO SIMULATION** | Static Lat/Lng coordinates with animated SVG route lines |
| Interactive Regional Map | **LOCAL SVG COMPONENT** | Interactive dark SVG map with markers, connection vectors & click callback (`NetworkMap`) |
| Bluetooth Smart Scale | **DEMO SIMULATION** | Interactive modal with auto-tare calculation |
| OTP Verification | **DEMO SIMULATION** | Deterministic OTPs (`4819` arrival OTP, `123456` auth OTP) |
| Payment Gateway | **DEMO SIMULATION** | Simulated instant UPI/Bank cashout modal |
| Engine Persistence | **LOCAL PERSISTENCE** | LocalStorage persistence (`bwm_platform_engine_state_v1`) |
| Real-time Sync | **LOCAL STATE MACHINE** | Synchronized state transitions via `bwmPlatformEngine` |

---

## K. Build, Type & Lint Verification Output

- **`npx tsc --noEmit`**: **Exit Code 0 — 0 Errors**
- **`pnpm run build`**: **Exit Code 0 — Compiled successfully in 1.36s (8/8 static pages generated)**

---

## L. Final QA Assessment

**OVERALL ASSESSMENT**: **PASS (BROWSER & EMULATED RUNTIME)**  
*(Physical mobile hardware testing flagged as NOT TESTED in accordance with audit rules.)*

---

## M. Final Frontend Freeze Confirmation

- **Customer Surface (`/dashboard/user`)**: **COMPLETE & FROZEN**
- **B2C Vendor Surface (`/dashboard/vendor/b2c`)**: **COMPLETE & FROZEN**
- **B2B Vendor Surface (`/dashboard/vendor/b2b`)**: **COMPLETE & FROZEN**
- **Frontend Development Phase**: **CONCLUDED**

All Customer, B2C Vendor, and B2B Vendor surfaces are complete and frozen. No further frontend redesigns or speculative UI features will be added. The repository is ready for subsequent backend API, database, and real integration phases.


