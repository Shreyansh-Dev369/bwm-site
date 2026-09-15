import math
from typing import List, Dict, Any
from decimal import Decimal


def calculate_haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    # Haversine distance in kilometers
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2.0) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


class MatchingEngine:
    @staticmethod
    def classify_transaction(customer_type: str, total_estimated_value: Decimal, items_count: int) -> str:
        """
        Classifies transaction to determine target vendor pool (B2C vs B2B).
        Note: Customer type alone DOES NOT determine vendor pool. Transaction scale & characteristics decide.
        """
        val_float = float(total_estimated_value)
        if val_float >= 50000.0 or items_count > 20:
            return "B2B"
        return "B2C"

    @staticmethod
    def filter_and_rank_vendors(
        vendors: List[Dict[str, Any]],
        booking_lat: float,
        booking_lng: float,
        booking_pincode: str,
        required_vendor_type: str,
        lead_fee: Decimal
    ) -> List[Dict[str, Any]]:
        """
        Phase 1 — Hard Filters:
        - Must be APPROVED, ACTIVE, ONLINE
        - Matching vendor_type (B2C or B2B)
        - Available capacity (current_load < capacity)
        - Service area matches pincode or within service_radius_km
        - Available wallet balance >= lead_fee

        Phase 2 — Multi-factor Weighted Ranking:
        - Score = 0.40 * (1 / (distance + 1)) + 0.30 * (trust_score / 100) + 0.20 * (performance_score / 100) + 0.10 * (1 - current_load / capacity)
        """
        lead_fee_float = float(lead_fee)
        eligible = []

        for v in vendors:
            # Phase 1: Hard filters
            if v.get("approval_status") != "APPROVED":
                continue
            if v.get("operational_status") != "ACTIVE":
                continue
            if v.get("online_status") != "ONLINE":
                continue
            if v.get("vendor_type") != required_vendor_type:
                continue
            if v.get("current_load", 0) >= v.get("capacity", 10):
                continue
            if v.get("wallet_available_balance", 0.0) < lead_fee_float:
                continue

            dist = calculate_haversine_distance(booking_lat, booking_lng, v.get("lat", 0.0), v.get("lng", 0.0))
            max_radius = v.get("service_radius_km", 20.0)
            pincodes = v.get("service_pincodes") or []
            
            pincode_match = booking_pincode in pincodes if pincodes else True
            radius_match = dist <= max_radius

            if not (pincode_match or radius_match):
                continue

            # Phase 2: Ranking score
            dist_score = 1.0 / (dist + 1.0)
            trust_score = (v.get("trust_score", 90.0) / 100.0)
            perf_score = (v.get("performance_score", 90.0) / 100.0)
            cap_ratio = 1.0 - (v.get("current_load", 0) / max(v.get("capacity", 10), 1))

            rank_score = (0.40 * dist_score) + (0.30 * trust_score) + (0.20 * perf_score) + (0.10 * cap_ratio)

            vendor_data = v.copy()
            vendor_data["approx_distance_km"] = round(dist, 2)
            vendor_data["rank_score"] = round(rank_score, 4)
            eligible.append(vendor_data)

        # Sort descending by rank score
        eligible.sort(key=lambda x: x["rank_score"], reverse=True)
        return eligible
