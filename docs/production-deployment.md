# BWM Production Deployment Specification

**Platform**: BWM E-Waste & Recycling Marketplace  
**Version**: 1.0.0 Production Release  
**Architecture**: Next.js 15 (Frontend) + FastAPI (Backend) + PostgreSQL 18 (Database) + Redis 7 (Cache/Broker) + Celery 5 (Worker)

---

## 1. Production Architecture Overview

```
                                  [ Internet / Clients ]
                                             │
                                     ( HTTPS Port 443 )
                                             ▼
                                  [ Reverse Proxy (Nginx) ]
                                    SSL/TLS 1.3 Termination
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       │                                           │
                       ▼                                           ▼
            [ Next.js Frontend ] (3000)                [ FastAPI Backend ] (8000)
             Production Server                          Uvicorn Multi-Worker ASGI
                       │                                           │
                       └─────────────────────┬─────────────────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    ▼                        ▼                        ▼
         [ PostgreSQL DB ] (5432)   [ Redis Broker ] (6379)  [ Celery Worker ]
           Authoritative Data        Session Cache & Lock      Async Processing
           Decimal Arithmetic         Event Broadcast          SLA Timers
```

---

## 2. Infrastructure & Deployment Requirement List

| Category | Specification / Requirement | Details |
| :--- | :--- | :--- |
| **Server / Provider** | Cloud Virtual Server (AWS EC2 / Hetzner / DigitalOcean) | Linux x86_64, isolated VPC subnets |
| **Operating System** | Ubuntu 24.04 LTS / Debian 12 | Systemd init, Docker 26.x or bare-metal Uvicorn |
| **CPU Resources** | Minimum 2 vCPU | Recommended 4 vCPU for peak lead allocation traffic |
| **RAM Memory** | Minimum 4 GB RAM | Recommended 8 GB RAM (2GB DB, 1GB Redis, 2GB App, 3GB Swap) |
| **Disk Storage** | Minimum 40 GB NVMe SSD | Ext4 filesystem, minimum 1000 IOPS |
| **PostgreSQL Database** | PostgreSQL 18 Managed or Dedicated | `NUMERIC(18, 2)` financial precision, connection pooler (pgBouncer) |
| **Redis Cache & Broker** | Redis 7.x Server | Port 6379, password authenticated, 512MB RAM eviction cap |
| **Domain Name** | Production Domain | e.g. `bwm.com` / `api.bwm.com` |
| **DNS Configuration** | DNS A Records & CNAMEs | TTL 300s, proxied via Cloudflare / Route53 |
| **SSL / TLS Certificate** | Let's Encrypt / AWS ACM | TLS 1.3, auto-renew via certbot |
| **Object Storage** | AWS S3 Bucket (`bwm-documents`) | Private bucket access, presigned URLs only |
| **Payment Gateway** | Razorpay Live Credentials | Webhook endpoint secret verification |
| **Map Routing** | Mapbox Live Access Token | Matrix distance/duration routing API |
| **Monitoring** | Prometheus + Grafana / Sentry | Endpoint health, 5xx errors, latency alerts |
| **Database Backup** | Daily Automated `pg_dump` + WAL | 30-day retention, encrypted offsite storage |

---

## 3. Environment Configuration & Variables

Production deployment requires setting valid environment variables in `.env` (excluded from version control):

```env
APP_NAME=BWM Backend Service
APP_ENV=production
DEBUG=False

DATABASE_URL=postgresql+asyncpg://<DB_USER>:<DB_PASSWORD>@<DB_HOST>:5432/<DB_NAME>
DATABASE_URL_SYNC=postgresql://<DB_USER>:<DB_PASSWORD>@<DB_HOST>:5432/<DB_NAME>

REDIS_URL=redis://:<REDIS_PASS>@<REDIS_HOST>:6379/0
CELERY_BROKER_URL=redis://:<REDIS_PASS>@<REDIS_HOST>:6379/1
CELERY_RESULT_BACKEND=redis://:<REDIS_PASS>@<REDIS_HOST>:6379/2

JWT_SECRET=<CRYPTOGRAPHICALLY_SECURE_256BIT_SECRET>
JWT_REFRESH_SECRET=<CRYPTOGRAPHICALLY_SECURE_256BIT_REFRESH_SECRET>
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=30
EXPLICIT_DEMO_AUTH=False

CORS_ORIGINS=["https://bwm.com", "https://api.bwm.com"]
OTP_EXPIRY_SECONDS=300
OTP_MAX_ATTEMPTS=3
OTP_RESEND_COOLDOWN=60

LEAD_BROADCAST_CAP=5
LEAD_FEE_DEFAULT=250.00
QC_VARIANCE_THRESHOLD_PERCENT=15.0
RETENTION_FIRST_CONTACT_SLA_HOURS=2

RAZORPAY_KEY_ID=<RAZORPAY_LIVE_KEY_ID>
RAZORPAY_KEY_SECRET=<RAZORPAY_LIVE_KEY_SECRET>
RAZORPAY_WEBHOOK_SECRET=<RAZORPAY_LIVE_WEBHOOK_SECRET>

S3_ENDPOINT_URL=https://s3.ap-south-1.amazonaws.com
S3_BUCKET_NAME=bwm-documents-prod
S3_ACCESS_KEY=<AWS_ACCESS_KEY_ID>
S3_SECRET_KEY=<AWS_SECRET_ACCESS_KEY>
S3_REGION=ap-south-1

MAPBOX_TOKEN=<MAPBOX_PRODUCTION_TOKEN>
OPENAI_API_KEY=<OPENAI_PRODUCTION_KEY>
```

---

## 4. Production Deployment Execution Steps

### Step 1: Database Migration & Schema Bootstrap
```bash
cd backend
alembic upgrade head
```
- Applies all 18 table definitions to PostgreSQL.
- Verifies index creation, foreign key constraints, and numeric precision.

### Step 2: Celery Worker Startup
```bash
celery -A app.workers.celery_app worker --loglevel=info -c 4
```
- Initializes asynchronous background workers for SLA timers and notification dispatches.

### Step 3: FastAPI Production Application Launch
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 127.0.0.1:8000
```
- Multi-worker ASGI production configuration without development reload mode.

### Step 4: Next.js Frontend Production Build & Launch
```bash
pnpm build
pnpm start -p 3000
```
- Optimizes production JS assets, runs static generator, and starts production server.

---

## 5. Reverse Proxy & Security Hardening Configuration

Nginx reverse proxy configuration (`/etc/nginx/sites-available/bwm`):

```nginx
server {
    listen 80;
    server_name bwm.com api.bwm.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.bwm.com;

    ssl_certificate /etc/letsencrypt/live/api.bwm.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.bwm.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /ws {
        proxy_pass http://127.0.0.1:8000/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

---

## 6. Deployment Verification Matrix

| Verification Component | Target | Expected Outcome | Status |
| :--- | :--- | :--- | :--- |
| **Backend Liveness** | `GET /health/live` | `200 OK` (`healthy`) | **VERIFIED** |
| **Backend Readiness** | `GET /health/ready` | `200 OK` (`database: connected`) | **VERIFIED** |
| **Frontend Production Build** | `pnpm build` | `0 errors`, 8 static/dynamic routes | **VERIFIED** |
| **Database Migrations** | `alembic upgrade head` | All 18 tables created in PostgreSQL | **VERIFIED** |
| **Concurrency Locking** | Simultaneous Accept | Exactly 1 winner, 1 conflict response | **VERIFIED** |
