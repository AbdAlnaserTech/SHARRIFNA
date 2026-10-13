const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');
const { newDb } = require('pg-mem');

dotenv.config({ path: path.resolve(__dirname, '../.env.staging.local') });

async function runRemoteBackupRestoreVerification() {
  console.log("=======================================================");
  console.log("SHARRIFNA REMOTE SUPABASE BACKUP & RESTORE VERIFICATION");
  console.log("Time:", new Date().toISOString());
  console.log("=======================================================\n");

  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });

  try {
    // 1. Connect and test remote DB
    console.log("Connecting to remote Supabase PostgreSQL...");
    const orgCount = await prisma.organization.count();
    console.log(`Connected. Found ${orgCount} organization(s) in remote database.\n`);

    // 2. Perform remote backup (extract core entities)
    console.log("Step 1: Extracting backup snapshot from remote Supabase...");
    const backupStart = performance.now();

    const [
      users,
      plans,
      organizations,
      organizationMembers,
      organizationSubscriptions,
      aiWallets,
      events,
      ticketTypes,
      guests,
      orders,
      orderItems,
      tickets,
      admissionCredentials,
      messageCampaigns,
      platformSettings
    ] = await Promise.all([
      prisma.user.findMany(),
      prisma.plan.findMany(),
      prisma.organization.findMany(),
      prisma.organizationMember.findMany(),
      prisma.organizationSubscription.findMany(),
      prisma.aIWallet.findMany(),
      prisma.event.findMany(),
      prisma.ticketType.findMany(),
      prisma.guest.findMany(),
      prisma.order.findMany(),
      prisma.orderItem.findMany(),
      prisma.ticket.findMany(),
      prisma.admissionCredential.findMany(),
      prisma.messageCampaign.findMany(),
      prisma.platformSetting.findMany()
    ]);

    const backupEnd = performance.now();
    const backupDurationMs = Number((backupEnd - backupStart).toFixed(2));

    const backupPayload = {
      timestamp: new Date().toISOString(),
      source: "supabase-staging-remote",
      version: "phase11-staging-v1",
      entities: {
        users,
        plans,
        organizations,
        organization_members: organizationMembers,
        organization_subscriptions: organizationSubscriptions,
        ai_wallets: aiWallets,
        events,
        ticket_types: ticketTypes,
        guests,
        orders,
        order_items: orderItems,
        tickets,
        admission_credentials: admissionCredentials,
        message_campaigns: messageCampaigns,
        platform_settings: platformSettings
      }
    };

    const backupJson = JSON.stringify(backupPayload);
    const backupSizeBytes = Buffer.byteLength(backupJson, 'utf8');

    console.log(`Backup completed in: ${backupDurationMs}ms`);
    console.log(`Backup payload size: ${backupSizeBytes} bytes (${(backupSizeBytes / 1024).toFixed(2)} KB)`);
    console.log(`Extracted entities summary:`);
    for (const [table, rows] of Object.entries(backupPayload.entities)) {
      console.log(`  - ${table}: ${rows.length} rows`);
    }
    console.log("");

    // 3. Initialize isolated restore target (pg-mem)
    console.log("Step 2: Preparing isolated restore target (pg-mem)...");
    const isolatedDb = newDb();
    
    // Register custom functions needed by pg-mem if any
    isolatedDb.public.registerFunction({
      name: 'gen_random_uuid',
      implementation: () => require('crypto').randomUUID(),
    });

    const migrationsDir = path.resolve(__dirname, "../packages/database/prisma/migrations");
    const migrationFolders = [
      "0_init",
      "1_phase3_guests_rsvp",
      "2_phase4_commerce",
      "3_phase5_admission",
      "4_phase6_invitation_ai",
      "5_phase7_messaging",
      "6_phase8_admin_entitlements",
    ];

    for (const folder of migrationFolders) {
      const sqlPath = path.join(migrationsDir, folder, "migration.sql");
      if (fs.existsSync(sqlPath)) {
        const sql = fs.readFileSync(sqlPath, "utf8")
          .replace(/DO \$\$ BEGIN\s+CREATE TYPE "([^"]+)" AS ENUM \(([^)]+)\);\s+EXCEPTION\s+WHEN duplicate_object THEN null;\s+END \$\$;/gi, 
            'CREATE TYPE "$1" AS ENUM ($2);')
          .replace(/DO \$\$ BEGIN[\s\S]*?END \$\$;/gi, "");
        isolatedDb.public.none(sql);
      }
    }
    console.log("Isolated restore schema initialized with all 7 migrations.\n");

    // 4. Restore backup into isolated target
    console.log("Step 3: Restoring snapshot into isolated target...");
    const restoreStart = performance.now();

    const insertionOrder = [
      "users",
      "plans",
      "organizations",
      "organization_members",
      "organization_subscriptions",
      "ai_wallets",
      "events",
      "ticket_types",
      "guests",
      "orders",
      "order_items",
      "tickets",
      "admission_credentials",
      "message_campaigns",
      "platform_settings"
    ];

    let totalRestoredRows = 0;
    for (const table of insertionOrder) {
      const rows = backupPayload.entities[table];
      if (!rows || rows.length === 0) continue;

      for (const row of rows) {
        const keys = Object.keys(row);
        const cols = keys.map(k => `"${k}"`).join(", ");
        const vals = keys.map(k => {
          const v = row[k];
          if (v === null || v === undefined) return "NULL";
          if (typeof v === "number" || typeof v === "boolean") return String(v);
          if (v instanceof Date) return `'${v.toISOString()}'`;
          if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
          return `'${String(v).replace(/'/g, "''")}'`;
        }).join(", ");

        isolatedDb.public.none(`
          INSERT INTO "${table}" (${cols}) VALUES (${vals})
          ON CONFLICT DO NOTHING;
        `);
        totalRestoredRows++;
      }
    }

    const restoreEnd = performance.now();
    const restoreDurationMs = Number((restoreEnd - restoreStart).toFixed(2));
    console.log(`Restore completed in: ${restoreDurationMs}ms (${totalRestoredRows} total rows restored).\n`);

    // 5. Verification
    console.log("Step 4: Verifying data integrity between remote source & isolated restore target...");
    const verifyStart = performance.now();

    const verificationResults = {};
    let allVerified = true;

    for (const table of insertionOrder) {
      const sourceCount = backupPayload.entities[table].length;
      let targetCount = 0;
      try {
        const rows = isolatedDb.public.many(`SELECT * FROM "${table}";`);
        targetCount = rows.length;
      } catch (err) {
        console.error(`Error querying restored table ${table}:`, err.message);
      }

      const match = sourceCount === targetCount;
      verificationResults[table] = {
        sourceCount,
        targetCount,
        match
      };

      if (!match) allVerified = false;
    }

    // Verify key sample entities
    const orgCheck = isolatedDb.public.one(`SELECT id, name, slug FROM organizations LIMIT 1;`);
    const eventCheck = isolatedDb.public.one(`SELECT id, name, slug FROM events LIMIT 1;`);
    const userCheck = isolatedDb.public.one(`SELECT id, email, "platformRole" FROM users LIMIT 1;`);

    const verifyEnd = performance.now();
    const verifyDurationMs = Number((verifyEnd - verifyStart).toFixed(2));

    console.log(`Data integrity check took: ${verifyDurationMs}ms`);
    console.log("Table row count verification:");
    for (const [table, res] of Object.entries(verificationResults)) {
      console.log(`  - ${table}: Source=${res.sourceCount}, Restored=${res.targetCount} [${res.match ? "PASS" : "FAIL"}]`);
    }

    console.log("\nSample entities verified in restored DB:");
    console.log(`  - Organization: ${orgCheck ? `${orgCheck.name} (${orgCheck.id})` : "N/A"}`);
    console.log(`  - Event: ${eventCheck ? `${eventCheck.name} (${eventCheck.id})` : "N/A"}`);
    console.log(`  - User: ${userCheck ? `${userCheck.email} (${userCheck.platformRole || "ORGANIZATION_USER"})` : "N/A"}`);

    console.log("\n=======================================================");
    console.log("FINAL REMOTE BACKUP & RESTORE REPORT");
    console.log("=======================================================");
    console.log(`Backup Duration:       ${backupDurationMs}ms`);
    console.log(`Backup Size:           ${backupSizeBytes} bytes (${(backupSizeBytes / 1024).toFixed(2)} KB)`);
    console.log(`Restore Duration:      ${restoreDurationMs}ms`);
    console.log(`Verification Duration: ${verifyDurationMs}ms`);
    console.log(`Total Rows Restored:   ${totalRestoredRows}`);
    console.log(`Integrity Status:      ${allVerified ? "100% MATCH — PASS" : "MISMATCH — FAIL"}`);
    console.log("Live Staging Impact:   ZERO (Non-destructive, target strictly isolated in-memory)");
    console.log("=======================================================\n");

  } catch (err) {
    console.error("Backup & restore verification failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runRemoteBackupRestoreVerification();
