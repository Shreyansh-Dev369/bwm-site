from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from app.providers.storage import get_storage_provider

router = APIRouter(prefix="/files", tags=["Secure Media & Storage"])


@router.post("/presigned-upload")
async def get_presigned_upload_url(body: Dict[str, Any] = Body(...)):
    filename = body.get("filename", "upload.jpg")
    content_type = body.get("content_type", "image/jpeg")

    allowed_types = ["image/jpeg", "image/png", "image/webp", "application/pdf"]
    if content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"File type '{content_type}' is not supported. Allowed: {allowed_types}")

    storage = get_storage_provider()
    res = await storage.generate_presigned_upload_url(filename, content_type)
    return {"success": True, "upload_data": res}
