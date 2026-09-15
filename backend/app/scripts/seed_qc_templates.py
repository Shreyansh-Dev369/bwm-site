import asyncio
import logging
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.qc_retention import QCTemplate, QCTemplateVersion, QCSection, QCField

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed_qc_templates")

SEED_TEMPLATES = [
    {
        "code": "QC_TEMPLATE_EWASTE",
        "name": "E-Waste & IT Assets Inspection Template",
        "description": "Standard QC protocol for electronic waste, IT hardware, desktops, laptops, and mobile devices.",
        "variance_threshold_percent": 15.0,
        "safety_rules_json": {
            "battery_leak_check": True,
            "sharp_edge_warning": True,
            "hazards": ["Lithium Battery Bulge", "Broken Cathode Ray Tube Glass", "Corroded Electrolytic Capacitors"]
        },
        "measurement_rules_json": {
            "require_gross_tare": False,
            "unit": "kg",
            "quantity_unit": "pieces"
        },
        "media_rules_json": {
            "required_photos": ["before_photos", "after_photos", "weight_slip_photo", "serial_number_photo"]
        },
        "sections": [
            {
                "code": "SEC_GENERAL",
                "title": "General Identification & Verification",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "actual_quantity",
                        "label": "Actual Verified Item Count",
                        "field_type": "number",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "verified_condition",
                        "label": "Cosmetic Condition Grade",
                        "field_type": "select",
                        "required": True,
                        "display_order": 2,
                        "options_json": {"options": ["LIKE_NEW", "GOOD", "FAIR", "POOR", "SCRAP"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "functional_status",
                        "label": "Functional / Power-On Status",
                        "field_type": "select",
                        "required": True,
                        "display_order": 3,
                        "options_json": {"options": ["FULLY_FUNCTIONAL", "PARTIALLY_FUNCTIONAL", "NON_FUNCTIONAL", "DEAD_BOARD"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            },
            {
                "code": "SEC_SPECS",
                "title": "Hardware & Serial Numbers",
                "display_order": 2,
                "fields": [
                    {
                        "field_code": "serial_number",
                        "label": "Device Serial Number / Asset Tag",
                        "field_type": "serial_number",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": False,
                        "is_ai_comparable": False
                    },
                    {
                        "field_code": "icloud_google_lock",
                        "label": "Account Lock / Activation Status",
                        "field_type": "select",
                        "required": True,
                        "display_order": 2,
                        "options_json": {"options": ["UNLOCKED", "LOCKED", "N_A"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": False
                    },
                    {
                        "field_code": "accessories_included",
                        "label": "Accessories Present",
                        "field_type": "multiselect",
                        "required": False,
                        "display_order": 3,
                        "options_json": {"options": ["CHARGER", "ORIGINAL_BOX", "CABLE", "KEYBOARD_MOUSE"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            },
            {
                "code": "SEC_MEASUREMENTS",
                "title": "Weight & Quantity Measurements",
                "display_order": 3,
                "fields": [
                    {
                        "field_code": "actual_weight_kg",
                        "label": "Actual Verified Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            },
            {
                "code": "SEC_SAFETY",
                "title": "Safety & Environmental Compliance",
                "display_order": 4,
                "fields": [
                    {
                        "field_code": "swollen_battery_flag",
                        "label": "Swollen / Damaged Battery Present?",
                        "field_type": "boolean",
                        "required": True,
                        "display_order": 1,
                        "is_safety_critical": True
                    },
                    {
                        "field_code": "data_sanitization_required",
                        "label": "Storage Drive Requires Digital Destruction Certificate?",
                        "field_type": "boolean",
                        "required": True,
                        "display_order": 2,
                        "is_safety_critical": False
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_BATTERY",
        "name": "Used Battery & Accumulator QC Template",
        "description": "Inspection template for Lead-Acid, Li-ion, and Industrial Batteries with chemical safety hazard checks.",
        "variance_threshold_percent": 10.0,
        "safety_rules_json": {
            "hazard_class": "CLASS_8_CORROSIVE",
            "mandatory_ppi": ["Acid Resistant Gloves", "Goggles", "Face Shield"],
            "hazards": ["Acid Spill", "Thermal Runaway", "Terminal Short Circuit"]
        },
        "measurement_rules_json": {
            "require_gross_tare": False,
            "unit": "kg"
        },
        "media_rules_json": {
            "required_photos": ["before_photos", "weight_slip_photo", "hazard_label_photo"]
        },
        "sections": [
            {
                "code": "SEC_BATTERY_SPECS",
                "title": "Battery Chemistry & Rating",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "battery_chemistry",
                        "label": "Battery Chemistry Type",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["LEAD_ACID", "LITHIUM_ION", "NICKEL_CADMIUM", "AGM_GEL", "OTHER"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "voltage_reading",
                        "label": "Multimeter Open-Circuit Voltage (V)",
                        "field_type": "number",
                        "unit": "V",
                        "required": False,
                        "display_order": 2,
                        "is_valuation_relevant": True
                    }
                ]
            },
            {
                "code": "SEC_MEASUREMENTS",
                "title": "Weight & Mass Determination",
                "display_order": 2,
                "fields": [
                    {
                        "field_code": "actual_weight_kg",
                        "label": "Verified Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            },
            {
                "code": "SEC_HAZARD_SAFETY",
                "title": "Hazmat & Spill Inspection",
                "display_order": 3,
                "fields": [
                    {
                        "field_code": "acid_leakage_present",
                        "label": "Acid Leakage or Fluid Discharge Observed?",
                        "field_type": "boolean",
                        "required": True,
                        "display_order": 1,
                        "is_safety_critical": True
                    },
                    {
                        "field_code": "casing_integrity",
                        "label": "Casing & Terminal Condition",
                        "field_type": "select",
                        "required": True,
                        "display_order": 2,
                        "options_json": {"options": ["INTACT_SEALED", "SWOLLED_BULGING", "CRACKED", "LEAKING_ACID"]},
                        "is_safety_critical": True,
                        "is_valuation_relevant": True
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_FERROUS",
        "name": "Ferrous Scrap & Structural Steel QC Template",
        "description": "Weighbridge gross-tare weight verification, grade assessment, and moisture/rust deduction for steel and iron.",
        "variance_threshold_percent": 12.0,
        "safety_rules_json": {
            "hazards": ["Sharp Metal Edges", "Overweight Cargo", "Radioactive Scrap Contamination"]
        },
        "measurement_rules_json": {
            "require_gross_tare": True,
            "unit": "kg"
        },
        "media_rules_json": {
            "required_photos": ["before_photos", "weight_slip_photo"]
        },
        "sections": [
            {
                "code": "SEC_GRADE",
                "title": "Metal Grade & Categorization",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "metal_grade",
                        "label": "Ferrous Scrap Grade",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["HEAVY_MELTING_STEEL_HMS1", "HMS2", "CAST_IRON", "STRUCTURAL_STEEL", "LIGHT_SCRAP", "BORINGS_TURNINGS"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            },
            {
                "code": "SEC_WEIGHT_MATH",
                "title": "Weighbridge Gross & Tare Measurement",
                "display_order": 2,
                "fields": [
                    {
                        "field_code": "gross_weight_kg",
                        "label": "Gross Vehicle / Bin Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": True
                    },
                    {
                        "field_code": "tare_weight_kg",
                        "label": "Tare Vehicle / Bin Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 2,
                        "is_valuation_relevant": True
                    },
                    {
                        "field_code": "net_weight_kg",
                        "label": "Net Metal Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 3,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "contamination_deduction_percent",
                        "label": "Dirt & Non-Metallic Deduction (%)",
                        "field_type": "number",
                        "unit": "%",
                        "required": True,
                        "display_order": 4,
                        "is_valuation_relevant": True
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_NONFERROUS",
        "name": "Non-Ferrous Metals (Copper/Brass/Aluminum) QC Template",
        "description": "High-precision weighing and alloy purity analysis for non-ferrous precious metals.",
        "variance_threshold_percent": 8.0,
        "safety_rules_json": {},
        "measurement_rules_json": {"unit": "kg"},
        "media_rules_json": {"required_photos": ["before_photos", "weight_slip_photo"]},
        "sections": [
            {
                "code": "SEC_NONFERROUS_SPECS",
                "title": "Alloy Purity & Wire Insulation",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "metal_type",
                        "label": "Metal / Alloy Classification",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["COPPER_BERRY_HEAVY", "COPPER_BIRCH_LIGHT", "INSULATED_COPPER_WIRE", "ALUMINUM_EXCLUSIONS", "BRASS_HONEY", "LEAD_INGOT"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "purity_percentage",
                        "label": "XRF Analyzer Purity (%)",
                        "field_type": "number",
                        "unit": "%",
                        "required": False,
                        "display_order": 2,
                        "is_valuation_relevant": True
                    }
                ]
            },
            {
                "code": "SEC_MEASUREMENTS",
                "title": "Precision Weighment",
                "display_order": 2,
                "fields": [
                    {
                        "field_code": "actual_weight_kg",
                        "label": "Precision Digital Scale Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 1,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_PAPER",
        "name": "Paper & Packaging Waste QC Template",
        "description": "Moisture level inspection and bale weight measurement for OCC corrugated boxes, white paper, and newsprint.",
        "variance_threshold_percent": 15.0,
        "safety_rules_json": {},
        "measurement_rules_json": {"unit": "kg"},
        "media_rules_json": {"required_photos": ["before_photos", "weight_slip_photo"]},
        "sections": [
            {
                "code": "SEC_PAPER_DETAILS",
                "title": "Grade & Moisture Content",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "paper_type",
                        "label": "Paper Grade",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["CORRUGATED_OCC", "WHITE_OFFICE_PAPER", "DUPLEX_BOARD", "NEWSPAPER", "MIXED_PAPER"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "moisture_content_percent",
                        "label": "Moisture Reading (%)",
                        "field_type": "number",
                        "unit": "%",
                        "required": True,
                        "display_order": 2,
                        "is_valuation_relevant": True
                    },
                    {
                        "field_code": "actual_weight_kg",
                        "label": "Baled Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 3,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_PLASTIC",
        "name": "Plastic & Polymers Scrap QC Template",
        "description": "Polymer resin classification, color segregation, and contamination verification.",
        "variance_threshold_percent": 15.0,
        "safety_rules_json": {},
        "measurement_rules_json": {"unit": "kg"},
        "media_rules_json": {"required_photos": ["before_photos", "weight_slip_photo"]},
        "sections": [
            {
                "code": "SEC_PLASTIC_DETAILS",
                "title": "Resin Type & Segregation",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "polymer_type",
                        "label": "Polymer Resin Type",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["PET_BOTTLES", "HDPE_DRUMS", "LDPE_FILM", "PP_RIGID", "PS_EXPANDED", "PVC_RIGID"]},
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    },
                    {
                        "field_code": "color_segregation",
                        "label": "Color Segregation Status",
                        "field_type": "select",
                        "required": True,
                        "display_order": 2,
                        "options_json": {"options": ["CLEAR_SINGLE_COLOR", "MIXED_COLOR", "DIRTY_UNWASHED"]},
                        "is_valuation_relevant": True
                    },
                    {
                        "field_code": "actual_weight_kg",
                        "label": "Verified Net Weight (kg)",
                        "field_type": "number",
                        "unit": "kg",
                        "required": True,
                        "display_order": 3,
                        "is_valuation_relevant": True,
                        "is_ai_comparable": True
                    }
                ]
            }
        ]
    },
    {
        "code": "QC_TEMPLATE_HAZARDOUS",
        "name": "Hazardous Waste & Chemical Container QC Template",
        "description": "State Pollution Control Board Manifest Form-6 compliance check and container containment audit.",
        "variance_threshold_percent": 5.0,
        "safety_rules_json": {
            "hazard_class": "HAZARDOUS_CHEMICAL",
            "is_regulatory_strict": True
        },
        "measurement_rules_json": {"unit": "liters"},
        "media_rules_json": {"required_photos": ["before_photos", "manifest_photo"]},
        "sections": [
            {
                "code": "SEC_HAZMAT_COMPLIANCE",
                "title": "Regulatory Manifest & Container Audit",
                "display_order": 1,
                "fields": [
                    {
                        "field_code": "hazardous_class",
                        "label": "Hazardous Waste Classification",
                        "field_type": "select",
                        "required": True,
                        "display_order": 1,
                        "options_json": {"options": ["CLASS_3_FLAMMABLE_LIQUID", "CLASS_8_CORROSIVE", "SLUDGE_HEAVY_METAL", "CHEMICAL_CONTAINER"]},
                        "is_valuation_relevant": True,
                        "is_safety_critical": True
                    },
                    {
                        "field_code": "mpcb_form6_number",
                        "label": "Pollution Board Form-6 Serial #",
                        "field_type": "text",
                        "required": True,
                        "display_order": 2,
                        "is_safety_critical": True
                    },
                    {
                        "field_code": "actual_volume_liters",
                        "label": "Verified Volume (Liters / kg)",
                        "field_type": "number",
                        "unit": "L",
                        "required": True,
                        "display_order": 3,
                        "is_valuation_relevant": True
                    }
                ]
            }
        ]
    }
]


async def seed_qc_templates():
    async with AsyncSessionLocal() as session:
        logger.info("Starting QC Templates database seeding...")
        for tmpl_data in SEED_TEMPLATES:
            stmt = select(QCTemplate).where(QCTemplate.code == tmpl_data["code"])
            res = await session.execute(stmt)
            existing_tmpl = res.scalar_one_or_none()

            if existing_tmpl:
                logger.info(f"QC Template '{tmpl_data['code']}' already exists. Skipping.")
                continue

            # Create new QCTemplate
            tmpl = QCTemplate(
                code=tmpl_data["code"],
                name=tmpl_data["name"],
                description=tmpl_data.get("description"),
                variance_threshold_percent=tmpl_data.get("variance_threshold_percent", 15.0),
                safety_rules_json=tmpl_data.get("safety_rules_json"),
                measurement_rules_json=tmpl_data.get("measurement_rules_json"),
                media_rules_json=tmpl_data.get("media_rules_json"),
                is_active=True
            )
            session.add(tmpl)
            await session.flush()

            # Create Version log
            version = QCTemplateVersion(
                template_id=tmpl.id,
                version=1,
                schema_json=tmpl_data,
                change_summary="Initial Production Seed Version 1.0",
                created_by="SYSTEM_SEED"
            )
            session.add(version)

            # Create Sections and Fields
            for sec_data in tmpl_data.get("sections", []):
                sec = QCSection(
                    template_id=tmpl.id,
                    code=sec_data["code"],
                    title=sec_data["title"],
                    display_order=sec_data.get("display_order", 0)
                )
                session.add(sec)
                await session.flush()

                for fld_data in sec_data.get("fields", []):
                    fld = QCField(
                        template_id=tmpl.id,
                        section_id=sec.id,
                        field_code=fld_data["field_code"],
                        label=fld_data["label"],
                        field_type=fld_data.get("field_type", "text"),
                        unit=fld_data.get("unit"),
                        required=fld_data.get("required", False),
                        display_order=fld_data.get("display_order", 0),
                        options_json=fld_data.get("options_json"),
                        is_safety_critical=fld_data.get("is_safety_critical", False),
                        is_valuation_relevant=fld_data.get("is_valuation_relevant", True),
                        is_ai_comparable=fld_data.get("is_ai_comparable", True)
                    )
                    session.add(fld)

        await session.commit()
        logger.info("QC Templates database seeding completed successfully!")


if __name__ == "__main__":
    asyncio.run(seed_qc_templates())
