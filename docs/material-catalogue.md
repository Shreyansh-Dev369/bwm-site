# Material Catalogue Documentation (`docs/material-catalogue.md`)

This document specifies the complete material taxonomy implemented in the BWM (Bharat Waste Management) platform.

## Supported Material Categories

1. **E-Waste & IT Assets (`CAT_EWASTE`)**
   - Products: Laptops, Smartphones, Workstation Monitors, Servers, Networking Switches.
   - Units: unit / piece.
   - Photo Requirement: Mandatory.
   - Classification: B2C (< ₹50,000) vs B2B / ITAD (≥ ₹50,000 or Corporate Contract).

2. **Used Batteries & Accumulators (`CAT_BATTERY`)**
   - Products: Lead-Acid Automotive Batteries, Li-Ion Packs, Industrial UPS Battery Banks.
   - Units: kg / unit.
   - Photo & Scale Slip: Mandatory.
   - Safety Rule: Acid leakage & casing integrity check.

3. **Ferrous Scrap (`CAT_FERROUS`)**
   - Products: Heavy Melting Steel (HMS1/HMS2), Cast Iron, Structural Steel beams.
   - Units: kg / ton.
   - Scale Weight Slip: Mandatory printed weighbridge slip.

4. **Non-Ferrous Metals (`CAT_NONFERROUS`)**
   - Products: Copper (Berry/Birch), Aluminum (Alcoa/Wire), Brass (Honey), Lead ingots.
   - Units: kg.
   - Purity Rule: XRF analyzer purity grade percentage recording.

5. **Paper & Packaging (`CAT_PAPER`)**
   - Products: Old Corrugated Cartons (OCC), Duplex Board, White Office Paper, Newspaper.
   - Units: kg.
   - Quality Rule: Moisture content & plastic tape contamination checks.

6. **Plastics & Polymers (`CAT_PLASTIC`)**
   - Products: PET Bottles, HDPE Drums & Containers, LDPE Film, Rigid PP.
   - Units: kg.
   - Color Rule: Clear single-color vs mixed color segregation.

7. **Hazardous Chemical Scrap (`CAT_HAZARDOUS`)**
   - Products: Class 3 Flammable Liquids, Class 8 Corrosive Sludge, Chemical Drums.
   - Units: Liters / Drums.
   - Compliance Rule: MPCB Manifest Form-6 serial number required.

8. **Corporate ITAD Asset Decommissioning (`CAT_ITAD`)**
   - Products: Enterprise Server Racks, Workstation Lots, Data Center Equipment.
   - Units: Lot / Bulk.
   - Verification: Serial & IMEI inventory CSV upload.
