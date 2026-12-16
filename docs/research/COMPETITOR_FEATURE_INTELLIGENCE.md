# SHARRIFNA (شَرِّفنا) — Competitor Feature Intelligence & Reverse Engineering
**Document ID**: `SHARRIFNA-COMPETITOR-INTEL-2026-10-30`  
**Classification**: Competitive Analysis & Reverse Engineering Report  
**Authority**: Lead Autonomous Engineering Agent & Technical Director  
**Date**: October 30, 2026  
**Status**: ACTIVE INTELLIGENCE

---

## 1. Executive Summary

To establish SHARRIFNA as the premier Arabic-first EventTech SaaS platform in the Saudi Arabian market, we performed a thorough competitive audit of six key industry reference platforms across Saudi Arabia and the global market:

1. **Cvent** (`https://www.cvent.com/`) — Global enterprise event management and onsite check-in pioneer.
2. **Event.sa** (`https://event.sa/`) — Saudi GEA-accredited exhibition, conference, and crowd management platform.
3. **Dhaifan (منصة ضيفان)** (`https://dhaifan.com/`) — Saudi smart invitation, wedding, and guest hospitality platform.
4. **Platinumlist** (`https://platinumlist.net/for-organisers/`) — GCC entertainment and large-scale ticketing engine.
5. **Bizzabo** (`https://www.bizzabo.com/`) — Modern B2B event experience OS with modular onsite kiosks.
6. **webook (وي بوك)** (`https://webook.com/`) — Official mega-event and entertainment ticketing platform for Riyadh Season.

---

## 2. In-Depth Competitor Analysis

### Reference Platform 1: Cvent (OnArrival & Attendee Hub)
- **Primary Domain**: Global enterprise conferences, exhibitions, corporate summits.
- **Source**: `https://www.cvent.com/en/event-management-software/onsite-event-solutions`
- **Observable Workflows**:
  - **Cvent OnArrival**: Mobile application transforming iOS/Android tablets into check-in terminals and badge-printing kiosks.
  - **Session-Level Access Control**: Granular room/session scanning preventing unauthorized attendees from entering breakout halls.
  - **Offline Check-in Caching**: Local sqlite buffer on tablet syncing to server upon reconnect.
  - **Walk-in Registrations & Fee Collection**: Onsite card reader integration for walk-in attendees.
- **User Benefit**: Enterprise reliability, rapid badge printing (<3s per attendee), strict room capacity enforcement.
- **Technical Implications**: Requires multi-device sync, session assignment models, and conflict-resolution queues for offline mode.
- **SHARRIFNA Support**:
  - *Already Supported*: Web-based gate scanning, manual search, attendance telemetry, ticket tiers.
  - *Opportunity for Improvement*: Introduce room/session access control attributes on admission credentials and support on-demand badge template generation.

---

### Reference Platform 2: Event.sa (ايفنتك)
- **Primary Domain**: Saudi conferences, exhibitions, sports, and entertainment events (GEA accredited).
- **Source**: `https://event.sa/`
- **Observable Workflows**:
  - **Badge & Wristband Printing**: Direct thermal printing of PVC badges and RFID/barcode wristbands.
  - **Multi-Zone Permitting**: Category credentials (VIP, Organizers, Exhibitors, Media, General Public) with restricted entry zones.
  - **Exhibitor Lead Retrieval**: Dedicated mobile scanner for booth exhibitors to capture attendee contact details with consent.
  - **WhatsApp & Email Digital Passes**: Automatic dispatch of passes with Apple Wallet integration.
  - **Interactive Floorplan**: Digital booth and hall mapping for trade show visitors.
- **User Benefit**: Fully compliant with Saudi regulatory standards (GEA), streamlined trade show operations, reduced physical queues.
- **Technical Implications**: Multi-zone access matrix, exhibitor lead tables with tenant data privacy boundaries.
- **SHARRIFNA Support**:
  - *Already Supported*: Multi-gate architecture, guest tiers, invitation passes, attendance audit logs.
  - *Opportunity for Improvement*: Add multi-zone permission tagging on admission credentials (`allowedGateIds`) and Apple Wallet pass generation (.pkpass).

