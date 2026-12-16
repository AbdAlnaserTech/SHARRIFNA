# SHARRIFNA (شَرِّفنا) — Production Monitoring & Observability Runbook

## 1. Observability Pillars

SHARRIFNA implements a unified three-pillar observability framework across all serverless and edge workloads:

### 1.1 Structured JSON Logging
Every operational log is emitted as a single-line JSON payload to `stdout`/`stderr` adhering to RFC-compliant schemas.
```json
{
  "timestamp": "2026-10-20T11:00:00.000Z",
  "level": "info",
  "message": "Payment confirmed via webhook; tickets issued atomically",
  "requestId": "req_1729422000_abc123",
  "route": "/api/v1/webhooks/payments/moyasar",
  "method": "POST",
  "status": 200,
  "durationMs": 38
}
```

### 1.2 Zero-Leakage PII & Secret Redaction
The logging subsystem (`@sharrifna/shared/src/logger.ts`) enforces automated redaction on:
- Keys: `password`, `secret`, `token`, `key`, `cvv`, `card_number`, `authorization`, `cookie`, `database_url`, `direct_url`, `connection_string`, `iban`.
- Values: Any string matching `postgres://`, `postgresql://`, `redis://`, or `rediss://` is dynamically converted to `[REDACTED_DATABASE_URL]` / `[REDACTED_REDIS_URL]`.

### 1.3 Correlation ID (`x-request-id`) Propagation
- Every incoming HTTP request is assigned a unique `x-request-id` via edge middleware.
- The ID is attached to the client response headers and propagated into all child database queries and external provider requests.

---

## 2. Health Probes Specification

| Probe Route | Target Subsystems | Frequency | SLA / Expected Response | Alert Severity |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/health/live` | Node.js process runtime, event loop, memory consumption | Every 10s | HTTP 200 `{"status":"ok"}` in < 200ms | SEV-1 (Edge Down) |
| `GET /api/health/ready` | Supabase PostgreSQL pooler, Upstash Redis rate limiter | Every 30s | HTTP 200 `{"status":"ready", "database":"connected", "redis":"connected"}` in < 500ms | SEV-1 (Data Layer Unreachable) |

---

## 3. Rate Limiting Telemetry

Monitored via Upstash Redis metrics and edge middleware logs:
- **AUTH:** 5 req/min (Abuse indicator: > 20 blocks/hour across single IP).
- **MANUAL_CODE:** 10 attempts/min (Brute-force indicator: multiple 429s on `/check-in/manual`).
- **SCANNER_CHECK_IN:** 300 scans/min per operator (Gate throughput health indicator).
- **PUBLIC:** 60 req/min (Registration & checkout rate).
- **AI:** 10 req/min (Gemini token consumption guard).
- **MESSAGING:** 20 req/min (WhatsApp/SMS campaign blast controller).
- **WEBHOOKS:** 200 req/min (Provider delivery burst handling).

---

## 4. Key Performance Indicators (KPIs) & SLO Thresholds

| Metric | Target SLO | Warning Threshold | Critical Incident Threshold |
| :--- | :--- | :--- | :--- |
| **API Availability** | 99.95% | < 99.9% over 1 hour | < 99.5% over 15 minutes |
| **API Latency (p95)** | < 350ms | > 800ms over 5 minutes | > 1500ms over 5 minutes |
| **Gate Check-In Latency (p99)** | < 150ms | > 400ms | > 800ms |
| **5xx Server Error Rate** | < 0.05% | > 0.5% of total requests | > 2.0% of total requests |
| **PostgreSQL Pooler Latency** | < 15ms | > 50ms | > 200ms |
| **Redis Command Latency** | < 8ms | > 25ms | > 80ms |

---

## 5. Alert Routing & Notification Matrix

*Note: Live webhook sinks and APM integrations (e.g. Sentry, Datadog, Slack, PagerDuty) will be configured during the final Owner Onboarding stage.*

| Alert Stream | Trigger Condition | Notification Channel | Escalation Target |
| :--- | :--- | :--- | :--- |
| **Liveness Failure** | `/api/health/live` != 200 for 2 consecutive checks | PagerDuty (On-Call Engineer) | Engineering Lead |
| **Readiness Failure** | `/api/health/ready` != 200 (DB or Redis down) | PagerDuty (On-Call Engineer) | DevOps / Lead |
| **Payment Webhook Errors** | 3 consecutive failures / signature rejections | Slack `#alerts-payments` | Finance Ops / Tech Lead |
| **Provider Circuit Breaker** | Circuit trips to `OPEN` (Meta, Unifonic, Resend) | Slack `#alerts-messaging` | Messaging Eng |
| **Security / Brute Force** | > 50 auth rate limits tripped in 10 minutes | Slack `#alerts-security` | Security Lead |
