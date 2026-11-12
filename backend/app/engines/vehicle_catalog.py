"""
B2C Vehicle Catalog & Capacity Compatibility Evaluator.
All capacity evaluation relies on each vehicle's configured DB profile (payload, volume,
cargo dimensions, supported categories, restrictions, driver availability).
"""
from typing import Dict, Any, List, Optional, Tuple


VEHICLE_SPECS: Dict[str, Dict[str, Any]] = {
    "BICYCLE_HANDCART": {
        "rank": 1,
        "label": "Cycle / Push Handcart",
        "description": "Zero-emission neighborhood collection for compact, lightweight loads.",
        "default_max_payload_kg": 45.0,
        "default_volume_liters": 140.0,
        "default_dims_cm": (75.0, 55.0, 55.0),
    },
    "MOTORCYCLE_CARRIER": {
        "rank": 2,
        "label": "Two-Wheeler with Carrier",
        "description": "Fast hyperlocal rider with reinforced basket/rack for small items & electronics.",
        "default_max_payload_kg": 35.0,
        "default_volume_liters": 90.0,
        "default_dims_cm": (60.0, 45.0, 45.0),
    },
    "EV_THREE_WHEELER": {
        "rank": 3,
        "label": "Electric Cargo 3-Wheeler",
        "description": "Enclosed or open electric cargo loader for bundled household scrap & mid appliances.",
        "default_max_payload_kg": 400.0,
        "default_volume_liters": 1400.0,
        "default_dims_cm": (155.0, 120.0, 110.0),
    },
    "AUTO_CARGO": {
        "rank": 4,
        "label": "Auto-Rickshaw Cargo Variant",
        "description": "Agility-focused 3-wheeler loader for mixed doorstep pickups.",
        "default_max_payload_kg": 350.0,
        "default_volume_liters": 1200.0,
        "default_dims_cm": (145.0, 115.0, 105.0),
    },
    "SMALL_CARRIER": {
        "rank": 5,
        "label": "Compact Goods Van",
        "description": "Weather-protected micro-van ideal for sensitive e-waste and appliances.",
        "default_max_payload_kg": 600.0,
        "default_volume_liters": 2200.0,
        "default_dims_cm": (190.0, 135.0, 125.0),
    },
    "MINI_TRUCK": {
        "rank": 6,
        "label": "Tata Ace / Mini-Truck",
        "description": "Full light commercial mini-truck for fridges, washing machines, ACs & heavy metal.",
        "default_max_payload_kg": 850.0,
        "default_volume_liters": 3200.0,
        "default_dims_cm": (220.0, 150.0, 140.0),
    },
    "PICKUP_TRUCK": {
        "rank": 7,
        "label": "Pickup Utility Truck",
        "description": "High-payload open flatbed/cage truck for bulky household clear-outs.",
        "default_max_payload_kg": 1250.0,
        "default_volume_liters": 4500.0,
        "default_dims_cm": (260.0, 165.0, 150.0),
    },
    "LARGE_GOODS_VEHICLE": {
        "rank": 8,
        "label": "Heavy Covered Carrier",
        "description": "Multi-appliance or multi-lot residential clearout vehicle.",
        "default_max_payload_kg": 2000.0,
        "default_volume_liters": 7500.0,
        "default_dims_cm": (320.0, 185.0, 180.0),
    },
}


def get_vehicle_rank(vehicle_type: Optional[str]) -> int:
    if not vehicle_type:
        return 1
    spec = VEHICLE_SPECS.get(vehicle_type.upper())
    return int(spec["rank"]) if spec else 1


def get_vehicle_label(vehicle_type: Optional[str]) -> str:
    if not vehicle_type:
        return "Standard Pickup Vehicle"
    spec = VEHICLE_SPECS.get(vehicle_type.upper())
    return str(spec["label"]) if spec else vehicle_type


def _dims_fit_cargo(item_dims: Tuple[float, float, float], cargo_dims: Tuple[float, float, float]) -> bool:
    """Check whether largest item footprint can fit inside configured cargo dimensions (any floor rotation)."""
    ix, iy, iz = sorted(float(d or 0.0) for d in item_dims)
    cx, cy, cz = sorted(float(d or 0.0) for d in cargo_dims)
    # Allow standing/flat orientation as long as sorted dimensions fit within sorted cargo envelope
    return ix <= cx and iy <= cy and iz <= cz


