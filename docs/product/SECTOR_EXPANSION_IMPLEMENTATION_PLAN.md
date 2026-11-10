# SHARRIFNA (شَرِّفنا) — Sector Expansion Implementation Plan
**Document ID**: `docs/product/SECTOR_EXPANSION_IMPLEMENTATION_PLAN.md`  
**Classification**: Engineering Roadmap & Implementation Plan  
**Authority**: Lead Developer & System Architect  
**Date**: October 30, 2026  
**Status**: APPROVED ROADMAP & SAFE ENGINEERING PLAN  

---

## 1. Engineering Philosophy & Prioritization Framework

To expand SHARRIFNA across the seven target sectors while maintaining **100% regression safety, zero data loss, zero unapproved recurring costs, and unified architecture**, all engineering work is prioritized against seven rigorous criteria:

1. **Core Functionality & Stability**: Essential workflows (RSVP, ticketing, QR check-in) must never break.
2. **Saudi Market Commercial Value**: Features that directly unlock revenue in the Saudi market (weddings, summits, exhibitions, national cultural events).
3. **Reliability & Concurrency Safety**: Guaranteed offline resilience, idempotent transactions, and zero double-entry.
4. **Technical Complexity vs. Impact**: High-impact architectural configurations preferred before building heavy bespoke engines.
5. **Recurring Operating Cost**: Zero uncontrolled third-party API exposure; deterministic database fallback for AI.
6. **Provider Dependencies**: Features requiring external merchant or telecom onboarding are strictly decoupled from core features.
7. **Testability & Observability**: Every new capability must be backed by unit tests, API integration tests, and real-browser visual evidence.

---

## 2. Phased Implementation Roadmap

```mermaid
gantt
    title SHARRIFNA Sector Expansion Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Alignment
    Sector Profile Engine & Dynamic Dashboards :2026-11-01, 5d
    Custom Registration Categories & Badging    :2026-11-04, 4d
    section Phase 2: Seating & Gate
    Auditorium / Numbered Seating Matrix       :2026-11-08, 6d
    Companion Partial Check-in Granularity     :2026-11-12, 4d
    section Phase 3: Interactive & AI
    Animated 3D Envelope & Shimmer Studio      :2026-11-16, 5d
    Guest-Facing Grounded AI Concierge         :2026-11-20, 5d
    section Phase 4: External Providers
    Moyasar Live Payment Gateway Activation    :2026-11-25, 4d
    CITC Unifonic SMS & WhatsApp Cloud API     :2026-11-28, 4d
    AI Cinematic Video Fleet Pilot (Veo/Omni)  :2026-12-02, 7d
```

---

## 3. Detailed Phase Specifications

### Phase 1: Sector Profile Engine & Dynamic Dashboards (Low Risk / High Value)
**Target Timeline**: Week 1  
**Target Sectors**: All 7 Sectors (Individuals, Corporate, Conferences, Hospitality, Festivals, Cinema, Theatre)

#### 1. Objectives & Scope
- Extend `EventType` enum in Prisma schema to natively support the remaining target sectors:
  `TOURISM`, `HOSPITALITY`, `FESTIVAL`, `ENTERTAINMENT`, `CINEMA`, `THEATRE`, `PERFORMING_ARTS`.
- Implement **Sector Profile Engine**: When an organizer opens an event dashboard, navigation tabs adapt dynamically:
  - *Wedding / Private*: Shows Studio, Guests, Seating, Budget, Vendors, Photo Album, Reports. (Hides Ticketing & Exhibitors).
  - *Conference / Exhibition*: Shows Tickets, Registration, Booths/Exhibitors, Run of Show, Multi-Gate, Reports. (Hides Banquet Seating).
  - *Cinema Premiere / Screening*: Shows Studio, VIP Guests, Numbered Seating, Red-Carpet Gate, Photo Album, Reports.
  - *Theatre / Performing Arts*: Shows Tickets, Numbered Seating, Run of Show, Gate Terminal, Reports.
- Add Registration Category Tags: Add `category` (`VISITOR`, `EXHIBITOR`, `VIP_DELEGATE`, `SPEAKER`, `MEDIA`) to `Registration` model with distinctive badge prefixes (`EXP-`, `SPK-`, `VIP-`, `VIS-`).

#### 2. Acceptance Criteria
- Organizers can select any of the 7 sectors during Event Creation Wizard step 1.
- Dashboard displays only relevant, uncluttered modules for that sector.
- Registration page for exhibitions allows selecting participant vs exhibitor category.
- Generated pass displays category badge clearly above QR code.

#### 3. Technical Changes & Database Impact
- **Database Schema**: Add new enum values to `EventType` and `registrationCategory` column to `Registration`. Strictly additive; zero disruption to existing records.
- **Migration Safety**: Safe additive migration (`13_sector_profiles_and_categories`).
- **Files Modified**:
  - `packages/database/prisma/schema.prisma`
  - `packages/shared/src/plans.ts` (sector template configurations)
  - `apps/web/src/components/EventWorkspace.tsx` (dynamic tab filter)
  - `apps/web/src/components/EventWizard.tsx` (sector card selector)
- **Tests**:
  - Unit: `tests/unit/phase17-sector-profiles.test.ts`
  - Browser E2E: Verify wizard selection and dynamic tab rendering for Wedding vs Exhibition vs Cinema.

---

### Phase 2: Numbered Auditorium Seating & Companion Check-in Granularity
**Target Timeline**: Week 2  
**Target Sectors**: Cinema, Theatre & Performing Arts, Conferences

