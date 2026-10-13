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

## 3. Cryptographic Admission & Check-In Engine

To eliminate counterfeiting, screenshot reselling, and brute-force scanning:
- Each issued ticket or guest invitation receives a secure 256-bit CSPRNG opaque `AdmissionCredential` token.
- **Token Format:** 64-character high-entropy hex string (`generateSecureToken()`).
- **Server Storage:** Only the cryptographic SHA-256 hash (`hashToken()`) is stored server-side in `admission_credentials.tokenHash`. No signing keys are required.
- **Validation Pipeline:**
  1. The Gate Scanner reads the opaque token from the attendee's pass.
  2. The server hashes the presented token using SHA-256.
  3. Queries `admission_credentials` for matching `tokenHash` within the active event scope.
  4. If not found or status is not `ACTIVE` -> Rejection (`INVALID_TOKEN` or `REVOKED`).
  5. If valid -> Atomically inserts into `check_ins` table inside a PostgreSQL transaction.
  6. If already checked in -> Returns `409 Conflict` (`ALREADY_CHECKED_IN`) with timestamp and initial gate location.
  7. **Manual Gate Backup:** Event-scoped human-readable display code (`displayCode`, e.g. `ADMIT-STG1`) allows authorized gate staff to admit attendees if camera hardware fails.

---

## 4. AI Gateway & Credit Economy Architecture

1. **Credit Ledger:**
   - Every creative copywriting generation or tone rewriting consumes a fixed credit cost (1 AI Credit).
   - Credits are managed in an atomic append-only ledger (`ai_credit_adjustments` and `organization_wallets`) to prevent balance drift and negative balances.
2. **Multi-Provider Routing Engine:**
   - The backend routes requests dynamically through `AIRouter` across Google Gemini, Anthropic Claude, and OpenAI.
   - Strategy-driven routing: `COMPLEX_REASONING` (Claude / OpenAI), `COST_OPTIMIZED` (Gemini), and `DEFAULT`.
   - Automatic circuit breaker failover guarantees zero duplicate credit consumption during provider outages.
