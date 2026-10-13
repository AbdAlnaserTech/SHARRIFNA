# SHARRIFNA (شَرِّفنا) — Master Requirements Specification
**Document Version:** 1.0.0-MVP  
**Status:** Approved for Architecture & Phase 0 Planning  
**Brand Identity:** SHARRIFNA (EN) / شَرِّفنا (AR)  
**Lead Coordinator:** AI Systems Lead Architect

---

## 1. Executive Summary & Vision
**SHARRIFNA (شَرِّفنا)** is an AI-native EventTech SaaS ecosystem engineered to unify the full lifecycle of luxury private, corporate, and public gatherings. It transcends standard digital invitation platforms by bridging generative AI media design with high-concurrency event operations: registration gating, ticket tiering, payment processing, cryptographically signed dynamic QR passes, real-time gate check-ins, and multi-dimensional attendance analytics.

### Visual Signature: Dark Luxury
- **Background Atmosphere:** Deep Charcoal `#1B1B1B` (retaining warm depth, never cold `#000000`).
- **Containers & Elevated Surfaces:** Charcoal Cards `#252322`, Header/Footer `#0C0A0A`, Subtle Borders `#5A5759`.
- **Prestige Metals (Accents & CTAs):** Primary Gold `#BC9368`, Light Gold `#D5B490`, Bronze `#977351`, Deep Bronze `#77583B`.
- **Typography & Ergonomics:** High-contrast Crisp White `#FFFFFF` for headings, Secondary `#D4D0CD`, Warm Beige `#E4D3C4`. Gold is intentionally disciplined—never overused across body copy.

---

## 2. Event Types & Operating Profiles

SHARRIFNA serves two primary macro-tiers across Arabic and Global markets:

| Tier | Category | Operational Requirements |
| :--- | :--- | :--- |
| **Social & Private** | Weddings (أعراس), Engagements (خطوبة), Birthdays, Graduations, Private Dinners | Private VIP guestlists, personalized guest links, companion tracking (+1, +N), dietary & seating notes, family privacy gates. |
| **Corporate & Public** | Conferences, Exhibitions, Seminars/Workshops, Product Launches, Government Summits | Tiered paid ticketing, batch invoice generation, tax compliance, high-throughput badge scanning, attendance certificates, capacity limits. |

---

## 3. Core Functional Domains (MVP Scope)

```
[Create Event Wizard] ───► [Branding & AI Studio] ───► [Guest & Access Control]
          │                           │                             │
          ▼                           ▼                             ▼
   [Schedule Engine]         [Interactive Invite]          [Ticketing & Payment]
          │                           │                             │
          └───────────────────────────┴─────────────────────────────┘
                                      │
                                      ▼
                        [E-Ticket & Signed QR Engine]
                                      │
                                      ▼
                      [Gate Check-In & Scanner PWA]
                                      │
                                      ▼
                      [Real-time Analytics & Audit]
```

### 3.1 Marketing Website & Public Presence
- **Hero Section (AR):**  
  *العنوان الرئيسي:* **من أول دعوة إلى آخر ضيف**  
  *الوصف:* **صمّم دعوات استثنائية بالذكاء الاصطناعي، وأدر تجربة مناسبتك وضيوفك بكل سهولة.**  
  *الأزرار الرئيسية:* **ابدأ التصميم الآن** (Primary CTA - Gold) | **مشاهدة العرض التوضيحي** (Secondary CTA - Outline).
- **Templates Showcase:**  
  *العبارة المخصصة:* **دعوات استثنائية لتجارب لا تُنسى**
- **Public Event Landing Page:** Dynamic SEO-optimized SSR pages per event supporting bilingual rendering, calendar invites (.ics, Google, Apple), interactive maps, countdowns, and instant registration/RSVP.

### 3.2 Multi-Tenant Organization & Access Control (RBAC)
- **Account Structures:** User accounts with switchable Organizations (Personal vs. Enterprise/Agency).
- **Roles:** `Owner`, `Admin`, `Event Manager`, `Check-in Staff` (limited scanner role).
- **Security:** Session management, passwordless OTP / OAuth / Email-Password, scoped permission tokens.

