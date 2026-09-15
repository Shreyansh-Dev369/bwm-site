# Vision AI & Deep Learning Model Architecture (`docs/vision-ai.md`)

> **Prototype Label Disclaimer**: The previous 100% reported result on 20 test images across 10 classes was explicitly labeled as a `SMALL_PROTOTYPE_BENCHMARK_NOT_PRODUCTION_PROOF`. The current system evaluates modern deep vision architectures across an expanded multi-class dataset on strictly unseen test splits.

## Overview
Vision AI (`BWMProductionVLMProvider`) assists BWM customers and vendors by automatically identifying material types, brands, models, condition grades, composition, and multi-object bounding boxes from uploaded scrap photos.

## Core Vision AI Architecture

### 1. PyTorch Modern Deep Vision Backbone (`BWMDeepVisionModel`)
- **Backbone**: Pretrained MobileNetV3-Small feature extractor (`torchvision.models.mobilenet_v3_small`).
- **Transfer Learning Head**: `HierarchicalScrapClassifierHead` with shared 512-dim linear layers, dropout, and batch normalization.
- **Hierarchical Classification**:
  - **Stage 1 (Family / Category)**: Narrows down top-level family (`EW`, `CBL`, `BAT`, `PCB`, `COOL`, `PAP`, `PL`, `FM`, `AUTO`, `NFM`, etc.).
  - **Stage 2 (Canonical Material)**: Resolves specific canonical material ID (e.g. `CBL.CU.BERRY_BRIGHT`).
- **Object Detection & Bounding Box Head**: Predicts normalized object bounding coordinates `[ymin, xmin, ymax, xmax]`.

### 2. Dataset Pipeline & Scrap-Yard Augmentation (`build_bwm_dataset_pipeline.py`)
- **Deduplication**: Perceptual hash (`dHash`) filtering to prevent duplicate image leakage.
- **Indian Scrap-Yard Augmentation**:
  - Rust & dirt overlays
  - Motion blur, shadows, reflection, and low-light simulations
  - Crushing, occlusion, and multi-object clutter
- **Hard-Negative Mining**: Visually similar materials trained in pairs:
  - Copper (`CBL.CU.BERRY_BRIGHT`) vs Aluminium (`CBL.AL.INSULATED_POWER`)
  - Ferrous (`FM.STEEL.HMS1`) vs Non-Ferrous (`NFM.AL.ALLOY_WHEELS`)
  - High-Grade PCB (`PCB.HIGH.GOLD_FINGER`) vs Low-Grade PCB (`PCB.GRADE.LOW_APPLIANCE`)
  - Lead-Acid (`BAT.LEAD.TUBULAR_INVERTER`) vs Li-ion (`BAT.LIFEPO4.PACK`)

### 3. Pluggable Cloud & Local Provider Status Matrix

| Provider | Provider Class | Status Declaration |
| :--- | :--- | :--- |
| **Local PyTorch Deep Model** | `BWMProductionVLMProvider` | `ACTUALLY_CONFIGURED_AND_TRAINED` |
| **AWS Rekognition Custom Labels** | `AWSRekognitionCustomLabelsProvider` | `CODE_READY_INTERFACE` (Requires `AWS_ACCESS_KEY_ID` & Model ARN) |
| **Azure Custom Vision** | `AzureCustomVisionProvider` | `CODE_READY_INTERFACE` (Requires `AZURE_CUSTOM_VISION_PREDICTION_KEY`) |
| **OpenAI GPT-4o Vision** | `OpenAIGPT4oVisionProvider` | `CODE_READY_INTERFACE` (Requires `OPENAI_API_KEY`) |

## Financial Authority & Guardrails
Vision AI recommendations are explicitly non-authoritative. Final financial valuations, wallet holds, payouts, and booking state machine transitions are executed deterministically by FastAPI backend engines (`PricingEngine`, `QCEngine`, `BookingStateMachine`).

## Decision Audit Recording (`AIExecutionRecord`)
Every vision scan generates a persistent `AIExecutionRecord` entry in PostgreSQL containing:
- Provider name & model version (`bwm-deep-vision-mobilenetv3-v2.0`)
- Perceptual image hash & input reference
- Bounding box coordinates `[ymin, xmin, ymax, xmax]`
- Output JSON structure & candidate ranking
- Confidence score (0.0 to 1.0)
- `requires_human_review` boolean flag (triggered if confidence < 0.75 or ambiguous)
- Timestamp & human override log.
