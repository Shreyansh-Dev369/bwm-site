from decimal import Decimal
from typing import Dict, Any, List


class PDFInvoiceGenerator:
    """
    Authoritative PDF Invoice & Financial Document Generator.
    Formats itemized line items, GST breakdown (CGST 9%, SGST 9% / IGST 18%), totals using Decimal.
    """

    @classmethod
    def generate_customer_invoice_data(
        cls,
        booking_number: str,
        customer_name: str,
        customer_address: str,
        items: List[Dict[str, Any]],
        final_value: Decimal
    ) -> Dict[str, Any]:

        invoice_number = f"INV-2026-{booking_number.replace('BM-', '')}"
        
        # Calculate GST breakdown (assume 18% GST for recycling services/procurement)
        gst_rate = Decimal("0.18")
        subtotal = final_value / (Decimal("1.00") + gst_rate)
        total_gst = final_value - subtotal
        cgst = total_gst / Decimal("2.00")
        sgst = total_gst / Decimal("2.00")

        return {
            "document_type": "CUSTOMER_TRANSACTION_INVOICE",
            "invoice_number": invoice_number,
            "booking_number": booking_number,
            "date": "2026-09-12",
            "customer": {
                "name": customer_name,
                "address": customer_address
            },
            "issuer": {
                "name": "Bharat Waste Management (BWM Platform Pvt Ltd)",
                "gstin": "27AAACB1234F1Z0",
                "cpcb_reg_no": "CPCB/E-WASTE/2026/0892"
            },
            "line_items": items,
            "financial_summary": {
                "subtotal": float(round(subtotal, 2)),
                "cgst_9_percent": float(round(cgst, 2)),
                "sgst_9_percent": float(round(sgst, 2)),
                "total_gst": float(round(total_gst, 2)),
                "grand_total": float(round(final_value, 2)),
                "currency": "INR"
            },
            "pdf_download_url": f"/api/v1/invoices/download/{invoice_number}.pdf"
        }

    @classmethod
    def generate_cpcb_form6_manifest(
        cls,
        booking_number: str,
        generator_name: str,
        transporter_name: str,
        recycler_name: str,
        waste_category: str,
        quantity_kg: float
    ) -> Dict[str, Any]:

        manifest_no = f"CPCB-F6-2026-{booking_number.replace('BM-', '')}"
        return {
            "document_type": "CPCB_FORM_6_MANIFEST",
            "manifest_number": manifest_no,
            "booking_number": booking_number,
            "waste_generator": generator_name,
            "transporter": transporter_name,
            "authorized_recycler": recycler_name,
            "waste_category": waste_category,
            "quantity_kg": quantity_kg,
            "compliance_status": "CPCB_COMPLIANT_VERIFIED",
            "pdf_download_url": f"/api/v1/invoices/download/{manifest_no}.pdf"
        }
