# SHARRIFNA (شَرِّفنا) — Database Backup & Disaster Recovery Verification

## 1. Production Backup Capability Audit

| Audit Property | Current Value | Technical Evidence & Verification Note |
| :--- | :--- | :--- |
| **Backup Feature Currently Enabled** | Managed Supabase Snapshots | Managed PostgreSQL service provided by Supabase. |
| **Backup Type** | Daily Logical Snapshots | Standard pg_dump logical exports managed by platform. |
| **Retention** | Plan Dependent | Free tier: unverified/none; Pro tier: 7 days standard. Unconfirmed without owner dashboard access. |
| **PITR Enabled** | **NOT_VERIFIED** | Point-in-Time Recovery requires Pro plan + paid PITR add-on. Cannot be confirmed from runtime connection strings. |
| **Active Plan Capability** | Unconfirmed | Requires Supabase Management API token or owner billing console access. |
| **Restore Target Options** | Dashboard / Cloned Project | Supabase allows restoring backup to a new cloned project or overwriting existing project. |
| **Actual Documented RPO** | **NOT_DOCUMENTED / UNVERIFIED** | Cannot guarantee < 1 hour RPO without verified continuous WAL archiving (PITR). |
| **Actual Documented RTO** | **NOT_DOCUMENTED / UNVERIFIED** | Cannot guarantee < 30 min RTO without automated target failover orchestration. |
| **Current Operational Status** | **PARTIALLY READY — RESTORE TEST BLOCKED BY INFRASTRUCTURE/PLAN** | Cloud restore drill requires provisioning an isolated secondary Supabase project under active owner billing. |

---

## 2. Retention & Compliance Policy (Saudi Regulatory Guidelines)

| Record Classification | Target Policy Retention | Storage & Compliance Requirement |
| :--- | :--- | :--- |
| **Financial Orders, Payments & Invoices** | **7 Years** | Encrypted storage required for ZATCA tax audit compliance. |
| **Tickets, Admission & Check-In Ledgers** | **3 Years** | Encrypted snapshots with verifiable foreign keys to orders and guests. |
| **Security & Operational Audit Logs** | **1 Year** | Immutable append-only audit trail (`audit_logs`) tracking role and state mutations. |
| **Daily Logical Snapshots** | **30 Days (Target)** | Dependent on active infrastructure backup plan configuration. |

---

## 3. Programmatic Snapshot Engine (`@sharrifna/database`)

SHARRIFNA provides built-in application-layer backup and restore serialization in `@sharrifna/database`:
- `createDatabaseBackup()`: Exports schema-validated JSON snapshots covering all 33 PostgreSQL models with topological dependency sorting (`ACTUAL_CURRENT_TABLE_COUNT = 33`).
- `restoreDatabaseBackup()`: Restores snapshots into an isolated target database while validating foreign key integrity and entity counts across all 33 entities.

### Covered Tables (All 33 Entities - `ACTUAL_CURRENT_TABLE_COUNT = 33`):
1. `users`
2. `organizations`
3. `organization_members`
4. `organization_subscriptions`
5. `plans`
6. `plan_entitlements`
7. `platform_settings`
8. `events`
9. `event_brands`
10. `event_schedules`
11. `guest_groups`
12. `guests`
13. `rsvps`
14. `registrations`
15. `ticket_types`
16. `orders`
17. `order_items`
18. `payments`
19. `tickets`
20. `gates`
21. `admission_credentials`
22. `check_ins`
23. `invitation_templates`
24. `invitations`
25. `ai_wallets`
26. `ai_usages`
27. `ai_credit_adjustments`
28. `message_templates`
29. `message_campaigns`
30. `message_recipients`
31. `message_delivery_events`
32. `communication_preferences`
33. `audit_logs`

---

## 4. Isolated Restore Verification & Known Platform Blocker

### 4.1 Automated Isolated Test Verification
The programmatic schema, migrations, `EventType.NEWBORN` enum, table structures, and foreign key relations are verified in an isolated test database without mutating production:
```bash
npx vitest run tests/unit/phase9-backup-restore.test.ts
```

### 4.2 Cloud Infrastructure Restore Blocker
- **Exact Blocker:** Performing an isolated restore against live cloud infrastructure requires provisioning a distinct secondary Supabase project.
- Supabase does not permit creating ad-hoc ephemeral databases via the transaction pooler (`aws-0-*.pooler.supabase.com:6543`).
- Provisioning an isolated secondary target project requires active organization billing and Supabase Management API credentials.
- These operations are deferred to the final Owner Onboarding milestone.
- **Classification:** `BACKUP_AND_RESTORE_VERIFICATION = PARTIALLY READY — RESTORE TEST BLOCKED BY INFRASTRUCTURE/PLAN`.