---

### Reference Platform 3: Dhaifan (ضيفان)
- **Primary Domain**: Saudi private events, luxury weddings, engagement parties, and family hospitality.
- **Source**: `https://dhaifan.com/`
- **Observable Workflows**:
  - **WhatsApp Direct Invitations**: Personalized invitation messages with direct accept/decline buttons.
  - **Companion Management**: Unique encrypted QR code for the primary guest with sub-passes for confirmed companions.
  - **Reception Coordinator Portal**: Dedicated login for gate ushers and hospitality staff with real-time guest arrivals.
  - **Live Guest Metrics**: Real-time breakdown of confirmed, declined, pending, and arrived guests with one-click Excel export.
  - **Tiered Social Packages**: Traditional Arabic package naming (العتبة، الرواق، المجلس، الديوان، المضافة).
- **User Benefit**: Culturally resonant Saudi hospitality experience, zero app downloads for guests, high RSVP response rates via WhatsApp.
- **Technical Implications**: WhatsApp Business API webhooks, companion count reconciliation, high-contrast Arabic UI.
- **SHARRIFNA Support**:
  - *Already Supported*: Multilayer Arabic invitation studio, guest companion tracking, live attendance dashboard, Excel/PDF exports.
  - *Opportunity for Improvement*: Incremental companion check-in prompt at the gate scanner and automated WhatsApp message queue integration (via Sandbox).

---

### Reference Platform 4: Platinumlist
- **Primary Domain**: GCC live entertainment, concerts, tourist attractions, and mega-festivals.
- **Source**: `https://platinumlist.net/for-organisers/`
- **Observable Workflows**:
  - **Surge-Resistant Ticketing Engine**: Queue management during flash ticket drops for concerts and major sports.
  - **Flexible Add-Ons**: Upselling VIP lounge access, parking passes, and merchandise during checkout.
  - **Credit Card BIN Detection**: Automatic recognition of Saudi vs international issuing banks for localized fraud prevention.
  - **Daily/Weekly Sales Digest**: Automated email reports sent to organizers.
  - **Dedicated Access Control Scanner**: Handheld laser scanner hardware integration paired with mobile access control apps.
- **User Benefit**: Handles 100,000+ tickets/day, maximizes average order value with add-ons, prevents ticket scalping.
- **Technical Implications**: Redis reservation queues, payment gateway webhooks, laser scanner wedge inputs.
- **SHARRIFNA Support**:
  - *Already Supported*: Ticket tiers, capacity reservation locks, order checkout, simulated payment webhooks.
  - *Opportunity for Improvement*: Add hardware scanner (HID Keyboard Wedge) support directly into the browser gate terminal.

---

### Reference Platform 5: Bizzabo (Event Experience OS)
- **Primary Domain**: Global B2B conferences, tech summits, hybrid events.
- **Source**: `https://www.bizzabo.com/`
- **Observable Workflows**:
  - **Modular Self-Service Kiosks**: Attendees scan QR code on their phone or search by surname at iPad kiosks.
  - **Dynamic Badge Formatting**: Instant thermal print with color-coded lanyards based on ticket category (VIP, Speaker, Attendee).
  - **SmartBadge Wearables (Klik)**: BLE/NFC badges for frictionless session tracking and contact sharing without phone scanning.
  - **Unified Command Center**: Live telemetric map showing attendee density across halls.
- **User Benefit**: Zero queue waiting time, elevated modern tech feel, deep post-event engagement analytics.
- **Technical Implications**: Real-time websocket telemetry, thermal printer ESC/POS driver integration.
- **SHARRIFNA Support**:
  - *Already Supported*: Gate telemetry metrics, attendee search, live check-in feed, seating charts.
  - *Opportunity for Improvement*: Introduce a dedicated Kiosk Self-Check-in mode for corporate events in `apps/web`.

---

