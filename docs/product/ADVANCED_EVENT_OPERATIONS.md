# SHARRIFNA — ADVANCED EVENT OPERATIONS MANUAL

> **Document Version:** 1.0.0 (Phase 14 Production Operations)  
> **Classification:** Organizer Operations, Field Staff & Product Engineering Reference  
> **Applicability:** All SHARRIFNA Events (Private Invitation, Public Registration, Paid Ticketed)

---

## 1. Event Command Center Architecture

The **Event Command Center** serves as the central operational hub for event organizers. Located at `/events/:id?tab=overview`, it synthesizes real-time logistical, operational, and financial telemetry into actionable operational intelligence.

```
+-----------------------------------------------------------------------------------+
|  EVENT COMMAND CENTER                                                            |
|  [Status Badge] [Event Name] [Capacity Indicator]                [Duplicate Event]|
+-----------------------------------------------------------------------------------+
|  DETERMINISTIC ALERTS & READINESS ENGINE                                         |
|  Readiness Score: 88%  [=== Readiness Checklist Progress Bar ===]                |
|  ( ! ) Capacity Warning: 92% of venue committed                                  |
+-----------------------------------------------------------------------------------+
|  CANONICAL TELEMETRY TILES                                                       |
|  [ Total Guests ]  [ Confirmed Headcount ]  [ Paid Revenue ]  [ Gate Check-in ]   |
+-----------------------------------------------------------------------------------+
|  FUNNEL ANALYSIS                                                                  |
|  +---------------------------------------+  +------------------------------------+|
|  | RSVP Funnel (Invited -> Confirmed)    |  | Commerce Funnel (Order -> Check-in)| |
|  +---------------------------------------+  +------------------------------------+|
+-----------------------------------------------------------------------------------+
|  OPERATIONAL MODULES QUICK ACCESS                                                 |
|  [ Guests & RSVP ] [ Tickets & Orders ] [ Gate Scanner ] [ Messaging ] [ Reports ]|
+-----------------------------------------------------------------------------------+
```

### Key Capabilities:
- **Zero Hallucination KPIs:** Every counter is calculated dynamically from relational state.
- **Continuous Readiness Assessment:** Organizers can immediately see whether venue details, branding, tickets, or gates remain incomplete before publishing.
- **State-Driven Action Alerts:** Deterministic warnings flag imminent event start with draft status, capacity saturation, high pending RSVPs, or gate misconfigurations.

---

## 2. Multi-Gate Field Operations & Scanner Role Boundaries

### 2.1 The Dedicated Gate Terminal (`/events/:id/gate`)
Field admission operates in demanding physical environments (entry turnstiles, VIP doors, parking gates). Gate operators are provided a dedicated, mobile-optimized terminal interface focused strictly on throughput and security.

### 2.2 Security & Role Boundaries Policy
**Why scanner staff are strictly isolated from organizer administrative views:**

1. **Financial Confidentiality:** Gate operators and temporary ushering staff must never see gross event revenues, ticket pricing structures, platform fees, or billing transaction histories.
2. **PII Protection & Saudi PDPL Compliance:** Field staff only see verified attendee names, ticket tier, and admission status. Sensitive personal details (national IDs, emails, payment cards) are completely stripped.
3. **Operational Focus & Low Cognitive Load:** In high-density gate queues, admission staff need a fast, unambiguous visual indicator:
   - **GREEN:** Valid admission.
   - **RED:** Already checked in / Duplicate attempt.
   - **AMBER:** Revoked / Cancelled / Refunded pass.
4. **Restricted Privileges:** Gate operators cannot delete guests, edit event settings, or dispatch mass messaging campaigns.

### 2.3 High-Concurrency Admission Engine
When multiple gates (e.g. North Gate and South Gate) operate simultaneously:
- **Atomic Verification:** Admission validation uses server-side database row-level locking (`SELECT ... FOR UPDATE` in PostgreSQL or atomic check in memoryStore).
- **Duplicate Prevention:** If a credential QR is scanned simultaneously at two different gates at the exact same millisecond, exactly **one** gate receives `VALID_CHECKED_IN`, and the other immediately receives `ALREADY_CHECKED_IN` with the timestamp and gate name of the winning scan.
- **Offline Safety:** SHARRIFNA adheres strictly to an online-first verification architecture. In case of network interruption, the terminal prompts for retry or operator manual fallback rather than blindly admitting unverified credentials.

