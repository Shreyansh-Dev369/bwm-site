# BWM Production Operations Runbook

**Platform**: BWM E-Waste & Recycling Marketplace  
**Audience**: DevOps Engineers, System Administrators, On-Call Engineers  
**Target SLAs**: 99.9% API Uptime, < 2h Retention Response SLA, Zero Financial Discrepancies

---

## 1. System Operating Procedures

### Start Services (Production Sequence)
1. Ensure PostgreSQL and Redis services are active:
   ```bash
   sudo systemctl start postgresql
   sudo systemctl start redis-server
   ```
2. Run database migrations:
   ```bash
   cd backend && alembic upgrade head
   ```
3. Start Celery worker background daemon:
   ```bash
   celery -A app.workers.celery_app worker --loglevel=info --detach
   ```
4. Start FastAPI ASGI Gunicorn server:
   ```bash
   gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 127.0.0.1:8000 --daemon
   ```
5. Start Next.js frontend production server:
   ```bash
   pnpm start -p 3000
   ```

### Health Check Verification
- Backend Liveness: `curl -f http://127.0.0.1:8000/health/live`
- Backend Readiness: `curl -f http://127.0.0.1:8000/health/ready`
- Frontend Status: `curl -I http://localhost:3000`

---

## 2. Backup & Disaster Recovery Procedure

### PostgreSQL Database Backup Strategy
- **Type**: Full logical backup (`pg_dump`) + WAL Archiving for Point-In-Time Recovery (PITR).
- **Schedule**: Daily full backup at 02:00 UTC.
- **Retention**: 30 days rolling retention.
- **Location**: AWS S3 encrypted bucket (`s3://bwm-backups-prod/db/`).

#### Automated Backup Command
```bash
pg_dump -U postgres -h localhost -d bwm_db -F c -b -v -f "/var/backups/bwm_db_$(date +%Y%m%d_%H%M%S).dump"
aws s3 cp /var/backups/bwm_db_*.dump s3://bwm-backups-prod/db/
```

#### Non-Destructive Restore Procedure
1. Create a staging/verification database:
   ```sql
   CREATE DATABASE bwm_restore_verify;
   ```
2. Restore the dump file into the verification database:
   ```bash
   pg_restore -U postgres -h localhost -d bwm_restore_verify -v "/var/backups/latest.dump"
   ```
3. Verify row counts and financial ledger integrity:
   ```sql
   SELECT count(*) FROM users;
   SELECT sum(available_balance + blocked_hold_balance) FROM vendor_wallets;
   ```
4. Drop verification database upon success:
   ```sql
   DROP DATABASE bwm_restore_verify;
   ```

---

## 3. Worker Management & Celery Operations

- **Restarting Workers**:
  ```bash
  pkill -f "celery worker"
  celery -A app.workers.celery_app worker --loglevel=info --detach
  ```
- **Task Failure Handling**: If a non-critical background task fails (e.g. push notification retry), Celery logs the exception to Redis task result backend without interrupting FastAPI HTTP request flows.

---

## 4. Emergency Procedures & Incident Response

### Emergency Shutdown
If a critical security vulnerability or data corrupting bug is detected:
1. Stop frontend proxy to prevent new ingress traffic:
   ```bash
   sudo systemctl stop nginx
   ```
2. Stop background worker process:
   ```bash
   pkill -f "celery worker"
   ```
3. Stop FastAPI backend server:
   ```bash
   pkill -f "gunicorn"
   ```

### Financial Audit Incident Procedure
If wallet discrepancy is flagged:
1. Lock affected vendor wallet in database:
   ```sql
   UPDATE vendor_wallets SET status = 'FROZEN' WHERE vendor_id = 'VEND_X';
   ```
2. Audit transaction ledger log:
   ```sql
   SELECT * FROM wallet_transactions WHERE wallet_id = 'WALT_X' ORDER BY created_at ASC;
   ```
3. Re-verify ledger equation: `Total Recharge = Available Balance + Blocked Holds`.

---

## 5. Monitoring & Alerting Metrics

| Metric Name | Threshold | Alert Severity | Action |
| :--- | :--- | :--- | :--- |
| **API Error Rate** | > 1% 5xx responses in 5m | **HIGH** | Check backend logs & database pool connection |
| **Database Pool Exhaustion** | > 90% connection pool | **CRITICAL** | Increase pgBouncer pool limits |
| **Redis Connection Loss** | Connection refused | **CRITICAL** | Restart Redis daemon, check RAM usage |
| **Lead Accept Timeout** | > 500ms latency | **MEDIUM** | Inspect SQL locking lock wait times |
| **Retention SLA Breach** | > 2 hours uncontacted | **HIGH** | Escalation notification to operations team |
