# SHARRIFNA (شَرِّفنا) — Complete User Flows & Journeys
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 1 (UI/UX Product Designer)

---

## 1. Flow 1: 7-Step Create Event Wizard Journey

```mermaid
flowchart TD
    Start([Organizer Initiates New Event]) --> Step1[Step 1: Select Event Type]
    Step1 --> Step2[Step 2: Choose Access Model]
    Step2 --> ModelCheck{Access Model}
    
    ModelCheck -->|Private Invitation| Step3[Step 3: Basic Info & Venue]
    ModelCheck -->|Free Registration| Step3
    ModelCheck -->|Paid Tickets| Step3
    ModelCheck -->|Mixed Mode| Step3

    Step3 --> Step4[Step 4: Multi-Day Schedule & Agenda]
    Step4 --> Step5[Step 5: Brand & AI Invitation Studio]
    
    Step5 --> Step6{Step 6: Access Configuration}
    Step6 -->|Private| S6_Guests[Guest List Setup & Import]
    Step6 -->|Free| S6_Reg[Registration Form & Questions]
    Step6 -->|Paid| S6_Tickets[Ticket Tiers & Pricing]
    Step6 -->|Mixed| S6_Mixed[Combined Setup]

    S6_Guests --> Step7[Step 7: Review & Publish]
    S6_Reg --> Step7
    S6_Tickets --> Step7
    S6_Mixed --> Step7

    Step7 --> ActionChoice{Action}
    ActionChoice -->|Save Draft| DraftSaved[(Saved in Drafts)]
    ActionChoice -->|Interactive Preview| LivePreview[Live Dynamic Modal Preview]
    LivePreview --> Step7
    ActionChoice -->|Publish Event| Published[(Event Live & URLs Issued)]
```

### Detailed Interaction States
- **Persistent Auto-Save:** Draft is automatically saved every 30 seconds and upon step change with visual badge indicator (`تم الحفظ تلقائياً` / `Autosaved`).
- **Flexible Navigation:** Organizers can jump freely between completed steps via the wizard stepper navigation header.
- **Contextual Form Validation:** Clear inline error tooltips prevent moving past invalid state while highlighting missing required fields.

---

## 2. Flow 2: Guest Journey & VIP Invitation RSVP (Scenario 1: Wedding)

```mermaid
sequenceDiagram
    autonumber
    actor Organizer
    actor Guest as VIP Wedding Guest
    participant System as SHARRIFNA Core
    participant Scanner as Gate Staff Scanner

    Organizer->>System: Uploads Excel Guest List (Names, Phone, VIP Group, +2 Allowed)
    System->>System: Generates Unique Cryptographic Invitation Tokens
    Organizer->>Guest: Dispatches Personalized WhatsApp/SMS Invitation Link
    Guest->>System: Opens `/e/[slug]/invitation/[guestToken]`
    System->>Guest: Renders Dark Luxury Interactive Invitation (Poetry, Music, Countdown, Location)
    Guest->>System: Clicks "تأكيد الحضور" (RSVP Yes), inputs 2 Companion Names & Dietary Notes
    System->>System: Atomically commits RSVP record + increments confirmed guest counts
    System->>Guest: Renders Digital Pass with Signed Dynamic QR Token (`/pass/[ticketToken]`)
    Guest->>Scanner: Arrives at venue & presents QR on smartphone
    Scanner->>System: Scans QR -> POST `/api/v1/check-in/scan`
    System-->>Scanner: VALID: Welcome [Guest Name] (+2 Companions Confirmed)
    Scanner-->>Guest: Green Glow + Audio Haptic Confirmation
    Organizer->>System: Observes real-time attendance uptick in Live Dashboard
```

---

