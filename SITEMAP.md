# SHARRIFNA (شَرِّفنا) — Sitemap & Information Architecture
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 1 (UI/UX Product Designer)

---

## 1. Information Architecture Overview
The platform navigation is divided into 4 key visual zones:
1. **Public Marketing & Discovery (Unauthenticated)**
2. **Public Attendee Flow (Event Landing, RSVP, Checkout & E-Ticket Pass)**
3. **Organizer Control Console (Authenticated Multi-Tenant Dashboard & Event Workspace)**
4. **Gate Staff Scanner (High-Contrast PWA Check-In Engine)**

---

## 2. Complete Sitemap Hierarchy

```
SHARRIFNA Web System
│
├── [1.0 Public Marketing Site]
│   ├── / .................................... Homepage (Hero, AI Studio Preview, Features, Templates, Pricing, CTA)
│   ├── /templates ........................... Public Template Gallery (Weddings, Corporate, Private, Exhibitions)
│   ├── /pricing ............................. Pricing Tiers & AI Credit Bundles
│   ├── /about ............................... About SHARRIFNA / Vision
│   ├── /contact ............................. Sales & Support Inquiry
│   ├── /terms ............................... Terms of Service
│   └── /privacy ............................. Privacy Policy
│
├── [2.0 Authentication & Onboarding]
│   ├── /auth/login .......................... Sign In (Email/Password, Magic Link, Google)
│   ├── /auth/register ....................... Sign Up & Account Creation
│   ├── /auth/verify-otp ..................... 2FA / Email Verification
│   ├── /auth/forgot-password ................ Password Reset Request
│   └── /onboarding/organization ............. Create Initial Organization Workspace
│
├── [3.0 Attendee / Public Event Experiences]
│   ├── /e/[slug] ............................ Public Event Landing Page (Overview, Schedule, Location, Action Bar)
│   ├── /e/[slug]/invitation/[guestToken] .... Personalized VIP Interactive Invitation (RSVP form + Companion input)
│   ├── /e/[slug]/register ................... Free Registration Form
│   ├── /e/[slug]/tickets .................... Paid Ticket Tier Selector
│   ├── /e/[slug]/checkout/[orderId] ......... Payment & Billing Information (Card, Mada, Apple Pay)
│   ├── /e/[slug]/confirmation/[orderId] ..... Order Success & Invoice Breakdown
│   └── /pass/[ticketToken] .................. Live Digital E-Ticket & Dynamic QR Pass
│
├── [4.0 Organizer Dashboard (Multi-Tenant)]
│   ├── /dashboard ........................... Organization Overview (Key Metrics, Upcoming Events, Quick Actions)
│   ├── /events .............................. All Events Directory (Filter by Status, Date, Category)
│   ├── /events/new .......................... 7-Step Create Event Wizard
│   │   ├── Step 1: Event Type
│   │   ├── Step 2: Access Model
│   │   ├── Step 3: Event Information
│   │   ├── Step 4: Schedule & Agenda
│   │   ├── Step 5: Brand & AI Studio
│   │   ├── Step 6: Guests & Ticketing
│   │   └── Step 7: Review & Publish
│   │
│   ├── /events/[eventId] .................... Event Workspace Hub
│   │   ├── /overview ........................ Event Command Center & Real-time Stats
│   │   ├── /branding ........................ Brand Customizer (Palettes, Typography, Cover Art)
│   │   ├── /invitation-studio ............... AI Invitation Studio (Poetry, Copy, Media, Interactive Canvas)
│   │   ├── /schedule ........................ Agenda Builder & Session Management
│   │   ├── /guests .......................... Guestlist Management (Groups, CSV Import, Invitation Sender)
│   │   ├── /rsvp ............................ RSVP Tracker & Companion Analytics
│   │   ├── /registrations ................... Free Registrations Queue & Form Builder
│   │   ├── /tickets ......................... Ticket Tiers, Pricing, Capacity & Promo Codes
│   │   ├── /orders .......................... Transaction History, Invoices & Refund Processing
│   │   ├── /check-in ........................ Gate Operations, Scanner Dispatch & Manual Entry
│   │   ├── /reports ......................... Deep Dive Analytics (Sales, Conversion, Attendance Velocity)
│   │   └── /settings ........................ Event Visibility, Notifications & Danger Zone (Unpublish/Archive)
│   │
│   ├── /organization/members ................ Team Management & Role Permissions
│   ├── /organization/credits ................ AI Credits Balance, Usage Logs & Top-up
│   ├── /organization/billing ................ Platform Subscription Plan & Invoices
│   └── /organization/settings ............... Profile, Custom Branding Defaults & Webhooks
│
├── [5.0 Gate Check-in Operational App (Staff Scanner)]
│   ├── /gate/[eventId]/scan ................. High-Speed Dark PWA Camera Scanner
│   ├── /gate/[eventId]/lookup ............... Rapid Name/Phone Search Fallback
│   └── /gate/[eventId]/stats ................ Gate-Specific Inflow Monitor
│
└── [6.0 Admin Platform Foundation]
    ├── /admin/overview ...................... Platform-Wide Metrics & Telemetry
    ├── /admin/organizations ................. Organization Audit & Plan Override
    └── /admin/ai-usage ...................... AI Generation Logs & LLM Token Telemetry
```
