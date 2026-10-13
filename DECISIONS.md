# SHARRIFNA (شَرِّفنا) — Architecture Decision Records (ADR)
**Document Version:** 1.0.0-MVP  
**Lead Coordinator:** Lead Systems Architect

---

## ADR-001: Technology Stack Selection
- **Context:** Need an ultra-performant, SEO-friendly, bilingual (RTL/LTR) stack with tight API cohesion.
- **Decision:** Next.js (App Router) + React + TypeScript + Tailwind CSS with PostgreSQL (Prisma ORM) and Redis.
- **Rationale:** Unifies frontend SSR with route handler APIs, eliminating split-repository sync lag, while providing native streaming, dynamic metadata, and edge optimization.

---

## ADR-002: Source of Truth & Zero Client-Side Trust Policy
- **Context:** Event platforms are vulnerable to ticket overselling, discount spoofing, and forged QR passes.
- **Decision:** The PostgreSQL database and transactional backend services are the single source of truth. The frontend is strictly an untrusted client presentation layer.
- **Enforcement:** Ticket prices, discounts, companion quotas, inventory locks, and check-in statuses are recalculated and locked at the database layer using transactions.

---

## ADR-003: Opaque Admission Tokens & Anti-Duplicate Check-In
- **Context:** QR codes can be screenshotted, duplicated, or shared across multiple attendees.
- **Decision:**
  1. Each digital admission pass uses a 256-bit CSPRNG opaque token. Its SHA-256 hash (`token_hash`) is stored securely server-side in `admission_credentials`. No deterministic signing key is required or exposed.
  2. The gate check-in performs an authoritative server-side lookup of the hash and executes an atomic PostgreSQL transaction inserting into `check_ins` with a strict `UNIQUE(credential_id)`.
  3. A duplicate scan attempt causes an instant database constraint conflict returning HTTP 409 (`ALREADY_CHECKED_IN`) and alerting gate staff with the exact timestamp of prior admission.
  4. An event-scoped manual display code (`display_code`, e.g., `ADMIT-STG1`) serves as a manual entry backup for damaged screens.

---

## ADR-004: Dark Luxury Color Tokens & Strict Hierarchy
- **Context:** The brand must project elite elegance without compromising accessibility or becoming a generic black app.
- **Decision:**
  - Base background: Dark Charcoal `#1B1B1B` (not pitch black `#000000`).
  - Cards: `#252322`.
  - Gold (`#BC9368`) is reserved for primary CTAs, active selections, and premium badges. Body text remains Crisp White `#FFFFFF`, Secondary `#D4D0CD`, or Warm Beige `#E4D3C4`.

---

## ADR-005: Bidirectional Layout Engine (RTL / LTR)
- **Context:** Arabic is the primary commercial market, but global conferences require English LTR parity.
- **Decision:** All CSS must strictly utilize logical layout properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`). No physical `ml-` or `mr-` classes are permitted in the codebase.

---

## ADR-006: Human-Readable Event Slugs & Security Decoupling
- **Context:** Public event URLs should look elegant and readable (`riyadh-tech-conference`, `riyadh-tech-conference-k7x2`), but security must never depend on slug secrecy.
- **Decision:**
  1. Slugs are normalized, lowercased, and generated from the event name with an optional short collision-safe hex suffix (`generateUniqueSlug()`).
  2. Security is never enforced via slug obscurity; authorization remains strictly server-side (organization ownership, session roles).
  3. Private invitations use decoupled, high-entropy cryptographic tokens (`guestToken`) rather than relying on secret slugs.

---

## ADR-007: Event-Scoped Duplicate Registration & Shared Contact Policy
- **Context:** Families, executive assistants, corporate travel coordinators, and group bookings legitimately register different individual attendees using a shared mobile number or email address. A rigid database unique constraint (`UNIQUE(eventId, email)` / `UNIQUE(eventId, mobile)`) unjustly blocks legitimate participants.
- **Decision:**
  1. Remove rigid database unique constraints on `(eventId, email)` and `(eventId, mobile)` from `registrations`.
  2. Implement an intelligent duplicate detection policy: an attendee is considered an actual duplicate only if **both** the normalized full name **and** the contact info (email or mobile) match an active registration for that event.
  3. Registrations sharing contact info with distinct attendee names are permitted, preserving full attendance autonomy for family members and corporate groups without silently merging records.
  4. For identical registrations (exact same name and contact), the system safely warns/rejects with `DUPLICATE_REGISTRATION`.

---

## ADR-008: Server-Authoritative Currency & Minor Integer Units
- **Context:** Currency and commercial calculations must be deterministic, preventing rounding errors and client-side manipulation.
- **Decision:** All prices and amounts are stored and calculated as integer minor units (e.g. 150 SAR = `15000`). Ticket prices are never accepted from untrusted client requests; they are resolved directly from database models.

---

## ADR-009: Two-Tier High-Entropy QR Credential Architecture
- **Context:** QR codes displayed on mobile screens can be screenshotted or printed. Raw database IDs or PII must never be embedded.
- **Decision:**
  1. QR codes contain opaque, high-entropy tokens formatted as `CRED-<random>-<timestamp>`.
  2. The server stores a cryptographic SHA-256 hash (`tokenHash`) in `admission_credentials`.
  3. Gate scanners submit the scanned token, which is hashed on the fly and validated against the database.
  4. Validation and admission are atomic; successful admission is recorded in `check_ins` with unique credential constraints preventing double entry.

---

## ADR-010: Guaranteed Ticket Reservation Expiration via Lazy Release
- **Context:** Background cleanup cron jobs may be delayed or fail, risking permanently locked ticket inventories.
- **Decision:** In addition to background cleanup, ticket availability queries (`getTicketTypesByEvent`) and purchase reservation requests (`createOrderWithReservation`) actively query and release expired `PENDING` orders atomically prior to calculating available inventory.

---

## ADR-011: Manual Admission Code Security & Anti-Brute-Force Throttling
- **Context:** Attendees whose phones run out of battery or whose screens are cracked require manual admission via a human-readable display code (`ADMIT-XXXXXXXXXX`). A short code space could be vulnerable to automated brute-force guessing or enumeration if not protected.
- **Decision:**
  1. Increase manual code entropy to 5 bytes (10 hex characters, e.g. `ADMIT-8F3C910B2A`), providing over 1.09 trillion possible values per event.
  2. Manual codes are strictly scoped to the target event; guessing a code from another event will return an invalid response without revealing cross-event existence.
  3. Apply strict attempt rate limiting and exponential backoff per staff/device session: after 5 consecutive failed manual verification attempts, manual check-in is temporarily throttled for 60 seconds.
  4. All throttled and failed manual attempts are logged to `AuditLog` for security surveillance.

---

## ADR-012: Companion Attendance Integrity Policy
- **Context:** Private invitations and registrations may include companion allowances (e.g., `+2 companions`).
- **Decision:**
  1. Companions who do not possess individual `AdmissionCredential` tokens cannot be attributed individual scan-level check-in records in `check_ins`.
  2. Attendance statistics must reflect verified credential admissions (`paidTicketAttendance`, `freeRegistrationAttendance`). Companion allowances from Phase 3 RSVP remain metadata and are strictly not converted into synthetic check-in records.
  3. Individual companion admission is deferred to companion-level credential issuance in future iterations.