---

## 3. Safe Event Duplication Protocols

Organizers frequently host recurring summits, seasonal conferences, or repeated wedding receptions. SHARRIFNA provides a **Safe Event Duplication Engine** (`POST /api/v1/events/:id/duplicate`) with strict isolation guarantees.

### What Is Cloned (Configuration & Brand):
- Event Name (with custom title or auto-generated `(نسخة)` suffix).
- Event Description, Venue Name, Address, Instructions, and Timezone.
- Access Model (`PRIVATE_INVITATION`, `PUBLIC_REGISTRATION`, `PUBLIC_TICKETED`).
- Brand Palette (Primary & Secondary Colors, Typography, Border Radius, Theme Presets).
- Schedule Milestones (Clean agenda items).
- Ticket Types (Cloned as clean template tiers with `soldCount = 0`, `reservedCount = 0`).

### What Is NEVER Cloned (Operational & Personal Data):
- **ZERO Guests Copied:** The new event starts with an empty guest list (`guests.length = 0`).
- **ZERO Orders or Payments Copied:** Financial ledger starts at 0 SAR.
- **ZERO Tickets or Credentials Copied:** All QR tokens and admission credentials remain strictly bound to the original event.
- **ZERO Check-in Records Copied:** Gate inflow logs are completely fresh.
- **ZERO Campaign Logs or Audit Events:** The audit trail begins fresh with `EVENT_DUPLICATED`.
- **Status is ALWAYS `DRAFT`:** A duplicated event is never published automatically, preventing premature public registrations.

---

## 4. Guest Segmentation & Omnichannel Audience Preview

### 4.1 Saved Segments
Organizers can filter guests by attributes (e.g., `accessType: VIP`, `rsvpStatus: CONFIRMED`, `guestGroupId`) and save these criteria as reusable **Smart Segments** (`SavedSegment`).
- Segments store **filter rules**, not duplicate guest copies. When guest data updates, segment queries reflect real-time membership.
- Segments are strictly scoped to the parent event.

### 4.2 Pre-Send Audience Preview
Before dispatching communication campaigns (via WhatsApp, SMS, or Email), the system runs an automated pre-flight audience simulation (`POST /api/v1/events/:id/campaigns/preview-audience`):
- **Total In Audience:** Total guests matching segment criteria.
- **Deliverable:** Count of guests with valid, non-empty contact channels (E.164 phone numbers for WhatsApp/SMS, valid RFC 5322 emails for Email).
- **Missing Contact:** Count of guests who lack destination credentials, preventing unexpected send failures.
- **Opted Out:** Guests who exercised their statutory right under Saudi regulations to opt out of marketing or promotional announcements.

---

## 5. Consolidated Export Center (UTF-8 BOM)

The Consolidated Export Center (`/api/v1/events/:id/export?type=...`) provides four standardized operational CSV datasets:

1. **`GUESTS_RSVP`:** Full guest manifest, groups, contact details, RSVP confirmation states, and allowed/confirmed companion quotas.
2. **`ATTENDANCE`:** Exact physical inflow log with millisecond timestamps, gate names, scanner operator IDs, and admission credential types.
3. **`ORDERS_TICKETS`:** Commerce financial ledger detailing order numbers, buyer contact, ticket tiers, transaction totals, and payment references.
4. **`GATES_CHECKIN`:** Field hardware and gate performance summary, including total scan throughput, valid entries, duplicate rejection counts, and reversals.

### Arabic Character Encoding Standard:
All CSV files are prefixed with a **UTF-8 Byte Order Mark (`\uFEFF`)**, ensuring flawless Arabic text display in Microsoft Excel, Apple Numbers, and Google Sheets without encoding corruption or mojibake characters.
