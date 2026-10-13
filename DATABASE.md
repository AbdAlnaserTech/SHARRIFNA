# SHARRIFNA (شَرِّفنا) — Database Domain Model & Schema Map
**Document Version:** 1.0.0-MVP  
**Lead Agent:** Agent 2 (Backend Engineer)  
**Database Engine:** PostgreSQL 16+ (Strict Schemas & Foreign Keys)

---

## 1. Domain Entities & Relationships Overview

```mermaid
erDiagram
    User ||--o{ OrganizationMember : belongs_to
    Organization ||--o{ OrganizationMember : has
    Organization ||--o{ Event : owns
    Organization ||--o{ AICreditTransaction : transacts
    
    Event ||--|| EventBrand : configures
    Event ||--o{ EventSchedule : schedules
    Event ||--o{ GuestGroup : categorizes
    Event ||--o{ Guest : invites
    Event ||--o{ Registration : registers
    Event ||--o{ TicketType : offers
    Event ||--o{ Order : processes
    Event ||--o{ InvitationVersion : versions

    Guest ||--o| RSVP : submits
    Guest ||--o| QRToken : possesses
    
    TicketType ||--o{ Ticket : allocates
    Order ||--o{ OrderItem : contains
    Order ||--o{ Payment : initiates
    Payment ||--o{ PaymentAttempt : attempts
    Payment ||--o{ Refund : refunds
    
    OrderItem ||--o| Ticket : issues
    Ticket ||--o| QRToken : possesses
    QRToken ||--o| CheckIn : validates

    Event ||--o{ AuditLog : tracks
```

---

## 2. Core Tables Specification

### 2.1 Identity & Multi-Tenancy
- **`users`**
  - `id`: UUID (Primary Key)
  - `email`: VARCHAR(255) UNIQUE NOT NULL
  - `phone_number`: VARCHAR(50)
  - `full_name`: VARCHAR(255) NOT NULL
  - `password_hash`: VARCHAR(255)
  - `avatar_url`: TEXT
  - `is_verified`: BOOLEAN DEFAULT FALSE
  - `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL

- **`organizations`**
  - `id`: UUID (Primary Key)
  - `name`: VARCHAR(255) NOT NULL
  - `slug`: VARCHAR(100) UNIQUE NOT NULL
  - `logo_url`: TEXT
  - `ai_credit_balance`: INTEGER DEFAULT 20 NOT NULL
  - `plan_tier`: VARCHAR(50) DEFAULT 'FREE' (FREE, PRO, ENTERPRISE)
  - `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL

- **`organization_members`**
  - `id`: UUID (Primary Key)
  - `organization_id`: UUID REFERENCES organizations(id) ON DELETE CASCADE
  - `user_id`: UUID REFERENCES users(id) ON DELETE CASCADE
  - `role`: VARCHAR(50) NOT NULL (OWNER, ADMIN, EVENT_MANAGER, SCANNER)
  - `created_at`: TIMESTAMPTZ NOT NULL
  - *Unique Index:* `(organization_id, user_id)`

---

### 2.2 Events, Branding & Schedules
- **`events`**
  - `id`: UUID (Primary Key)
  - `organization_id`: UUID REFERENCES organizations(id) ON DELETE CASCADE
  - `title_ar`: VARCHAR(255) NOT NULL
  - `title_en`: VARCHAR(255)
  - `slug`: VARCHAR(150) UNIQUE NOT NULL
  - `event_type`: VARCHAR(50) NOT NULL (WEDDING, ENGAGEMENT, CONFERENCE, EXHIBITION, PRIVATE, etc.)
  - `access_model`: VARCHAR(50) NOT NULL (PRIVATE_INVITE, FREE_REGISTRATION, PAID_TICKETS, MIXED)
  - `status`: VARCHAR(50) DEFAULT 'DRAFT' (DRAFT, PUBLISHED, UNPUBLISHED, ARCHIVED)
  - `starts_at`: TIMESTAMPTZ NOT NULL
  - `ends_at`: TIMESTAMPTZ
  - `timezone`: VARCHAR(50) DEFAULT 'Asia/Riyadh' NOT NULL
  - `venue_name`: VARCHAR(255)
  - `venue_address`: TEXT
  - `venue_latitude`, `venue_longitude`: DOUBLE PRECISION
  - `created_at`, `updated_at`: TIMESTAMPTZ NOT NULL

