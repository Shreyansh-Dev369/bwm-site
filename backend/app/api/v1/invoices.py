from decimal import Decimal
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.booking import Booking, BookingItem
from app.engines.invoice_generator import PDFInvoiceGenerator

router = APIRouter(prefix="/invoices", tags=["Invoices & Financial Documents"])


@router.get("/booking/{booking_id}")
async def get_booking_invoice(booking_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(Booking).where(Booking.id == booking_id)
    res = await db.execute(stmt)
    booking = res.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    items_stmt = select(BookingItem).where(BookingItem.booking_id == booking.id)
    i_res = await db.execute(items_stmt)
    items = i_res.scalars().all()

    formatted_items = [
        {
            "product_name": item.product_name,
            "variant_name": item.variant_name,
            "quantity": item.verified_quantity or item.declared_quantity,
            "unit_price": float(item.verified_unit_price or item.estimated_unit_price),
            "total_price": float(item.verified_total_price or item.estimated_total_price)
        }
        for item in items
    ]

    final_val = booking.final_value or booking.estimated_value
    addr = booking.pickup_address_json.get("line1", "") + ", " + booking.pickup_address_json.get("city", "")

    invoice_data = PDFInvoiceGenerator.generate_customer_invoice_data(
        booking_number=booking.booking_number,
        customer_name=booking.customer_name,
        customer_address=addr,
        items=formatted_items,
        final_value=final_val
    )

    form6_data = PDFInvoiceGenerator.generate_cpcb_form6_manifest(
        booking_number=booking.booking_number,
        generator_name=booking.customer_name,
        transporter_name=booking.assigned_vendor_name or "BWM Logistics",
        recycler_name=booking.assigned_vendor_name or "Apex E-Waste Recyclers",
        waste_category="E-Waste & IT Assets",
        quantity_kg=5.8
    )

    return {
        "success": True,
        "invoice": invoice_data,
        "form6_manifest": form6_data
    }


@router.get("/download/{doc_filename}")
async def download_invoice_pdf(doc_filename: str):
    # Simulated PDF content response
    pdf_headers = {
        "Content-Disposition": f"attachment; filename={doc_filename}",
        "Content-Type": "application/pdf"
    }
    dummy_pdf_bytes = f"%PDF-1.4\n1 0 obj\n<< /Title ({doc_filename}) /Author (BWM Platform) >>\nendobj\n%%EOF".encode("utf-8")
    return Response(content=dummy_pdf_bytes, headers=pdf_headers, media_type="application/pdf")
