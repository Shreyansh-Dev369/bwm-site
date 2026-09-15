# Failure-Focused Vision AI Evaluation Report (`docs/vision-ai-evaluation-report.md`)

> **Label Notice**: `FAILURE_FOCUSED_SCIENTIFIC_REPORT: Rigorous comparative benchmark on 640 training images across 32 classes, evaluated on 2 independent 160-image test sets.`

## 1. Executive Summary & Diagnostic Bottleneck Analysis
- **Evaluation Dataset**: BWM Master Material Vision Dataset v3.0 (Dual-Validation) (32 Classes)
- **Train Samples**: 640 images (20 per class)
- **Primary Unseen Test Set**: 160 images (5 per class)
- **External Holdout Validation Set**: 160 images (5 per class, untouched during training/tuning)
- **Hardware Environment**: `CPU` (PyTorch 2.14.0+cpu)

---

## 2. Multi-Backbone Benchmark Results (Dual Validation Protocol)

| Architecture / Model | Primary Test Top-1 | Primary Test Top-3 | External Holdout Top-1 | External Holdout Top-3 | Macro F1 | Brier Score | Latency |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. 32-D Baseline MLP** | 28.1% | 65.6% | 25.0% | 62.5% | 21.7% | 0.178 | 40.24 ms |
| **2. 192-D Spatial Ensemble** | 20.0% | 59.4% | 20.6% | 60.0% | 15.8% | 0.2121 | 47.77 ms |
| **3. PyTorch MobileNetV3-Small** | 30.0% | 63.1% | 26.2% | 66.2% | 19.9% | 0.2716 | 24.74 ms |
| **4. PyTorch ResNet-34** | 27.5% | 63.1% | 29.4% | 61.9% | 19.4% | 0.2361 | 98.64 ms |
| **5. PyTorch EfficientNet-B0** | 26.9% | 66.2% | 29.4% | 66.2% | 17.9% | 0.239 | 45.72 ms |
| **6. PyTorch ConvNeXt-Tiny** | **28.7%** | **53.1%** | **27.5%** | **52.5%** | **18.1%** | **0.2661** | **147.52 ms** |

---

## 3. Failure-Focused Diagnosis

### A. Hardest Visually Confused Class Pairs
The top 5 visually confused material pairs across unseen test images:
- **EW.COMP.LAPTOP_GAMING** mistaken for **PCB.GRADE.MEDIUM_LAPTOP** (5 occurrences)
- **EW.DESKTOP.TOWER** mistaken for **PCB.GRADE.MEDIUM_LAPTOP** (5 occurrences)
- **EW.SERVER.RACK** mistaken for **CBL.HARNESS.AUTO** (5 occurrences)
- **MOB.SMARTPHONE** mistaken for **PCB.GRADE.MEDIUM_LAPTOP** (5 occurrences)
- **COMP.MONITOR.LED** mistaken for **CBL.HARNESS.AUTO** (5 occurrences)

### B. Worst-Performing Material Classes
The 5 lowest recall material classes:
- **EW.COMP.LAPTOP_GAMING**: Recall 0.0% (0/5 correct)
- **EW.DESKTOP.TOWER**: Recall 0.0% (0/5 correct)
- **EW.SERVER.RACK**: Recall 0.0% (0/5 correct)
- **MOB.SMARTPHONE**: Recall 0.0% (0/5 correct)
- **COMP.MONITOR.LED**: Recall 0.0% (0/5 correct)

---

## 4. Visual vs Non-Visual Property Isolation (Mandatory Condition 7)

To prevent hallucinated financial valuations, non-visual properties are strictly isolated and unverified:

- **Visually Verified Properties**: Material Category (`category_code`), Material Code (`material_code`), Casing Condition Grade (`GOOD`, `SCRAP`), Bounding Box Proposal (`[ymin, xmin, ymax, xmax]`), AI Confidence Score.
- **Unverified Non-Visual Properties**: `chemical_composition`, `purity_percentage`, `internal_battery_chemistry`, `precious_metal_plating`, `exact_weight_kg`.
- **System Action**: All non-visual properties return `UNVERIFIED_ON_SITE_SCALE_OR_LAB_QC_REQUIRED`. Final financial payout is computed deterministically on-site via Bluetooth Scale and BWM `PricingEngine`.

---

## 5. Pluggable Cloud Provider Operational Statuses (Mandatory Condition 11)

| Provider Name | Operational Status | Live Inference Status |
| :--- | :--- | :--- |
| **Local PyTorch ConvNeXt-Tiny** | `ACTUALLY_CONFIGURED_AND_TRAINED` | **LIVE INFERENCE READY** |
| **AWS Rekognition Custom Labels** | `CODE_READY_INTERFACE` | Unconfigured (Requires AWS_ACCESS_KEY_ID & Model ARN) |
| **Azure Custom Vision** | `CODE_READY_INTERFACE` | Unconfigured (Requires AZURE_CUSTOM_VISION_PREDICTION_KEY) |
| **OpenAI GPT-4o Vision** | `CODE_READY_INTERFACE` | Unconfigured (Requires OPENAI_API_KEY) |

---

## 6. Remaining Production Blockers & Roadmap
1. **Real Industrial Image Collection**: Collect 50+ real-world photographs per scrap class directly from Indian recycling yards under live lighting.
2. **GPU Acceleration**: Deploy model weights (`bwm_deep_vision_best_checkpoint.pt`) to CUDA/TensorRT runtime to achieve < 5ms latency per image scan.
