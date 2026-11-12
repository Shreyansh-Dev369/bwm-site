"""
Idempotent B2C Catalog, Mumbai Demo Vendors, Registered B2C Vehicles, Drivers, and Wallets Seeder.
Ensures configurable consumer recyclable taxonomy and realistic heterogeneous vehicle fleet data.
"""
import asyncio
import logging
from decimal import Decimal
from sqlalchemy import select
from app.core.database import AsyncSessionLocal, async_engine, Base
from app.core.security import hash_password
from app.models.user import User, Customer, Address
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.models.b2c_dispatch import B2CMaterialSpec, VendorVehicle, DriverProfile
from app.models.material_master import MaterialCategory, MaterialSubcategory, Material
from app.scripts.seed_material_master import expand_and_seed_material_master

logger = logging.getLogger("seed_b2c_catalog")


B2C_CATALOG_SPECS = [
    # Paper & Cardboard
    {
        "material_code": "PAP.NEWS.NEWSPAPER",
        "category_key": "PAPER",
        "category_label": "Paper & Cardboard",
        "display_name": "Newspapers",
        "description": "Clean dry household newspapers in stacks or bundles.",
        "unit_label": "kg bundle",
        "condition_options": ["DRY_CLEAN", "SLIGHTLY_DAMP", "MIXED"],
        "avg_weight_kg": 4.0, "min_weight_kg": 2.0, "max_weight_kg": 7.0,
        "volume_liters": 12.0, "length_cm": 40.0, "width_cm": 32.0, "height_cm": 18.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": "DRY_COVER_PAPER",
        "indicative_rate_min": 12.0, "indicative_rate_max": 16.0, "rate_unit": "kg", "popular_rank": 1,
    },
    {
        "material_code": "PAP.OCC.CORRUGATED",
        "category_key": "PAPER",
        "category_label": "Paper & Cardboard",
        "display_name": "Cardboard Boxes",
        "description": "Flattened delivery cartons and brown corrugated boxes.",
        "unit_label": "bundle",
        "condition_options": ["FLATTENED_DRY", "UNFLATTENED", "MIXED"],
        "avg_weight_kg": 3.5, "min_weight_kg": 1.5, "max_weight_kg": 6.0,
        "volume_liters": 24.0, "length_cm": 65.0, "width_cm": 45.0, "height_cm": 25.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": "DRY_COVER_PAPER",
        "indicative_rate_min": 10.0, "indicative_rate_max": 14.0, "rate_unit": "kg", "popular_rank": 2,
    },
    {
        "material_code": "PAP.BOOK.MIXED",
        "category_key": "PAPER",
        "category_label": "Paper & Cardboard",
        "display_name": "Books & Office Paper",
        "description": "Old notebooks, magazines, textbooks, and shredded/sorted sheets.",
        "unit_label": "stack",
        "condition_options": ["GOOD", "MIXED"],
        "avg_weight_kg": 5.0, "min_weight_kg": 2.5, "max_weight_kg": 9.0,
        "volume_liters": 10.0, "length_cm": 35.0, "width_cm": 28.0, "height_cm": 22.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": "DRY_COVER_PAPER",
        "indicative_rate_min": 11.0, "indicative_rate_max": 15.0, "rate_unit": "kg", "popular_rank": 5,
    },
    # Plastics
    {
        "material_code": "PL.PET.BOTTLES",
        "category_key": "PLASTIC",
        "category_label": "Plastics",
        "display_name": "Plastic Bottles (PET)",
        "description": "Empty clean water/beverage PET bottles (count or bag).",
        "unit_label": "piece",
        "condition_options": ["CLEAN_RINSED", "MIXED"],
        "avg_weight_kg": 0.04, "min_weight_kg": 0.025, "max_weight_kg": 0.07,
        "volume_liters": 1.2, "length_cm": 28.0, "width_cm": 9.0, "height_cm": 9.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 16.0, "indicative_rate_max": 24.0, "rate_unit": "kg", "popular_rank": 3,
    },
    {
        "material_code": "PL.HDPE.CONTAINERS",
        "category_key": "PLASTIC",
        "category_label": "Plastics",
        "display_name": "Plastic Containers & Buckets",
        "description": "Household tubs, detergent bottles, crates, and rigid HDPE containers.",
        "unit_label": "piece",
        "condition_options": ["GOOD", "CRACKED_SCRAP"],
        "avg_weight_kg": 0.65, "min_weight_kg": 0.3, "max_weight_kg": 1.4,
        "volume_liters": 10.0, "length_cm": 35.0, "width_cm": 35.0, "height_cm": 35.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 18.0, "indicative_rate_max": 28.0, "rate_unit": "kg", "popular_rank": 6,
    },
    # Metals
    {
        "material_code": "MET.AL.CANS",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Aluminium Cans & Kitchenware",
        "description": "Clean aluminium beverage cans, foils, and utensils.",
        "unit_label": "piece",
        "condition_options": ["CLEAN_SORTED", "MIXED"],
        "avg_weight_kg": 0.08, "min_weight_kg": 0.02, "max_weight_kg": 0.35,
        "volume_liters": 0.6, "length_cm": 15.0, "width_cm": 10.0, "height_cm": 10.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 95.0, "indicative_rate_max": 130.0, "rate_unit": "kg", "popular_rank": 7,
    },
    {
        "material_code": "MET.FE.IRON_STEEL",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Iron & Steel Scrap",
        "description": "Household iron frames, steel rods, racks, and grilles.",
        "unit_label": "piece",
        "condition_options": ["HEAVY_CLEAN", "RUSTED_SCRAP"],
        "avg_weight_kg": 6.0, "min_weight_kg": 2.5, "max_weight_kg": 12.0,
        "volume_liters": 14.0, "length_cm": 90.0, "width_cm": 40.0, "height_cm": 25.0,
        "min_vehicle_type": "EV_THREE_WHEELER",
        "handling_requirement": "HEAVY_SHARP_EDGES",
        "indicative_rate_min": 26.0, "indicative_rate_max": 35.0, "rate_unit": "kg", "popular_rank": 8,
    },
    {
        "material_code": "MET.CU.CABLE_WIRE",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Copper Items & Cables",
        "description": "Copper windings, heavy electrical wiring, and copper vessels.",
        "unit_label": "bundle",
        "condition_options": ["STRIPPED_BRIGHT", "INSULATED_MIXED"],
        "avg_weight_kg": 1.8, "min_weight_kg": 0.8, "max_weight_kg": 3.5,
        "volume_liters": 3.5, "length_cm": 35.0, "width_cm": 25.0, "height_cm": 12.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": None,
        "indicative_rate_min": 420.0, "indicative_rate_max": 640.0, "rate_unit": "kg", "popular_rank": 9,
    },
    {
        "material_code": "CBL.CU.BERRY_BRIGHT",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Insulated / Bright Copper Cable",
        "description": "Copper wiring & cable harness scrap sorted by stripping grade.",
        "unit_label": "coil",
        "condition_options": ["GOOD", "MIXED", "SCRAP"],
        "avg_weight_kg": 2.2, "min_weight_kg": 1.0, "max_weight_kg": 4.0,
        "volume_liters": 4.0, "length_cm": 38.0, "width_cm": 28.0, "height_cm": 15.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": None,
        "indicative_rate_min": 450.0, "indicative_rate_max": 680.0, "rate_unit": "kg", "popular_rank": 20,
    },
    {
        "material_code": "MET.BR.BRASS",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Brass Items & Fittings",
        "description": "Brass taps, valves, decorative brassware, and hardware.",
        "unit_label": "piece",
        "condition_options": ["CLEAN_SORTED", "MIXED"],
        "avg_weight_kg": 1.2, "min_weight_kg": 0.5, "max_weight_kg": 2.5,
        "volume_liters": 2.0, "length_cm": 25.0, "width_cm": 20.0, "height_cm": 15.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 360.0, "indicative_rate_max": 470.0, "rate_unit": "kg", "popular_rank": 11,
    },
    {
        "material_code": "MET.MIX.HOUSEHOLD",
        "category_key": "METAL",
        "category_label": "Metals",
        "display_name": "Household Metal Scrap",
        "description": "Mixed metal containers, tins, racks, and hardware.",
        "unit_label": "piece",
        "condition_options": ["GOOD", "SCRAP"],
        "avg_weight_kg": 1.5, "min_weight_kg": 0.7, "max_weight_kg": 3.0,
        "volume_liters": 6.0, "length_cm": 35.0, "width_cm": 25.0, "height_cm": 20.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 28.0, "indicative_rate_max": 42.0, "rate_unit": "kg", "popular_rank": 12,
    },
    # E-Waste & Electronics
    {
        "material_code": "EW.COMP.LAPTOP",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Computers & Laptops",
        "description": "Used laptops, desktops, CPUs, and tablets (working or non-working).",
        "unit_label": "unit",
        "condition_options": ["LIKE_NEW", "GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 2.3, "min_weight_kg": 1.4, "max_weight_kg": 4.0,
        "volume_liters": 4.5, "length_cm": 40.0, "width_cm": 30.0, "height_cm": 6.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": "PROTECT_SCREEN_DRY",
        "indicative_rate_min": 800.0, "indicative_rate_max": 4200.0, "rate_unit": "unit", "popular_rank": 4,
    },
    {
        "material_code": "EW.COMP.LAPTOP_GAMING",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Performance / Workstation Laptop",
        "description": "Dedicated GPU or high-spec laptops checked for power-on and motherboard grade.",
        "unit_label": "unit",
        "condition_options": ["LIKE_NEW", "GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 2.8, "min_weight_kg": 2.0, "max_weight_kg": 3.8,
        "volume_liters": 5.5, "length_cm": 42.0, "width_cm": 32.0, "height_cm": 7.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": "PROTECT_SCREEN_DRY",
        "indicative_rate_min": 1800.0, "indicative_rate_max": 6500.0, "rate_unit": "unit", "popular_rank": 18,
    },
    {
        "material_code": "EW.MOB.SMARTPHONE",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Mobile Phones",
        "description": "Smartphones and feature phones (wipe data recommended before handover).",
        "unit_label": "unit",
        "condition_options": ["LIKE_NEW", "GOOD", "FAIR", "DEAD"],
        "avg_weight_kg": 0.2, "min_weight_kg": 0.15, "max_weight_kg": 0.28,
        "volume_liters": 0.4, "length_cm": 17.0, "width_cm": 9.0, "height_cm": 3.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": "IMEI_AND_LOCK_CHECK",
        "indicative_rate_min": 250.0, "indicative_rate_max": 2200.0, "rate_unit": "unit", "popular_rank": 4,
    },
    {
        "material_code": "EW.MON.DISPLAY",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Computer Monitor / Display",
        "description": "LCD/LED computer monitors and compact desktop displays.",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 4.2, "min_weight_kg": 2.8, "max_weight_kg": 6.5,
        "volume_liters": 28.0, "length_cm": 60.0, "width_cm": 22.0, "height_cm": 45.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": "PROTECT_SCREEN_DRY",
        "indicative_rate_min": 220.0, "indicative_rate_max": 620.0, "rate_unit": "unit", "popular_rank": 10,
    },
    {
        "material_code": "EW.ACC.CHARGERS_CABLES",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Chargers, Power Bricks & Cables",
        "description": "USB cords, laptop adapters, extension strips, and connectors.",
        "unit_label": "bundle",
        "condition_options": ["GOOD", "MIXED", "SCRAP"],
        "avg_weight_kg": 0.8, "min_weight_kg": 0.4, "max_weight_kg": 1.6,
        "volume_liters": 2.0, "length_cm": 25.0, "width_cm": 18.0, "height_cm": 10.0,
        "min_vehicle_type": "BICYCLE_HANDCART",
        "handling_requirement": None,
        "indicative_rate_min": 110.0, "indicative_rate_max": 240.0, "rate_unit": "kg", "popular_rank": 13,
    },
    {
        "material_code": "EW.EWASTE.SMALL_DEV",
        "category_key": "EWASTE",
        "category_label": "E-Waste & Electronics",
        "display_name": "Old Electronic Devices",
        "description": "Wi-Fi routers, set-top boxes, keyboards, speakers, and printers.",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 1.4, "min_weight_kg": 0.5, "max_weight_kg": 3.2,
        "volume_liters": 7.0, "length_cm": 32.0, "width_cm": 24.0, "height_cm": 12.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": None,
        "indicative_rate_min": 80.0, "indicative_rate_max": 340.0, "rate_unit": "unit", "popular_rank": 14,
    },
    # Appliances & Fans
    {
        "material_code": "APPL.SM.MIXED",
        "category_key": "APPLIANCES",
        "category_label": "Home Appliances",
        "display_name": "Small Home Appliances",
        "description": "Mixers, irons, microwaves, toasters, geysers, and induction stoves.",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 3.5, "min_weight_kg": 1.8, "max_weight_kg": 7.5,
        "volume_liters": 20.0, "length_cm": 40.0, "width_cm": 32.0, "height_cm": 28.0,
        "min_vehicle_type": "EV_THREE_WHEELER",
        "handling_requirement": None,
        "indicative_rate_min": 120.0, "indicative_rate_max": 360.0, "rate_unit": "unit", "popular_rank": 15,
    },
    {
        "material_code": "APPL.FAN.CEILING",
        "category_key": "APPLIANCES",
        "category_label": "Home Appliances",
        "display_name": "Ceiling / Pedestal Fan",
        "description": "Copper/aluminium motor ceiling fans, exhaust fans, or table fans.",
        "unit_label": "unit",
        "condition_options": ["WORKING", "NON_WORKING_SCRAP"],
        "avg_weight_kg": 4.2, "min_weight_kg": 3.0, "max_weight_kg": 5.8,
        "volume_liters": 18.0, "length_cm": 58.0, "width_cm": 28.0, "height_cm": 22.0,
        "min_vehicle_type": "MOTORCYCLE_CARRIER",
        "handling_requirement": None,
        "indicative_rate_min": 170.0, "indicative_rate_max": 310.0, "rate_unit": "unit", "popular_rank": 9,
    },
    {
        "material_code": "APPL.WASH.AUTO",
        "category_key": "APPLIANCES",
        "category_label": "Home Appliances",
        "display_name": "Washing Machine",
        "description": "Semi-automatic or fully-automatic top/front load washing machines.",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 42.0, "min_weight_kg": 28.0, "max_weight_kg": 62.0,
        "volume_liters": 320.0, "length_cm": 68.0, "width_cm": 64.0, "height_cm": 92.0,
        "min_vehicle_type": "MINI_TRUCK",
        "handling_requirement": "TWO_PERSON_LIFT,LARGE_APPLIANCE",
        "indicative_rate_min": 750.0, "indicative_rate_max": 1550.0, "rate_unit": "unit", "popular_rank": 16,
    },
    {
        "material_code": "COOL.REF.SINGLE_DOOR",
        "category_key": "COOLING",
        "category_label": "Cooling Appliances",
        "display_name": "Refrigerator",
        "description": "Household single/double door refrigerator requiring upright cargo haul.",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 48.0, "min_weight_kg": 34.0, "max_weight_kg": 75.0,
        "volume_liters": 460.0, "length_cm": 68.0, "width_cm": 65.0, "height_cm": 135.0,
        "min_vehicle_type": "MINI_TRUCK",
        "handling_requirement": "TWO_PERSON_LIFT,UPRIGHT_TRANSPORT,LARGE_APPLIANCE",
        "indicative_rate_min": 850.0, "indicative_rate_max": 1750.0, "rate_unit": "unit", "popular_rank": 17,
    },
    {
        "material_code": "APPL.COOL.AC",
        "category_key": "COOLING",
        "category_label": "Cooling Appliances",
        "display_name": "Air Conditioner (Split / Window)",
        "description": "Disassembled indoor/outdoor AC units (gas safely sealed).",
        "unit_label": "unit",
        "condition_options": ["GOOD", "FAIR", "SCRAP"],
        "avg_weight_kg": 36.0, "min_weight_kg": 24.0, "max_weight_kg": 52.0,
        "volume_liters": 185.0, "length_cm": 92.0, "width_cm": 48.0, "height_cm": 62.0,
        "min_vehicle_type": "MINI_TRUCK",
        "handling_requirement": "TWO_PERSON_LIFT,LARGE_APPLIANCE",
        "indicative_rate_min": 1800.0, "indicative_rate_max": 3400.0, "rate_unit": "unit", "popular_rank": 19,
    },
    # Supported Batteries
    {
        "material_code": "BAT.INVERTER.LEAD",
        "category_key": "BATTERY",
        "category_label": "Batteries (Supported)",
        "display_name": "Inverter / UPS Lead-Acid Battery",
        "description": "Intact, un-leaking home inverter or vehicle battery (cap sealed).",
        "unit_label": "unit",
        "condition_options": ["INTACT_DEAD", "GOOD"],
        "avg_weight_kg": 24.0, "min_weight_kg": 12.0, "max_weight_kg": 42.0,
        "volume_liters": 24.0, "length_cm": 50.0, "width_cm": 22.0, "height_cm": 28.0,
        "min_vehicle_type": "EV_THREE_WHEELER",
        "handling_requirement": "BATTERY_TERMINAL_CAP",
        "indicative_rate_min": 650.0, "indicative_rate_max": 1450.0, "rate_unit": "unit", "popular_rank": 21,
    },
    # Legacy/Ambiguous & Unsupported / Hazardous Specialist Routing
    {
        "material_code": "MIX.SCRAP.UNKNOWN_QC",
        "category_key": "MIXED",
        "category_label": "Mixed / Unclassified",
        "display_name": "Mixed Household Recyclables",
        "description": "Unclassified batch requiring doorstep sorting & weighing.",
        "unit_label": "lot",
        "condition_options": ["MIXED", "SCRAP"],
        "avg_weight_kg": 6.0, "min_weight_kg": 2.0, "max_weight_kg": 12.0,
        "volume_liters": 35.0, "length_cm": 50.0, "width_cm": 40.0, "height_cm": 35.0,
        "min_vehicle_type": "EV_THREE_WHEELER",
        "handling_requirement": None,
        "indicative_rate_min": None, "indicative_rate_max": None, "rate_unit": "kg", "popular_rank": 95,
    },
    {
        "material_code": "HAZ.CHEM.ACID_SOLVENT",
        "category_key": "RESTRICTED",
        "category_label": "Restricted / Specialist Only",
        "display_name": "Chemical Solvents / Paints / Acids",
        "description": "Hazardous household chemicals blocked from standard on-demand pickups.",
        "unit_label": "container",
        "condition_options": ["SEALED"],
        "avg_weight_kg": 5.0, "min_weight_kg": 1.0, "max_weight_kg": 10.0,
        "volume_liters": 12.0, "length_cm": 30.0, "width_cm": 25.0, "height_cm": 30.0,
        "min_vehicle_type": "MINI_TRUCK",
        "handling_requirement": "HAZARDOUS_PROTOCOL",
        "is_available_b2c": False,
        "specialist_only": True,
        "specialist_notice": (
            "Hazardous chemicals/solvents cannot be collected via standard B2C pickups. "
            "Please contact your municipal hazardous waste center or a certified MPCB specialist."
        ),
        "indicative_rate_min": None, "indicative_rate_max": None, "rate_unit": "kg", "popular_rank": 999,
    },
    {
        "material_code": "HAZ.LI.DAMAGED",
        "category_key": "RESTRICTED",
        "category_label": "Restricted / Specialist Only",
        "display_name": "Swollen / Damaged Lithium Battery",
        "description": "Thermal-risk battery packs blocked from standard pickup vehicles.",
        "unit_label": "unit",
        "condition_options": ["DAMAGED"],
        "avg_weight_kg": 2.0, "min_weight_kg": 0.5, "max_weight_kg": 5.0,
        "volume_liters": 4.0, "length_cm": 25.0, "width_cm": 18.0, "height_cm": 10.0,
        "min_vehicle_type": "SMALL_CARRIER",
        "handling_requirement": "HAZARDOUS_PROTOCOL",
        "is_available_b2c": False,
        "specialist_only": True,
        "specialist_notice": (
            "Swollen or leaking lithium batteries pose a fire risk and are blocked from standard pickup. "
            "Store outdoors away from heat and use an authorized battery drop-off specialist."
        ),
        "indicative_rate_min": None, "indicative_rate_max": None, "rate_unit": "unit", "popular_rank": 999,
    },
]


async def seed_b2c_marketplace_data():
    """Seed B2C configurable item catalog, customer, Mumbai B2C fleet vendors, vehicles, drivers & wallets."""
    # Ensure master Material Taxonomy is seeded first when materials table is empty
    async with AsyncSessionLocal() as check_sess:
        any_mat = (await check_sess.execute(select(Material.id).limit(1))).scalar_one_or_none()
    if not any_mat:
        await expand_and_seed_material_master()

    async with AsyncSessionLocal() as session:
        # 1. Seed B2CMaterialSpec rows idempotently
        for spec_data in B2C_CATALOG_SPECS:
            existing = await session.get(B2CMaterialSpec, spec_data["material_code"])
            if not existing:
                session.add(B2CMaterialSpec(**spec_data))
            else:
                for k, v in spec_data.items():
                    setattr(existing, k, v)

        # Ensure vision taxonomy alias codes exist cleanly in Material table for canonical_verified checks
        default_sub = (await session.execute(select(MaterialSubcategory).limit(1))).scalar_one_or_none()
        if default_sub:
            legacy_vision_codes = [
                ("PAP.BOX.OCC_CORRUGATED", "Cardboard Boxes (OCC Corrugated)", "KG", True, False),
                ("PCB.HIGH.GOLD_FINGER", "High-Grade Gold Finger PCB / Electronics", "KG", True, False),
                ("BAT.LEAD.TUBULAR_INVERTER", "Lead-Acid Tubular Inverter Battery", "KG", True, False),
                ("COOL.DOM.SINGLE_DOOR", "Single Door Domestic Refrigerator", "PIECE", True, False),
                ("PL.PET.BOTTLE_BALES", "PET Plastic Bottles Lot", "KG", True, False),
                ("FM.STEEL.HMS1", "Iron & Steel Heavy Melting Scrap", "KG", True, False),
                ("MIX.SCRAP.UNKNOWN_QC", "Unclassified Material - Requires Human QC", "KG", True, False),
            ]
            for lcode, lname, lunit, b2c_ok, haz in legacy_vision_codes:
                m_res = await session.execute(select(Material).where(Material.material_code == lcode))
                if not m_res.scalar_one_or_none():
                    session.add(
                        Material(
                            category_id=default_sub.category_id,
                            subcategory_id=default_sub.id,
                            material_code=lcode,
                            name=lname,
                            display_name=lname,
                            description=lname,
                            unit=lunit,
                            hazard_class="HAZARDOUS" if haz else "NON_HAZARDOUS",
                            b2c_enabled=b2c_ok,
                            b2b_enabled=False,
                            ai_enabled=True,
                            is_active=True,
                        )
                    )

        # 2. Seed primary customer USR_AARAV_1001 if missing
        aarav = await session.get(User, "USR_AARAV_1001")
        if not aarav:
            aarav = User(
                id="USR_AARAV_1001",
                public_id="BWM-USR-1001",
                mobile="+91 98200 12345",
                email="aarav@bwm.local",
                name="Aarav Mehta",
                user_type="CUSTOMER",
                active_role="CUSTOMER_INDIVIDUAL",
                status="ACTIVE",
            )
            session.add(aarav)
            session.add(Customer(user_id=aarav.id, customer_type="INDIVIDUAL"))
            session.add(
                Address(
                    user_id=aarav.id,
                    label="Home • Powai",
                    line1="Flat 402, Green Meadows, Crescent Rd",
                    city="Mumbai",
                    state="Maharashtra",
                    pincode="400072",
                    lat=19.1197,
                    lng=72.9051,
                    contact_name="Aarav Mehta",
                    contact_phone="+91 98200 12345",
                    is_default=True,
                )
            )

        # 3. Seed realistic B2C partner fleet in Mumbai (Powai / Andheri / Ghatkopar / Bandra)
        b2c_partners = [
            {
                "user_id": "USR_VEND_METRO_2003",
                "public_id": "VEND_METRO_2003",
                "vendor_id": "VEND_METRO_2003",
                "mobile": "+91 98203 22003",
                "email": "metro@bwm.local",
                "name": "Rajesh Sawant",
                "vendor_type": "B2C",
                "legal_name": "Metro Eco Pickups LLP",
                "display_name": "Metro Eco Pickups",
                "lat": 19.1180,
                "lng": 72.9065,
                "radius_km": 12.0,
                "pincodes": ["400072", "400076", "400059", "400058"],
                "trust_score": 96.0,
                "perf_score": 94.0,
                "wallet_balance": Decimal("4500.00"),
                "vehicles": [
                    {
                        "id": "VEH_METRO_3W_01",
                        "vehicle_type": "EV_THREE_WHEELER",
                        "display_name": "Piaggio Ape E-Xtra Cargo",
                        "registration_number": "MH-03-EC-4421",
                        "max_payload_kg": 420.0,
                        "usable_volume_liters": 1450.0,
                        "cargo_length_cm": 160.0, "cargo_width_cm": 125.0, "cargo_height_cm": 115.0,
                        "supported_categories": ["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES", "BATTERY", "MIXED"],
                        "operational_restrictions": {"max_single_item_kg": 45.0, "battery_certified": True},
                        "driver_id": "DRV_METRO_01",
                        "driver_name": "Vikram Shinde",
                        "driver_phone": "+91 98209 30011",
                        "driver_masked": "+91 98*** **011",
                    },
                    {
                        "id": "VEH_METRO_TRK_02",
                        "vehicle_type": "MINI_TRUCK",
                        "display_name": "Tata Ace Gold Diesel Mini-Truck",
                        "registration_number": "MH-03-TR-8812",
                        "max_payload_kg": 850.0,
                        "usable_volume_liters": 3400.0,
                        "cargo_length_cm": 225.0, "cargo_width_cm": 155.0, "cargo_height_cm": 150.0,
                        "supported_categories": ["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES", "COOLING", "BATTERY", "MIXED"],
                        "operational_restrictions": {"battery_certified": True},
                        "driver_id": "DRV_METRO_02",
                        "driver_name": "Suresh Patkar",
                        "driver_phone": "+91 98209 30012",
                        "driver_masked": "+91 98*** **012",
                    },
                ],
            },
            {
                "user_id": "USR_VEND_GREEN_2004",
                "public_id": "VEND_GREEN_2004",
                "vendor_id": "VEND_GREEN_2004",
                "mobile": "+91 98204 22004",
                "email": "greenwheels@bwm.local",
                "name": "Imran Shaikh",
                "vendor_type": "B2C",
                "legal_name": "GreenWheels Hyperlocal Ventures",
                "display_name": "GreenWheels Hyperlocal",
                "lat": 19.1205,
                "lng": 72.9012,
                "radius_km": 6.5,
                "pincodes": ["400072", "400076", "400059"],
                "trust_score": 94.5,
                "perf_score": 96.0,
                "wallet_balance": Decimal("3200.00"),
                "vehicles": [
                    {
                        "id": "VEH_GREEN_MOTO_01",
                        "vehicle_type": "MOTORCYCLE_CARRIER",
                        "display_name": "Hero Splendor + Alloy Box Carrier",
                        "registration_number": "MH-02-FE-1904",
                        "max_payload_kg": 35.0,
                        "usable_volume_liters": 95.0,
                        "cargo_length_cm": 62.0, "cargo_width_cm": 46.0, "cargo_height_cm": 46.0,
                        "supported_categories": ["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES"],
                        "operational_restrictions": {"max_single_item_kg": 20.0, "no_large_appliances": True, "battery_certified": False},
                        "driver_id": "DRV_GREEN_01",
                        "driver_name": "Imran Shaikh",
                        "driver_phone": "+91 98204 22004",
                        "driver_masked": "+91 98*** **004",
                    },
                    {
                        "id": "VEH_GREEN_CART_02",
                        "vehicle_type": "BICYCLE_HANDCART",
                        "display_name": "E-Assist Neighbourhood Cart",
                        "registration_number": None,
                        "max_payload_kg": 45.0,
                        "usable_volume_liters": 150.0,
                        "cargo_length_cm": 80.0, "cargo_width_cm": 60.0, "cargo_height_cm": 58.0,
                        "supported_categories": ["PAPER", "PLASTIC", "METAL"],
                        "operational_restrictions": {"max_single_item_kg": 25.0, "no_large_appliances": True, "battery_certified": False},
                        "driver_id": "DRV_GREEN_02",
                        "driver_name": "Ramesh Jadhav",
                        "driver_phone": "+91 98204 22099",
                        "driver_masked": "+91 98*** **099",
                    },
                ],
            },
            {
                "user_id": "USR_VEND_SAHYADRI_2005",
                "public_id": "VEND_SAHYADRI_2005",
                "vendor_id": "VEND_SAHYADRI_2005",
                "mobile": "+91 98205 22005",
                "email": "sahyadri@bwm.local",
                "name": "Prakash Kulkarni",
                "vendor_type": "B2C",
                "legal_name": "Sahyadri Eco Haul Pvt Ltd",
                "display_name": "Sahyadri Heavy Haul",
                "lat": 19.0920,
                "lng": 72.9095,
                "radius_km": 22.0,
                "pincodes": ["400072", "400076", "400086", "400075", "400059", "400058"],
                "trust_score": 97.5,
                "perf_score": 92.0,
                "wallet_balance": Decimal("6800.00"),
                "vehicles": [
                    {
                        "id": "VEH_SAHYADRI_TRK_01",
                        "vehicle_type": "PICKUP_TRUCK",
                        "display_name": "Mahindra Bolero Pik-Up Cage",
                        "registration_number": "MH-04-DK-7102",
                        "max_payload_kg": 1250.0,
                        "usable_volume_liters": 4600.0,
                        "cargo_length_cm": 265.0, "cargo_width_cm": 170.0, "cargo_height_cm": 155.0,
                        "supported_categories": ["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES", "COOLING", "BATTERY", "MIXED"],
                        "operational_restrictions": {"battery_certified": True},
                        "driver_id": "DRV_SAHYADRI_01",
                        "driver_name": "Ganesh Pawar",
                        "driver_phone": "+91 98205 44101",
                        "driver_masked": "+91 98*** **101",
                    }
                ],
            },
        ]

        for vp in b2c_partners:
            u = await session.get(User, vp["user_id"])
            if not u:
                u = User(
                    id=vp["user_id"],
                    public_id=vp["public_id"],
                    mobile=vp["mobile"],
                    email=vp["email"],
                    name=vp["name"],
                    user_type="VENDOR",
                    active_role="VENDOR_B2C",
                    status="ACTIVE",
                )
                session.add(u)
                await session.flush()

            v = await session.get(Vendor, vp["vendor_id"])
            if not v:
                v = Vendor(
                    id=vp["vendor_id"],
                    user_id=u.id,
                    vendor_type="B2C",
                    legal_name=vp["legal_name"],
                    display_name=vp["display_name"],
                    approval_status="APPROVED",
                    operational_status="ACTIVE",
                    online_status="ONLINE",
                    trust_score=vp["trust_score"],
                    performance_score=vp["perf_score"],
                    capacity=5,
                    current_load=0,
                    service_radius_km=vp["radius_km"],
                    service_pincodes=vp["pincodes"],
                    lat=vp["lat"],
                    lng=vp["lng"],
                )
                session.add(v)
                await session.flush()
            else:
                v.approval_status = "APPROVED"
                v.operational_status = "ACTIVE"
                v.online_status = "ONLINE"
                v.lat = vp["lat"]
                v.lng = vp["lng"]
                v.service_radius_km = vp["radius_km"]
                v.service_pincodes = vp["pincodes"]

            w_res = await session.execute(select(VendorWallet).where(VendorWallet.vendor_id == v.id))
            w = w_res.scalar_one_or_none()
            if not w:
                session.add(VendorWallet(vendor_id=v.id, available_balance=vp["wallet_balance"], blocked_balance=Decimal("0.00")))

            for veh in vp["vehicles"]:
                existing_drv = await session.get(DriverProfile, veh["driver_id"])
                if not existing_drv:
                    session.add(
                        DriverProfile(
                            id=veh["driver_id"],
                            vendor_id=v.id,
                            name=veh["driver_name"],
                            phone=veh["driver_phone"],
                            masked_phone=veh["driver_masked"],
                            availability_status="AVAILABLE",
                            is_active=True,
                        )
                    )
                existing_veh = await session.get(VendorVehicle, veh["id"])
                if not existing_veh:
                    session.add(
                        VendorVehicle(
                            id=veh["id"],
                            vendor_id=v.id,
                            vehicle_type=veh["vehicle_type"],
                            display_name=veh["display_name"],
                            registration_number=veh["registration_number"],
                            max_payload_kg=veh["max_payload_kg"],
                            usable_volume_liters=veh["usable_volume_liters"],
                            cargo_length_cm=veh["cargo_length_cm"],
                            cargo_width_cm=veh["cargo_width_cm"],
                            cargo_height_cm=veh["cargo_height_cm"],
                            supported_categories=veh["supported_categories"],
                            operational_restrictions=veh["operational_restrictions"],
                            assigned_driver_id=veh["driver_id"],
                            assigned_driver_name=veh["driver_name"],
                            assigned_driver_phone=veh["driver_phone"],
                            driver_available=True,
                            is_active=True,
                            availability_status="AVAILABLE",
                        )
                    )

        await session.commit()
        logger.info("B2C catalog, vendors, vehicles, drivers & wallets seeded successfully.")


if __name__ == "__main__":
    import app.models  # noqa: F401
    from app.scripts.seed_qc_templates import seed_qc_templates

    async def _seed_all():
        async with async_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        await seed_qc_templates()
        await seed_b2c_marketplace_data()

    asyncio.run(_seed_all())
