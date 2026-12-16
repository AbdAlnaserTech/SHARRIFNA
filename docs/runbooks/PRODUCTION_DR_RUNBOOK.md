# SHARRIFNA (شَرِّفنا) — Production Disaster Recovery (DR) Runbook

## 1. Disaster Recovery Objectives & Scope
- **RPO / RTO Status:** NOT_DOCUMENTED / UNVERIFIED pending confirmation of Supabase backup retention and PITR capability during Owner Onboarding.
- **Restore Verification Status:** `PARTIALLY READY — RESTORE TEST BLOCKED BY INFRASTRUCTURE/PLAN` (requires isolated secondary target project provisioned under owner billing).
- **Authoritative Data Layer:** Managed Supabase PostgreSQL with transaction pooler (PgBouncer port 6543). Ephemeral in-memory stores are strictly forbidden in production.

---

## 2. The 8 Disaster Recovery Scenarios & Procedures

### Scenario 1: Complete Primary PostgreSQL Outage / Corruption
- **Impact:** Total platform disruption. Both web UI mutations and API requests fail with 500/503.
- **Immediate Action:**
  1. Set `MAINTENANCE_MODE=true` in Vercel to protect clients and prevent split-brain writes.
  2. Access Supabase console -> Database -> Backups (restore from latest available snapshot or PITR if enabled).
  3. Spin up recovery database instance from the last valid snapshot.
  4. Run `npx prisma migrate status --schema=packages/database/prisma/schema.prisma` to verify schema integrity.
  5. Update `DATABASE_URL` and `DIRECT_URL` in Vercel Production Environment Variables.
  6. Verify `GET /api/health/ready` returns HTTP 200 `ready`.
  7. Turn off `MAINTENANCE_MODE`.

### Scenario 2: Upstash Redis Cluster Failure
- **Impact:** Distributed rate limiting and session blacklisting degraded.
- **Immediate Action:**
  1. The platform is designed with defensive resilience: if `UPSTASH_REDIS_REST_URL` is unreachable, `RedisRateLimitStore` throws or edge middleware logs warnings.
  2. In emergencies, toggle `RATE_LIMIT_STORE=MEMORY` in Vercel environment variables to allow in-memory instance-level limiting while the Redis cluster is restored.
  3. Provision fresh Upstash Redis database in the appropriate AWS/GCP region.
  4. Update `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel.
  5. Reset `RATE_LIMIT_STORE=REDIS` and verify Redis health via `/api/health/ready`.

### Scenario 3: Moyasar Payment Gateway Outage / Webhook Disruption
- **Impact:** Users cannot complete paid ticket checkouts; webhooks fail to deliver payment confirmations.
- **Immediate Action:**
  1. Enable maintenance banner on public event ticket checkout pages informing attendees of temporary gateway maintenance.
  2. Free RSVP and invitations continue operating normally (no dependency on Moyasar).
  3. For pending orders: Moyasar queues webhooks and retries with exponential backoff for up to 24 hours.
  4. For urgent orders stuck in `AWAITING_PAYMENT`, run authoritative reconciliation probe:
     `fetchAuthoritativePayment(paymentId)` to fetch status directly from Moyasar API once reachable.

### Scenario 4: Meta WhatsApp / Unifonic SMS Provider Outage
- **Impact:** Ticket invitation dispatch and verification codes delayed or undelivered.
- **Immediate Action:**
  1. Provider Circuit Breaker trips to `OPEN` state after 4 consecutive failures, preventing request pileup.
  2. Dispatch pipeline automatically falls back to Email (Resend) for all guests with verified email addresses.
  3. For WhatsApp template delivery rejections, inspect meta error code in `message_delivery_events`.
  4. Campaign retries resume automatically once provider health is restored.

### Scenario 5: Vercel Regional Edge / DNS Disruption
- **Impact:** Edge routing latency spikes or DNS resolution failure in a specific cloud zone.
- **Immediate Action:**
  1. Verify Vercel Status page (https://www.vercel-status.com).
  2. Vercel automatically routes Anycast DNS and edge traffic to adjacent operational edge nodes (e.g. Frankfurt, Bahrain, or UAE edge).
  3. If primary domain apex fails, activate secondary failover CNAME pointing to backup edge target.

### Scenario 6: Compromised Secret or Credential Leak
- **Impact:** Risk of unauthorized database, Redis, or API manipulation.
- **Immediate Action:**
  1. Immediately invoke SEV-1 Credential Rotation (see `SECURITY_INCIDENT_RESPONSE.md`).
  2. Rotate `AUTH_SECRET` in Vercel: invalidates all active JWT/HMAC sessions across all clients immediately.
  3. Rotate Supabase database password; update `DATABASE_URL` and `DIRECT_URL`.
  4. Rotate Upstash REST token; update `UPSTASH_REDIS_REST_TOKEN`.
  5. Trigger production redeployment.
  6. Audit `audit_logs` table for any unauthorized queries or administrative role elevations.

### Scenario 7: High-Volume DDoS / Layer 7 Flood at Live Gate Check-In
- **Impact:** Gate operators experience scan latency spikes (> 1 second) during live event admission.
- **Immediate Action:**
  1. Gate Check-In endpoint (`/api/v1/events/:id/check-in`) has a dedicated `SCANNER_CHECK_IN` rate limit allocation of 300 scans/min per operator (5 scans/sec).
  2. If edge traffic spikes from unauthorized IPs, Vercel WAF rate limiting triggers at the edge before hitting serverless functions.
  3. Restrict gate operator IP ranges or require active operator session authentication header (`Authorization: Bearer ...`).
  4. If offline scanning is enabled, gate operators can switch to offline cached ticket verification and synchronize check-ins post-event.

### Scenario 8: Accidental Mass Data Deletion / Rogue Mutation
- **Impact:** Event, guest, or ticket records deleted by an administrator error.
- **Immediate Action:**
  1. Freeze database mutations immediately: set `MAINTENANCE_MODE=true`.
  2. Use Supabase PITR to clone the database to a timestamp immediately prior to the rogue mutation (e.g., T - 10 minutes).
  3. Export the deleted records from the cloned database:
     ```sql
     COPY (SELECT * FROM guests WHERE "eventId" = 'evt_...') TO '/tmp/recovered_guests.csv' CSV HEADER;
     ```
  4. Import the recovered rows back into the primary production database using foreign key preservation.
  5. Verify audit log record for the deletion to identify the actor and prevent recurrence.
  6. Set `MAINTENANCE_MODE=false`.

---

## 3. Disaster Recovery Drill Schedule
- DR drills are conducted semi-annually.
- Drills include:
  1. Simulated database failover to PITR clone.
  2. Automated snapshot restore verification (`tests/unit/phase9-backup-restore.test.ts`).
  3. Secret rotation dry-run.
  4. Circuit breaker trip and fallback verification.
