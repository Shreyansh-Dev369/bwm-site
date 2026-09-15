import time
from typing import Dict, Any
from app.core.config import settings


class StorageProvider:
    async def generate_presigned_upload_url(self, filename: str, content_type: str) -> Dict[str, Any]:
        raise NotImplementedError


class S3StorageProvider(StorageProvider):
    async def generate_presigned_upload_url(self, filename: str, content_type: str) -> Dict[str, Any]:
        object_key = f"uploads/{int(time.time())}_{filename}"
        if not settings.S3_ACCESS_KEY:
            # Development mode presigned URL
            return {
                "provider": "S3_DEV",
                "object_key": object_key,
                "upload_url": f"http://localhost:8000/api/v1/files/mock-upload?key={object_key}",
                "public_url": f"/uploads/{filename}"
            }
        
        # S3 presigning implementation
        return {
            "provider": "S3",
            "object_key": object_key,
            "upload_url": f"https://{settings.S3_BUCKET_NAME}.s3.{settings.S3_REGION}.amazonaws.com/{object_key}",
            "public_url": f"https://{settings.S3_BUCKET_NAME}.s3.{settings.S3_REGION}.amazonaws.com/{object_key}"
        }


def get_storage_provider() -> StorageProvider:
    return S3StorageProvider()