- **`event_brands`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID UNIQUE REFERENCES events(id) ON DELETE CASCADE
  - `primary_color`: VARCHAR(20) DEFAULT '#BC9368'
  - `secondary_color`: VARCHAR(20) DEFAULT '#252322'
  - `background_color`: VARCHAR(20) DEFAULT '#1B1B1B'
  - `font_family_ar`: VARCHAR(100) DEFAULT 'Tajawal'
  - `font_family_en`: VARCHAR(100) DEFAULT 'Inter'
  - `cover_image_url`: TEXT

- **`event_schedules`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `title_ar`: VARCHAR(255) NOT NULL
  - `title_en`: VARCHAR(255)
  - `speaker_name`: VARCHAR(255)
  - `starts_at`: TIMESTAMPTZ NOT NULL
  - `ends_at`: TIMESTAMPTZ NOT NULL
  - `order_index`: INTEGER DEFAULT 0 NOT NULL

---

### 2.3 Guest Management & RSVP (Private Model)
- **`guest_groups`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `name`: VARCHAR(100) NOT NULL
  - `color_hex`: VARCHAR(20) DEFAULT '#BC9368'

- **`guests`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `group_id`: UUID REFERENCES guest_groups(id) ON DELETE SET NULL
  - `full_name`: VARCHAR(255) NOT NULL
  - `phone_number`: VARCHAR(50)
  - `email`: VARCHAR(255)
  - `max_companions`: INTEGER DEFAULT 0 NOT NULL
  - `invite_token`: VARCHAR(100) UNIQUE NOT NULL
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`rsvps`**
  - `id`: UUID (Primary Key)
  - `guest_id`: UUID UNIQUE REFERENCES guests(id) ON DELETE CASCADE
  - `status`: VARCHAR(50) NOT NULL (ATTENDING, DECLINED, MAYBE)
  - `companion_count`: INTEGER DEFAULT 0 NOT NULL
  - `companion_names`: JSONB DEFAULT '[]'::jsonb
  - `dietary_notes`: TEXT
  - `responded_at`: TIMESTAMPTZ NOT NULL

---

### 2.4 Registrations & Ticketing (Public & Corporate Models)
- **`registrations`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `full_name`: VARCHAR(255) NOT NULL
  - `email`: VARCHAR(255) NOT NULL
  - `phone_number`: VARCHAR(50)
  - `custom_answers`: JSONB DEFAULT '{}'::jsonb
  - `status`: VARCHAR(50) DEFAULT 'CONFIRMED' NOT NULL
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`ticket_types`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `name_ar`: VARCHAR(255) NOT NULL
  - `name_en`: VARCHAR(255)
  - `price_cents`: INTEGER NOT NULL (e.g. 5000 = $50.00 / 50.00 SAR)
  - `currency`: VARCHAR(10) DEFAULT 'SAR' NOT NULL
  - `total_capacity`: INTEGER NOT NULL
  - `reserved_count`: INTEGER DEFAULT 0 NOT NULL
  - `sold_count`: INTEGER DEFAULT 0 NOT NULL
  - `sales_start_at`: TIMESTAMPTZ
  - `sales_end_at`: TIMESTAMPTZ

- **`orders`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE RESTRICT
  - `buyer_name`: VARCHAR(255) NOT NULL
  - `buyer_email`: VARCHAR(255) NOT NULL
  - `buyer_phone`: VARCHAR(50)
  - `total_amount_cents`: INTEGER NOT NULL
  - `currency`: VARCHAR(10) DEFAULT 'SAR' NOT NULL
  - `status`: VARCHAR(50) DEFAULT 'PENDING' NOT NULL (PENDING, PAID, CANCELLED, REFUNDED)
  - `expires_at`: TIMESTAMPTZ NOT NULL (15-minute lock expiration)
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`order_items`**
  - `id`: UUID (Primary Key)
  - `order_id`: UUID REFERENCES orders(id) ON DELETE CASCADE
  - `ticket_type_id`: UUID REFERENCES ticket_types(id) ON DELETE RESTRICT
  - `quantity`: INTEGER NOT NULL
  - `unit_price_cents`: INTEGER NOT NULL

