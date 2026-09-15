# Financial Document & Invoice Generation System (`docs/invoice-system.md`)

## Standardized Numbering Schemes
- Customer Transaction Receipt / Invoice: `INV-2026-XXXXX`
- Vendor Settlement Statement: `SET-2026-XXXXX`
- CPCB Form-6 Waste Manifest: `CPCB-F6-2026-XXXXX`

## Financial Precision & GST Math
All monetary math uses Python `Decimal` / SQL `NUMERIC(18, 2)`:
- `Subtotal = Grand_Total / 1.18`
- `Total_GST = Grand_Total - Subtotal`
- `CGST (9%) = Total_GST / 2`
- `SGST (9%) = Total_GST / 2`

## Secure Delivery
Invoices and manifests are streamed as application/pdf binary responses (`/api/v1/invoices/download/{filename}.pdf`) or uploaded to AWS S3 private buckets with presigned expiration URLs.
