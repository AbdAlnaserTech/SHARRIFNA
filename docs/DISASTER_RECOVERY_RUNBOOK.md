# SHARRIFNA (شَرِّفنا) — Disaster Recovery & Backup Runbook

## 1. Overview & Objectives
- **Recovery Point Objective (RPO):** < 1 hour (daily automated snapshots with continuous WAL archiving).
- **Recovery Time Objective (RTO):** < 30 minutes for single-region failover / database restore.
- **Data Source of Truth:** Managed PostgreSQL instance. In-memory databases are strictly forbidden in production.

---

## 2. Backup Strategy
1. **Automated Daily Logical Backups:** Run via pg_dump / automated cron to secure, encrypted, immutable object storage (AES-256).
2. **Backup Tables Covered:**
   - `users`, `organizations`, `organization_members`, `organization_subscriptions`
   - `plans`, `plan_entitlements`, `platform_settings`
   - `events`, `event_brands`, `event_schedules`
   - `guests`, `guest_groups`, `rsvps`
   - `ticket_types`, `orders`, `order_items`, `payments`, `tickets`
   - `admission_credentials`, `check_ins`, `gates`
   - `ai_wallets`, `ai_credit_adjustments`, `ai_usages`
   - `message_templates`, `message_campaigns`, `message_recipients`, `message_delivery_events`
   - `audit_logs`
3. **Retention Policy:**
   - Financial orders, tickets, and payments: **7 years** (compliance & tax audits).
   - Admission and attendance records: **3 years**.
   - Audit logs: **1 year**.
   - Daily backups: **30 days** rolling retention.

---

## 3. Restore & Disaster Recovery Procedure
### Step A: Incident Detection & Isolation
1. Confirm primary database status via `/api/health/ready` or `/api/v1/admin/health`.
2. If primary database is corrupt or unavailable, trigger maintenance mode (`MAINTENANCE_MODE=true`).

### Step B: Database Provisioning & Schema Migration
1. Provision a clean, isolated PostgreSQL target instance.
2. Execute migration series in order:
   ```bash
   npx prisma migrate deploy --schema=packages/database/prisma/schema.prisma
   ```

### Step C: Restore Execution
1. Fetch the latest verified encrypted backup archive.
2. Restore tables into isolated target database using `restoreDatabaseBackup()` or `pg_restore`.
3. Verify table counts match the backup manifest.

### Step D: Verification Smoke Test
Execute the automated restore verification suite:
```bash
npx vitest run tests/unit/phase9-backup-restore.test.ts
```

### Step E: DNS & Environment Switch
1. Update `DATABASE_URL` in production environment configuration.
2. Restart application processes.
3. Validate `/api/health/ready` returns HTTP 200 `ready`.
4. Deactivate maintenance mode.

---

## 4. Operational Graceful Shutdown
Upon receiving `SIGTERM` or `SIGINT`:
1. Stop accepting new HTTP requests.
2. Allow active check-in and checkout in-flight transactions to conclude (timeout: 10s).
3. Safely disconnect Prisma database pool.
4. Flush remaining structured logs to storage.
5. Exit cleanly with code 0.