- **`payments`**
  - `id`: UUID (Primary Key)
  - `order_id`: UUID REFERENCES orders(id) ON DELETE RESTRICT
  - `gateway_provider`: VARCHAR(50) NOT NULL (STRIPE, HYPERPAY, MADA)
  - `gateway_transaction_id`: VARCHAR(255) UNIQUE
  - `amount_cents`: INTEGER NOT NULL
  - `status`: VARCHAR(50) NOT NULL (SUCCEEDED, FAILED, PENDING)
  - `created_at`: TIMESTAMPTZ NOT NULL

- **`tickets`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `order_item_id`: UUID REFERENCES order_items(id) ON DELETE SET NULL
  - `ticket_type_id`: UUID REFERENCES ticket_types(id) ON DELETE RESTRICT
  - `attendee_name`: VARCHAR(255) NOT NULL
  - `attendee_email`: VARCHAR(255)
  - `status`: VARCHAR(50) DEFAULT 'VALID' NOT NULL (VALID, CANCELLED, TRANSFERRED)
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.5 Admission Credentials, Gate Check-In & Attendance
- **`admission_credentials`**
  - `id`: UUID (Primary Key)
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `ticket_id`: UUID UNIQUE REFERENCES tickets(id) ON DELETE CASCADE
  - `guest_id`: UUID UNIQUE REFERENCES guests(id) ON DELETE CASCADE
  - `registration_id`: UUID UNIQUE REFERENCES registrations(id) ON DELETE CASCADE
  - `token_hash`: VARCHAR(64) UNIQUE NOT NULL (SHA-256 hash of 256-bit CSPRNG opaque admission token)
  - `display_code`: VARCHAR(20) NOT NULL (Event-scoped manual admission fallback code, e.g. 'ADMIT-STG1')
  - `status`: VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL
  - `credential_type`: VARCHAR(50) NOT NULL (e.g. 'TICKET', 'GUEST_INVITATION', 'REGISTRATION')
  - `issued_at`: TIMESTAMPTZ NOT NULL
  - *Constraint:* Exactly one of `(ticket_id, guest_id, registration_id)` must be non-null.

- **`check_ins`**
  - `id`: UUID (Primary Key)
  - `credential_id`: UUID REFERENCES admission_credentials(id) ON DELETE RESTRICT
  - `event_id`: UUID REFERENCES events(id) ON DELETE CASCADE
  - `scanned_by_user_id`: UUID REFERENCES users(id) ON DELETE SET NULL
  - `gate_name`: VARCHAR(100) DEFAULT 'Main Gate' NOT NULL
  - `scanned_at`: TIMESTAMPTZ NOT NULL
  - *Unique Index:* `(credential_id)` (Guarantees absolute atomic single check-in!)

---

### 2.6 AI Credits & Ledger
- **`ai_credit_transactions`**
  - `id`: UUID (Primary Key)
  - `organization_id`: UUID REFERENCES organizations(id) ON DELETE CASCADE
  - `amount`: INTEGER NOT NULL (Positive for purchases, negative for generations)
  - `balance_after`: INTEGER NOT NULL
  - `reason`: VARCHAR(255) NOT NULL (e.g., 'COPYWRITING_INVITATION', 'TONE_REWRITE', 'POETRY_GENERATION')
  - `created_at`: TIMESTAMPTZ NOT NULL

---

### 2.7 Future-Ready Stubs (Extensibility)
- `tables`, `seats`: Reserved for seating maps.
- `speakers`, `exhibitors`, `sessions`: Schema stubs for multi-track corporate summits.
- `promo_codes`, `waitlists`: Stubs for marketing engine.
