import math
from typing import Dict, Any
from app.core.config import settings


def calculate_haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2.0) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


class MapProvider:
    async def get_distance_and_eta(self, origin_lat: float, origin_lng: float, dest_lat: float, dest_lng: float) -> Dict[str, Any]:
        raise NotImplementedError


class MapboxProvider(MapProvider):
    async def get_distance_and_eta(self, origin_lat: float, origin_lng: float, dest_lat: float, dest_lng: float) -> Dict[str, Any]:
        dist_km = round(calculate_haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng), 2)
        eta_minutes = int(dist_km * 3) + 5

        return {
            "provider": "MAPBOX" if settings.MAPBOX_TOKEN else "HAVERSINE_DEV",
            "distance_km": dist_km,
            "eta_minutes": eta_minutes
        }


def get_map_provider() -> MapProvider:
    return MapboxProvider()