### Reference Platform 6: webook (وي بوك)
- **Primary Domain**: Saudi entertainment mega-events (Riyadh Season, Boulevard World, Roshn Saudi League, Formula 1).
- **Source**: `https://webook.com/`
- **Observable Workflows**:
  - **GEA Official Accreditation**: Direct compliance with Saudi General Entertainment Authority standards.
  - **Anti-Scalping Dynamic QR Barcodes**: Time-rotating QR codes that prevent static screenshots from being transferred or resold.
  - **Interactive Reserved Seating**: 2D/3D stadium and theater seat selection.
  - **Mada & Apple Pay Native Optimization**: Frictionless 1-tap checkout for Saudi consumers.
  - **Super-App Ecosystem**: Cross-selling dining, hotel bookings, and attraction packages.
- **User Benefit**: Maximum ticket integrity, trusted national brand, smooth mobile purchasing experience.
- **Technical Implications**: Rotating TOTP-based QR codes, vectorized seating maps, mada payment gateways.
- **SHARRIFNA Support**:
  - *Already Supported*: Halala-accurate integer pricing, table/seat assignment manager, high-contrast SVG QR codes.
  - *Opportunity for Improvement*: Add optional rotating dynamic QR tokens for high-security ticket tiers.

---

## 3. Systematic Competitor Capability Comparison

| Feature Dimension | Cvent | Event.sa | Dhaifan | Platinumlist | Bizzabo | webook | SHARRIFNA (Current) | SHARRIFNA (Target) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Arabic-First UX & Typography** | Low | High | High | Medium | Low | High | **High** | **Superior (Luxury Arabic)** |
| **Private Weddings & Social Events** | No | Medium | High | No | No | Low | **High** | **Market Leader** |
| **B2B Conferences & Exhibitions** | High | High | Low | High | High | Medium | **High** | **Enterprise Ready** |
| **Multilayer Invitation Studio** | Low | Low | Medium | No | Low | No | **High** | **Industry Best (Canvas)** |
| **Mobile Browser Camera Scanner** | App | App/Web | Web | App | App | App | **Web (Zero App)** | **Fastest Web Scanner** |
| **Hardware USB/BT Scanner (HID)** | Yes | Yes | No | Yes | Yes | Yes | **Partial** | **Fully Native (Phase B)** |
| **Atomic Concurrency Protection** | High | High | Medium | High | High | High | **High (Verified)** | **High (Verified)** |
| **Partial Companion Group Check-in** | Low | Low | Yes | No | Low | Low | **Partial** | **Granular (Phase F)** |
| **Reception Staff Scoped RBAC** | High | Medium | Low | Medium | High | Low | **Partial** | **Strict Event-Gate RBAC** |
| **Interactive Seating Management** | High | Medium | No | High | High | High | **High** | **High** |
| **Operations (Budget/Vendors/Timeline)** | High | Low | No | Low | Low | No | **High** | **Integrated Suite** |
| **AI Planning & Grounded Recommendations** | Low | No | No | No | Medium | No | **High** | **Arabic AI Advisor** |
| **Pricing Model Simplicity** | Low | High | High | High | Low | High | **High (Per-Event)** | **High (Per-Event)** |

---

## 4. Key Differentiation & Competitive Advantages for SHARRIFNA

1. **All-in-One Dual Heritage (Social Luxury + Corporate Rigor)**:
   - Competitors are strictly split: Dhaifan caters to weddings but lacks ticketing, budget, and seating; Cvent and Platinumlist cater to commercial conferences but feel foreign and robotic for weddings and celebrations.
   - SHARRIFNA uniquely bridges this gap: a single platform offering bespoke luxury Arabic typography for weddings, coupled with multi-gate concurrency and budget tools for corporate summits.
2. **Zero-App Barrier for Reception Staff**:
   - Unlike Cvent and Platinumlist which require downloading native iOS/Android apps, SHARRIFNA runs entirely in the modern mobile browser with WebRTC camera scanning and native HID wedge support, eliminating staff onboarding delays.
3. **Transparent Per-Event Pricing**:
   - International competitors demand expensive annual contracts; SHARRIFNA provides clear, predictable per-event pricing in Saudi Riyals (SAR), approved for both B2C and B2B clients.
4. **End-to-End Operational Lifecycle**:
   - Organizers do not need separate spreadsheets for vendor management, task tracking, or budget reconciliation: everything is natively wired to the event timeline and guest roster.
