"""
Shared Real-Time WebSocket Broadcast Manager for BWM B2C Marketplace.
Routes live pickup updates, progressive wave dispatches, driver status,
opt-in driver coordinates, final offers, and settlements to connected listeners.
"""
import json
import logging
from typing import Dict, Set, Any, Optional, List
from fastapi import WebSocket

logger = logging.getLogger("bwm.realtime")


class ConnectionManager:
    def __init__(self):
        self.connections: Dict[WebSocket, Dict[str, Optional[str]]] = {}

    async def connect(
        self,
        websocket: WebSocket,
        role: Optional[str] = None,
        entity_id: Optional[str] = None,
        booking_id: Optional[str] = None,
    ):
        await websocket.accept()
        self.connections[websocket] = {
            "role": role.upper() if role else None,
            "entity_id": entity_id,
            "booking_id": booking_id,
        }

    def update_subscription(
        self,
        websocket: WebSocket,
        role: Optional[str] = None,
        entity_id: Optional[str] = None,
        booking_id: Optional[str] = None,
    ):
        if websocket in self.connections:
            if role is not None:
                self.connections[websocket]["role"] = role.upper()
            if entity_id is not None:
                self.connections[websocket]["entity_id"] = entity_id
            if booking_id is not None:
                self.connections[websocket]["booking_id"] = booking_id

    def disconnect(self, websocket: WebSocket):
        self.connections.pop(websocket, None)

    async def broadcast_event(
        self,
        event: str,
        data: Dict[str, Any],
        target_roles: Optional[List[str]] = None,
        target_entities: Optional[List[str]] = None,
        booking_id: Optional[str] = None,
    ):
        payload = json.dumps({"event": event, "data": data}, default=str)
        dead: List[WebSocket] = []
        role_set = {r.upper() for r in target_roles} if target_roles else None
        entity_set = set(target_entities) if target_entities else None

        for ws, sub in list(self.connections.items()):
            matched = True
            if role_set and sub.get("role") and sub["role"] not in role_set:
                matched = False
            if entity_set and sub.get("entity_id") and sub["entity_id"] not in entity_set:
                # Still deliver if client subscribed directly to booking_id
                if not (booking_id and sub.get("booking_id") == booking_id):
                    matched = False
            if booking_id and sub.get("booking_id") and sub["booking_id"] != booking_id:
                matched = False

            if not matched:
                continue
            try:
                await ws.send_text(payload)
            except Exception:
                dead.append(ws)

        for ws in dead:
            self.disconnect(ws)


ws_manager = ConnectionManager()