def evaluate_vehicle_eligibility(
    vehicle: Any,
    required_min_vehicle_type: str,
    required_weight_kg: float,
    required_volume_liters: float,
    max_item_dims_cm: Dict[str, float],
    required_categories: List[str],
    handling_requirements: List[str],
    max_single_item_weight_kg: float = 0.0,
) -> Tuple[bool, Optional[str], float]:
    """
    Evaluate a configured VendorVehicle instance against pickup requirements.
    Returns (is_eligible, rejection_reason, fit_score_0_to_100).
    """
    if not getattr(vehicle, "is_active", False):
        return False, "Vehicle is inactive", 0.0

    avail = str(getattr(vehicle, "availability_status", "AVAILABLE")).upper()
    if avail != "AVAILABLE":
        return False, f"Vehicle status is {avail}", 0.0

    if not getattr(vehicle, "driver_available", False):
        return False, "Assigned driver is unavailable", 0.0

    v_type = str(getattr(vehicle, "vehicle_type", "")).upper()
    v_rank = get_vehicle_rank(v_type)
    min_rank = get_vehicle_rank(required_min_vehicle_type)
    if v_rank < min_rank:
        return False, f"{v_type} below minimum required class {required_min_vehicle_type}", 0.0

    remaining_payload = float(getattr(vehicle, "max_payload_kg", 0.0)) - float(getattr(vehicle, "current_load_kg", 0.0))
    if remaining_payload < max(0.5, float(required_weight_kg or 0.0)):
        return False, f"Insufficient remaining payload ({remaining_payload:.1f}kg < {required_weight_kg:.1f}kg)", 0.0

    remaining_vol = float(getattr(vehicle, "usable_volume_liters", 0.0)) - float(getattr(vehicle, "current_load_volume_liters", 0.0))
    if remaining_vol < max(1.0, float(required_volume_liters or 0.0)):
        return False, f"Insufficient remaining volume ({remaining_vol:.0f}L < {required_volume_liters:.0f}L)", 0.0

    item_dims = (
        float(max_item_dims_cm.get("length", 0.0)),
        float(max_item_dims_cm.get("width", 0.0)),
        float(max_item_dims_cm.get("height", 0.0)),
    )
    cargo_dims = (
        float(getattr(vehicle, "cargo_length_cm", 0.0)),
        float(getattr(vehicle, "cargo_width_cm", 0.0)),
        float(getattr(vehicle, "cargo_height_cm", 0.0)),
    )
    if any(d > 0 for d in item_dims) and not _dims_fit_cargo(item_dims, cargo_dims):
        return False, "Item dimensions exceed configured cargo dimensions", 0.0

    supported = [str(c).upper() for c in (getattr(vehicle, "supported_categories", None) or [])]
    if supported:
        missing_cats = [str(c).upper() for c in required_categories if str(c).upper() not in supported]
        if missing_cats:
            return False, f"Vehicle not configured for categories: {', '.join(missing_cats)}", 0.0

    restrictions = getattr(vehicle, "operational_restrictions", None) or {}
    max_single = restrictions.get("max_single_item_kg")
    if max_single is not None and max_single_item_weight_kg > float(max_single):
        return False, f"Single item exceeds vehicle limit ({max_single}kg)", 0.0

    if restrictions.get("no_large_appliances") and any(
        h in ("LARGE_APPLIANCE", "TWO_PERSON_LIFT", "UPRIGHT_TRANSPORT") for h in handling_requirements
    ):
        return False, "Vehicle restricted from large appliance pickups", 0.0

    if "BATTERY_TERMINAL_CAP" in handling_requirements and not restrictions.get("battery_certified", True):
        return False, "Vehicle not certified for battery collection", 0.0

    # Right-sized efficiency score: prefer vehicles closely matched to load size with healthy headroom
    payload_utilization = (required_weight_kg / max(remaining_payload, 1.0)) * 100.0
    rank_gap = max(0, v_rank - min_rank)
    fit_score = max(40.0, 95.0 - (rank_gap * 8.0) + min(15.0, payload_utilization * 0.25))
    return True, None, round(min(fit_score, 100.0), 1)
