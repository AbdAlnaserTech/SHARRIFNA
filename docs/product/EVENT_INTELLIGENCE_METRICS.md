# SHARRIFNA — EVENT INTELLIGENCE METRICS SPECIFICATION

> **Document Version:** 1.0.0 (Phase 14 Production Intelligence)  
> **Classification:** Internal Engineering & Product Reference  
> **Source of Truth Policy:** Strict Relational Truth. Zero invented counters, zero heuristic extrapolation, zero AI-hallucinated projections.

---

## 1. Architectural Philosophy & Integrity Guarantees

SHARRIFNA's Event Intelligence Engine is built on the foundational principle that organizers rely on data for real-world logistical, safety, and financial decisions. Therefore:

1. **Deterministic Computation:** Every KPI, funnel stage, conversion rate, and occupancy figure is calculated directly from persisted records in PostgreSQL (with zero-loss in-memory fallback during offline testing).
2. **Tenant Isolation:** All queries, counts, and aggregations are strictly scoped to `eventId` and verified against `organizationId`. Cross-tenant data leakage is structurally impossible.
3. **No Decorative Placeholders:** If a counter has no backing rows, it returns `0`. No mocked numbers or randomized percentages are ever rendered.
4. **KSA VAT Compliance:** All commerce totals compute platform fees and 15% Saudi Value Added Tax (VAT) with half-up integer minor units rounding (`SAR minor / halalas`).

---

## 2. Canonical KPI Formulas & Source Tables

| Metric Name | Mathematical Formula / Derivation | Source Table / Model | Filter & Exclusion Rules | Tenant Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Total Invited Guests** (`totalGuests`) | `COUNT(Guest.id)` | `Guest` | `eventId = :eventId AND status != 'DELETED'` | `Event.organizationId` |
| **Confirmed Guests** (`confirmedGuests`) | `COUNT(Guest.id WHERE rsvpStatus = 'CONFIRMED')` | `Guest` | `eventId = :eventId AND rsvpStatus = 'CONFIRMED'` | `Event.organizationId` |
| **Declined Guests** (`declinedGuests`) | `COUNT(Guest.id WHERE rsvpStatus = 'DECLINED')` | `Guest` | `eventId = :eventId AND rsvpStatus = 'DECLINED'` | `Event.organizationId` |
| **Pending Guests** (`pendingGuests`) | `COUNT(Guest.id WHERE rsvpStatus = 'PENDING')` | `Guest` | `eventId = :eventId AND rsvpStatus = 'PENDING'` | `Event.organizationId` |
| **Confirmed Headcount** (`totalExpectedHeadcount`) | `confirmedGuests + SUM(Guest.companionsConfirmed)` | `Guest` | Only guests where `rsvpStatus = 'CONFIRMED'` | `Event.organizationId` |
| **Tickets Sold / Issued** (`ticketsSold`) | `COUNT(Ticket.id)` | `Ticket` | `Ticket.eventId = :eventId AND status IN ('ISSUED', 'USED')` | `Event.organizationId` |
| **Paid Orders** (`paidOrders`) | `COUNT(Order.id)` | `Order` | `Order.eventId = :eventId AND status = 'PAID'` | `Event.organizationId` |
| **Gross Revenue (SAR)** (`grossRevenueMinor`) | `SUM(Order.totalMinor)` | `Order` | `Order.eventId = :eventId AND status = 'PAID'` | `Event.organizationId` |
| **Platform Service Fee (SAR)** (`platformFeeMinor`) | `SUM(Order.platformFeeMinor)` | `Order` | `Order.eventId = :eventId AND status = 'PAID'` | `Event.organizationId` |
| **KSA VAT (15%)** (`vatMinor`) | `ROUND(platformFeeMinor * 0.15)` | Derived | 15% VAT assessed on platform service fee minor | `Event.organizationId` |
| **Net Operational Revenue (SAR)** (`netRevenueMinor`) | `grossRevenueMinor - platformFeeMinor - vatMinor` | Derived | Net proceeds before gateway settlement deductions | `Event.organizationId` |
| **Gate Checked-In Headcount** (`checkedInCount`) | `COUNT(DISTINCT CheckIn.credentialId)` | `CheckIn` | `CheckIn.eventId = :eventId AND status = 'VALID_CHECKED_IN' AND isReversed = false` | `Event.organizationId` |
| **Attendance Rate (%)** (`attendanceRatePercentage`) | `ROUND((checkedInCount / MAX(1, totalExpectedHeadcount + ticketsSold)) * 100)` | Derived | Bounded between 0% and 100% | `Event.organizationId` |
| **Venue Capacity** (`venueCapacity`) | `Event.capacity` | `Event` | Declared venue capacity quota | `Event.organizationId` |
| **Capacity Occupancy (%)** (`occupancyPercentage`) | `ROUND(((totalExpectedHeadcount + ticketsSold) / MAX(1, venueCapacity)) * 100)` | Derived | Percentage of venue commitment | `Event.organizationId` |

