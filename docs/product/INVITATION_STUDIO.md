# SHARRIFNA — Invitation & Experience Studio 2.0 (Phase 15)

## 1. Executive Summary & Architectural Vision

The **SHARRIFNA Invitation & Experience Studio 2.0** transforms event invitations from static announcements into interactive, luxurious, bilingual, mobile-first guest experiences. Built with Saudi cultural heritage and modern corporate precision in mind, the studio adheres strictly to SHARRIFNA’s **Dark Luxury** brand guidelines:

- **Primary Colors**: Deep Obsidian Charcoal (`#1B1B1B`), Card Charcoal (`#252322`), Champagne Gold (`#BC9368`), Light Gold (`#D5B490`).
- **Typography**: Arabic-first `Tajawal` / `IBM Plex Sans Arabic`, paired with `Inter` for English.
- **Tone & Voice**: Dignified, respectful, culturally resonant, and executive.
- **Guest Access Models**: Private Invitation (`PRIVATE_INVITATION`), Free Registration (`FREE_REGISTRATION`), and Paid Tickets (`PAID_TICKETS`).

The studio is designed specifically for event organizers who require simple, guided creation without the clutter of a generic graphic design tool, backed by programmatic safeguards against operational mistakes.

---

## 2. Canonical Template Library (14 Production-Grade Templates)

SHARRIFNA provides a balanced repository of **14 canonical invitation templates**, each with rich structured metadata:

| # | Slug | Name (AR / EN) | Category | Animation Profile | Supported Event Types |
|---|------|----------------|----------|-------------------|-----------------------|
| 1 | `wedding-luxury` / `signature-elegance` | الأناقة الفاخرة / Signature Elegance | Wedding & Private | ELEGANT | WEDDING, PRIVATE_DINNER, GALA |
| 2 | `engagement-classic` / `engagement-serenade` | نغم الخطوبة / Engagement Serenade | Engagement | ELEGANT | ENGAGEMENT, SOCIAL_GATHERING |
| 3 | `celebration-private` / `celebration-joy` | بهجة الاحتفال / Celebration Joy | Social & Family | SUBTLE | CELEBRATION, ANNIVERSARY, FAMILY_DAY |
| 4 | `graduation-honor` / `graduation-honors` | أوسمة التخرج / Graduation Honors | Academic & Youth | ELEGANT | GRADUATION, ACADEMIC_AWARDS |
| 5 | `newborn-blessing` | بركة المولود / Newborn Blessing | Family & Milestones | SUBTLE | NEWBORN_RECEPTION, AQIQAH |
| 6 | `corporate-gala` | الحفل السنوي المؤسسي / Corporate Gala | Corporate | ELEGANT | ANNUAL_GALA, CORPORATE_PARTY |
| 7 | `conference-summit` / `futuristic-summit` | قمة المستقبل / Futuristic Summit | Conference & Tech | SUBTLE | TECH_CONFERENCE, SUMMIT |
| 8 | `seminar-masterclass` | الملتقى المعرفي / Knowledge Seminar | Professional | SUBTLE | SEMINAR, MASTERCLASS, LECTURE |
| 9 | `workshop-innovation` | ملتقى الابتكار / Innovation Workshop | Training & Tech | SUBTLE | WORKSHOP, BOOTCAMP, HACKATHON |
| 10 | `product-reveal` | إطلاق المنتجات الحصري / Product Reveal | Commercial & PR | ELEGANT | PRODUCT_LAUNCH, PRESS_EVENT |
| 11 | `cultural-heritage` | الإرث والأصالة / Cultural Heritage | Cultural & National | ELEGANT | HERITAGE_FESTIVAL, NATIONAL_DAY |
| 12 | `executive-summit` | منتدى القيادات التنفيذية / Executive Summit | Executive & VIP | ELEGANT | BOARD_MEETING, VIP_ROUNDTABLE |
| 13 | `community-unity` | ملتقى المجتمع / Community Gathering | Social & Community | SUBTLE | CHARITY_EVENT, TOWN_HALL |
| 14 | `minimal-arabesque` | الأرابيسك العصري / Minimal Arabesque | Universal & Minimal | SUBTLE | UNIVERSAL, ALL_TYPES |

### Template Metadata Structure:
```typescript
export interface TemplateMetadata {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  category: string;
  supportedEventTypes: string[];
  description: string;
  thumbnailUrl: string;
  defaultLayoutConfiguration: Record<string, any>;
  supportedSections: string[];
  typographyProfile: { headingFont: string; bodyFont: string };
  themeProfile: { primaryColor: string; secondaryColor: string; accentColor: string; backgroundColor: string };
  animationProfile: "NONE" | "SUBTLE" | "ELEGANT";
  status: "ACTIVE" | "ARCHIVED";
  version: number;
}
```

---

## 3. Studio Information Architecture (8 Core Areas)

The Studio UI is structured around 8 intuitive tabs:

```
[1. Templates] ──> [2. Brand & Colors] ──> [3. Content & Copy] ──> [4. Sections Architecture]
      │                     │                     │                     │
[5. Personalization] ──> [6. AI Copywriter] ──> [7. Live Preview] ──> [8. Publish & Quality]
```

