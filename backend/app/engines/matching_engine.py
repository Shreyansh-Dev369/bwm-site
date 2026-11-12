import math
from typing import List, Dict, Any, Optional, Set
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.models.b2c_dispatch import VendorVehicle, DriverProfile
from app.engines.vehicle_catalog import evaluate_vehicle_eligibility, get_vehicle_label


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
    def classify_transaction(
        customer_type: str,
        total_estimated_value: Decimal,
        items_count: int,
        respect_b2b_pause: bool = False,
    ) -> str:
        """
        Classifies transaction to determine target vendor pool (B2C vs B2B).
        During paused B2B scope (B2B_EXPERIENCE_ENABLED=False), individual customer
        pickups remain strictly in the B2C pool.
        """
        if respect_b2b_pause and not settings.B2B_EXPERIENCE_ENABLED:
            return "B2C"
        val_float = float(total_estimated_value)
        if customer_type == "BUSINESS" or val_float >= 50000.0 or items_count > 20:
            return "B2B"
        return "B2C"

    @staticmethod
    def filter_and_rank_vendors(
        vendors: List[Dict[str, Any]],
        booking_lat: float,
        booking_lng: float,
        booking_pincode: str,
        required_vendor_type: str,
        lead_fee: Decimal,
        pickup_estimate: Optional[Dict[str, Any]] = None,
        vehicles_by_vendor: Optional[Dict[str, List[Any]]] = None,
        wave_radius_km: Optional[float] = None,
        excluded_vendor_ids: Optional[Set[str]] = None,
    ) -> List[Dict[str, Any]]:
        """
        Phase 1 — Hard Filters:
        - Must be APPROVED, ACTIVE, ONLINE
        - Matching vendor_type (strictly B2C during active B2C phase)
        - Available active-job capacity (current_load < capacity)
        - Service area matches pincode and/or within service_radius_km & current wave radius
        - Available wallet balance >= lead_fee (when lead_fee > 0)
        - When vehicle inventory/pickup_estimate is provided, evaluates active registered vehicle
          type, remaining payload kg, remaining cargo volume, cargo dimensions, driver availability,
          supported categories, and operational restrictions.

        Phase 2 — Multi-factor Weighted Ranking:
        - Distance & ETA, Vehicle Capacity Fit, Trust Score, Performance Score, Remaining Job Capacity
        """
        lead_fee_float = float(lead_fee)
        excluded = excluded_vendor_ids or set()
        eligible: List[Dict[str, Any]] = []

        # Extract pickup requirements when estimating capacity fit
        req_vehicle_type = (pickup_estimate or {}).get("recommended_vehicle_type", "BICYCLE_HANDCART")
        req_weight_kg = float((pickup_estimate or {}).get("estimated_weight_kg") or 0.0)
        req_vol_liters = float((pickup_estimate or {}).get("estimated_volume_liters") or 0.0)
        req_dims = (pickup_estimate or {}).get("max_item_dimensions_cm") or {}
        req_categories = list((pickup_estimate or {}).get("material_categories") or [])
        handling_flags = list((pickup_estimate or {}).get("special_handling_requirements") or [])
        max_single_kg = float((pickup_estimate or {}).get("max_single_item_kg") or 0.0)

        for v in vendors:
            vid = str(v.get("id") or "")
            if vid and vid in excluded:
                continue
            if v.get("approval_status") != "APPROVED":
                continue
            if v.get("operational_status") != "ACTIVE":
                continue
            if v.get("online_status") not in (True, "ONLINE", "online"):
                continue
            if not settings.B2B_EXPERIENCE_ENABLED and v.get("vendor_type") != "B2C":
                continue
            if required_vendor_type and v.get("vendor_type") != required_vendor_type:
                continue

            max_jobs = int(v.get("capacity") or settings.DISPATCH_MAX_ACTIVE_JOBS_DEFAULT)
            curr_jobs = int(v.get("current_load") or 0)
            if curr_jobs >= max_jobs:
                continue

            if lead_fee_float > 0 and float(v.get("wallet_available_balance", 0.0)) < lead_fee_float:
                continue

            v_lat = float(v.get("lat") or 0.0)
            v_lng = float(v.get("lng") or 0.0)
            dist = calculate_haversine_distance(booking_lat, booking_lng, v_lat, v_lng)
            max_radius = float(v.get("service_radius_km") or 20.0)
            effective_radius = min(max_radius, float(wave_radius_km)) if wave_radius_km is not None else max_radius
            pincodes = v.get("service_pincodes") or []

            pincode_match = (booking_pincode in pincodes) if (pincodes and booking_pincode) else False
            radius_match = dist <= effective_radius

            # Outside wave radius check: pincode still honors wave horizon when wave_radius_km is tightened
            if wave_radius_km is not None:
                if not radius_match and not (pincode_match and dist <= effective_radius * 1.35):
                    continue
            elif not (pincode_match or radius_match):
                continue

            # Vehicle & Driver Capacity Match (mandatory when fleet registry is evaluated)
            selected_vehicle_info = None
            vehicle_fit_score = 80.0
            if vehicles_by_vendor is not None:
                candidate_vehicles = vehicles_by_vendor.get(vid, [])
                if not candidate_vehicles:
                    continue

                best_veh = None
                best_veh_score = -1.0
                for veh in candidate_vehicles:
                    ok, _reason, fit_score = evaluate_vehicle_eligibility(
                        vehicle=veh,
                        required_min_vehicle_type=req_vehicle_type,
                        required_weight_kg=req_weight_kg,
                        required_volume_liters=req_vol_liters,
                        max_item_dims_cm=req_dims,
                        required_categories=req_categories,
                        handling_requirements=handling_flags,
                        max_single_item_weight_kg=max_single_kg,
                    )
                    if ok and fit_score > best_veh_score:
                        best_veh = veh
                        best_veh_score = fit_score

                if not best_veh:
                    continue

                vehicle_fit_score = best_veh_score
                selected_vehicle_info = {
                    "vehicle_id": best_veh.id if hasattr(best_veh, "id") else best_veh.get("id"),
                    "vehicle_type": best_veh.vehicle_type if hasattr(best_veh, "vehicle_type") else best_veh.get("vehicle_type"),
                    "vehicle_label": best_veh.display_name if hasattr(best_veh, "display_name") else best_veh.get("display_name"),
                    "registration_number": best_veh.registration_number if hasattr(best_veh, "registration_number") else best_veh.get("registration_number"),
                    "max_payload_kg": float(best_veh.max_payload_kg if hasattr(best_veh, "max_payload_kg") else best_veh.get("max_payload_kg", 0)),
                    "remaining_payload_kg": round(
                        float(best_veh.max_payload_kg if hasattr(best_veh, "max_payload_kg") else best_veh.get("max_payload_kg", 0))
                        - float(best_veh.current_load_kg if hasattr(best_veh, "current_load_kg") else best_veh.get("current_load_kg", 0)),
                        1,
                    ),
                    "driver_id": best_veh.assigned_driver_id if hasattr(best_veh, "assigned_driver_id") else best_veh.get("assigned_driver_id"),
                    "driver_name": best_veh.assigned_driver_name if hasattr(best_veh, "assigned_driver_name") else best_veh.get("assigned_driver_name"),
                }

            dist_score = 1.0 / (dist + 1.0)
            trust_score = float(v.get("trust_score", 90.0)) / 100.0
            perf_score = float(v.get("performance_score", 90.0)) / 100.0
            cap_ratio = 1.0 - (curr_jobs / max(max_jobs, 1))
            veh_ratio = vehicle_fit_score / 100.0

            rank_score = (
                (0.32 * dist_score)
                + (0.24 * veh_ratio)
                + (0.22 * trust_score)
                + (0.14 * perf_score)
                + (0.08 * cap_ratio)
            )

            eta_minutes = max(5, int(round(dist * 3.5 + 4)))
            vendor_data = v.copy()
            vendor_data["approx_distance_km"] = round(dist, 2)
            vendor_data["eta_minutes"] = eta_minutes
            vendor_data["rank_score"] = round(rank_score, 4)
            vendor_data["matched_vehicle"] = selected_vehicle_info
            eligible.append(vendor_data)

        eligible.sort(key=lambda x: x["rank_score"], reverse=True)
        return eligible

    @staticmethod
    async def find_capacity_matched_b2c_vendors(
        db: AsyncSession,
        booking_lat: float,
        booking_lng: float,
        booking_pincode: str,
        pickup_estimate: Optional[Dict[str, Any]] = None,
        lead_fee: Decimal = Decimal("0.00"),
        wave_radius_km: Optional[float] = None,
        excluded_vendor_ids: Optional[Set[str]] = None,
        require_registered_vehicle: bool = True,
    ) -> List[Dict[str, Any]]:
        """Query B2C vendors, registered vehicles, active drivers, and wallets from DB and score eligibility."""
        v_res = await db.execute(select(Vendor).where(Vendor.vendor_type == "B2C"))
        db_vendors = v_res.scalars().all()
        if not db_vendors:
            return []

        w_res = await db.execute(select(VendorWallet))
        wallets_by_vendor = {w.vendor_id: float(w.available_balance or 0.0) for w in w_res.scalars().all()}

        veh_res = await db.execute(select(VendorVehicle).where(VendorVehicle.is_active == True))
        all_vehicles = veh_res.scalars().all()

        drv_res = await db.execute(select(DriverProfile).where(DriverProfile.is_active == True))
        drivers_by_id = {d.id: d for d in drv_res.scalars().all()}

        vehicles_by_vendor: Dict[str, List[VendorVehicle]] = {}
        for veh in all_vehicles:
            # Verify live driver availability if mapped to DriverProfile
            if veh.assigned_driver_id and veh.assigned_driver_id in drivers_by_id:
                drv = drivers_by_id[veh.assigned_driver_id]
                veh.driver_available = bool(drv.is_active and drv.availability_status == "AVAILABLE")
            vehicles_by_vendor.setdefault(veh.vendor_id, []).append(veh)

        vendor_dicts: List[Dict[str, Any]] = []
        for v in db_vendors:
            vendor_dicts.append({
                "id": v.id,
                "vendor_type": v.vendor_type,
                "display_name": v.display_name,
                "approval_status": v.approval_status,
                "operational_status": v.operational_status,
                "online_status": v.online_status,
                "capacity": v.capacity,
                "current_load": v.current_load,
                "service_radius_km": v.service_radius_km,
                "service_pincodes": v.service_pincodes or [],
                "lat": v.lat if v.lat is not None else 19.1197,
                "lng": v.lng if v.lng is not None else 72.9051,
                "trust_score": v.trust_score,
                "performance_score": v.performance_score,
                "wallet_available_balance": wallets_by_vendor.get(v.id, 0.0),
            })

        return MatchingEngine.filter_and_rank_vendors(
            vendors=vendor_dicts,
            booking_lat=booking_lat,
            booking_lng=booking_lng,
            booking_pincode=booking_pincode,
            required_vendor_type="B2C",
            lead_fee=lead_fee,
            pickup_estimate=pickup_estimate,
            vehicles_by_vendor=vehicles_by_vendor if require_registered_vehicle else None,
            wave_radius_km=wave_radius_km,
            excluded_vendor_ids=excluded_vendor_ids,
        )
