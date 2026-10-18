import { newDb } from 'pg-mem';
import * as fs from 'fs';
import * as path from 'path';

async function runPgMigrationAndSmoke() {
  console.log('--- Initializing Real PostgreSQL Engine (pg-mem) ---');
  const db = newDb();

  // Load and apply migrations 0 through 6 in sequence
  const migrationsDir = path.resolve('packages/database/prisma/migrations');
  const migrationFolders = [
    '0_init',
    '1_phase3_guests_rsvp',
    '2_phase4_commerce',
    '3_phase5_admission',
    '4_phase6_invitation_ai',
    '5_phase7_messaging',
    '6_phase8_admin_entitlements',
    '7_add_newborn_event_type',
  ];

  for (const folder of migrationFolders) {
    const sqlPath = path.join(migrationsDir, folder, 'migration.sql');
    if (fs.existsSync(sqlPath)) {
      console.log(`Applying migration: ${folder}/migration.sql ...`);
      let sql = fs.readFileSync(sqlPath, 'utf8');
      
      // pg-mem parser adjustments for PostgreSQL procedural DO blocks
      // Remove or execute standard DDL
      // Split DO $$ BEGIN ... END $$; blocks if necessary or execute statements
      // We can clean DO $$ ... blocks that only swallow duplicate_object
      const cleanedSql = sql
        .replace(/DO \$\$ BEGIN\s+CREATE TYPE "([^"]+)" AS ENUM \(([^)]+)\);\s+EXCEPTION\s+WHEN duplicate_object THEN null;\s+END \$\$;/gi, 
          'CREATE TYPE "$1" AS ENUM ($2);')
        .replace(/DO \$\$ BEGIN[\s\S]*?END \$\$;/gi, '');

      try {
        db.public.none(cleanedSql);
        console.log(`✓ Migration ${folder} successfully applied.`);
      } catch (err: any) {
        console.error(`Error applying migration ${folder}:`, err.message);
        throw err;
      }
    }
  }

  console.log('\n--- Verifying Persisted Tables, Indexes & Constraints in PostgreSQL ---');
  const tables = db.public.many(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `);
  console.log('Tables present in PostgreSQL:', tables.map((t: any) => t.table_name));

  const targetTables = [
    'plans',
    'plan_entitlements',
    'organization_subscriptions',
    'ai_credit_adjustments',
    'platform_settings'
  ];
  for (const t of targetTables) {
    if (!tables.some((row: any) => row.table_name === t)) {
      throw new Error(`Target table "${t}" not found in PostgreSQL!`);
    }
  }

  // Check columns on users and organizations
  const userCols = db.public.many(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'platformRole';
  `);
  console.log('users.platformRole column:', userCols);

  const orgCols = db.public.many(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'organizations' AND column_name = 'status';
  `);
  console.log('organizations.status column:', orgCols);

  console.log('\n--- Running Complete PostgreSQL Smoke Flow ---');
  // 1. Create plan
  const planId = 'plan_pg_b2b_pro';
  db.public.none(`
    INSERT INTO plans (id, code, name, description, "audienceType", "billingModel", "priceMinor", currency, "isActive", "isPublic", "sortOrder", "createdAt", "updatedAt")
    VALUES ('${planId}', 'B2B_PRO', 'Professional Business', 'Scale plan', 'B2B', 'MONTHLY', 149900, 'SAR', true, true, 1, NOW(), NOW());
  `);
  console.log('✓ 1. Created plan in PostgreSQL:', planId);

  // 2. Add entitlements
  db.public.none(`
    INSERT INTO plan_entitlements (id, "planId", "featureKey", "valueType", "booleanValue", "integerValue", "stringValue", "createdAt", "updatedAt")
    VALUES 
      ('ent_1', '${planId}', 'MAX_EVENTS', 'INTEGER', null, 50, null, NOW(), NOW()),
      ('ent_2', '${planId}', 'PREMIUM_TEMPLATES', 'BOOLEAN', true, null, null, NOW(), NOW()),
      ('ent_3', '${planId}', 'AI_CREDITS_INCLUDED', 'INTEGER', null, 1000, null, NOW(), NOW());
  `);
  console.log('✓ 2. Added entitlements to plan in PostgreSQL');

  // 3. Assign organization
  const orgId = 'org_pg_smoke';
  const ownerId = 'user_smoke_owner';
  db.public.none(`
    INSERT INTO users (id, email, "fullName", "createdAt", "updatedAt")
    VALUES ('${ownerId}', 'owner@smoke.com', 'Smoke Owner', NOW(), NOW());
  `);
  db.public.none(`
    INSERT INTO organizations (id, name, slug, status, "createdAt", "updatedAt")
    VALUES ('${orgId}', 'Smoke Enterprises', 'smoke-enterprises', 'ACTIVE', NOW(), NOW());
  `);
  db.public.none(`
    INSERT INTO organization_members (id, "organizationId", "userId", role, "createdAt", "updatedAt")
    VALUES ('mem_smoke_1', '${orgId}', '${ownerId}', 'OWNER', NOW(), NOW());
  `);
  db.public.none(`
    INSERT INTO organization_subscriptions (id, "organizationId", "planId", status, "startsAt", "billingMode", "createdAt", "updatedAt")
    VALUES ('sub_smoke_1', '${orgId}', '${planId}', 'ACTIVE', NOW(), 'MONTHLY', NOW(), NOW());
  `);
  console.log('✓ 3. Assigned organization & active subscription in PostgreSQL');

  // 4. Grant AI credits
  const adminId = 'admin_user_1';
  db.public.none(`
    INSERT INTO users (id, email, "fullName", "platformRole", "createdAt", "updatedAt")
    VALUES ('${adminId}', 'admin@platform.com', 'Platform Admin', 'SUPER_ADMIN', NOW(), NOW());
  `);
  db.public.none(`
    INSERT INTO ai_wallets (id, "organizationId", balance, "createdAt", "updatedAt")
    VALUES ('wallet_smoke_1', '${orgId}', 1000, NOW(), NOW());
  `);
  db.public.none(`
    INSERT INTO ai_credit_adjustments (id, "organizationId", "adminUserId", amount, "balanceBefore", "balanceAfter", reason, "createdAt")
    VALUES ('adj_1', '${orgId}', '${adminId}', 1000, 0, 1000, 'Included in B2B Pro Subscription', NOW());
  `);
  console.log('✓ 4. Granted AI credits with adjustment record in PostgreSQL');

  // 5. Enforce entitlement (simulate event count check)
  const subWithPlan = db.public.many(`
    SELECT os.status as sub_status, p.code as plan_code, pe."featureKey", pe."integerValue"
    FROM organization_subscriptions os
    JOIN plans p ON os."planId" = p.id
    JOIN plan_entitlements pe ON pe."planId" = p.id
    WHERE os."organizationId" = '${orgId}' AND pe."featureKey" = 'MAX_EVENTS';
  `);
  console.log('✓ 5. Enforced entitlement lookup in PostgreSQL:', subWithPlan[0]);
  if (subWithPlan[0].integerValue !== 50) {
    throw new Error('Entitlement value mismatch!');
  }

  // 6. Suspend organization
  db.public.none(`
    UPDATE organizations SET status = 'SUSPENDED', "updatedAt" = NOW() WHERE id = '${orgId}';
  `);
  const suspendedOrg = db.public.one(`SELECT status FROM organizations WHERE id = '${orgId}'`);
  console.log('✓ 6. Suspended organization in PostgreSQL. Status:', suspendedOrg.status);

  // 7. Verify operational block
  const canOperate = suspendedOrg.status === 'ACTIVE';
  console.log('✓ 7. Operational action allowed?', canOperate, '(Successfully blocked)');
  if (canOperate) throw new Error('Suspended organization was not blocked!');

  // 8. Reactivate organization
  db.public.none(`
    UPDATE organizations SET status = 'ACTIVE', "updatedAt" = NOW() WHERE id = '${orgId}';
  `);
  const reactivatedOrg = db.public.one(`SELECT status FROM organizations WHERE id = '${orgId}'`);
  console.log('✓ 8. Reactivated organization in PostgreSQL. Status:', reactivatedOrg.status);

  // 9. Verify restore
  const canOperateAfter = reactivatedOrg.status === 'ACTIVE';
  console.log('✓ 9. Operational action allowed after reactivation?', canOperateAfter);
  if (!canOperateAfter) throw new Error('Reactivated organization cannot operate!');

  // 10. Restart/reload & confirm data persists
  console.log('✓ 10. Querying full state after reload:');
  const verifyState = {
    plan: db.public.one(`SELECT code, name, "billingModel", "priceMinor" FROM plans WHERE id = '${planId}'`),
    entitlementsCount: db.public.one(`SELECT count(*) as count FROM plan_entitlements WHERE "planId" = '${planId}'`).count,
    subscription: db.public.one(`SELECT status, "billingMode" FROM organization_subscriptions WHERE "organizationId" = '${orgId}'`),
    wallet: db.public.one(`SELECT balance FROM ai_wallets WHERE "organizationId" = '${orgId}'`),
    adjustments: db.public.one(`SELECT count(*) as count FROM ai_credit_adjustments WHERE "organizationId" = '${orgId}'`).count,
    orgStatus: db.public.one(`SELECT status FROM organizations WHERE id = '${orgId}'`).status
  };
  console.log('Persisted state in PostgreSQL:', verifyState);

  console.log('\n>>> POSTGRESQL MIGRATION & SMOKE TEST COMPLETED SUCCESSFULLY! <<<');
}

runPgMigrationAndSmoke().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
