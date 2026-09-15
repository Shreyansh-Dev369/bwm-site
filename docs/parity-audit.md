# BWM Platform - Reference Inventory & Parity Audit (`docs/parity-audit.md`)

This inventory documents all pages, routes, sections, forms, fields, tabs, widgets, modals, copy blocks, and workflows across the reference platform repositories (**App**: `harshmishra2003/BWM` and **Admin Panel**: `Shreyansh-Dev369/BWM-Admin-Hub`, aligned with the BWM Platform SRS Blueprint).

---

## 1. Surface 1: Marketing Corporate Website (`src/components/home-experience.tsx`)

### 1.1 Pages & Routes
- `/` - Homepage / Main Landing Page
- `/portal` - Unified Authentication Gateway (User & Vendor)
- `/admin` - Internal Admin Control Center
- `/dashboard/user` - Individual & Corporate Customer Portal
- `/dashboard/vendor/b2b` - Enterprise B2B Scrap Recycler Portal
- `/dashboard/vendor/b2c` - Field B2C Pickup Collector Portal

### 1.2 Homepage Sections (in display order)
1. **Top Announcement & Contact Strip**:
   - Phone support numbers: `+91-8655113333`, `+91-7710903010`
   - Official email: `info@bwmgroup.in`
   - Physical location tag: `Sakinaka, Andheri (E), Mumbai`
   - CPCB Compliance badge: `CPCB Certified Recycler | Pan India`
2. **Main Header**:
   - Brand logo & typography (`BWM GROUP - Bhangarwala Waste Management`)
   - Navigation links: `Scrap Rates`, `What We Do`, `Our Process`, `Certifications`, `Contact`
   - Action CTA: `Enter BWM` (triggers role choice modal)
3. **Hero Banner Section**:
   - Headline: `Pan-India Circular Waste & E-Waste Management Platform`
   - Subheadline: `CPCB Authorized Recycler & EPR Compliance Partner for Enterprises, Businesses & Households.`
   - Primary CTAs: `Book Immediate Pickup`, `Join as Verified Vendor`
   - 4 Value Pillars: `Doorstep Pickup`, `Instant Digital Payment`, `Form-6 Compliance`, `100% Eco-Recycled`
   - 3-Way Role Gateway Card: `Individual User`, `Vendor B2B`, `Vendor B2C`
4. **Live Impact Stats Counter Strip**:
   - Total Recycled Volume: `50,000+ Metric Tons`
   - Enterprise Clients: `1,200+ Corporate Partners`
   - Verified Vendor Network: `3,500+ Field Partners`
   - CO2 Carbon Offset: `125,000 MT Saved`
5. **Services Grid ("What We Manage & Recycle")**:
   - `E-Waste & IT Asset Disposal (ITAD)`: Laptops, servers, motherboards, data wiping with certificate
   - `Ferrous & Non-Ferrous Scrap`: Copper, aluminium, iron, heavy machinery
   - `Battery & Energy Storage`: Lead-acid, lithium-ion, UPS systems
   - `Paper & Commercial Packaging`: Corrugated boxes, office documents, secure shredding
   - `Plastic & Polymer Waste`: HDPE, PET, industrial scrap
   - `Hazardous & Special Scrap`: CPCB authorized handling & Form-6 reporting
6. **Live Scrap Rate Calculator & Pricing Grid**:
   - Interactive category selection: Laptops, Copper, Aluminium, Motherboards, Smartphones, Batteries, Heavy Appliances
   - Quantity input slider/number stepper
   - Instant Payout Estimator widget (`Qty x Market Rate = Payout`)
   - Dynamic price trend indicators (`+4.5%`, `+6.2%`, etc.) with CPCB Category codes
