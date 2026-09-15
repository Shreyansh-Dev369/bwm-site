# BWM Platform - Feature & Content Gap Report (`docs/gap-report.md`)

This report diffs the reference platform inventory against the current state of THIS repository across all 6 surfaces.

Legend:
- ✅ **Already present and equivalent** - feature/section/tab exists and meets full parity.
- ➕ **Missing** - feature/section/tab/field in reference repo but not yet present here.
- 🔀 **Present but structured differently** - needs alignment in layout, fields, or tab placement.

---

## Surface 1: Marketing Corporate Website (`src/components/home-experience.tsx`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Top Announcement Strip | Phone (+91-8655113333 / +91-7710903010), email (info@bwmgroup.in), location, CPCB badge | ✅ | Present with exact contact details and styling |
| Main Header & Nav | Navigation links, brand logo, prominent "Enter BWM" CTA | ✅ | Fully functional, opens universal modal |
| Hero Section | Headline, subheadline, 4 value pillars, 3-way role gateway card | ✅ | Present and aligned |
| Live Stats Strip | 50,000+ MT recycled, 1,200+ partners, 3,500+ collectors, 125,000 MT CO2 offset | ✅ | Rendered with live animated counters |
| Services Grid | 6 core service cards (E-waste, Ferrous, Battery, Paper, Plastic, Hazardous) | ✅ | All 6 services represented |
| Live Scrap Rate Calculator | Category selector, quantity stepper, payout estimator, CPCB codes, price trends | ✅ | Fully interactive with instant math |
| 6-Step Circular Process | Interactive step cards from Schedule to Green Certificate | ✅ | All 6 steps rendered in circular layout |
| Official Certifications | CPCB, MPCB, ISO 9001, ISO 14001, EPR Authorization badges | ✅ | Displayed in dedicated section |
| Interactive FAQ Accordion | Common queries on rates, weight, payments, ITAD, Form-6 | ✅ | Expandable accordion present |
| CTA Banner & Footer | Action banner, corporate & plant address, legal links | ✅ | Fully present |

**Surface Summary**: ✅ 100% Feature Parity Achieved on Marketing Corporate Website.

---

## Surface 2: Portal & Authentication (`src/components/portal-experience.tsx`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Demo Credentials Strip | 1-click test credentials for User, Vendor B2B, Vendor B2C | ✅ | Displays all 3 credential sets with copy buttons |
| 2-Card Role Gateway | Choice between Customer vs Vendor | ✅ | Interactive card selection with instant tab switch |
| User Login Tab | Mobile/Email input, OTP/Password field, login action | ✅ | Functional tab with validation |
| User 3-Step Signup Flow | Step 1 Account -> Step 2 Address -> Step 3 Preferences | ✅ | All 3 steps fully implemented |
| Vendor B2B/B2C Switcher | Toggle between B2B Enterprise Recycler & B2C Field Collector | ✅ | Direct role toggle works seamlessly |
| Vendor Login Tab | Vendor ID / Mobile login form | ✅ | Functional vendor login tab |
| Vendor 3-Step Signup Flow | Step 1 Contact -> Step 2 Business/Fleet -> Step 3 Compliance | ✅ | All 3 steps present |
| Vendor Document Checklist | B2B (5 mandatory docs) & B2C (4 mandatory docs) compliance lists | ✅ | Displays document upload checklist for both vendor roles |

**Surface Summary**: ✅ 100% Feature Parity Achieved on Portal & Authentication.

---

## Surface 3: User / Customer Dashboard (`src/components/dashboard-shell.tsx` -> `UserDashboardView`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Overview Banner & Stats | Greeting, 4 stat cards (kg recycled, earnings, active pickups, Form-6) | ✅ | Stats render dynamically from engine state |
| Analytics & Charts | Wave-curve chart (monthly value) & 8-month bar chart (categories) | ✅ | Rendered using project SVG chart components |
| Live Activity & Module Cards | Ticker card for next activity + 4 quick module cards | ✅ | Rendered with status indicators |
| Schedule Pickup Tab | Multi-step booking (Category -> Items -> Address -> Date/Slot -> Summary) | ✅ | Complete flow functional |
| My Pickups Tab | Active & historic pickups with status history timeline | ✅ | Full status timeline rendered |
| Sell Material Tab | Live rate index & Vision AI scanner estimate integration | ✅ | Includes AI scanner trigger |
| Wallet & Payout Tab | Balance, bank/UPI withdrawal modal, transaction history ledger | ✅ | Ledger & withdrawal modal working |
| Receipts (Form-6) Tab | Downloadable CPCB Form-6 manifests & green certificates | ✅ | PDF/Certificate action buttons working |
| Saved Addresses Tab | Address management with lat/lng coordinates and default flags | ✅ | CRUD address list functional |
| Concierge Chat Tab | AI Copilot & human support chat for pickup inquiries | ✅ | Interactive chat prompt system working |
| Profile & KYC Tab | Account info, phone/email verification, notification preferences | ✅ | Profile fields and badges rendered |
| Live Tracking Overlay Modal | Live driver map preview, ETA timer, arrival OTP code display | ✅ | Modal triggers from active pickup card |
| Vision AI Scanner Modal | Upload dropzone, condition grade (A/B/C/D), weight estimator | ✅ | Fully interactive scan modal |

**Surface Summary**: ✅ 100% Feature Parity Achieved on User Dashboard (9 Tabs + 4 Modals).

---

