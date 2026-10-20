# SHARRIFNA (شَرِّفنا) — Production Incident Response Checklist

## 1. Incident Severity Levels (SLA)
- **SEV-1 (Critical Outage):** Core journey blocked (login, event creation, payment gateway, e-ticket check-in). Response SLA: < 15 minutes.
- **SEV-2 (Major Degradation):** Degraded provider service (SMS/WhatsApp delayed, AI generation rate-limited, reports timeout). Response SLA: < 30 minutes.
- **SEV-3 (Minor / Edge Case):** Non-blocking cosmetic defect, minor UI anomaly on specific device form factors. Response SLA: < 4 hours.

---

## 2. Severity 1 Incident Response Protocol

### Phase 1: Triage & Identification (T + 0 to 5 min)
1. **Verify Health Endpoints:**
   - Liveness probe: `GET https://sharrifna.sa/api/health/live`
   - Readiness probe: `GET https://sharrifna.sa/api/health/ready`
2. **Correlate Request IDs:**
   - Extract `x-request-id` header from failing client request.
   - Query structured JSON log streams for matching `requestId` and `errorCode`.
3. **Subsystem Isolation:**
   - Check if failure is PostgreSQL connection pooling, Upstash Redis rate limiting, or external provider (Moyasar, Meta, Unifonic, Resend).

### Phase 2: Containment & Mitigation (T + 5 to 15 min)
1. **Database Degradation:**
   - If PostgreSQL pooler is exhausted (`42P05` or connection timeout), verify pooler query parameters: `port=6543`, `pgbouncer=true`, `sslmode=require`.
   - If connection count exceeded, scale PgBouncer connection ceiling or terminate idle transactions.
2. **Payment Webhook Outage:**
   - Verify Moyasar webhook signature verification and secret token match.
   - Moyasar automatically retries failed webhooks with exponential backoff (1m, 5m, 15m, 1h, 6h).
   - In case of persistent webhook failure, invoke authoritative payment check: `fetchAuthoritativePayment(paymentId)`.
3. **Messaging Provider Degradation:**
   - Circuit breakers automatically trip to `OPEN` on 4 consecutive failures, avoiding cascading thread lock.
   - Failover to secondary fallback channel (e.g., Email if WhatsApp is unreachable).

### Phase 3: Resolution & Verification (T + 15 to 30 min)
1. Confirm `/api/health/ready` reports HTTP 200 `ready` across all subsystems.
2. Execute automated smoke verification suite:
   ```bash
   npm test tests/e2e/phase11-staging-uat.test.ts
   ```
3. Announce incident resolution and log operational post-mortem.

---

## 3. Post-Incident Review & Compliance Checklist
- [ ] Root cause identified and documented in `docs/DECISIONS.md`.
- [ ] Automated regression test added covering the incident failure mode.
- [ ] Zero secret exposure confirmed (no credentials leaked in error traces).
- [ ] Affected customers identified via audit log ledger without data loss.
