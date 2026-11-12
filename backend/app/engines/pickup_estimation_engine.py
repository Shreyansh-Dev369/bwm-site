"""
B2C Pickup Estimation Engine.
Computes physical load approximation, cargo volume, max dimensions, special handling requirements,
loading duration, required vehicle class, and DB-backed indicative valuation ranges.
Never claims exact weight or commercial finality from visual estimates.
"""
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.b2c_dispatch import B2CMaterialSpec
from app.engines.vehicle_catalog import VEHICLE_SPECS, get_vehicle_rank, get_vehicle_label


CONDITION_ESTIMATE_MULTIPLIERS: Dict[str, float] = {
    "LIKE_NEW": 1.15,
    "GOOD": 1.0,
    "FAIR": 0.85,
    "POOR": 0.68,
    "SCRAP": 0.58,
    "DEAD": 0.45,
}


class PickupEstimationEngine:
    @staticmethod
    async def estimate_pickup(
        db: AsyncSession,
        items: List[Dict[str, Any]],
        pincode: Optional[str] = None,
    ) -> Dict[str, Any]:
        specs_res = await db.execute(select(B2CMaterialSpec))
        specs_by_code: Dict[str, B2CMaterialSpec] = {
            row.material_code.upper(): row for row in specs_res.scalars().all()
        }

        total_count = 0
        weight_min = 0.0
        weight_max = 0.0
        weight_mid = 0.0
        total_volume_liters = 0.0
        max_len = 0.0
        max_wid = 0.0
        max_hgt = 0.0
        max_single_item_kg = 0.0

        categories: set[str] = set()
        handling_flags: set[str] = set()
        blocked_items: List[Dict[str, Any]] = []
        breakdown: List[Dict[str, Any]] = []

        min_vehicle_rank = 1
        min_vehicle_type = "BICYCLE_HANDCART"

        indicative_val_min = 0.0
        indicative_val_max = 0.0
        has_any_supported_price = False
        unpriced_items_present = False

        for idx, raw in enumerate(items or []):
            code = str(raw.get("material_code") or raw.get("category_code") or "").upper().strip()
            qty = max(1, int(raw.get("quantity") or raw.get("declared_quantity") or 1))
            condition = str(raw.get("condition") or raw.get("declared_condition") or "GOOD").upper()
            cond_mult = CONDITION_ESTIMATE_MULTIPLIERS.get(condition, 1.0)
            spec = specs_by_code.get(code)

            if spec:
                unit_w_min = float(spec.min_weight_kg)
                unit_w_max = float(spec.max_weight_kg)
                unit_w_mid = float(spec.avg_weight_kg)
                unit_vol = float(spec.volume_liters)
                dims = (float(spec.length_cm), float(spec.width_cm), float(spec.height_cm))
                cat_key = spec.category_key.upper()
                item_label = raw.get("label") or raw.get("product_name") or spec.display_name
                req_vtype = spec.min_vehicle_type
                handling = spec.handling_requirement
                is_available = bool(spec.is_available_b2c) and not bool(spec.specialist_only)
                specialist_notice = spec.specialist_notice
                rate_min = spec.indicative_rate_min
                rate_max = spec.indicative_rate_max
                rate_unit = spec.rate_unit
            else:
                # Safe neutral estimation fallback for custom manually described items
                est_unit_kg = float(raw.get("estimated_unit_weight_kg") or 2.5)
                unit_w_min = max(0.2, est_unit_kg * 0.65)
                unit_w_max = est_unit_kg * 1.45
                unit_w_mid = est_unit_kg
                unit_vol = max(4.0, est_unit_kg * 4.5)
                dims = (40.0, 30.0, 25.0)
                cat_key = str(raw.get("category_key") or raw.get("category_id") or "GENERAL").upper()
                item_label = raw.get("label") or raw.get("product_name") or "Household Recyclable Item"
                req_vtype = "EV_THREE_WHEELER" if est_unit_kg * qty > 35 else "MOTORCYCLE_CARRIER"
                handling = raw.get("handling_requirement")
                is_available = not bool(raw.get("is_hazardous") or raw.get("is_unsupported"))
                specialist_notice = (
                    "Item flagged as hazardous/unsupported for standard doorstep collection."
                    if not is_available
                    else None
                )
                rate_min = None
                rate_max = None
                rate_unit = "kg"

            # Optional explicit customer-provided approximate kg overrides unit avg conservatively
            custom_kg = raw.get("approx_weight_kg")
            if custom_kg is not None and float(custom_kg) > 0:
                line_w_mid = float(custom_kg)
                line_w_min = round(line_w_mid * 0.8, 2)
                line_w_max = round(line_w_mid * 1.25, 2)
            else:
                line_w_min = round(unit_w_min * qty, 2)
                line_w_max = round(unit_w_max * qty, 2)
                line_w_mid = round(unit_w_mid * qty, 2)

            if not is_available:
                blocked_items.append({
                    "index": idx,
                    "material_code": code or "RESTRICTED",
                    "label": item_label,
                    "quantity": qty,
                    "reason": specialist_notice or "Not supported in standard B2C doorstep pickups.",
                })
                continue

            total_count += qty
            weight_min += line_w_min
            weight_max += line_w_max
            weight_mid += line_w_mid
            total_volume_liters += unit_vol * qty
            max_single_item_kg = max(max_single_item_kg, unit_w_mid)

            max_len = max(max_len, dims[0])
            max_wid = max(max_wid, dims[1])
            max_hgt = max(max_hgt, dims[2])
            categories.add(cat_key)

            if handling:
                for flag in str(handling).split(","):
                    clean_flag = flag.strip().upper()
                    if clean_flag:
                        handling_flags.add(clean_flag)

            item_rank = get_vehicle_rank(req_vtype)
            if item_rank > min_vehicle_rank:
                min_vehicle_rank = item_rank
                min_vehicle_type = req_vtype

            item_val_min = None
            item_val_max = None
            if rate_min is not None and rate_max is not None:
                has_any_supported_price = True
                if rate_unit == "unit":
                    item_val_min = round(float(rate_min) * qty * cond_mult, 2)
                    item_val_max = round(float(rate_max) * qty * cond_mult, 2)
                else:
                    item_val_min = round(float(rate_min) * line_w_min * cond_mult, 2)
                    item_val_max = round(float(rate_max) * line_w_max * cond_mult, 2)
                indicative_val_min += item_val_min
                indicative_val_max += item_val_max
            else:
                unpriced_items_present = True

            breakdown.append({
                "index": idx,
                "material_code": code,
                "category_key": cat_key,
                "label": item_label,
                "quantity": qty,
                "condition": condition,
                "approx_weight_kg_min": line_w_min,
                "approx_weight_kg_max": line_w_max,
                "approx_weight_kg": line_w_mid,
                "approx_volume_liters": round(unit_vol * qty, 1),
                "min_vehicle_type": req_vtype,
                "handling_requirement": handling,
                "indicative_value_min": item_val_min,
                "indicative_value_max": item_val_max,
                "pricing_available": item_val_min is not None,
            })

        # Escalate minimum vehicle class if aggregate load weight or volume exceeds smaller tiers
        if weight_mid > 350.0 or total_volume_liters > 1400.0:
            if min_vehicle_rank < get_vehicle_rank("MINI_TRUCK"):
                min_vehicle_type = "MINI_TRUCK"
                min_vehicle_rank = get_vehicle_rank("MINI_TRUCK")
        elif weight_mid > 35.0 or total_volume_liters > 110.0:
            if min_vehicle_rank < get_vehicle_rank("EV_THREE_WHEELER"):
                min_vehicle_type = "EV_THREE_WHEELER"
                min_vehicle_rank = get_vehicle_rank("EV_THREE_WHEELER")

        if weight_mid > 850.0 or total_volume_liters > 3200.0:
            if min_vehicle_rank < get_vehicle_rank("PICKUP_TRUCK"):
                min_vehicle_type = "PICKUP_TRUCK"
                min_vehicle_rank = get_vehicle_rank("PICKUP_TRUCK")

        eligible_vehicles = [
            vtype
            for vtype, vspec in sorted(VEHICLE_SPECS.items(), key=lambda kv: kv[1]["rank"])
            if vspec["rank"] >= min_vehicle_rank
        ]

        # Loading time estimation based on quantity, weight, and bulky handling flags
        loading_minutes = 6 + min(25, int(total_count * 1.2 + weight_mid * 0.08))
        if "TWO_PERSON_LIFT" in handling_flags or "LARGE_APPLIANCE" in handling_flags:
            loading_minutes += 8

        return {
            "total_item_count": total_count,
            "material_categories": sorted(categories),
            "estimated_weight_kg_min": round(weight_min, 2),
            "estimated_weight_kg_max": round(weight_max, 2),
            "estimated_weight_kg": round(weight_mid, 2),
            "max_single_item_kg": round(max_single_item_kg, 2),
            "estimated_volume_liters": round(total_volume_liters, 1),
            "max_item_dimensions_cm": {
                "length": round(max_len, 1),
                "width": round(max_wid, 1),
                "height": round(max_hgt, 1),
            },
            "special_handling_requirements": sorted(handling_flags),
            "estimated_loading_minutes": loading_minutes,
            "recommended_vehicle_type": min_vehicle_type,
            "recommended_vehicle_label": get_vehicle_label(min_vehicle_type),
            "eligible_vehicle_types": eligible_vehicles,
            "indicative_value_min": round(indicative_val_min, 2) if has_any_supported_price else None,
            "indicative_value_max": round(indicative_val_max, 2) if has_any_supported_price else None,
            "indicative_only": True,
            "has_unpriced_items": unpriced_items_present,
            "blocked_items": blocked_items,
            "has_blocked_items": len(blocked_items) > 0,
            "items_breakdown": breakdown,
            "pincode": pincode,
            "disclaimer": (
                "Weights, dimensions, vehicle fit, and valuation ranges are indicative approximations only. "
                "Exact weight, material grade, and final payout are confirmed by the assigned partner on a "
                "physical scale at your doorstep before settlement."
            ),
            "pickup_options": [
                {
                    "option_id": "IMMEDIATE_PICKUP",
                    "label": "Rapido-Style Instant Dispatch",
                    "description": "Search nearby online partners with a matching vehicle right away.",
                },
                {
                    "option_id": "SCHEDULED_SLOT",
                    "label": "Preferred Pickup Slot",
                    "description": "Choose a convenient 2-hour collection window today or tomorrow.",
                },
            ],
        }
