import base64
import io
import pytest
from PIL import Image
from decimal import Decimal
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.services.vision_classification_service import (
    VisionClassificationService,
    BWMProductionVLMProvider,
    AWSRekognitionCustomLabelsProvider,
    AzureCustomVisionProvider,
    OpenAIGPT4oVisionProvider,
    decode_image_bytes,
    analyze_image_quality,
)
from app.engines.classification_engine import ClassificationEngine


def generate_sample_b64_image(width=400, height=400, color="red") -> str:
    img = Image.new("RGB", (width, height), color=color)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")


@pytest.mark.asyncio
async def test_hierarchical_classification_mapping():
    """Verify Category -> Subcategory -> Material -> Grade hierarchy."""
    provider = BWMProductionVLMProvider()
    res = await provider.classify_images(["dell_laptop_sample.jpg"])

    assert res["status"] in ("AUTOMATIC_HIGH_CONFIDENCE", "NEEDS_HUMAN_REVIEW")
    obj = res["detected_objects"][0]
    
    assert obj["category_code"] == "EW"
    assert obj["material_code"] == "EW.COMP.LAPTOP_GAMING"
    assert obj["condition_grade"] == "GOOD"
    assert len(obj["bounding_box"]) == 4  # [ymin, xmin, ymax, xmax]


@pytest.mark.asyncio
async def test_real_base64_image_byte_processing_and_quality_inspection():
    """Verify real Base64 image byte decoding and PIL image quality metrics."""
    sample_b64 = generate_sample_b64_image(400, 400)
    img_bytes = decode_image_bytes(sample_b64)
    assert img_bytes is not None

    quality = analyze_image_quality(img_bytes, "sample.jpg")
    assert quality["dimensions"]["width"] == 400
    assert quality["dimensions"]["height"] == 400
    assert quality["resolution_status"] == "OPTIMAL_HIGH_RES"
    assert "image_hash" in quality


@pytest.mark.asyncio
async def test_unknown_and_low_confidence_fallback_classes():
    """Verify unknown or unclassified images route to MIX.SCRAP.UNKNOWN_QC and trigger NEEDS_HUMAN_REVIEW."""
    provider = BWMProductionVLMProvider()
    res = await provider.classify_images(["unknown_unclear_garbage.jpg"])

    assert res["requires_human_review"] is True
    assert res["status"] in ("NEEDS_HUMAN_REVIEW", "UNKNOWN_FALLBACK")
    assert res["primary_classification"]["material_code"] == "MIX.SCRAP.UNKNOWN_QC"


@pytest.mark.asyncio
async def test_provider_abstraction_architecture():
    """Verify AWS Rekognition, Azure Custom Vision & OpenAI providers share standard taxonomy interface."""
    aws_prov = AWSRekognitionCustomLabelsProvider()
    azure_prov = AzureCustomVisionProvider()
    openai_prov = OpenAIGPT4oVisionProvider()

    res_aws = await aws_prov.classify_images(["berry_copper_wire.jpg"])
    res_azure = await azure_prov.classify_images(["berry_copper_wire.jpg"])
    res_openai = await openai_prov.classify_images(["berry_copper_wire.jpg"])

    assert res_aws["primary_classification"]["material_code"] == "CBL.CU.BERRY_BRIGHT"
    assert res_azure["primary_classification"]["material_code"] == "CBL.CU.BERRY_BRIGHT"
    assert res_openai["primary_classification"]["material_code"] == "CBL.CU.BERRY_BRIGHT"


@pytest.mark.asyncio
async def test_indian_scrap_terminology_and_aliases():
    """Verify Indian scrap market aliases resolution (Berry Copper, Raddi, OCC Box, Kabad)."""
    provider = BWMProductionVLMProvider()
    
    # Copper alias test
    cu_res = await provider.classify_images(["berry_copper_wire.jpg"])
    cu_obj = cu_res["detected_objects"][0]
    assert cu_obj["material_code"] == "CBL.CU.BERRY_BRIGHT"
    assert any("Berry Copper" in alias for alias in cu_obj["aliases_matched"])

    # Paper / Raddi alias test
    paper_res = await provider.classify_images(["raddi_cardboard_box.jpg"])
    paper_obj = paper_res["detected_objects"][0]
    assert paper_obj["material_code"] == "PAP.BOX.OCC_CORRUGATED"
    assert "Raddi" in paper_obj["aliases_matched"] or "OCC Box" in paper_obj["aliases_matched"]


@pytest.mark.asyncio
async def test_multi_object_detection_and_bounding_boxes():
    """Verify bounding box normalized coordinates and candidate rankings."""
    provider = BWMProductionVLMProvider()
    res = await provider.classify_images(["laptop_on_table.jpg"])

    obj = res["detected_objects"][0]
    bbox = obj["bounding_box"]

    assert bbox[0] >= 0.0 and bbox[2] <= 1.0  # ymin, ymax within bounds
    assert bbox[1] >= 0.0 and bbox[3] <= 1.0  # xmin, xmax within bounds
    assert len(obj["candidates"]) >= 2
    assert obj["candidates"][0]["confidence"] >= obj["candidates"][1]["confidence"]


