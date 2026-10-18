/**
 * SHARRIFNA (شَرِّفنا) — Staging Backup & DR Restore Verification Script
 * Measures actual backup duration, backup size, restore duration, and data integrity verification duration.
 */

import { runStagingSeeding } from "./seed-staging";
import { createDatabaseBackup, restoreDatabaseBackup } from "@sharrifna/database";
import { newDb } from "pg-mem";
import * as fs from "fs";
import * as path from "path";

export interface StagingBackupRestoreMetrics {
  backupDurationMs: number;
  backupSizeBytes: number;
  restoreDurationMs: number;
  verificationDurationMs: number;
  tablesBackedUp: number;
  tablesRestored: number;
  totalRowsRestored: number;
  verifiedEntities: {
    organizations: boolean;
    events: boolean;
    guests: boolean;
    orders: boolean;
    aiWallets: boolean;
    messaging: boolean;
    checkIns: boolean;
    plans: boolean;
    subscriptions: boolean;
  };
}

export function runStagingBackupRestoreTest(): StagingBackupRestoreMetrics {
  // 1. Seed Staging Primary DB
  const { db: primaryDb } = runStagingSeeding();

  // Add subscriptions and campaigns records for complete coverage
  primaryDb.public.none(`
    INSERT INTO organization_subscriptions (id, "organizationId", "planId", "billingMode", status, "startsAt", "endsAt", "createdAt", "updatedAt")
    VALUES ('sub_stg_1', 'org_luxury', 'plan_luxury', 'PER_EVENT', 'ACTIVE', NOW(), NOW() + INTERVAL '30 days', NOW(), NOW());
  `);
  primaryDb.public.none(`
    INSERT INTO ai_wallets (id, "organizationId", balance, "createdAt", "updatedAt")
    VALUES ('wal_stg_1', 'org_luxury', 500, NOW(), NOW());
  `);
  primaryDb.public.none(`
    INSERT INTO message_campaigns (id, "eventId", "createdById", title, content, "targetAudience", channel, status, "totalRecipients", "createdAt", "updatedAt")
    VALUES ('camp_stg_1', 'evt_wedding', 'usr_organizer', 'حملة ترحيب بالضيوف', 'مرحبا بكم في حفل الزفاف', 'ALL_GUESTS', 'WHATSAPP', 'COMPLETED', 1, NOW(), NOW());
  `);

  // 2. Perform Staging Database Backup
  const backupStart = performance.now();
  const backup = createDatabaseBackup(primaryDb);
  const backupDurationMs = Number((performance.now() - backupStart).toFixed(2));

  const backupJson = JSON.stringify(backup);
  const backupSizeBytes = Buffer.byteLength(backupJson, "utf8");

  // 3. Setup Isolated Destination Staging DB
  const isolatedStagingDrDb = newDb();
  const migrationsDir = path.resolve(__dirname, "../packages/database/prisma/migrations");
  const migrationFolders = [
    "0_init",
    "1_phase3_guests_rsvp",
    "2_phase4_commerce",
    "3_phase5_admission",
    "4_phase6_invitation_ai",
    "5_phase7_messaging",
    "6_phase8_admin_entitlements",
    "7_add_newborn_event_type",
  ];

  for (const folder of migrationFolders) {
    const sqlPath = path.join(migrationsDir, folder, "migration.sql");
    if (fs.existsSync(sqlPath)) {
      const sql = fs.readFileSync(sqlPath, "utf8")
        .replace(/DO \$\$ BEGIN\s+CREATE TYPE "([^"]+)" AS ENUM \(([^)]+)\);\s+EXCEPTION\s+WHEN duplicate_object THEN null;\s+END \$\$;/gi, 
          'CREATE TYPE "$1" AS ENUM ($2);')
        .replace(/DO \$\$ BEGIN[\s\S]*?END \$\$;/gi, "");
      isolatedStagingDrDb.public.none(sql);
    }
  }

  // 4. Perform Restore
  const restoreStart = performance.now();
  const restoreResult = restoreDatabaseBackup(isolatedStagingDrDb, backup);
  const restoreDurationMs = Number((performance.now() - restoreStart).toFixed(2));

  // 5. Verification
  const verifyStart = performance.now();
  const orgCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM organizations WHERE id = 'org_luxury'`));
  const eventCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM events WHERE id = 'evt_wedding'`));
  const guestCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM guests WHERE id = 'gst_conf_1'`));
  const orderCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM orders WHERE id = 'ord_paid_1'`));
  const walletCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM ai_wallets WHERE id = 'wal_stg_1'`));
  const campaignCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM message_campaigns WHERE id = 'camp_stg_1'`));
  const credCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM admission_credentials WHERE id = 'adm_valid_1'`));
  const planCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM plans WHERE id = 'plan_luxury'`));
  const subCheck = Boolean(isolatedStagingDrDb.public.one(`SELECT id FROM organization_subscriptions WHERE id = 'sub_stg_1'`));

  const verificationDurationMs = Number((performance.now() - verifyStart).toFixed(2));

  return {
    backupDurationMs,
    backupSizeBytes,
    restoreDurationMs,
    verificationDurationMs,
    tablesBackedUp: Object.keys(backup.tables).length,
    tablesRestored: restoreResult.restoredTables,
    totalRowsRestored: restoreResult.restoredRows,
    verifiedEntities: {
      organizations: orgCheck,
      events: eventCheck,
      guests: guestCheck,
      orders: orderCheck,
      aiWallets: walletCheck,
      messaging: campaignCheck,
      checkIns: credCheck,
      plans: planCheck,
      subscriptions: subCheck,
    },
  };
}

if (require.main === module) {
  const metrics = runStagingBackupRestoreTest();
  console.log("=== SHARRIFNA STAGING BACKUP & RESTORE METRICS ===");
  console.log(JSON.stringify(metrics, null, 2));
}
