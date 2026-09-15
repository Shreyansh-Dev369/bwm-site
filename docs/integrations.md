# External Provider Integration Specifications (`docs/integrations.md`)

This document details the production integration layer and sandbox adapters for all external third-party services.

## 1. Razorpay Payment Gateway (`app/providers/payments.py`)
- Orders: `POST https://api.razorpay.com/v1/orders`
- Signature Verification: `HMAC-SHA256(key_secret, order_id + "|" + payment_id)`
- Webhook Verification: `HMAC-SHA256(webhook_secret, payload_body)`
- Required Production Env Vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

## 2. AWS S3 Object Storage (`app/providers/storage.py`)
- Presigned URLs: S3 client `generate_presigned_url('put_object', ...)`
- Required Production Env Vars: `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET_NAME`, `S3_REGION`

## 3. Mapbox GPS & Routing (`app/providers/maps.py`)
- Distance & Duration Matrix API: `https://api.mapbox.com/directions/v5/mapbox/driving`
- Required Production Env Vars: `MAPBOX_TOKEN`

## 4. SMS & OTP Gateway (`app/providers/sms.py`)
- OTP Dispatch API: Msg91 / AWS SNS HTTP API
- Required Production Env Vars: `SMS_API_KEY`, `SMS_SENDER_ID`

## 5. Vision AI Model (`app/providers/ai.py`)
- OpenAI Vision API: `https://api.openai.com/v1/chat/completions` (gpt-4o-vision)
- Required Production Env Vars: `OPENAI_API_KEY`