7. **6-Step Circular Process**:
   - Step 1: `Schedule Pickup` (Online form or app)
   - Step 2: `Smart Dispatch` (AI matches nearest verified vendor)
   - Step 3: `Doorstep QC` (Bluetooth digital scale & vision grade)
   - Step 4: `Instant Payout` (Direct UPI/Bank cashout before departure)
   - Step 5: `CPCB Facility Processing` (Authorized zero-landfill recycling)
   - Step 6: `Green Certificate` (EPR & Form-6 compliance issued)
8. **Official Certifications & Accreditations**:
   - CPCB (Central Pollution Control Board) Authorized Recycler
   - MPCB (Maharashtra Pollution Control Board) License
   - ISO 9001:2015 & ISO 14001:2016 Certified
   - EPR Compliance Authorization Certificate
9. **Interactive FAQ Accordion**:
   - Common queries on pickup rates, minimum weight, payment mode, data security for ITAD, Form-6 generation.
10. **CTA Banner**:
    - Final call to action: `Ready to Monetize & Responsibly Recycle Your Scrap?`
    - Trigger button: `Enter BWM Now`
11. **Corporate Footer**:
    - Corporate Office: Sakinaka, Andheri (E), Mumbai - 400072
    - Recycling Plant: MIDC Industrial Area, Taloja, Navi Mumbai
    - Quick navigation links & legal compliance disclosures

---

## 2. Surface 2: Portal & Authentication (`src/components/portal-experience.tsx`)

### 2.1 UI Layout & Structure
- Top navigation header with back to home
- 1-Click Demo Credentials strip for instant login test:
  - User: `USR_AARAV_1001` / `BwmUser@2026`
  - Vendor B2B: `VEND_APEX_2001` / `BwmB2B@2026`
  - Vendor B2C: `VEND_METRO_2003` / `BwmB2C@2026`
- Role Gateway Selection: **User/Customer** vs **Vendor/Partner**

### 2.2 Panel A: Customer/User Auth
- **Login Tab**:
  - Fields: Mobile Number / Email, OTP / Password
  - Action: Direct login to `/dashboard/user`
- **3-Step Signup Flow**:
  - **Step 1 (Account Information)**: Full Name, Mobile Number, Email, Customer Type (`Individual` vs `Business`)
  - **Step 2 (Pickup Address)**: Address Label (`Home`, `Work`, `Warehouse`), Address Line 1 & Line 2, City, State, Pincode, Contact Phone
  - **Step 3 (Preferences & Consent)**: Preferred Pickup Time Slots, E-Receipt Preference (`WhatsApp`, `Email`), Terms & CPCB Compliance Consent

### 2.3 Panel B: Vendor Auth
- **B2B / B2C Role Toggle**:
  - B2B Enterprise Recycler vs B2C Field Collector
- **Login Tab**:
  - Fields: Mobile/Vendor ID, Password/OTP
- **3-Step Signup Flow**:
  - **Step 1 (Contact Information)**: Contact Person Name, Mobile Number, Email, Designation
  - **Step 2 (Business & Fleet Profile)**: Company/Entity Name, Business Type (`Proprietorship`, `Private Limited`, `Individual Collector`), Operating City/Pincodes, Daily Handling Capacity (Tons/Kg), Vehicle Count
  - **Step 3 (Compliance & Payout Checklist)**:
    - **B2B Document Checklist (5 mandatory docs)**:
      1. PAN Card
      2. GST Registration Certificate
      3. CPCB / SPCB Hazardous Waste Authorization
      4. Trade License / Shop Establishment
      5. Cancelled Cheque / Bank Account Details
    - **B2C Document Checklist (4 mandatory docs)**:
      1. Aadhaar Card / ID Proof
      2. PAN Card
      3. Driving License / Vehicle RC
      4. UPI ID / Bank Passbook Copy

---

## 3. Surface 3: User/Customer Dashboard (`src/components/dashboard-shell.tsx` -> User)

