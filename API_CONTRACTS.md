# SHARRIFNA (شَرِّفنا) — API Domain Map & Contracts
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 2 (Backend Engineer)  
**Standard:** RESTful JSON, Strict TypeScript Definitions, Standardized Envelopes

---

## 1. Response Envelope Conventions

### 1.1 Success Envelope
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-10-10T09:30:00Z",
    "requestId": "req_01HZX8..."
  }
}
```

### 1.2 Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "INVALID_QR_TOKEN | ALREADY_CHECKED_IN | CAPACITY_EXCEEDED | PAYMENT_FAILED",
    "message": "Human readable error message (localized)",
    "details": [
      { "field": "email", "issue": "Invalid email format" }
    ]
  },
  "meta": {
    "timestamp": "2026-10-10T09:30:00Z",
    "requestId": "req_01HZX8..."
  }
}
```

---

## 2. API Domain Routes Matrix

### 2.1 Auth & Tenancy (`/api/v1/auth`, `/api/v1/orgs`)
- `POST /api/v1/auth/signup`: Create user account.
- `POST /api/v1/auth/login`: Authenticate and issue JWT / Session Cookie.
- `GET  /api/v1/auth/me`: Current active user profile and organization memberships.
- `POST /api/v1/orgs`: Create organization.
- `GET  /api/v1/orgs/:id/credits`: Get current AI credit balance and ledger history.

### 2.2 Event Management (`/api/v1/events`)
- `GET  /api/v1/events`: List organizer events (with status filters and pagination).
- `POST /api/v1/events`: Create new event draft (returns `id` and initial draft state).
- `GET  /api/v1/events/:id`: Retrieve comprehensive event bundle.
- `PATCH /api/v1/events/:id`: Update event fields (autosave endpoint).
- `POST /api/v1/events/:id/publish`: Validate completeness and change status to `PUBLISHED`.
- `POST /api/v1/events/:id/unpublish`: Revert to `UNPUBLISHED`.

### 2.3 Guestlist & RSVP Engine (`/api/v1/events/:id/guests`, `/api/v1/rsvp`)
- `GET  /api/v1/events/:id/guests`: List guests with filters (Group, RSVP status).
- `POST /api/v1/events/:id/guests/import`: Bulk CSV/Excel guest upload.
- `POST /api/v1/events/:id/guests/dispatch`: Send invites via SMS/WhatsApp queues.
- `GET  /api/v1/rsvp/:inviteToken`: Fetch public VIP guest invitation details.
- `POST /api/v1/rsvp/:inviteToken`: Submit RSVP decision (+ companion names and dietary notes).

### 2.4 Ticketing & Checkout (`/api/v1/tickets`, `/api/v1/orders`)
- `GET  /api/v1/events/:id/ticket-types`: Public list of active ticket tiers and capacity.
- `POST /api/v1/orders/reserve`: Initiate ticket order with 15-minute inventory lock.
- `POST /api/v1/orders/:id/pay`: Finalize checkout / initiate payment intent.
- `POST /api/v1/webhooks/payment`: External gateway asynchronous webhook handler.
- `GET  /api/v1/tickets/:ticketToken`: Fetch verified pass details for public display.

### 2.5 Gate Check-In & Scanner Operations (`/api/v1/check-in`)
- `POST /api/v1/events/:id/check-in/scan`:
  - **Payload:** `{ "token": "<RAW_256BIT_CSPRNG_TOKEN>", "gateId": "gate_1" }`
  - **Verification:** Hashes token with SHA-256 and validates against `admission_credentials.tokenHash` with atomic duplicate prevention.
  - **Responses:**
    - `200 OK`: `{ "status": "VALID", "attendee": { "name": "...", "ticketTier": "VIP" } }`
    - `409 Conflict`: `{ "status": "ALREADY_CHECKED_IN", "firstCheckInAt": "...", "gate": "Main Gate" }`
    - `400 Bad Request`: `{ "status": "INVALID_TOKEN" }`
- `GET  /api/v1/events/:id/check-ins`: Live gate throughput counters and attendance list.
- `POST /api/v1/events/:id/check-in/manual`: Fallback check-in using event-scoped manual code (`displayCode`, e.g. `ADMIT-STG1`).

### 2.6 AI Invitation Studio Gateway (`/api/v1/events/:id/ai`)
- `POST /api/v1/events/:id/ai/invitation-copy`:
  - Input: `{ "eventName": "...", "eventType": "WEDDING", "tone": "FORMAL_ROYAL", "language": "ar" }`
  - Consumes: 1 AI Credit.
- `POST /api/v1/events/:id/ai/rewrite`:
  - Input: `{ "currentCopy": "...", "targetTone": "POETIC_ARABIC", "language": "ar" }`
  - Consumes: 1 AI Credit.
- `POST /api/v1/events/:id/ai/theme-suggestion`:
  - Input: `{ "eventType": "GALA", "vibe": "luxury" }`
  - Consumes: 0 Credits (curated palette and typography matching).
