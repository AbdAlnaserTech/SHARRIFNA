-- Phase 6: Interactive Invitation Engine, Templates, Event Branding, and AI Credits Migration

-- 1. Extend event_brands with styling fields
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "accentColor" TEXT DEFAULT '#D5B490';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "backgroundColor" TEXT DEFAULT '#1B1B1B';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "textColor" TEXT DEFAULT '#FFFFFF';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "headingFont" TEXT DEFAULT 'IBM Plex Sans Arabic';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "bodyFont" TEXT DEFAULT 'IBM Plex Sans Arabic';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "backgroundImageUrl" TEXT;
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "borderRadiusPreset" TEXT DEFAULT 'rounded-2xl';
ALTER TABLE "event_brands" ADD COLUMN IF NOT EXISTS "visualStyle" TEXT DEFAULT 'LUXURY_MINIMAL';

-- 2. Create Enums
DO $$ BEGIN
    CREATE TYPE "InvitationStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "AIUsageStatus" AS ENUM ('SUCCEEDED', 'FAILED', 'REFUNDED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Create invitation_templates table
CREATE TABLE IF NOT EXISTS "invitation_templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "thumbnailUrl" TEXT,
    "supportedEventTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "layoutSchema" JSONB,
    "styleSchema" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invitation_templates_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "invitation_templates_slug_key" ON "invitation_templates"("slug");
CREATE INDEX IF NOT EXISTS "invitation_templates_category_idx" ON "invitation_templates"("category");
CREATE INDEX IF NOT EXISTS "invitation_templates_isActive_idx" ON "invitation_templates"("isActive");

-- 4. Create invitations table
CREATE TABLE IF NOT EXISTS "invitations" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "templateId" TEXT,
    "status" "InvitationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "headline" TEXT,
    "subheadline" TEXT,
    "body" TEXT,
    "layoutConfig" JSONB,
    "styleConfig" JSONB,
    "sectionConfig" JSONB,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invitations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "invitations_eventId_key" ON "invitations"("eventId");
CREATE INDEX IF NOT EXISTS "invitations_eventId_idx" ON "invitations"("eventId");
CREATE INDEX IF NOT EXISTS "invitations_status_idx" ON "invitations"("status");

ALTER TABLE "invitations" ADD CONSTRAINT "invitations_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "invitation_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 5. Create ai_wallets table
CREATE TABLE IF NOT EXISTS "ai_wallets" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_wallets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ai_wallets_organizationId_key" ON "ai_wallets"("organizationId");
ALTER TABLE "ai_wallets" ADD CONSTRAINT "ai_wallets_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 6. Create ai_usages table
CREATE TABLE IF NOT EXISTS "ai_usages" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT,
    "feature" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'MOCK_GATEWAY',
    "modelAlias" TEXT NOT NULL DEFAULT 'sharrifna-creativity-v1',
    "creditsUsed" INTEGER NOT NULL,
    "estimatedCostMinor" INTEGER,
    "requestReference" TEXT NOT NULL,
    "status" "AIUsageStatus" NOT NULL DEFAULT 'SUCCEEDED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ai_usages_requestReference_key" ON "ai_usages"("requestReference");
CREATE INDEX IF NOT EXISTS "ai_usages_organizationId_idx" ON "ai_usages"("organizationId");
CREATE INDEX IF NOT EXISTS "ai_usages_eventId_idx" ON "ai_usages"("eventId");
CREATE INDEX IF NOT EXISTS "ai_usages_requestReference_idx" ON "ai_usages"("requestReference");

ALTER TABLE "ai_usages" ADD CONSTRAINT "ai_usages_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_usages" ADD CONSTRAINT "ai_usages_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE SET NULL ON UPDATE CASCADE;
