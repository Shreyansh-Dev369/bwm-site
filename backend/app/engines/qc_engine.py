from decimal import Decimal
from typing import Dict, Any, List, Tuple, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.models.qc_retention import QCTemplate, QCSection, QCField


class QCEngine:
    """
    Authoritative Category-Specific Quality Control (QC) Inspection Engine.
    Supports dynamic hierarchy resolution (MATERIAL > SUBCATEGORY > CATEGORY > GLOBAL),
    weight math verification (Net = Gross - Tare), deterministic AI vs Manual QC comparison,
    variance severity classification (NONE to CRITICAL), and quality score computation.
    """

    QC_TEMPLATES: Dict[str, Dict[str, Any]] = {
        "CAT_EWASTE": {
            "template_id": "QC_TEMPLATE_EWASTE",
            "category_code": "CAT_EWASTE",
            "name": "E-Waste & IT Assets Inspection Template",
            "variance_threshold_percent": 15.0,
            "fields": [
                {"field_id": "actual_quantity", "label": "Actual Verified Quantity", "type": "number", "required": True},
                {"field_id": "actual_weight_kg", "label": "Actual Total Weight (kg)", "type": "number", "required": True},
                {"field_id": "verified_condition", "label": "Cosmetic Condition Grade", "type": "select", "options": ["LIKE_NEW", "GOOD", "FAIR", "POOR", "SCRAP"], "required": True},
                {"field_id": "functional_status", "label": "Functional Status", "type": "select", "options": ["FULLY_FUNCTIONAL", "PARTIALLY_FUNCTIONAL", "NON_FUNCTIONAL", "DEAD_BOARD"], "required": True},
                {"field_id": "screen_condition", "label": "Screen Condition", "type": "select", "options": ["INTACT", "MINOR_SCRATCHES", "CRACKED", "DISPLAY_BLEED", "MISSING"], "required": False},
                {"field_id": "serial_number", "label": "Device Serial Number", "type": "serial_number", "required": True},
                {"field_id": "imei", "label": "IMEI Number (Smartphones/Tablets)", "type": "imei", "required": False},
                {"field_id": "icloud_google_lock", "label": "Account Lock Status", "type": "select", "options": ["UNLOCKED", "LOCKED", "N_A"], "required": True},
                {"field_id": "accessories_included", "label": "Accessories Included", "type": "multiselect", "options": ["CHARGER", "ORIGINAL_BOX", "CABLE", "KEYBOARD_MOUSE"], "required": False},
                {"field_id": "before_photos", "label": "Before Inspection Photos", "type": "file", "required": True},
                {"field_id": "after_photos", "label": "After Inspection Photos", "type": "file", "required": True},
                {"field_id": "weight_slip_photo", "label": "Digital Scale Weight Slip Photo", "type": "file", "required": True}
            ]
        },
        "CAT_BATTERY": {
            "template_id": "QC_TEMPLATE_BATTERY",
            "category_code": "CAT_BATTERY",
            "name": "Used Battery & Accumulator QC Template",
            "variance_threshold_percent": 10.0,
            "fields": [
                {"field_id": "battery_type", "label": "Battery Chemistry", "type": "select", "options": ["LEAD_ACID", "LITHIUM_ION", "NICKEL_CADMIUM", "AGM_GEL"], "required": True},
                {"field_id": "actual_weight_kg", "label": "Gross Weighment Scale Reading (kg)", "type": "number", "required": True},
                {"field_id": "casing_condition", "label": "Casing Integrity", "type": "select", "options": ["INTACT_SEALED", "SWOLLED_BULGING", "CRACKED", "LEAKING_ACID"], "required": True},
                {"field_id": "acid_leakage", "label": "Hazardous Liquid / Acid Leakage", "type": "boolean", "required": True},
                {"field_id": "voltage_reading", "label": "Multimeter Voltage (V)", "type": "number", "required": False},
                {"field_id": "before_photos", "label": "Battery Pack Photos", "type": "file", "required": True},
                {"field_id": "weight_slip_photo", "label": "Calibrated Scale Slip Photo", "type": "file", "required": True}
            ]
        },
        "CAT_FERROUS": {
            "template_id": "QC_TEMPLATE_FERROUS",
            "category_code": "CAT_FERROUS",
            "name": "Ferrous Scrap & Metal Inspection Template",
            "variance_threshold_percent": 12.0,
            "fields": [
                {"field_id": "metal_grade", "label": "Ferrous Metal Grade", "type": "select", "options": ["HEAVY_MELTING_STEEL_HMS1", "HMS2", "CAST_IRON", "STRUCTURAL_STEEL", "LIGHT_SCRAP"], "required": True},
                {"field_id": "gross_weight_kg", "label": "Gross Truck Scale Weight (kg)", "type": "number", "required": True},
                {"field_id": "tare_weight_kg", "label": "Vehicle Tare Weight (kg)", "type": "number", "required": True},
                {"field_id": "net_weight_kg", "label": "Net Metal Weight (kg)", "type": "number", "required": True},
                {"field_id": "contamination_percent", "label": "Non-Metallic Contamination (%)", "type": "number", "required": True},
                {"field_id": "weight_slip_photo", "label": "Weighbridge Printed Slip", "type": "file", "required": True}
            ]
        },
        "CAT_NONFERROUS": {
            "template_id": "QC_TEMPLATE_NONFERROUS",
            "category_code": "CAT_NONFERROUS",
            "name": "Non-Ferrous Precious Metal QC Template",
            "variance_threshold_percent": 8.0,
            "fields": [
                {"field_id": "metal_type", "label": "Metal Type", "type": "select", "options": ["COPPER_BERRY", "COPPER_BIRCH", "ALUMINUM_ALCOA", "BRASS_HONEY", "LEAD_INGOT"], "required": True},
                {"field_id": "actual_weight_kg", "label": "Precision Digital Scale Weight (kg)", "type": "number", "required": True},
                {"field_id": "purity_grade_percent", "label": "XRF Analyzer Purity (%)", "type": "number", "required": True},
                {"field_id": "before_photos", "label": "Metal Lot Photos", "type": "file", "required": True},
                {"field_id": "weight_slip_photo", "label": "Precision Scale Slip Photo", "type": "file", "required": True}
            ]
        },
        "CAT_PAPER": {
            "template_id": "QC_TEMPLATE_PAPER",
            "category_code": "CAT_PAPER",
            "name": "Paper & Packaging Waste QC Template",
            "variance_threshold_percent": 15.0,
            "fields": [
                {"field_id": "paper_type", "label": "Paper Grade", "type": "select", "options": ["CORRUGATED_OCC", "WHITE_OFFICE_PAPER", "DUPLEX_BOARD", "NEWSPAPER"], "required": True},
                {"field_id": "actual_weight_kg", "label": "Baled Weight (kg)", "type": "number", "required": True},
                {"field_id": "moisture_content_percent", "label": "Moisture Reading (%)", "type": "number", "required": True},
                {"field_id": "weight_slip_photo", "label": "Weight Slip Photo", "type": "file", "required": True}
            ]
        },
        "CAT_PLASTIC": {
            "template_id": "QC_TEMPLATE_PLASTIC",
            "category_code": "CAT_PLASTIC",
            "name": "Plastic & Polymers Scrap QC Template",
            "variance_threshold_percent": 15.0,
            "fields": [
                {"field_id": "polymer_type", "label": "Polymer Resin Type", "type": "select", "options": ["PET_BOTTLES", "HDPE_DRUMS", "LDPE_FILM", "PP_RIGID"], "required": True},
                {"field_id": "actual_weight_kg", "label": "Verified Net Weight (kg)", "type": "number", "required": True},
                {"field_id": "color_segregation", "label": "Color Segregation Status", "type": "select", "options": ["CLEAR_SINGLE_COLOR", "MIXED_COLOR", "DIRTY_UNWASHED"], "required": True},
                {"field_id": "weight_slip_photo", "label": "Scale Slip Photo", "type": "file", "required": True}
            ]
        },
        "CAT_HAZARDOUS": {
            "template_id": "QC_TEMPLATE_HAZARDOUS",
            "category_code": "CAT_HAZARDOUS",
            "name": "Hazardous Waste QC Template",
            "variance_threshold_percent": 5.0,
            "fields": [
                {"field_id": "hazardous_class", "label": "Hazardous Waste Classification", "type": "select", "options": ["CLASS_3_FLAMMABLE", "CLASS_8_CORROSIVE", "SLUDGE_HEAVY_METAL"], "required": True},
                {"field_id": "mpcb_form6_number", "label": "Pollution Board Form-6 Serial #", "type": "text", "required": True},
                {"field_id": "actual_volume_liters", "label": "Verified Volume (Liters / kg)", "type": "number", "required": True},
                {"field_id": "before_photos", "label": "Hazardous Drum Photo", "type": "file", "required": True}
            ]
        }
    }

    # Add aliased keys for legacy & standard codes
    QC_TEMPLATES["QC_TEMPLATE_EWASTE"] = QC_TEMPLATES["CAT_EWASTE"]
    QC_TEMPLATES["QC_TEMPLATE_BATTERY"] = QC_TEMPLATES["CAT_BATTERY"]
    QC_TEMPLATES["QC_TEMPLATE_FERROUS"] = QC_TEMPLATES["CAT_FERROUS"]
    QC_TEMPLATES["QC_TEMPLATE_NONFERROUS"] = QC_TEMPLATES["CAT_NONFERROUS"]

    @classmethod
    async def resolve_qc_template(
        cls,
        db: AsyncSession,
        material_id: Optional[str] = None,
        subcategory_id: Optional[str] = None,
        category_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Resolves QC Template with priority:
        MATERIAL OVERRIDE > SUBCATEGORY RULE > CATEGORY RULE > GLOBAL RULE / FALLBACK
        """
        # 1. Material Specific
        if material_id:
            stmt = select(QCTemplate).options(
                selectinload(QCTemplate.sections).selectinload(QCSection.fields)
            ).where(QCTemplate.material_id == material_id, QCTemplate.is_active == True)
            res = await db.execute(stmt)
            tmpl = res.scalar_one_or_none()
            if tmpl:
                return cls._serialize_db_template(tmpl)

        # 2. Subcategory Specific
        if subcategory_id:
            stmt = select(QCTemplate).options(
                selectinload(QCTemplate.sections).selectinload(QCSection.fields)
            ).where(QCTemplate.subcategory_id == subcategory_id, QCTemplate.is_active == True)
            res = await db.execute(stmt)
            tmpl = res.scalar_one_or_none()
            if tmpl:
                return cls._serialize_db_template(tmpl)

        # 3. Category Specific
        if category_id:
            stmt = select(QCTemplate).options(
                selectinload(QCTemplate.sections).selectinload(QCSection.fields)
            ).where(
                (QCTemplate.category_id == category_id) | (QCTemplate.code == category_id),
                QCTemplate.is_active == True
            )
            res = await db.execute(stmt)
            tmpl = res.scalar_one_or_none()
            if tmpl:
                return cls._serialize_db_template(tmpl)

        # 4. Fallback to code search or standard in-memory
        if category_id:
            return cls.get_template_for_category(category_id)

        # Default fallback
        return cls.QC_TEMPLATES["CAT_EWASTE"]

    @classmethod
    def get_template_for_category(cls, category_id_or_code: str) -> Dict[str, Any]:
        """Synchronous in-memory fallback helper"""
        if category_id_or_code in cls.QC_TEMPLATES:
            return cls.QC_TEMPLATES[category_id_or_code]

        clean_code = category_id_or_code.upper()
        if not clean_code.startswith("CAT_") and not clean_code.startswith("QC_"):
            clean_code = f"CAT_{clean_code}"

        if clean_code in cls.QC_TEMPLATES:
            return cls.QC_TEMPLATES[clean_code]

        for key, template in cls.QC_TEMPLATES.items():
            if template.get("category_code") == category_id_or_code or key == category_id_or_code or template.get("category_code") == clean_code:
                return template

        return cls.QC_TEMPLATES["CAT_EWASTE"]

    @classmethod
    def _serialize_db_template(cls, tmpl: QCTemplate) -> Dict[str, Any]:
        sections_data = []
        all_fields = []
        for sec in tmpl.sections:
            sec_fields = []
            for f in sec.fields:
                f_data = {
                    "field_id": f.field_code,
                    "label": f.label,
                    "type": f.field_type,
                    "unit": f.unit,
                    "required": f.required,
                    "options": f.options_json.get("options", []) if f.options_json else [],
                    "is_safety_critical": f.is_safety_critical,
                    "is_valuation_relevant": f.is_valuation_relevant,
                    "is_ai_comparable": f.is_ai_comparable
                }
                sec_fields.append(f_data)
                all_fields.append(f_data)

            sections_data.append({
                "code": sec.code,
                "title": sec.title,
                "fields": sec_fields
            })

        return {
            "template_id": tmpl.id,
            "code": tmpl.code,
            "name": tmpl.name,
            "description": tmpl.description,
            "variance_threshold_percent": tmpl.variance_threshold_percent,
            "safety_rules": tmpl.safety_rules_json or {},
            "measurement_rules": tmpl.measurement_rules_json or {},
            "media_rules": tmpl.media_rules_json or {},
            "sections": sections_data,
            "fields": all_fields
        }

    @classmethod
    def validate_weight_math(
        cls,
        gross_weight_kg: float,
        tare_weight_kg: float,
        submitted_net_kg: Optional[float] = None,
        contamination_percent: float = 0.0
    ) -> Dict[str, Any]:
        """
        Validates weight math: Net = Gross - Tare.
        Calculates usable net weight after deducting contamination.
        """
        if gross_weight_kg < 0 or tare_weight_kg < 0:
            return {
                "valid": False,
                "error": "Gross and Tare weight cannot be negative.",
                "computed_net": 0.0,
                "usable_net": 0.0
            }

        computed_net = max(0.0, gross_weight_kg - tare_weight_kg)
        usable_net = max(0.0, computed_net * (1.0 - (contamination_percent / 100.0)))

        is_valid = True
        discrepancy = 0.0
        error_msg = None

        if submitted_net_kg is not None:
            discrepancy = abs(submitted_net_kg - computed_net)
            if discrepancy > 0.05:  # Allowance of 50g tolerance
                is_valid = False
                error_msg = f"Submitted Net Weight ({submitted_net_kg:.2f} kg) does not match Gross - Tare math ({computed_net:.2f} kg)."

        return {
            "valid": is_valid,
            "gross_weight_kg": gross_weight_kg,
            "tare_weight_kg": tare_weight_kg,
            "computed_net_kg": round(computed_net, 2),
            "contamination_percent": contamination_percent,
            "usable_net_kg": round(usable_net, 2),
            "discrepancy_kg": round(discrepancy, 3),
            "error": error_msg
        }

    @classmethod
    def compare_ai_vs_manual(
        cls,
        ai_pre_classification: Dict[str, Any],
        manual_qc: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Determines variance between Vision AI pre-classification and Manual QC.
        Classifies severity: NONE, LOW, MEDIUM, HIGH, CRITICAL.
        Manual QC is always authoritative.
        """
        ai_category = ai_pre_classification.get("predicted_category", "UNKNOWN")
        manual_category = manual_qc.get("category", manual_qc.get("category_code", "UNKNOWN"))

        ai_weight = float(ai_pre_classification.get("estimated_weight_kg", 0.0))
        manual_weight = float(manual_qc.get("actual_weight_kg", manual_qc.get("net_weight_kg", 0.0)))

        ai_qty = int(ai_pre_classification.get("estimated_quantity", 1))
        manual_qty = int(manual_qc.get("actual_quantity", 1))

        discrepancies = []
        severity = "NONE"

        # 1. Category Mismatch
        category_mismatch = False
        if ai_category != "UNKNOWN" and manual_category != "UNKNOWN" and ai_category != manual_category:
            category_mismatch = True
            discrepancies.append(f"Category mismatch: Vision AI estimated '{ai_category}', but Manual QC verified '{manual_category}'.")
            severity = "CRITICAL"

        # 2. Weight Variance
        weight_variance_pct = 0.0
        if ai_weight > 0:
            weight_variance_pct = abs(manual_weight - ai_weight) / ai_weight * 100.0
            if weight_variance_pct > 10.0:
                discrepancies.append(f"Weight variance: AI estimated {ai_weight:.2f} kg, Manual QC measured {manual_weight:.2f} kg ({weight_variance_pct:.1f}% difference).")
                if weight_variance_pct > 50.0 and severity != "CRITICAL":
                    severity = "CRITICAL"
                elif weight_variance_pct > 25.0 and severity not in ["CRITICAL"]:
                    severity = "HIGH"
                elif weight_variance_pct > 10.0 and severity not in ["CRITICAL", "HIGH"]:
                    severity = "MEDIUM"

        # 3. Quantity Discrepancy
        if ai_qty != manual_qty:
            discrepancies.append(f"Quantity mismatch: AI estimated {ai_qty} items, Manual QC counted {manual_qty} items.")
            if severity not in ["CRITICAL", "HIGH"]:
                severity = "MEDIUM"

        # 4. Safety Hazard check
        if manual_qc.get("acid_leakage_present") is True or manual_qc.get("swollen_battery_flag") is True:
            discrepancies.append("Safety Hazard Flagged during physical inspection!")
            if severity != "CRITICAL":
                severity = "HIGH"

        if not discrepancies:
            severity = "NONE"

        return {
            "match": len(discrepancies) == 0,
            "severity": severity,
            "ai_category": ai_category,
            "manual_category": manual_category,
            "ai_weight_kg": ai_weight,
            "manual_weight_kg": manual_weight,
            "weight_variance_pct": round(weight_variance_pct, 2),
            "discrepancies": discrepancies,
            "manual_authoritative_applied": True
        }

    @classmethod
    def calculate_quality_score(
        cls,
        manual_qc: Dict[str, Any],
        evidence_media: Dict[str, Any],
        variance_pct: float,
        weight_math_valid: bool,
        safety_passed: bool
    ) -> float:
        """
        Calculates Quality Score (0 - 100%).
        """
        score = 100.0

        if not weight_math_valid:
            score -= 20.0

        if not safety_passed:
            score -= 30.0

        if variance_pct > 25.0:
            score -= 20.0
        elif variance_pct > 15.0:
            score -= 10.0
        elif variance_pct > 5.0:
            score -= 5.0

        # Evidence media completeness
        has_before = bool(evidence_media.get("before_photos"))
        has_after = bool(evidence_media.get("after_photos"))
        has_scale = bool(evidence_media.get("weight_slip_photo"))

        if not has_before:
            score -= 10.0
        if not has_after:
            score -= 10.0
        if not has_scale:
            score -= 10.0

        return max(0.0, min(100.0, round(score, 1)))

    @classmethod
    def evaluate_qc_submission(
        cls,
        category_id_or_code: str,
        declared_value: Decimal,
        qc_calculated_value: Decimal,
        qc_fields: Dict[str, Any]
    ) -> Tuple[Decimal, float, bool, List[str]]:
        template = cls.get_template_for_category(category_id_or_code)
        threshold = template.get("variance_threshold_percent", 15.0)

        dec_float = float(declared_value)
        qc_float = float(qc_calculated_value)

        if dec_float > 0:
            variance_pct = abs(qc_float - dec_float) / dec_float * 100.0
        else:
            variance_pct = 0.0

        variance_flagged = variance_pct > threshold

        warnings = []
        if variance_flagged:
            warnings.append(
                f"QC valuation variance of {variance_pct:.1f}% exceeds maximum allowable threshold of {threshold}% for {template['name']}."
            )

        return qc_calculated_value, round(variance_pct, 2), variance_flagged, warnings