#### 1. Objectives & Scope
- **Numbered Auditorium Seating Matrix**:
  - Extend seating models with `layoutType`: `BANQUET_TABLES` (existing) vs `AUDITORIUM_ROWS` (new).
  - For auditorium seating, allow organizers to define `Section / Zone` (Orchestra, Balcony, Royal Box), `Row` (A, B, C...), and `Seat Numbers` (1 to 30).
  - Assign attendees to specific row/seat coordinates.
  - Digital tickets and pass views render exact seat assignment with theater icon: e.g. *"المقعد: المسرح الرئيسي - الصف B - مقعد 12"*.
- **Companion Partial Check-in Granularity**:
  - When a guest with 2 companions arrives alone, the gate operator can select `Admit: 1` instead of admitting all 3.
  - Gate records `admittedCount: 1`, leaving `remainingCompanions: 2`.
  - The remaining companions can present the same token or code later and gain entry until the quota is exhausted.

#### 2. Acceptance Criteria
- Cinema premiere and theatre organizers can generate a 100-seat auditorium grid in <3 clicks.
- Seating assignments reflect accurately on guest digital passes and e-tickets.
- Gate terminal checks in partial parties and rejects once companion limit is reached.
- Real-time audit log records exact timestamp and gate operator for each companion entry.

#### 3. Technical Changes & Database Impact
- **Database Schema**:
  - Add `layoutType` to `Event` (`BANQUET_TABLES` | `AUDITORIUM_ROWS`).
  - Add `rowIdentifier`, `zoneName` to `TableSeatAssignment`.
  - Add `admittedCount` to `CheckIn`.
- **Migration Safety**: Non-breaking additive columns with default values.
- **Files Modified**:
  - `packages/database/prisma/schema.prisma`
  - `packages/database/src/phase-c-services.ts`
  - `apps/web/src/components/EventSeatingManager.tsx`
  - `apps/web/src/components/GateScanner.tsx`
- **Tests**:
  - Unit: `tests/unit/phase18-auditorium-seating.test.ts` (10 tests)
  - Concurrency: Partial companion check-in race prevention test.
  - Browser E2E: Full theatre booking and gate scan journey.

---

### Phase 3: Interactive Animated Studio & Guest-Facing AI Concierge
**Target Timeline**: Week 3  
**Target Sectors**: Individuals & Private Celebrations, Tourism & Hospitality, Corporate

#### 1. Objectives & Scope
- **Animated & Interactive Studio Invitations**:
  - Build 3D Wax Seal envelope reveal effect via CSS 3D Transforms (zero heavy external libraries).
  - Add calligraphy gold foil shimmer shader (CSS keyframe mask).
  - Add interactive ambient background music player with respectful mute button and auto-pause on blur.
  - Live interactive RSVP card slide-up on mobile with smooth spring physics.
- **Guest-Facing Grounded AI Concierge**:
  - Embed floating conversational assistance widget on `/e/[slug]/invitation/[token]`.
  - Operates strictly in grounded deterministic mode: queries event timing, venue location, parking, dress code, and run of show.
  - Completely immune to prompt injection; fails safely with organizer contact details for unknown queries.

#### 2. Acceptance Criteria
- Guest opening invitation sees luxury wax seal animation before invitation card reveals.
- Animation performs smoothly at 60 FPS on mobile Safari and Chrome without layout jank.
- AI concierge answers "متى يبدأ الحفل؟" with the exact published start time.
- AI concierge answers "أين موقع القاعة؟" with direct Google Maps link.

#### 3. Technical Changes & Database Impact
- **Database Schema**: Zero schema changes (uses existing `Event` and `invitationConfig` JSON).
- **Files Modified**:
  - `apps/web/src/components/InvitationRenderer.tsx`
  - `apps/web/src/components/GuestConciergeWidget.tsx` (new component)
  - `apps/web/src/app/api/v1/public/events/[slug]/concierge/route.ts` (new route)
- **Tests**:
  - Unit: `tests/unit/phase19-interactive-studio-concierge.test.ts`
  - Browser E2E: Mobile guest experience with animation playback and conversational query.

---

### Phase 4: External Integrations & AI Video Fleet (Awaiting Owner Clearance)
**Target Timeline**: Week 4+ (Strictly upon Owner Authorization)  
**Target Sectors**: All Sectors

#### 1. Objectives & Scope
- **Moyasar Live Payment Gateway**:
  - Switch from sandbox test-doubles to live production API keys.
  - Process real mada, Visa, Mastercard, and Apple Pay transactions with 15% Saudi VAT.
- **CITC-Approved Unifonic SMS**:
  - Connect verified Sender ID (`SHARRIFNA`) and live App SID.
  - Dispatch automated SMS RSVP invitations and gate admission codes to Saudi mobile numbers (+966 5X).
- **Meta WhatsApp Cloud API**:
  - Connect verified WhatsApp Business Account and submit pre-approved Arabic templates.
- **AI Cinematic Video Invitation Pilot**:
  - Evaluate Google Veo / Gemini Omni Flash async video rendering queue.
  - Limit generation strictly to Luxury B2C (899 SAR) and Business/Professional B2B packages.
  - Enforce strict cultural content moderation and zero copyrighted media.

#### 2. Acceptance Criteria
- Zero live keys activated until owner provides written approval.
- Real payment generates verified electronic tax invoice.
- Inbound Moyasar and Unifonic webhooks verify HMAC signatures and enforce idempotent processing.
- Video generation queue fails over gracefully to HTML5 animated cards if unconfigured or busy.

---

## 4. Immediate Safe Actions (Current Sprint)

In accordance with instructions:
- **No breaking changes**: All existing routes, tables, and tests remain intact.
- **Zero unapproved spending**: No live paid accounts or subscriptions activated.
- **Next Development Step**: Implement Phase 1 (Sector Profile Enum & Dynamic Dashboard Layouts) locally, verify with unit tests and real browser rendering, and report results to the Product Owner and QA Auditor.
