-- Phase 8: Platform Admin, Plans, Entitlements, AI Credits Adjustments, Subscriptions & Platform Settings Migration

-- 1. Create Enums
DO $$ BEGIN
    CREATE TYPE "PlatformRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "OrganizationStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'CLOSED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PlanAudience" AS ENUM ('B2C', 'B2B');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "BillingModel" AS ENUM ('PER_EVENT', 'MONTHLY', 'YEARLY', 'CUSTOM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELLED', 'EXPIRED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "EntitlementValueType" AS ENUM ('BOOLEAN', 'INTEGER', 'STRING');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Alter existing users and organizations tables
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "platformRole" "PlatformRole";
CREATE INDEX IF NOT EXISTS "users_platformRole_idx" ON "users"("platformRole");

ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "status" "OrganizationStatus" NOT NULL DEFAULT 'ACTIVE';
CREATE INDEX IF NOT EXISTS "organizations_status_idx" ON "organizations"("status");

-- 3. Create plans table
CREATE TABLE IF NOT EXISTS "plans" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "audienceType" "PlanAudience" NOT NULL DEFAULT 'B2C',
    "billingModel" "BillingModel" NOT NULL DEFAULT 'PER_EVENT',
    "priceMinor" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'SAR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "plans_code_key" ON "plans"("code");
CREATE INDEX IF NOT EXISTS "plans_audienceType_idx" ON "plans"("audienceType");
CREATE INDEX IF NOT EXISTS "plans_isActive_idx" ON "plans"("isActive");

-- 4. Create plan_entitlements table
CREATE TABLE IF NOT EXISTS "plan_entitlements" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "valueType" "EntitlementValueType" NOT NULL DEFAULT 'BOOLEAN',
    "booleanValue" BOOLEAN,
    "integerValue" INTEGER,
    "stringValue" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_entitlements_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "plan_entitlements_planId_featureKey_key" ON "plan_entitlements"("planId", "featureKey");
CREATE INDEX IF NOT EXISTS "plan_entitlements_planId_idx" ON "plan_entitlements"("planId");
CREATE INDEX IF NOT EXISTS "plan_entitlements_featureKey_idx" ON "plan_entitlements"("featureKey");

-- 5. Create organization_subscriptions table
CREATE TABLE IF NOT EXISTS "organization_subscriptions" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3),
    "trialEndsAt" TIMESTAMP(3),
    "billingMode" "BillingModel" NOT NULL DEFAULT 'PER_EVENT',
    "externalReference" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "organization_subscriptions_organizationId_idx" ON "organization_subscriptions"("organizationId");
CREATE INDEX IF NOT EXISTS "organization_subscriptions_planId_idx" ON "organization_subscriptions"("planId");
CREATE INDEX IF NOT EXISTS "organization_subscriptions_status_idx" ON "organization_subscriptions"("status");

-- 6. Create ai_credit_adjustments table
CREATE TABLE IF NOT EXISTS "ai_credit_adjustments" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "adminUserId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "balanceBefore" INTEGER NOT NULL,
    "balanceAfter" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "reference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_credit_adjustments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_credit_adjustments_organizationId_idx" ON "ai_credit_adjustments"("organizationId");
CREATE INDEX IF NOT EXISTS "ai_credit_adjustments_adminUserId_idx" ON "ai_credit_adjustments"("adminUserId");
CREATE INDEX IF NOT EXISTS "ai_credit_adjustments_createdAt_idx" ON "ai_credit_adjustments"("createdAt");

-- 7. Create platform_settings table
CREATE TABLE IF NOT EXISTS "platform_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "platform_settings_key_key" ON "platform_settings"("key");
CREATE INDEX IF NOT EXISTS "platform_settings_key_idx" ON "platform_settings"("key");

-- 8. Add Foreign Keys
ALTER TABLE "plan_entitlements" ADD CONSTRAINT "plan_entitlements_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "organization_subscriptions" ADD CONSTRAINT "organization_subscriptions_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_subscriptions" ADD CONSTRAINT "organization_subscriptions_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ai_credit_adjustments" ADD CONSTRAINT "ai_credit_adjustments_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_credit_adjustments" ADD CONSTRAINT "ai_credit_adjustments_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