---

## 3. Funnel Analysis Specifications

### 3.1 RSVP Funnel (Private & Invitation Events)
The RSVP Funnel tracks guest engagement from initial invitation dispatch to physical gate arrival.

```mermaid
flowchart LR
    A["1. Invited Guests\n(COUNT guests)"] --> B["2. Confirmed RSVP\n(rsvpStatus = 'CONFIRMED')"]
    B --> C["3. Gate Inflow\n(status = 'VALID_CHECKED_IN')"]
```

- **Invited Stage:** Total guests registered in the event guest list.
- **Confirmed Stage:** Guests who submitted positive RSVP confirmations.
- **Conversion Rate:** `ROUND((confirmedGuests / MAX(1, totalGuests)) * 100)`
- **Pending Follow-up Count:** Exact count of guests who have not responded (`rsvpStatus = 'PENDING'`).

### 3.2 Commerce Financial Funnel (Public & Ticketed Events)
The Commerce Funnel monitors transactional velocity, conversion, drop-offs, and net financial yield.

```mermaid
flowchart TD
    A["1. Orders Created\n(Total orders initialized)"] --> B["2. Paid Orders\n(Payment verified)"]
    B --> C["3. Tickets Issued\n(Admission credentials generated)"]
    C --> D["4. Verified Check-ins\n(Admitted at gates)"]
```

- **Drop-off Analysis:**
  - `awaitingPayment = COUNT(Order WHERE status = 'PENDING' AND expiresAt > NOW())`
  - `failedOrders = COUNT(Order WHERE status = 'FAILED')`
  - `cancelledOrders = COUNT(Order WHERE status = 'CANCELLED')`
  - `refundedOrders = COUNT(Order WHERE status = 'REFUNDED')`
- **Financial Breakdown:**
  - `Gross Volume:` Total Halalas collected from buyers.
  - `Platform Yield:` 5% standard SaaS operational fee.
  - `KSA VAT:` 15% tax on SaaS service fee.
  - `Organizer Net:` Guaranteed net proceeds balance.

---

## 4. Readiness Score & Deterministic Checklist

The Event Command Center computes an objective Readiness Score (0% – 100%) to ensure organizers never open an incomplete event to the public.

| Checklist Item ID | Operational Verification Requirement | Weight |
| :--- | :--- | :--- |
| `basic_details` | Event name, venue name, address, and start datetime persisted | 12.5% |
| `schedule` | At least 1 milestone schedule item added | 12.5% |
| `branding` | Brand primary color and visual preferences configured | 12.5% |
| `invitation` | Invitation headline, body copy, or published status configured | 12.5% |
| `access_capacity` | Ticket tiers configured (if ticketed) or capacity set (if private) | 12.5% |
| `gates` | At least 1 operational gate configured with `isActive = true` | 12.5% |
| `audience` | At least 1 guest added or 1 ticket sold or 1 registration active | 12.5% |
| `published` | Event lifecycle status officially transitioned to `PUBLISHED` | 12.5% |

**Formula:**  
`Readiness Score = ROUND((completedItemsCount / 8) * 100)`

---

## 5. Deterministic Operational Alerts

Alerts are never generated through unstructured generative AI. They are evaluated against strict deterministic state rules:

1. **`alert_missing_brand` (Warning):** Event is `PUBLISHED` but lacks customized brand palette colors.
2. **`alert_starts_soon_draft` (Critical):** Event start time is within 48 hours but event remains in `DRAFT`.
3. **`alert_capacity_near_full` (Warning):** Expected attendance exceeds 90% of declared venue capacity.
4. **`alert_high_pending_rsvp` (Info):** More than 50% of invited guests have not replied with more than 10 total guests.
5. **`alert_no_active_gates` (Warning):** Zero active field gates configured for physical admission.
6. **`alert_campaign_failures` (Warning):** Communication campaign contains failed message deliveries.

---

## 6. Refresh Cadence & Real-Time Guarantees

- **Cache Lifetime:** 0 seconds (real-time transactional consistency).
- **Telemetry Endpoints:** Cache-Control headers set to `no-store, no-cache, must-revalidate`.
- **Concurrency Isolation:** Reads use transaction snapshot isolation level in PostgreSQL.
- **Audit Logging:** Every check-in, bulk operation, and status mutation emits an immutable `AuditLog` row.
