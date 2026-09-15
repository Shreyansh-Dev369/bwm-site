# Category-Specific Quality Control (QC) System (`docs/qc-system.md`)

## Overview
The Quality Control (QC) engine (`QCEngine`) enforces category-specific digital inspection templates for door-step vendors and warehouse inspectors.

## QC Templates & Variance Thresholds

| CATEGORY CODE | TEMPLATE ID | VARIANCE THRESHOLD | KEY INSPECTION FIELDS |
| :--- | :--- | :---: | :--- |
| `CAT_EWASTE` | `QC_TEMPLATE_EWASTE` | 15% | Actual Quantity, Total Weight, Cosmetic Grade, Functional Status, Serial/IMEI, Screen Condition, Account Lock Status |
| `CAT_BATTERY` | `QC_TEMPLATE_BATTERY` | 10% | Battery Chemistry, Casing Integrity, Acid Leakage Boolean, Voltage Reading, Lead Purity Grade |
| `CAT_FERROUS` | `QC_TEMPLATE_FERROUS` | 12% | Metal Grade (HMS1/HMS2), Gross Weight, Tare Weight, Net Weight, Rust Level, Contamination % |
| `CAT_NONFERROUS`| `QC_TEMPLATE_NONFERROUS`| 8% | Metal Type (Copper/Aluminum/Brass), Precision Scale Weight, XRF Purity %, PVC Insulation Boolean |
| `CAT_PAPER` | `QC_TEMPLATE_PAPER` | 15% | Paper Grade (OCC/White Paper), Baled Weight, Moisture Meter %, Contamination % |
| `CAT_PLASTIC` | `QC_TEMPLATE_PLASTIC` | 15% | Polymer Resin Type (PET/HDPE/PP), Actual Weight, Color Segregation Status |
| `CAT_HAZARDOUS` | `QC_TEMPLATE_HAZARDOUS` | 5% | Class 3/8 Hazard Class, Container Integrity, MPCB Manifest Form-6 Serial Number, Actual Volume |

## Automated Variance Enforcement
If `abs(QC_Value - Estimated_Value) / Estimated_Value * 100 > Threshold`, the inspection flags `variance_flagged = True` and records an audit log warning for operations review.
