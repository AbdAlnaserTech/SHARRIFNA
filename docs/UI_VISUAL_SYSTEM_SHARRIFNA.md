# SHARRIFNA (شَرِّفنا) — UI Visual Design System & Brand Specification
**Document Version:** 2.1.0-GATE-AUDIT  
**Author:** Agent 1 — UI/UX Product Designer  
**Scope:** Authoritative Brand Guidelines, Design Tokens, Component Anatomy & Responsive Layouts  

---

## 1. Executive Brand Identity Overview

**SHARRIFNA (شَرِّفنا)** is an AI-native EventTech platform rooted in Arab hospitality, elegance, and cutting-edge intelligence:
- **Brand Name:** Arabic: **شَرِّفنا** | English: **SHARRIFNA** (strictly capitalized in lockups, never misspelled).
- **Core Visual Style:** Dark luxury aesthetic, cinematic warmth, golden architectural lighting, editorial event presentation, and precise thin-line gold vector icons.
- **Tone of Voice:** Prestigious, hospitable, authoritative, seamless, modern.

---

## 2. Normalized Color Palette & Design Tokens

The system adheres strictly to ONE normalized authoritative color foundation:

### Primary Canvas & Surfaces
| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| `bg-main` | `#1B1B1B` | Primary platform canvas and page body background |
| `bg-header` / `bg-footer` | `#0C0A0A` | Header, footer, modals, and deep elevation surfaces |
| `bg-card` | `#252322` | Content cards, quick action tiles, interactive widgets |
| `bg-card-hover` | `#2F2C2B` | Hover state for interactive cards and list items |

### Gold & Bronze Luxury Accents
| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| `gold-primary` | `#BC9368` | Primary CTA buttons, active states, key icons, primary highlights |
| `gold-light` | `#D5B490` | Gradient highlights, subtitles, badges, card accents |
| `bronze` | `#977351` | Secondary accents, gradient stops, warm border transitions |
| `bronze-deep` | `#77583B` | Passive icons, muted badge borders, metadata details |

*(Note on logo assets: The official brand vector assets internally use `#B89168` inside their path fills; this is preserved inside the SVG assets without creating competing CSS utility tokens).*

### Typography & Content
| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| `text-primary` | `#FFFFFF` | Primary headlines, titles, active nav items |
| `text-secondary` | `#D4D0CD` | Body paragraphs, descriptions, metadata |
| `text-warm-beige` | `#E4D3C4` | Highlighted quotes, poetic phrasing, VIP labels |

### Structural Borders
| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| `border-authoritative` | `#5A5759` | **Authoritative Primary Border Token** for cards, panels, inputs, and dividers |
| `border-gold` | `#BC9368` | Active cards, selected wizard items, focus rings |
| `surface-hover` | `#2F2C2B` | Optional hover/surface shade only (never replaces official border token) |

---

## 3. Typography Architecture

### Arabic Typeface
- **Established Product Family:** `Tajawal`, `system-ui`, `sans-serif`
- **Weights:**
  - `300` (Light): Secondary metadata, fine details
  - `400` (Regular): Body copy, descriptions
  - `500` (Medium): Buttons, form inputs, navigation links
  - `700` (Bold): Card titles, badges, subsection headers
  - `800`/`900` (Black/ExtraBold): Hero headlines, prominent titles

### English / Latin Typeface
- **Font Family:** `Inter`, `system-ui`, `sans-serif`
- **Weights:** `400` (Regular), `500` (Medium), `600` (SemiBold), `700` (Bold)

---

## 4. Logo System & Official Assets

Located in `apps/web/public/brand/` directly extracted from official brand archives:
1. **Emblem / Mark (`symbol_logo.svg`):**
   - The iconic falcon calligraphy feather motif.
   - Used for app icon, favicon, mobile header, wax seals, stamps.
2. **Horizontal Lockup (`single-line_lockup.svg`):**
   - Falcon emblem + Arabic "شَرِّفنا" + English "SHARRIFNA".
   - Used for desktop header navigation and horizontal banners.
3. **Stacked Lockup (`gold.svg`, `black_version.svg`):**
   - Falcon emblem centered on top, Arabic "شَرِّفنا" in middle, English "SHARRIFNA" below.
   - Used for stationery, invitations, and marketing splash.

---

## 5. Security Architecture & Terminology Alignment

