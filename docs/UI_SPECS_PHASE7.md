# SHARRIFNA Phase 7 — UI/UX Specification
## Omnichannel Messaging, Campaigns & Delivery Tracking

### 1. Luxury Dark Theme Visual Foundation
- **Backgrounds:** Canvas `#0C0A0A`, Cards/Containers `#1B1B1B`, Borders `#252322`, Dividers `#3A3735`.
- **Brand Accents:** Primary Gold `#BC9368`, Accent Muted Gold `#D5B490`, Focus rings `rgba(188, 147, 104, 0.4)`.
- **Semantic Status Badges (Strict Contextual Usage Only):**
  - `SENT`: Neutral Gold outline (`bg-[#BC9368]/20 text-[#D5B490] border-[#BC9368]/40`)
  - `DELIVERED`: Soft Cyan/Emerald tint (`bg-emerald-950/60 text-emerald-300 border-emerald-500/30`)
  - `READ`: Solid Cyan-Emerald highlight (`bg-teal-950/60 text-teal-300 border-teal-500/30`)
  - `FAILED` / `BOUNCED`: Muted Red (`bg-rose-950/60 text-rose-300 border-rose-500/30`)
  - `QUEUED` / `PROCESSING`: Amber tint (`bg-amber-950/60 text-amber-300 border-amber-500/30`)

### 2. Campaign Creation Wizard Steps
1. **Audience Segmentation:**
   - Select group: All Guests, Confirmed RSVP, Declined RSVP, No Response, Ticket Holders, Registrants, or Custom Group.
   - Shows live recipient count estimate and opt-out exclusions.
2. **Channel Selection:**
   - WhatsApp (Default in KSA/GCC)
   - SMS
   - Email
3. **Template & Composition:**
   - Select predefined template or write custom content.
   - Placeholders Pill Bar (`{{guest_name}}`, `{{event_name}}`, `{{event_date}}`, `{{event_time}}`, `{{venue_name}}`, `{{invitation_link}}`, `{{rsvp_link}}`, `{{registration_link}}`, `{{ticket_link}}`, `{{order_reference}}`).
   - Clicking a placeholder inserts it into the textarea at current cursor position.
4. **Live Personalized Preview & Isolation:**
   - Organizer previews exactly how the message looks for an actual sample recipient.
   - Demonstrates strict token substitution with zero data leakage.
5. **Review & Execute:**
   - Overview of audience count, channel, and sample text.
   - Idempotent Send confirmation.

### 3. Recipient Delivery Status Table & Privacy Masking
- **Contact Masking:**
  - Phone: `+966 •••• 5678`
  - Email: `n•••@domain.com`
- **Real-Time Indicators:** Shows Sent At, Delivered At, Read At, or Failure Reason tooltip.