### 3.1 Overview Tab
- Greeting banner with quick action shortcuts
- 4 Key Stat Cards: Total Material Recycled (kg), Total Earnings Realized (INR), Active Pickups Count, Form-6 Certificates Issued
- Recycling Analytics: Wave-curve chart (monthly scrap value) & 8-month bar chart (category breakdown)
- "Your Next Activity" card: Active pickup status ticker with driver contact
- Quick Module Cards: Schedule Pickup, Vision AI Rate Scanner, Wallet & Payout, Form-6 Receipts

### 3.2 Sidebar Tabs (9 Tabs Total)
1. **Overview**: Dashboard summary, metrics, live activity
2. **Schedule Pickup**: Interactive multi-step pickup request (Category select -> Item list & quantity -> Address select -> Date & Slot select -> Estimated value summary)
3. **My Pickups**: Real-time & historic pickup tracking with status history timeline
4. **Sell Material**: Live scrap rate index, Vision AI scanner upload for instant estimate
5. **Wallet & Payout**: Balance overview, withdrawal to UPI/Bank, transaction history ledger
6. **Receipts (Form-6)**: Official CPCB Form-6 e-waste manifest downloads & Green Certificates
7. **Saved Addresses**: Manage pickup locations with lat/lng coordinates and default flags
8. **Concierge Chat**: AI Copilot & human support chat for pickup inquiries
9. **Profile & KYC**: Personal details, account verification status, notification preferences

### 3.3 User Overlays & Modals
- **Live Pickup Tracking Modal**: Real-time ETA, driver location map preview, arrival OTP code display
- **Wallet Withdrawal Modal**: Bank/UPI payout selection, amount entry, instant transfer status
- **Vision AI Scanner Modal**: Image upload/dropzone, AI condition grading (A/B/C/D), estimated weight, auto-quoted payout
- **Fast Schedule Modal**: Quick 1-click re-booking from saved items & address

---

## 4. Surface 4: Vendor B2B Dashboard (`src/components/dashboard-shell.tsx` -> Vendor B2B)

### 4.1 Overview Tab
- B2B Enterprise Recycler greeting & capacity status
- 4 Key Stat Cards: Monthly Lot Volume (MT), Total Escrow Payouts (INR), Active Corporate Bids, CPCB Form-6 Compliance Rate
- Commercial Analytics: Corporate lot volume wave chart & 8-month material distribution
- Priority Enterprise Actions: Pending lot bids, fleet dispatch alerts

### 4.2 Sidebar Tabs (9 Tabs Total)
1. **Overview**: Enterprise metrics, lot feeds, financial summary
2. **Jobs & Leads**: High-volume commercial scrap leads, lead fee holds, acceptance concurrency controls
3. **Corporate Lots**: Enterprise ITAD & bulk scrap bidding lots with asset manifests
4. **Fleet Dispatch**: Truck allocation, driver assignment, GPS route optimization for bulk pickup
5. **Settlements & Escrow**: Escrow balance, bank payout history, BWM commission breakdown
6. **Form-6 Filings**: Bulk hazardous & e-waste CPCB Form-6 submission & PDF generation
7. **CPCB Certification**: Authorization status, capacity quota monitoring, annual returns filing
8. **Partner Support**: Dedicated B2B account manager support chat & ticketing
9. **Company Profile**: Business KYC documents, GSTIN verification status, warehouse locations

---

## 5. Surface 5: Vendor B2C Dashboard (`src/components/dashboard-shell.tsx` -> Vendor B2C)

### 5.1 Overview Tab
- Field Collector greeting & daily route status
- 4 Key Stat Cards: Today's Assigned Pickups, Cash Collected/Paid Today (INR), Daily Weight Scrapped (kg), Partner Rating
- Daily Performance: Route progress wave chart & weekly earnings breakdown
- Today's Field Queue Preview: Urgent pickups in current pincode