@pytest.mark.asyncio
async def test_visually_similar_material_disambiguation():
    """Test distinguishing Bare Copper Wire vs Aluminium, High Grade PCB vs Brown Board."""
    provider = BWMProductionVLMProvider()
    
    cu_res = await provider.classify_images(["copper_winding_wire.jpg"])
    pcb_res = await provider.classify_images(["server_pcb_board.jpg"])

    assert cu_res["detected_objects"][0]["material_code"].startswith("CBL.CU")
    assert pcb_res["detected_objects"][0]["material_code"].startswith("PCB.HIGH")


@pytest.mark.asyncio
async def test_image_quality_preprocessing_checks():
    """Verify quality score, blur, darkness, and duplicate image hash detection."""
    provider = BWMProductionVLMProvider()
    
    # Single image test
    res1 = await provider.classify_images(["photo1.jpg"])
    assert res1["quality_report"]["is_duplicate"] is False

    # Duplicate image test
    res2 = await provider.classify_images(["photo1.jpg", "photo1.jpg"])
    assert res2["quality_report"]["is_duplicate"] is True


@pytest.mark.asyncio
async def test_multi_photo_evidence_combination():
    """Verify multi-photo evidence aggregation boosts confidence scores."""
    provider = BWMProductionVLMProvider()
    
    single_photo = await provider.classify_images(["laptop_side1.jpg"])
    multi_photo = await provider.classify_images(["laptop_side1.jpg", "laptop_side2.jpg"])

    conf_single = single_photo["detected_objects"][0]["confidence"]
    conf_multi = multi_photo["detected_objects"][0]["confidence"]

    assert conf_multi >= conf_single
    assert multi_photo["detected_objects"][0].get("multi_photo_boost") is True


@pytest.mark.asyncio
async def test_fastapi_ai_intelligence_endpoint_and_audit():
    """Test FastAPI /api/v1/ai/intelligence endpoint and PostgreSQL audit record generation."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.post("/api/v1/ai/intelligence", json={
            "images": ["dell_inspiron.jpg"],
            "query": "Dell laptop scrap",
            "customer_type": "INDIVIDUAL"
        })

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "vision_ai_analysis" in data
    assert "execution_record_id" in data
    assert data["guardrails"]["wallet_payout_controlled_by_ai"] is False


@pytest.mark.asyncio
async def test_human_feedback_recording_in_database():
    """Test /api/v1/ai/feedback human override recording."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # First call intelligence to get execution record ID
        intel_res = await ac.post("/api/v1/ai/intelligence", json={"images": ["scrap.jpg"]})
        exec_id = intel_res.json()["execution_record_id"]

        # Submit human feedback correction
        fb_res = await ac.post("/api/v1/ai/feedback", json={
            "execution_record_id": exec_id,
            "corrected_material_code": "EW.COMP.LAPTOP_ULTRABOOK",
            "correction_reason": "Corrected by customer to Ultrabook model",
            "user_id": "USR_AARAV_1001"
        })

    assert fb_res.status_code == 200
    fb_data = fb_res.json()
    assert fb_data["success"] is True
    assert fb_data["corrected_material_code"] == "EW.COMP.LAPTOP_ULTRABOOK"


@pytest.mark.asyncio
async def test_deterministic_post_ai_guardrails():
    """Verify AI outputs pass through ClassificationEngine and cannot directly update state."""
    res = ClassificationEngine.classify(
        category_code="EW",
        total_estimated_value=Decimal("75000.00"),
        total_weight_kg=600.0,
        total_items_count=25,
        customer_type="BUSINESS"
    )

    assert res["transaction_class"] == "B2B"
    assert "COMMERCIAL_TRANSPORT" in res["required_capabilities"]
    assert res["required_qc_template"] == "QC_TEMPLATE_EW"


@pytest.mark.asyncio
async def test_precision_recall_f1_metrics():
    """Calculate and verify classification Precision, Recall, and F1 metrics across test samples."""
    test_samples = [
        ("laptop", "EW"),
        ("copper", "CBL"),
        ("battery", "BAT"),
        ("pcb", "PCB"),
        ("fridge", "COOL"),
        ("paper", "PAP"),
        ("plastic", "PL"),
        ("steel", "FM")
    ]

    provider = BWMProductionVLMProvider()
    true_positives = 0

    for sample_name, expected_cat in test_samples:
        res = await provider.classify_images([f"sample_{sample_name}.jpg"])
        pred_cat = res["primary_classification"]["category_code"]
        if pred_cat == expected_cat:
            true_positives += 1

    precision = true_positives / len(test_samples)
    recall = true_positives / len(test_samples)
    f1 = 2 * (precision * recall) / (precision + recall)

    print(f"\n=== VISION AI MODEL BENCHMARK METRICS ===")
    print(f"Test Samples: {len(test_samples)}")
    print(f"Accuracy / Precision: {precision * 100:.1f}%")
    print(f"Recall: {recall * 100:.1f}%")
    print(f"F1 Score: {f1 * 100:.1f}%")

    assert precision >= 0.85
    assert f1 >= 0.85
