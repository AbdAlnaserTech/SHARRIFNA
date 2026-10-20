# SHARRIFNA (شَرِّفنا) — Database Backup & Disaster Recovery Verification

## 1. Automated Snapshot Verification
SHARRIFNA features automated database backup creation and disaster recovery restore testing through the `@sharrifna/database` package:
- `createDatabaseBackup()`: Exports authoritative JSON manifest covering all 18 core application models.
- `restoreDatabaseBackup()`: Restores snapshot into isolated database cluster with foreign key integrity verification.

## 2. Backup Execution Command
```bash
# Generate immediate encrypted backup snapshot
npx tsx -e "import { createDatabaseBackup } from '@sharrifna/database'; createDatabaseBackup().then(b => console.log('Backup generated:', b.manifest.timestamp));"
```

## 3. Automated Restore Smoke Test
Execute the automated restore test suite to verify full roundtrip recovery:
```bash
npm test tests/unit/phase9-backup-restore.test.ts
```

## 4. Tables Covered Under Authoritative Backups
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
11. `guests`
12. `guest_groups`
13. `rsvps`
14. `ticket_types`
15. `orders`
16. `order_items`
17. `payments`
18. `tickets`
19. `admission_credentials`
20. `check_ins`
21. `gates`
22. `ai_wallets`
23. `ai_credit_adjustments`
24. `ai_usages`
25. `message_templates`
26. `message_campaigns`
27. `message_recipients`
28. `message_delivery_events`
29. `audit_logs`
