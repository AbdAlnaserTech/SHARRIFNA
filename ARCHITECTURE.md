# SHARRIFNA (شَرِّفنا) — System Architecture Specification
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 2 (Backend Engineer) & Agent 3 (Frontend Engineer)

---

## 1. High-Level Architecture Topology

```
                       [Clients / Browsers]
          ┌─────────────────────┼─────────────────────┐
          │                     │                     │
   (Desktop / Tablet)     (Mobile Attendee)    (Gate Scanner PWA)
          │                     │                     │
          ▼                     ▼                     ▼
   ┌─────────────────────────────────────────────────────────┐
   │               Edge Gateway & Reverse Proxy              │
   │               (Cloudflare / Next.js Edge)               │
   └────────────────────────────┬────────────────────────────┘
                                │
                                ▼
   ┌─────────────────────────────────────────────────────────┐
   │             Next.js App Server (SSR + API)              │
   │  - App Router (/app)                                    │
   │  - Route Handlers (/api/v1/...)                         │
   │  - Auth Middleware & Session Decoupling                 │
   └───────────────┬─────────────────────────┬───────────────┘
                   │                         │
     [Synchronous Reads/Writes]      [Async Jobs & Workers]
                   │                         │
                   ▼                         ▼
   ┌──────────────────────────────┐   ┌──────────────────────┐
   │    PostgreSQL Database       │   │    Redis / BullMQ    │
   │ (Single Source of Truth)     │   │ - Ticket Inventory   │
   │ - Multi-tenant Schemas       │   │   Locks (15 min)     │
   │ - Row Level Security (RLS)   │   │ - AI Jobs & Retries  │
   │ - Cryptographic Audit Log    │   │ - Webhook Queues     │
   └──────────────────────────────┘   └──────────────────────┘
                   │
                   ▼
   ┌─────────────────────────────────────────────────────────┐
   │              External Secure Micro-Services             │
   │  - Payment Gateways (Mada, Apple Pay, Stripe/HyperPay)  │
   │  - AI Gateway (Gemini API / Text & Diffusion Image Gen) │
   │  - Notifications (SMS / WhatsApp Business / SendGrid)   │
   │  - S3 / GCS Encrypted Media Storage (Presigned URLs)    │
   └─────────────────────────────────────────────────────────┘
```

---

## 2. Core Architectural Principles

1. **Database as the Sole Source of Truth:**
   The frontend is an untrusted presentation layer. All calculations (ticket tier pricing, active discount codes, capacity limits, remaining inventory, attendance state, and payment verification) are computed strictly inside transactional backend services.
2. **Double-Spend & Concurrency Protection:**
   - Ticket purchase reservations utilize atomic row locks (`SELECT FOR UPDATE`) or atomic Redis hash decrements with automated expiration TTLs (15 minutes).
   - Check-in scanning utilizes ACID transaction status checks with a strict database unique index on `(qr_token_id, check_in_status)` preventing concurrent dual entry.
3. **Multi-Tenancy & Isolation:**
   Every event, guest, registration, order, and AI credit transaction belongs explicitly to an `organization_id`. Database queries strictly scope filters by authenticated organization membership.
4. **Asynchronous Webhook Processing:**
   Payment provider webhooks are immediately acknowledged (`HTTP 200`) and placed into a durable queue for idempotent transactional reconciliation.

---

## 3. Cryptographic QR Check-In Engine

To eliminate counterfeiting, screenshot reselling, and brute-force scanning:
- Each issued ticket or guest invitation receives a deterministic `QRToken` record.
- **Payload Structure:**
  ```json
  {
    "tid": "tkt_01HZX87K...",
    "eid": "evt_01HZX86A...",
    "nonce": "7f8b9a2c",
    "iat": 1775898000,
    "sig": "HMAC_SHA256(tid + eid + nonce + iat, EVENT_SIGNING_KEY)"
  }
  ```
- **Validation Pipeline:**
  1. The Gate Scanner decodes the JSON payload.
  2. The server or edge verifier computes HMAC-SHA256 signature using the event's private rotation key.
  3. If invalid -> Rejection (`INVALID_SIGNATURE`).
  4. If valid -> Atomically query and mutate `tickets` / `check_ins` table inside a PostgreSQL transaction.
  5. If already checked in -> Return `409 Conflict` with timestamp and initial gate location.

---

## 4. AI Gateway & Credit Economy Architecture

1. **Credit Ledger:**
   - Every generation (invitation poetry, bilingual proofreading, visual background diffusion) has a fixed credit cost.
   - Credits are managed in an append-only `ai_credit_transactions` table to prevent balance drift.
2. **Provider Agnostic Gateway:**
   - The backend exposes internal interfaces for Gemini AI models.
   - Generation jobs run asynchronously if response times exceed 3 seconds, returning a polling job token to the UI.
