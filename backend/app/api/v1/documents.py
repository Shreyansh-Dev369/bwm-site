import random
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from app.core.database import get_db
from app.models.documents import PlatformDocument
from app.models.booking import Booking

router = APIRouter(prefix="/documents", tags=["Documents & Certificates"])


class GenerateDocumentRequest(BaseModel):
    booking_id: Optional[str] = None
    user_id: str
    user_role: str
    doc_type: str  # INVOICE, PAYMENT_RECEIPT, FORM_6_MANIFEST, RECYCLING_CERTIFICATE, DATA_DESTRUCTION_CERTIFICATE
    title: str
    metadata_json: Optional[Dict[str, Any]] = None


@router.get("")
async def list_documents(user_id: Optional[str] = None, booking_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    """
    Lists platform documents (Invoices, Form-6, Recycling & Data Destruction Certificates).
    """
    stmt = select(PlatformDocument)
    if user_id:
        stmt = stmt.where(PlatformDocument.user_id == user_id)
    if booking_id:
        stmt = stmt.where(PlatformDocument.booking_id == booking_id)

    stmt = stmt.order_by(PlatformDocument.issued_at.desc())
    res = await db.execute(stmt)
    docs = res.scalars().all()

    return {
        "success": True,
        "count": len(docs),
        "documents": [
            {
                "id": d.id,
                "booking_id": d.booking_id,
                "user_id": d.user_id,
                "doc_type": d.doc_type,
                "document_number": d.document_number,
                "title": d.title,
                "file_url": d.file_url,
                "status": d.status,
                "issued_at": d.issued_at.isoformat()
            }
            for d in docs
        ]
    }


@router.post("/generate")
async def generate_document(req: GenerateDocumentRequest, db: AsyncSession = Depends(get_db)):
    """
    Generates a new official platform document or compliance certificate.
    """
    prefix_map = {
        "INVOICE": "INV",
        "PAYMENT_RECEIPT": "RCPT",
        "FORM_6_MANIFEST": "F6M",
        "RECYCLING_CERTIFICATE": "CERT-REC",
        "DATA_DESTRUCTION_CERTIFICATE": "CERT-DDC"
    }
    prefix = prefix_map.get(req.doc_type, "DOC")
    doc_num = f"BWM-{prefix}-{random.randint(100000, 999999)}"
    file_url = f"/documents/download/{doc_num}.pdf"

    doc = PlatformDocument(
        booking_id=req.booking_id,
        user_id=req.user_id,
        user_role=req.user_role,
        doc_type=req.doc_type,
        document_number=doc_num,
        title=req.title,
        file_url=file_url,
        status="ISSUED",
        metadata_json=req.metadata_json or {}
    )
    db.add(doc)
    await db.commit()

    return {
        "success": True,
        "document_id": doc.id,
        "document_number": doc.document_number,
        "file_url": doc.file_url,
        "status": doc.status,
        "message": f"{req.title} generated successfully."
    }
