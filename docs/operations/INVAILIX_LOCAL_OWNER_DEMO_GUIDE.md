# INVAILIX — LOCAL OWNER DEMONSTRATION GUIDE
## Step-by-Step Practical Testing Guide for Platform Owner Acceptance
**URL:** [http://localhost:3000](http://localhost:3000)  
**Status:** **OPERATIONAL & LIVE ON LOCAL POSTGRESQL**

---

### 1. Quick Startup & Diagnostic Commands

```powershell
# 1. Start the PostgreSQL Container
wsl -d Ubuntu sh -c "docker start sharrifna-pg-test"

# 2. Run the System Health Doctor
npm run dev:doctor

# 3. Start the High-Performance Web Server (if not already running)
npm run start --workspace=apps/web
```

---

### 2. Ready-to-Use Demo Accounts

Password for all accounts: **`OwnerDemo2026!`**

| Account Role | Email Address | Primary Use Cases |
| :--- | :--- | :--- |
| **Organizer** | `organizer@invailix.demo` | Creating events, invitation customization, seat maps, financial reconciliation. |
| **Reception Staff** | `reception@invailix.demo` | Gate scanning, verifying attendees, managing VIP guest check-ins. |
| **Attendee** | `attendee@invailix.demo` | Registering for conferences, purchasing tickets, selecting numbered seats. |
| **Super Admin** | `admin@invailix.demo` | Platform-level settings, organization management, system audit logs. |

---

### 3. Step-by-Step Owner Test Workflows

#### Scenario 1: Private Wedding & Luxury Banquet Table Seating
1. Log in at `http://localhost:3000/login` with `organizer@invailix.demo`.
2. Open the created wedding event:
   `http://localhost:3000/events/810fd519-51a5-4ba6-bb89-1f97a9a5dc9f`
3. Click **Invitation Studio (`/studio`)**: View the saved Royal Gold theme and customized Arabic typography.
4. Click **Seating (`/seating`)**: Notice Banquet Table 1 (طاولة كبار الضيوف الملكية) with VIP guest Sultan assigned to Seat 1.
5. In an incognito window, open Sultan's direct invitation:
   `http://localhost:3000/e/wedding-diriyah-palace-1793710231638/invitation/wedding_vip_3b2141c6da00725cd873d17b2c22053f`
6. Observe the personalized invitation card displaying Table 1, Seat 1, and the confirmed RSVP status.

#### Scenario 2: Conference Registration & Numbered Seat Selection
1. Open the public conference page:
   `http://localhost:3000/e/invailix-global-summit-1793710231882`
2. Select the VIP Pass and click **Choose Seat**:
   - The interactive curved stage map renders.
   - Click an available seat: it is placed on a 10-minute hold with an active countdown.
   - In a second browser window, observe that the same seat cannot be booked concurrently (Concurrency Protection).
3. Open the issued ticket pass:
   `http://localhost:3000/tickets/TKT-EA3B474A33E29D7AC753CC26C24FA098`
4. Inspect the gold badge indicating: **Seat A-1 (المقصورة الملكية A)** and **Gate 1**.

#### Scenario 3: Reception Operations & Gate Admission
1. Sign in as `reception@invailix.demo`.
2. Open the Gate Scanner:
   `http://localhost:3000/events/97f18ba4-d9b1-468f-ae78-22584cdb5238/scanner`
3. Scan a ticket reference (or enter `TKT-EA3B474A33E29D7AC753CC26C24FA098`):
   - Valid entry displays green confirmation and seat number.
   - Scanning the same token again immediately triggers the **Anti-Passback** red alert.