### 5.1 QR & Admission Architecture
- **Cryptographic & Operational Foundation:**
  - **Online-First Architecture:** Validation happens in real time against live database state.
  - 256-bit CSPRNG opaque `AdmissionCredential` token.
  - SHA-256 token hash stored securely server-side.
  - Real-time server-side validation against database state.
  - Atomic duplicate check-in prevention with concurrency locks.
  - **Backup Manual Admission Code:** Event-scoped manual admission code fallback (`رمز دخول يدوي احتياطي`). Offline scanning remains deferred to post-MVP.
- **User-Facing Terminology:**
  - Arabic: `"رمز دخول آمن"`, `"بطاقة دخول رقمية"`, `"رمز دخول يدوي احتياطي"`.
  - English: `"Secure QR Entry"`, `"Digital Access Pass"`, `"Backup Manual Admission Code"`.
  - **Prohibited:** Never refer to QR as "HMAC-secured QR" or describe manual code as "offline verification".

### 5.2 Pass Visual Effects
- Any subtle dynamic glow or shimmer on digital passes is classified **strictly as a decorative visual ambient effect**.
- Security is strictly provided by server-side cryptographic token validation, credential lifecycle status, revocation, and atomic admission locking.

---

## 6. AI Capability Alignment

- Current Phase 6 production capabilities:
  - AI-assisted creative invitation copywriting (tone, poetic phrasing suggestions, formal etiquette).
  - Contextual copy refinement via SHARRIFNA AI Gateway.
- Strictly excluded from current production claims:
  - Color palette AI generation (deferred; manual theme selection only).
  - Generative diffusion models or font synthesis.

---

## 7. Event Creation Flow: Approved 7-Step Wizard

The event creation flow is strictly structured as the approved 7-step wizard:
1. **نوع المناسبة (Event Type):** Select category (Wedding, Corporate, Exhibition, Banquet, etc.).
2. **نموذج الوصول (Access Model):** Choose Private Invitation, Open Registration, or Ticketed.
3. **بيانات المناسبة (Information):** Title, venue, location, descriptions, and schedule details.
4. **جدول الأعمال (Schedule):** Timeline agenda items with titles, times, and activities.
5. **الهوية والدعوة (Brand & Invitation):** Template selection, color theme, typography, and copywriting.
6. **إعدادات الدخول (Guests / Registration / Tickets):** Guest capacity, companion policy, ticketing limits.
7. **المراجعة والنشر (Review & Publish):** Comprehensive summary, validation checks, and event launch.

---

## 7. Commercial Plans Alignment

Synchronized directly from `DEFAULT_PLANS` in `@sharrifna/shared`:
- **B2C Plans (Pay Per Event):**
  - `Economy`: 49 SAR
  - `Basic`: 149 SAR
  - `Professional`: 399 SAR
  - `Luxury`: 799 SAR
- **B2B Plans (Flexible Subscriptions):**
  - `Starter`: 499 SAR/month
  - `Business`: 1,499 SAR/month
  - `Professional`: 2,999 SAR/month
  - `Enterprise`: Custom SLA
- **Billing Models:** `PER_EVENT`, `MONTHLY`, `YEARLY` (with 20% annual discount), `CUSTOM`.

---

## 8. Layout & Responsive Specifications

### 8.1 Desktop & Mobile Homepage Hierarchy
1. **Header:** Sticky RTL navigation with vector `BrandLogo`, navigation links, language toggle, and login/CTA.
2. **Hero:** Brand emblem badge → Bold headline (*"من أول دعوة إلى آخر ضيف"*) → Subtitle → Primary & secondary CTAs → Interactive event preview card.
3. **Core Feature Strip:** 4 pillars (Digital Invitations, Smart RSVP, Secure QR Entry, Operational Intelligence).
4. **"How SHARRIFNA Works":** 5-step journey banner.
5. **Templates Directory Preview:** Filterable luxury invitation cards.
6. **Social & Editorial Showcase:** 6 luxury event cards.
7. **Stationery & Collateral Showcase:** Luxury black/gold brand collateral presentation.
8. **Commercial Plans Preview:** Data-driven pricing cards with B2C/B2B switcher.
9. **Footer:** Dark luxury footer with vector branding and legal compliance notes.

### 8.2 Mobile Dashboard
- Greeting: *"أهلاً بك في شَرِّفنا"* with the official falcon emblem.
- 5 Quick Action vertical cards: إنشاء دعوة، إدارة الضيوف، بطاقات الدخول، متابعة الحضور، التقارير والتحليلات.
- Bottom navigation tab bar: الرئيسية، المناسبات، دعواتي، المزيد.