## 3. Flow 3: Free Registration Journey (Scenario 2: Exhibition)

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Exhibition Visitor
    participant Landing as Public Event Page
    participant System as SHARRIFNA Backend
    participant Scanner as Gate Scanner PWA

    Visitor->>Landing: Visits `/e/tech-expo-2026`
    Landing->>Visitor: Displays Hero, Speakers, Agenda & "سجّل مجاناً" CTA
    Visitor->>Landing: Submits Name, Company, Job Title, Email
    Landing->>System: POST `/api/v1/events/[id]/register`
    System->>System: Checks capacity limits -> Inserts Registration record
    System->>System: Issues Registration E-Badge with Secure Digital Admission Pass (256-bit Token)
    System->>Visitor: Displays Instant Success Screen + Sends Pass Link via Email/SMS
    Visitor->>Scanner: Arrives at gate and displays digital pass
    Scanner->>System: Scans QR Token
    System-->>Scanner: VALID: Badge [Visitor Name - Tech Innovators]
    Scanner-->>Visitor: Gate opens / badge print trigger
```

---

## 4. Flow 4: Paid Ticket Checkout Journey (Scenario 3: Conference)

```mermaid
sequenceDiagram
    autonumber
    actor Attendee as Conference Attendee
    participant Portal as Ticketing Page
    participant Gateway as Payment Gateway
    participant Backend as SHARRIFNA Core
    participant Scanner as Gate Scanner

    Attendee->>Portal: Visits `/e/ai-summit-2026/tickets`
    Attendee->>Portal: Selects 1x VIP Ticket ($450)
    Portal->>Backend: POST `/api/v1/orders/create`
    Backend->>Backend: Locks inventory for 15 minutes (Atomic Redis/Postgres lock)
    Backend-->>Portal: Order created with payment intent
    Portal->>Attendee: Displays Dark Luxury Checkout (Apple Pay, Mada, Credit Card)
    Attendee->>Gateway: Submits Payment
    Gateway-->>Backend: Asynchronous Webhook `payment.succeeded` (HMAC Signed)
    Backend->>Backend: Reconciles Order -> Generates Ticket records & Secure Digital Admission Pass
    Backend-->>Portal: Redirects to `/e/ai-summit/confirmation/[orderId]`
    Portal->>Attendee: Shows E-Ticket & Receipt (`/pass/[ticketToken]`)
    
    Note over Attendee,Scanner: Gate Check-in Validation & Anti-Duplicate Test
    Attendee->>Scanner: First scan at entrance
    Scanner->>Backend: Validate QR Token
    Backend-->>Scanner: SUCCESS: VIP Entry Granted
    
    Attendee->>Scanner: Second scan attempt (e.g. fraudulent pass copy)
    Scanner->>Backend: Validate identical QR Token
    Backend-->>Scanner: ERROR 409: ALREADY_CHECKED_IN at 10:14 AM by Gate 1
    Scanner-->>Attendee: Red Alarm Screen: Duplicate Pass Rejected
```

---

## 5. Flow 5: AI Invitation Studio Studio Workflow

```mermaid
flowchart TD
    User([Organizer in Studio]) --> Mode{Select Generation Mode}
    
    Mode -->|Poetic Copy| CopyGen[Input Occasion, Tone & Names]
    CopyGen --> AICall1[Trigger AI Gateway: Arabic Traditional / Modern Style]
    AICall1 --> AIReview1[Review Copy Suggestions & Rhyme Variants]
    AIReview1 --> ApplyCopy[Inject into Interactive Invitation Layout]

    Mode -->|Visual Artwork| VisualGen[Select Luxury Theme Preset + Custom Prompt]
    VisualGen --> CreditCheck{Check Org AI Credits}
    CreditCheck -->|Sufficient| GenArt[Invoke Diffusion Generator Engine]
    CreditCheck -->|Insufficient| TopUp[Prompt Credit Bundle Top-Up Modal]
    TopUp --> GenArt
    GenArt --> DeductCredits[Debit 5 AI Credits from Org Ledger]
    DeductCredits --> ApplyArt[Apply as High-Res Canvas Background]

    ApplyCopy --> PreviewStage[Live Responsive RTL/LTR Canvas Preview]
    ApplyArt --> PreviewStage
    PreviewStage --> PublishInvite[Save Invitation Version & Set Active]
```
