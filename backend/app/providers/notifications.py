import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)


class NotificationProvider:
    async def send_event_notification(
        self,
        user_id: str,
        title: str,
        message: str,
        event_type: str,
        channel: str = "IN_APP"
    ) -> Dict[str, Any]:
        raise NotImplementedError


class MultichannelNotificationProvider(NotificationProvider):
    async def send_event_notification(
        self,
        user_id: str,
        title: str,
        message: str,
        event_type: str,
        channel: str = "IN_APP"
    ) -> Dict[str, Any]:

        logger.info(f"[NOTIFICATION DISPATCH] User: {user_id} | Type: {event_type} | Channel: {channel} | Title: {title}")
        return {
            "status": "sent",
            "user_id": user_id,
            "event_type": event_type,
            "channel": channel,
            "title": title
        }


def get_notification_provider() -> NotificationProvider:
    return MultichannelNotificationProvider()