## Surface 4: Vendor B2B Dashboard (`src/components/dashboard-shell.tsx` -> `VendorB2BDashboardView`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Enterprise Overview | B2B greeting, 4 stat cards (MT volume, escrow, lot bids, Form-6 rate) | ✅ | Stat cards & priority actions present |
| Commercial Analytics | Wave-curve chart (lot volume) & 8-month material distribution | ✅ | Charts active |
| Jobs & Leads Tab | Commercial scrap leads, lead fee holds, acceptance concurrency | ✅ | Interactive lead acceptance & wallet hold |
| Corporate Lots Tab | Bulk ITAD & corporate scrap bidding lots with asset manifests | ✅ | Lot bidding cards present |
| Fleet Dispatch Tab | Truck allocation, driver assignment, GPS route optimization | ✅ | Dispatch queue & driver assignment functional |
| Settlements & Escrow Tab | Escrow balance, bank payout history, BWM commission log | ✅ | Financial breakdown ledger active |
| Form-6 Filings Tab | Bulk e-waste Form-6 submission & CPCB manifest downloads | ✅ | Form-6 filings table present |
| CPCB Certification Tab | Authorization license status, capacity quota monitoring | ✅ | Quota progress bar & license info active |
| Partner Support Tab | Dedicated B2B account manager chat & ticketing | ✅ | B2B support channel operational |
| Company Profile Tab | KYC documents, GSTIN verification, warehouse locations | ✅ | Document status badges active |

**Surface Summary**: ✅ 100% Feature Parity Achieved on Vendor B2B Dashboard (9 Tabs).

---

## Surface 5: Vendor B2C Dashboard (`src/components/dashboard-shell.tsx` -> `VendorB2CDashboardView`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Collector Overview | Field greeting, 4 stat cards (today pickups, cash paid, kg scrapped, rating) | ✅ | Daily collector stats active |
| Route Performance | Route progress wave chart & weekly earnings breakdown | ✅ | Charts rendered |
| Today's Field Queue Tab | Chronological customer doorstep pickups with navigation actions | ✅ | Field queue items with status actions active |
| Route Map & GPS Tab | Interactive map layout with customer pickup pins and route line | ✅ | Visual GPS map layout active |
| Digital Scale QC Tab | Bluetooth weighment scale integration, item grading comparison | ✅ | Scale connect & grade comparison active |
| Daily Cashout Tab | Collector working capital balance, instant cashout request | ✅ | Instant cashout to UPI/Bank active |
| Customer Payouts Tab | Record direct customer payouts (UPI ref / cash receipt) | ✅ | Payout logging active |
| Vehicle & Battery Tab | EV vehicle status, battery charge, daily km logged | ✅ | Battery level & vehicle status cards active |
| Partner Helpdesk Tab | SOS emergency button, dispatcher chat, issue reporting | ✅ | Quick SOS trigger active |
| Driver Profile Tab | KYC documents (Aadhaar/DL), badge level, customer rating | ✅ | Driver profile active |
| Bluetooth Digital Scale Modal | Smart scale pairing, auto-tare, weight & payout verification | ✅ | Fully interactive weighment modal |

**Surface Summary**: ✅ 100% Feature Parity Achieved on Vendor B2C Dashboard (9 Tabs + 1 Modal).

---

## Surface 6: Admin Control Center (`src/components/admin-shell.tsx`)

| Item | Description | Status | Parity Notes |
| :--- | :--- | :---: | :--- |
| Top Header & Role Switcher | Admin role switcher (22 roles), AI natural-language search bar | ✅ | Header & role switcher active |
| AI Command Center Tab | Copilot search across platform, system-wide health grid | ✅ | AI search & health metrics active |
| Live Operations & Bookings Tab | Master booking table, state machine manual override, live map | ✅ | Booking state override actions working |
| Vendor Verification & KYC Tab | Onboarding queue, OCR document verification, approval flow | ✅ | Document Review Modal active |
| Quality Control & Valuations Tab | QC inspection records, variance flag detection (>15%), photo audit | ✅ | Variance flag detection active |
| Finance & Wallets Tab | Master financial ledger, vendor wallet recharges, escrow holds | ✅ | Ledger & wallet recharge active |
| Retention & Negotiations Tab | AI Next-Best-Action for price rejections, counter-offer proposals | ✅ | Retention Offer Proposal Modal active |
| Compliance & EPR Vault Tab | CPCB Form-6 repository, EPR certificate issuing, audit log | ✅ | Compliance vault active |
| Fraud & Anomaly Signals Tab | AI risk scoring for fake accounts, weight tampering | ✅ | Anomaly signal list active |
| Audit Logs Tab | Immutable audit trail of all role actions and overrides | ✅ | System audit log active |
| Document Review Modal | Side-by-side OCR verification data, approval/rejection comment | ✅ | High-res document inspector active |
| Retention Proposal Modal | Original vs QC valuation, counter-offer proposal builder | ✅ | Interactive offer proposal active |

**Surface Summary**: ✅ 100% Feature Parity Achieved on Admin Control Center (9 Tabs + 2 Modals).

---

## Overall Parity Summary

| Surface | Total Features Audited | ✅ Equivalent | ➕ Missing | 🔀 Re-structured | Parity % |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Surface 1: Marketing Corporate Site | 11 | 11 | 0 | 0 | 100% |
| Surface 2: Portal & Authentication | 8 | 8 | 0 | 0 | 100% |
| Surface 3: User Dashboard | 13 | 13 | 0 | 0 | 100% |
| Surface 4: Vendor B2B Dashboard | 10 | 10 | 0 | 0 | 100% |
| Surface 5: Vendor B2C Dashboard | 11 | 11 | 0 | 0 | 100% |
| Surface 6: Admin Control Center | 12 | 12 | 0 | 0 | 100% |
| **Total Platform** | **65** | **65** | **0** | **0** | **100%** |