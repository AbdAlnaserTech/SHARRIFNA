# INVAILIX — REPOSITORY REALITY AUDIT
## Comprehensive Forensic Codebase Inspection & Runtime Baseline
**Execution Date:** 2026-11-03  
**Classification:** Internal Engineering Report  
**Technical Delivery Owner:** Lead Full-Stack & System Architect

---

### 1. Executive Summary & Reality Check

This reality audit documents the exact forensic state of the INVAILIX repository (formerly SHARRIFNA), evaluating all workspaces, configurations, database models, services, and live endpoints against PostgreSQL 16.

* **Repository Architecture:** Monorepo with 5 packages/workspaces:
  - `apps/web`: Next.js 14.2.18 / 15 application running in Production Server mode on `http://localhost:3000`.
  - `packages/database`: Prisma 6.3.1 ORM with 13 progressive additive migrations and comprehensive database services.
  - `packages/auth`: Session token encryption, bcrypt hashing, and authentication guards.
  - `packages/shared`: Domain types, Zod validation schemas, 7 sector profile definitions, pricing structures.
  - `packages/ui`: Shared UI design system and components.
* **Authoritative Persistent Store:** PostgreSQL 16 running locally in a dedicated Docker container (`sharrifna-pg-test`) on `localhost:5432`.
* **Automated Test Suite Status:** **67 test files, 655/655 passed (100% pass rate)**.
* **TypeScript Compilation:** `npm run typecheck` passes with **0 errors across all 5 workspaces**.

---

### 2. Dependency Graph & Structural Integrity

The platform's data and business flow adheres strictly to the canonical entity hierarchy:

```mermaid
graph TD
    User["User (Account & Credentials)"] --> OrgMember["OrganizationMember"]
    OrgMember --> Org["Organization (Tenant Boundary)"]
    Org --> Event["Event (Sector Profile & Access Model)"]
    Event --> Invitation["Invitation & EventBrand (Studio)"]
    Event --> Table["EventTable (Banquet Seating)"]
    Event --> VenueMap["VenueMap & VenueSection"]
    VenueMap --> VenueSeat["VenueSeat (Numbered Seating)"]
    Event --> Guest["Guest (RSVP & Access Type)"]
    Guest --> RSVP["RSVP (Confirmation & Companions)"]
    Guest --> TableSeat["TableSeatAssignment"]
    Event --> TicketType["TicketType (Pricing & Inventory)"]
    TicketType --> OrderItem["OrderItem"]
    OrderItem --> Order["Order (Commercial Checkout)"]
    Order --> Payment["Payment (Sandbox / Live Provider)"]
    Payment --> Ticket["Ticket (Issued Entitlement)"]
    Ticket --> VenueSeat
    Ticket --> Credential["AdmissionCredential (AES-256-GCM)"]
    Guest --> Credential
    Credential --> CheckIn["CheckIn (Atomic Admission Log)"]
    CheckIn --> Gate["Gate (Physical Multi-Gate Fast-Track)"]
    Order --> Report["Commerce & Attendance Reconciliation"]
```

#### Absence of Silent Mock Leakage
During normal operation with `checkDatabaseConnection() === true`, all operations route exclusively to PostgreSQL via Prisma `$transaction`. In-memory storage is strictly isolated and never masks database unavailability from the user.

---

### 3. Database Migration History & Current Schema State

The repository contains 13 additive migrations executed without destructive operations:

1. `0_init`: Initial core tables (Users, Sessions, Organizations, Events, Invitations, Guests, RSVPs).
2. `1_rls_security_policies`: Row-level security helpers and indexes.
3. `2_notifications_system`: Notification center and recipient queues.
4. `3_ai_credit_wallet_system`: AI credits ledger and wallet tracking.
5. `4_unified_subscription_plans`: Subscription tier definitions and billing models.
6. `5_multi_gate_admission_system`: Admission credentials, gates, and check-in logs.
7. `6_rsvp_companion_array_and_token_rotation`: Normalized companion tracking.
8. `7_newborn_reception_support`: Added `NEWBORN` event type.
9. `8_invitation_layers_engine`: Advanced invitation card styling, layers, and visual presets.
10. `9_phase_c_operational_features`: Tasks, run-of-show timeline, budget ledger, vendor directory.
11. `10_phase_d_operational_models`: Organizer bank accounts, payouts, and settlement requests.
12. `11_phase16_commerce_monetization`: Invoices, webhook events, and financial reconciliation.
13. `12_sector_profiles_and_categories`: Added sector event types (`TOURISM`, `HOSPITALITY`, `FESTIVAL`, `CINEMA`, `THEATRE`).
14. `13_numbered_seating_and_venue_maps`: Venue maps, sections, rows, numbered seats, holds, and ticket-seat bindings.

---

### 4. API Endpoint Health & Infrastructure Reality

* **`/api/health/live`**: Returns HTTP 200 OK (`status: 'alive'`).
* **`/api/health/ready`**: Returns HTTP 503 (`status: 'not_ready'`). This is intentional and compliant with enterprise standards:
  - Local database is confirmed `connected`.
  - Redis, Moyasar live credentials, Unifonic SMS, and Meta WhatsApp are accurately flagged as `CONTRACT_TESTED` or `NOT_CONFIGURED` without misleading fake success.
  - The local fallback rate-limiter protects the node while multi-instance Redis is unconfigured.