1. **Templates**: Filter and preview the 14 approved templates by category.
2. **Brand & Colors**: Customize primary, secondary, accent, and background colors, border radius, and typography presets. Changes synchronize directly with `EventBrand`.
3. **Content & Copy**: Edit the headline, subheadline, and welcome body copy. Operational event facts (date, time, venue, access model) are strictly surfaced as locked read-only data from the database.
4. **Sections Architecture**: Reorder sections (Move Up / Down) and toggle visibility. Mandatory sections (`hero`, `details`, `cta`) are permanently locked.
5. **Personalization**: Preview guest personalization tokens (`{{guestName}}`, `{{hostName}}`, `{{eventName}}`, `{{venueName}}`) with real-time persona simulation (VIP, Formal, Standard, Custom).
6. **AI Copywriter**: Generate literary, formal, or poetic copy using the AI Gateway. Requires human review (`Apply`, `Regenerate`, `Discard`). Credits (1 credit) are debited atomically only upon provider success.
7. **Live Preview**: Multi-viewport switcher (Mobile 390px, Tablet 768px, Desktop 1440px), RTL / LTR toggle, and motion profile selector (`NONE`, `SUBTLE`, `ELEGANT`).
8. **Publish & Quality**: Deterministic pre-publish validation checklist (Readiness score 0–100%), version counter (`v1`, `v2`, etc.), and public link sharing shortcuts.

---

## 4. Single Source of Truth & Operational Integrity

### The Visual Source of Truth: `EventBrand`
- Visual styling (colors, fonts, border radius, visual style) is persisted in `event_brands`.
- Changes made in the studio are saved to `event_brands` via `PATCH /api/v1/events/[id]/brand`.
- The public renderer loads styling directly from `event.brand`.

### The Content Source of Truth: `Invitation`
- Creative content (`templateId`, `headline`, `subheadline`, `body`, `sectionConfig`, `styleConfig`, `version`, `status`) is stored in `invitations`.
- Draft changes are saved via `POST /api/v1/events/[id]/invitation` and do NOT affect the live guest experience until published.

### The Operational Facts Source of Truth: `Event`
- Date, time, venue, ticket pricing, and capacity live strictly in `events`, `ticket_types`, and `event_schedules`.
- The studio surfaces operational facts in locked badges. Creative copy cannot override event dates or pricing facts.

---

## 5. Safe Personalization Tokens Specification

SHARRIFNA uses client-safe, zero-eval token replacement:

```typescript
export function applyPersonalizationTokens(
  templateText: string,
  tokens: PersonalizationTokens,
  locale: "ar" | "en" = "ar"
): string {
  const defaultGuestName = locale === "ar" ? "ضيوفنا الكرام" : "Honored Guest";
  const defaultHostName = locale === "ar" ? "الداعي" : "The Host";
  const defaultEventName = locale === "ar" ? "المناسبة" : "The Event";
  const defaultVenueName = locale === "ar" ? "موقع الحفل" : "The Venue";

  return templateText
    .replace(/{{\s*guestName\s*}}/gi, tokens.guestName?.trim() || defaultGuestName)
    .replace(/{{\s*hostName\s*}}/gi, tokens.hostName?.trim() || defaultHostName)
    .replace(/{{\s*eventName\s*}}/gi, tokens.eventName?.trim() || defaultEventName)
    .replace(/{{\s*venueName\s*}}/gi, tokens.venueName?.trim() || defaultVenueName);
}
```

### Security Guarantees:
1. **Zero Code Execution**: Replaced via pure regular expressions; no `eval()`, template strings, or JavaScript execution.
2. **Zero PII Leakage**: Guest lists are never exposed to other guests. Each private invitation token `/e/[slug]/invitation/[token]` resolves only its own guest record server-side.
3. **Graceful Fallbacks**: If a token is undefined or missing, polite cultural defaults are rendered without leaving placeholder artifacts.

---

## 6. Pre-Publish Quality Gate & Validation Checklist

Before an invitation can be published, the backend runs `validateInvitationReadiness(eventId)`:

```typescript
export interface InvitationReadinessResult {
  valid: boolean;
  score: number; // 0 to 100%
  errors: InvitationValidationIssue[];
  warnings: InvitationValidationIssue[];
  checklist: Array<{
    id: string;
    labelAr: string;
    labelEn: string;
    status: "PASS" | "FAIL" | "WARN";
    details?: string;
  }>;
}
```

### Deterministic Rules Audited:
1. `template_selected`: Template ID must exist in `invitations`.
2. `headline_present`: Headline or event title must be specified.
3. `operational_schedule`: Event must have a verified `startsAt` date.
4. `operational_venue`: Event must have a `venueName` or `location`.
5. `access_model_cta`:
   - If `PAID_TICKETS`: At least one active ticket type must exist.
   - If `FREE_REGISTRATION`: Registration capacity must be > 0.
   - If `PRIVATE_INVITATION`: RSVP flow must be available.
6. `mandatory_sections`: Sections `hero`, `details`, and `cta` cannot be hidden.

---

## 7. Admission QR Boundary (Zero Decorative QRs)

- **Strict Boundary**: The invitation page displays event information and access actions (RSVP / Register / Buy Tickets).
- **No Decorative QR Codes**: Invitation cards NEVER display dummy or decorative QR codes.
- **Phase 13 Architecture**: Genuine admission credentials are generated only upon completed registration, ticket purchase, or confirmed RSVP. They are encrypted at rest using AES-256-GCM, verified online with event scoping, and protected against replay and duplicate scans.

---

## 8. Accessibility & Responsive Engineering

- **Viewports Tested**: Mobile (360px, 390px, 430px), Tablet (768px), Desktop (1440px). Zero horizontal scrolling.
- **Directionality**: Native bidirectional support (`dir="rtl"` and `dir="ltr"`).
- **Reduced Motion**: All animations include `@media (prefers-reduced-motion: reduce)` fallbacks (`motion-reduce:transition-none motion-reduce:transform-none`).
