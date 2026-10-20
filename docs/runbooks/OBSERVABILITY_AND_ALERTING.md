# SHARRIFNA (شَرِّفنا) — Observability & Alerting Architecture

## 1. Architecture Overview
SHARRIFNA enforces a multi-tier observability standard ensuring complete operational visibility without leaking customer PII or authentication credentials.

### Structured Logging Specification
- Every log message is formatted as a single-line JSON string:
  ```json
  {
    "timestamp": "2026-10-18T14:40:00.000Z",
    "level": "info",
    "message": "Payment confirmed via webhook; tickets issued atomically",
    "requestId": "req_1729251600_abc123",
    "route": "/api/v1/webhooks/payments/moyasar",
    "method": "POST",
    "status": 200,
    "durationMs": 42
  }
  ```
- **Automated PII & Secret Redaction:**
  The `redactSensitiveData()` engine automatically sanitizes all keys containing `password`, `secret`, `token`, `key`, `cvv`, `authorization`, or `cookie`.

---

## 2. Health Monitoring & Alerting Matrix

| Probe Endpoint | Monitored Subsystems | Alert Condition | Alert Severity |
| :--- | :--- | :--- | :--- |
| `/api/health/live` | Process runtime, event loop, Node.js memory | Status != 200 / timeout > 5s | CRITICAL (Page On-Call) |
| `/api/health/ready` | Supabase PostgreSQL pooler, Upstash Redis rate limiter | Status != 200 / database disconnected | CRITICAL (Page On-Call) |
| `/api/v1/webhooks/payments/*` | Moyasar payment webhook processing | 3 consecutive failures / signature rejections | HIGH (Slack #alerts-payments) |
| `/api/v1/events/*/campaigns/*/send` | Meta WhatsApp / Unifonic / Resend | Provider circuit breaker trips OPEN | HIGH (Slack #alerts-messaging) |
| `/api/v1/events/*/ai/*` | Google Gemini AI studio | Wallet balance exhaustion / Rate limit 429 | MEDIUM (Slack #alerts-ai) |

---

## 3. Operational Dashboards
- **Vercel Observability:** Edge analytics, Serverless Function invocation duration, 4xx/5xx error rates.
- **Supabase Dashboard:** Connection pooler utilization (max 6543 pooler clients), active locks, transaction throughput.
- **Upstash Redis Console:** Command throughput, memory usage, rate limit token bucket capacity.
- **Moyasar Merchant Portal:** Invoice conversion rate, webhook delivery log, dispute / refund records.
