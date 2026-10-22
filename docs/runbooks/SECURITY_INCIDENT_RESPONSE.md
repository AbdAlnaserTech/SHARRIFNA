# SHARRIFNA (شَرِّفنا) — Security Incident Response Runbook

## 1. Incident Classification & SLAs

| Severity | Definition & Impact | Response SLA | Mitigation SLA | Post-Mortem SLA |
| :--- | :--- | :--- | :--- | :--- |
| **SEV-1 (Critical)** | Core flow down (auth, payments, admission check-in), active security breach, secret leak, or tenant data crossover. | < 15 mins | < 1 hour | < 24 hours |
| **SEV-2 (High)** | Degradation of major provider (WhatsApp/SMS down, AI generation unavailable, invoice generation lag). Core admission & payment intact. | < 30 mins | < 4 hours | < 48 hours |
| **SEV-3 (Medium)** | Non-blocking defect, edge case styling, background report generation timeout, non-critical webhook retry backlog. | < 2 hours | < 24 hours | Optional |
| **SEV-4 (Low)** | Minor UI polish, copy typo, enhancement request. | < 1 business day | Next Sprint | N/A |

---

## 2. Incident Command Team & Roles

- **Incident Commander (IC):** Coordinates triage, status page updates, executive escalations, and declares severity.
- **Technical Lead (TL):** Investigates root cause, correlates logs (`x-request-id`), manages technical mitigation and hotfixes.
- **Communications Lead:** Drafts customer-facing advisories, coordinates partner / merchant communications (Moyasar, ZATCA, Meta).

---

## 3. Severity 1 Emergency Protocols

### 3.1 Scenario: Credential or Secret Compromise (e.g. AUTH_SECRET, DATABASE_URL, Redis Token)
1. **Immediate Revocation & Rotation:**
   - In Vercel Project Settings > Environment Variables:
     - Generate new cryptographically secure 256-bit secret: `openssl rand -base64 48`
     - Update secret in Production environment.
   - For database/Redis credentials, rotate user password in Supabase / Upstash dashboard and update Vercel env.
2. **Global Session Invalidation:**
   - Rotating `AUTH_SECRET` instantly renders all in-flight HMAC session tokens invalid.
   - Clear existing rate-limit keys and cached sessions in Redis if required:
     ```bash
     curl -s -X POST "$UPSTASH_REDIS_REST_URL/flushdb" -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
     ```
3. **Deployment Trigger:**
   - Redeploy production immediately to ensure all edge and serverless runtime instances acquire new secrets.

### 3.2 Scenario: Malicious Actor / Tenant Compromise / Brute Force
1. **Block Malicious IP / CIDR:**
   - Add offending IP address or subnet to Vercel Firewall / WAF rules.
2. **Suspend Compromised User Account:**
   - Set `user.isSuspended = true` and `user.isActive = false` in the database.
   - Invoking `validateActiveSession()` will immediately reject any requests with `USER_DISABLED`.
3. **Audit Evidence Preservation:**
   - Export immutable audit logs filtered by the compromised entity:
     ```sql
     SELECT * FROM audit_logs WHERE "userId" = 'usr_...' OR "organizationId" = 'org_...' ORDER BY "createdAt" DESC;
     ```

### 3.3 Scenario: Payment Webhook Replay or Tampering Attack
1. **Verify Webhook Signature:**
   - Ensure Moyasar HMAC-SHA256 signature verification is strictly active.
2. **Review Idempotency Ledger:**
   - Check `payments` table for duplicate external transaction IDs or replayed attempts.
3. **Trigger Reconciliation Probe:**
   - In the event of webhook state ambiguity, invoke `fetchAuthoritativePayment()` to synchronize truth directly from Moyasar API.

---

## 4. Diagnostics & Forensic Tracing

1. **Extract Request Correlation ID:**
   - Identify `x-request-id` from client error reports or edge access logs.
2. **Structured Log Querying:**
   - Filter JSON structured logs for `requestId` and error category:
     ```json
     { "requestId": "req_...", "level": "error" }
     ```
3. **Inspect Subsystem Health:**
   - `GET /api/health/live` -> Node.js event loop & memory.
   - `GET /api/health/ready` -> Database pooler and Redis connectivity status.

---

## 5. Post-Incident Review (PIR) Standard
Every SEV-1 and SEV-2 incident requires a published Post-Incident Review covering:
1. Executive Summary & Impact Window (UTC & AST).
2. Timeline of Events (T0 detection to Tn resolution).
3. Root Cause Analysis (5-Whys methodology).
4. Data Loss / Exposure Assessment (Zero PII leakage confirmed).
5. Action Items & Preventative Engineering Tasks with ticket assignments.
