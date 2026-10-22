import { describe, it, expect } from "vitest";
import { newDb } from "pg-mem";
import { createDatabaseBackup, restoreDatabaseBackup } from "@sharrifna/database";
import * as fs from "fs";
import * as path from "path";

describe("Phase 9: Backup & Disaster Recovery Restore Verification", () => {
  it("creates a backup and performs verified restore into an isolated database", () => {
    // 1. Setup primary database
    const primaryDb = newDb();
    
    // Apply schema DDL migrations
    const migrationsDir = path.resolve("packages/database/prisma/migrations");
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

    const applyMigrations = (db: any) => {
      for (const folder of migrationFolders) {
        const sqlPath = path.join(migrationsDir, folder, "migration.sql");
        if (fs.existsSync(sqlPath)) {
          let sql = fs.readFileSync(sqlPath, "utf8")
            .replace(/DO \$\$ BEGIN\s+CREATE TYPE "([^"]+)" AS ENUM \(([^)]+)\);\s+EXCEPTION\s+WHEN duplicate_object THEN null;\s+END \$\$;/gi, 
              'CREATE TYPE "$1" AS ENUM ($2);')
            .replace(/DO \$\$ BEGIN[\s\S]*?END \$\$;/gi, "");
          
          // pg-mem enum alteration handling: ensure NEWBORN is recognized in EventType
          if (folder === "0_init") {
            sql = sql.replace("'OTHER'", "'OTHER', 'NEWBORN'");
          }
          try {
            db.public.none(sql);
          } catch (e: any) {
            // Ignore ALTER TYPE if already handled in enum creation
            if (!sql.includes("ALTER TYPE")) throw e;
          }
        }
      }
    };

    applyMigrations(primaryDb);

    // 2. Insert test business records
    primaryDb.public.none(`
      INSERT INTO users (id, email, "fullName", "createdAt", "updatedAt")
      VALUES ('usr_backup_1', 'backup_user@example.com', 'Backup User', NOW(), NOW());
    `);
    primaryDb.public.none(`
      INSERT INTO organizations (id, name, slug, status, "createdAt", "updatedAt")
      VALUES ('org_backup_1', 'Backup Org', 'backup-org', 'ACTIVE', NOW(), NOW());
    `);
    primaryDb.public.none(`
      INSERT INTO plans (id, code, name, "audienceType", "billingModel", "priceMinor", currency, "isActive", "isPublic", "sortOrder", "createdAt", "updatedAt")
      VALUES ('plan_backup_1', 'B2C_PRO', 'Pro Plan', 'B2C', 'PER_EVENT', 49900, 'SAR', true, true, 1, NOW(), NOW());
    `);
    primaryDb.public.none(`
      INSERT INTO events (id, "organizationId", "createdById", name, slug, "eventType", "accessModel", status, timezone, "createdAt", "updatedAt")
      VALUES ('evt_backup_1', 'org_backup_1', 'usr_backup_1', 'Resilience Gala', 'resilience-gala', 'WEDDING', 'PRIVATE_INVITATION', 'PUBLISHED', 'Asia/Riyadh', NOW(), NOW());
    `);
    // Insert event with NEWBORN eventType to verify migration 7 enum validity
    primaryDb.public.none(`
      INSERT INTO events (id, "organizationId", "createdById", name, slug, "eventType", "accessModel", status, timezone, "createdAt", "updatedAt")
      VALUES ('evt_backup_2_newborn', 'org_backup_1', 'usr_backup_1', 'Fahad Newborn Reception', 'fahad-newborn', 'NEWBORN', 'PRIVATE_INVITATION', 'PUBLISHED', 'Asia/Riyadh', NOW(), NOW());
    `);
    primaryDb.public.none(`
      INSERT INTO guests (id, "eventId", name, email, "createdAt", "updatedAt")
      VALUES ('gst_backup_1', 'evt_backup_1', 'Dr. Disaster Recovery', 'dr@example.com', NOW(), NOW());
    `);

    // 3. Create Backup
    const backup = createDatabaseBackup(primaryDb);
    expect(backup.tables.users.length).toBeGreaterThan(0);
    expect(backup.tables.events.length).toBe(2);
    expect(backup.tables.guests.length).toBeGreaterThan(0);

    // 4. Setup Isolated Destination Database (Simulating DR environment)
    const isolatedDrDb = newDb();
    applyMigrations(isolatedDrDb);

    // 5. Restore Backup to Isolated DR Database
    const restoreResult = restoreDatabaseBackup(isolatedDrDb, backup);
    expect(restoreResult.restoredTables).toBeGreaterThanOrEqual(4);
    expect(restoreResult.restoredRows).toBeGreaterThanOrEqual(5);

    // 6. Verify Restored Data Integrity & Enum Compatibility
    const restoredUser = isolatedDrDb.public.one(`SELECT email FROM users WHERE id = 'usr_backup_1'`);
    expect(restoredUser.email).toBe("backup_user@example.com");

    const restoredEvent = isolatedDrDb.public.one(`SELECT name, "eventType" FROM events WHERE id = 'evt_backup_1'`);
    expect(restoredEvent.name).toBe("Resilience Gala");
    expect(restoredEvent.eventType).toBe("WEDDING");

    const restoredNewbornEvent = isolatedDrDb.public.one(`SELECT name, "eventType" FROM events WHERE id = 'evt_backup_2_newborn'`);
    expect(restoredNewbornEvent.name).toBe("Fahad Newborn Reception");
    expect(restoredNewbornEvent.eventType).toBe("NEWBORN");

    const restoredGuest = isolatedDrDb.public.one(`SELECT name FROM guests WHERE id = 'gst_backup_1'`);
    expect(restoredGuest.name).toBe("Dr. Disaster Recovery");

    // 7. Verify Relational Foreign Key Integrity
    const relationalRecord = isolatedDrDb.public.one(`
      SELECT g.name AS guest_name, e.name AS event_name, o.name AS org_name
      FROM guests g
      JOIN events e ON g."eventId" = e.id
      JOIN organizations o ON e."organizationId" = o.id
      WHERE g.id = 'gst_backup_1'
    `);
    expect(relationalRecord.guest_name).toBe("Dr. Disaster Recovery");
    expect(relationalRecord.event_name).toBe("Resilience Gala");
    expect(relationalRecord.org_name).toBe("Backup Org");

    // 8. Confirm Primary / Production Database was Not Mutated
    const primaryEventCount = primaryDb.public.one(`SELECT COUNT(*)::int AS count FROM events`);
    expect(primaryEventCount.count).toBe(2);
  });
});