### 3.3 Create Event Wizard (7-Step Standard)
1. **Event Type:** Wedding, Corporate, Exhibition, etc.
2. **Access Model:** Private Invitation, Free Registration, Paid Tickets, Mixed.
3. **Event Information:** Title, slug, description, date/time, timezone, physical venue / virtual links.
4. **Schedule & Agenda:** Multi-day/multi-track schedule blocks, speakers, agenda milestones.
5. **Brand & Invitation Studio:** Theme palettes, typography, AI generated artwork/copy, interactive elements (music, animations).
6. **Access Setup:** Guest CSV/Excel import, custom registration fields, or paid ticket tiers with capacity limits.
7. **Review & Publish:** Status management (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`, `ARCHIVED`), shareable links, live preview.

### 3.4 AI Invitation Studio (MVP Foundation)
- Generative text/copy assistant for Arabic & English rhyming, traditional formal poetry, and corporate tone rewriting.
- Curated luxury design themes, typographic presets, and visual styling.
- AI Credit Economy: Organization-level credit balance, ledger debits per text generation/rewrite, replenish packs.

### 3.5 Guest Management, RSVP & Registration Engine
- **Import/Export:** Robust CSV & Excel parser with column auto-mapping, deduplication, and error highlighting.
- **Guest Tagging:** Groups (VIP, Family Groom, Family Bride, Media, Speakers).
- **RSVP Flows:** Personalized tokenized links, multi-companion allocation (+1s with individual names), dietary constraints, attendance confirmation/decline.
- **Free Registration:** Public form, custom fields, automated confirmation with attached digital pass.

### 3.6 Ticketing, Orders & Payment Processing
- **Ticket Configuration:** Tiers (Early Bird, General, VIP), sales windows, min/max per order, inventory reservation locks (15-minute checkout timer).
- **Order Engine:** Cart state, coupon foundations, calculation of platform fees and taxes.
- **Payment Gateway Integration:** Modular payment driver supporting card payments, Mada, Apple Pay with end-to-end server verification and asynchronous webhook reconciliations.
- **Anti-Fraud & Idempotency:** Double-spend prevention, strict ledger validation.

### 3.7 E-Tickets, Digital Admission & Gate Check-in
- **Pass Delivery:** Apple Wallet pass generation foundation, PDF download, live web pass.
- **Pass Security:** 256-bit CSPRNG opaque admission credential token, SHA-256 hash stored server-side with authoritative lookup.
- **Gate Scanner Application:** Mobile-optimized camera scanner, sub-second validation, atomic anti-duplicate check-in constraint, and event-scoped manual display code fallback.

### 3.8 Real-time Analytics & Operational Reporting
- Live dashboard counters: Registrations, Ticket Revenue, RSVP Breakdown (Accepted, Declined, Pending), Checked-in vs. Absent.
- Exportable audit logs and attendee reports.

---

## 4. Non-Functional Requirements
- **Performance:** P95 server response < 120ms; QR scan validation < 300ms.
- **Bilingual Ergonomics:** 100% bidirectional parity (Arabic RTL as first-class, English LTR).
- **Responsiveness:** Flawless usability across mobile devices (360px+), tablets, and high-DPI desktop screens.
- **Data Integrity:** Strict foreign keys, ACID compliance, zero client-side trust for financial/capacity transactions.
- **Auditability:** Complete immutable `AuditLog` of critical organizer and gatekeeper actions.

---

## 5. Explicitly Deferred to Post-MVP (Architected for Extension)
1. AI Voice-over generator & AI Music synthesis.
2. Advanced AI Video invitation rendering.
3. Interactive 3D Seating charts & AI seating arrangement optimizer.
4. White-label custom domain mapping & Enterprise SSO (SAML/Okta).
5. Multi-country tax handling & real-time multi-currency FX conversion.
