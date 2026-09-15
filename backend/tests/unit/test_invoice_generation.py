import pytest
from decimal import Decimal
from app.engines.invoice_generator import PDFInvoiceGenerator


def test_customer_invoice_math():
    final_value = Decimal("11800.00")
    invoice = PDFInvoiceGenerator.generate_customer_invoice_data(
        booking_number="BM-98214",
        customer_name="Aarav Mehta",
        customer_address="Mumbai",
        items=[{"product_name": "Laptop", "total_price": 11800.0}],
        final_value=final_value
    )
    fin = invoice["financial_summary"]
    assert fin["grand_total"] == 11800.0
    assert fin["subtotal"] == 10000.0
    assert fin["total_gst"] == 1800.0
    assert fin["cgst_9_percent"] == 900.0
    assert fin["sgst_9_percent"] == 900.0


def test_cpcb_form6_manifest():
    manifest = PDFInvoiceGenerator.generate_cpcb_form6_manifest(
        booking_number="BM-98214",
        generator_name="Aarav Mehta",
        transporter_name="Metro Logistics",
        recycler_name="Apex Recyclers",
        waste_category="E-Waste",
        quantity_kg=5.8
    )
    assert manifest["document_type"] == "CPCB_FORM_6_MANIFEST"
    assert "CPCB-F6-2026-98214" in manifest["manifest_number"]
    assert manifest["compliance_status"] == "CPCB_COMPLIANT_VERIFIED"