### 5.2 Sidebar Tabs (9 Tabs Total)
1. **Overview**: Daily stats, route preview, fast actions
2. **Today's Field Queue**: Chronological list of assigned customer doorstep pickups with navigation buttons
3. **Route Map & GPS**: Interactive map layout showing customer locations and optimized route line
4. **Digital Scale QC**: Bluetooth weighment scale integration, item grading, actual vs estimated weight comparison
5. **Daily Cashout**: Working capital wallet balance, instant cashout request to bank/UPI
6. **Customer Payouts**: Record direct customer payout (UPI transaction ID or cash receipt)
7. **Vehicle & Battery**: EV/Vehicle maintenance status, battery charge status, daily km logged
8. **Partner Helpdesk**: SOS emergency button, dispatcher chat, issue reporting
9. **Driver Profile**: KYC documents (Aadhaar/DL), badge level, customer rating breakdown

### 5.3 B2C Overlays & Modals
- **Bluetooth Digital Scale Modal**: Connect to smart scale, auto-read tare & gross weight, confirm final weight & payout

---

## 6. Surface 6: Admin Control Center (`src/components/admin-shell.tsx`)

### 6.1 UI Layout & Navigation
- Top status header: Admin role switcher (`SUPER_ADMIN`, `OPERATIONS_MANAGER`, `FINANCE_MANAGER`, etc.), natural language search bar
- 9 Master Sidebar Navigation Tabs

### 6.2 Sidebar Tabs (9 Tabs Total)
1. **AI Command Center**: Natural-language Copilot search across platform, system-wide health grid, key alerts
2. **Live Operations & Bookings**: Master booking table, state machine manual override, vendor re-assignment, live map view
3. **Vendor Verification & KYC**: Vendor onboarding queue, OCR document verification, approval/rejection workflows
4. **Quality Control & Valuations**: Doorstep QC inspection records, variance flag detection (>15% weight mismatch), photo audit
5. **Finance & Wallets**: Master financial ledger, vendor wallet recharges, escrow holds, customer payout logs, commission rates
6. **Retention & Negotiations**: AI Next-Best-Action for customer rejected prices, counter-offer proposals, SLA timer tracking
7. **Compliance & EPR Vault**: CPCB Form-6 repository, EPR certificate issuing, annual environmental audit log
8. **Fraud & Anomaly Signals**: AI risk scoring for fake accounts, weight tampering, circular transactions, duplicate GSTINs
9. **Audit Logs**: Immutable system-wide audit trail of all role actions, state changes, and override reasons

### 6.3 Admin Overlays & Modals
- **Document Review Modal**: View high-res OCR document, side-by-side verification data, approval/rejection comment box
- **Retention Offer Proposal Modal**: View customer original estimate vs vendor QC valuation, propose counter-offer, send notification

---

## 7. Shared Support Services & Mock Engine

### 7.1 Data Models (`src/lib/types.ts`)
- User Roles: 22 distinct roles covering Customer, Vendor, Admin, Operations, Finance, QC, Retention, Support, Compliance
- Booking States: 22 states (`DRAFT` -> `CREATED` -> `VENDOR_ASSIGNED` -> `PICKUP_SCHEDULED` -> `ARRIVED` -> `QC_STARTED` -> `PRICE_SUBMITTED` -> `CUSTOMER_ACCEPTED`/`RETENTION` -> `PAYMENT_COMPLETED` -> `COMPLETED`)
- Wallet Transactions: 11 transaction types (`RECHARGE`, `LEAD_HOLD`, `COMMISSION`, `CUSTOMER_PAYOUT`, etc.)
- Vendor Documents: 6 document types (`PAN`, `GST`, `ADDRESS_PROOF`, `BANK_PROOF`, `EPR_AUTHORIZATION`, `TRADE_LICENCE`)
- Vision AI & Document AI models

### 7.2 Overlays & Modals
- `enter-bwm-modal.tsx`: Universal role selection and access gateway
- `command-palette.tsx`: Quick keyboard navigation (`Cmd+K` / `Ctrl+K`)
- `toast-system.tsx`: Real-time system notifications and alerts