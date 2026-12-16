-- AlterEnum
ALTER TYPE "AIUsageStatus" ADD VALUE IF NOT EXISTS 'RESERVED';
ALTER TYPE "AIUsageStatus" ADD VALUE IF NOT EXISTS 'SETTLED';
ALTER TYPE "AIUsageStatus" ADD VALUE IF NOT EXISTS 'RELEASED';

-- AlterTable
ALTER TABLE "admission_credentials" ADD COLUMN IF NOT EXISTS "authenticationTag" TEXT,
ADD COLUMN IF NOT EXISTS "encryptedToken" TEXT,
ADD COLUMN IF NOT EXISTS "encryptionKeyVersion" TEXT DEFAULT 'v1',
ADD COLUMN IF NOT EXISTS "encryptionNonce" TEXT;

-- AlterTable
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "publishedSnapshot" JSONB;

-- CreateTable
CREATE TABLE IF NOT EXISTS "saved_segments" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "filters" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_segments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "eventId" TEXT,
    "userId" TEXT,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "messageAr" TEXT NOT NULL,
    "messageEn" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "saved_segments_eventId_idx" ON "saved_segments"("eventId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_organizationId_idx" ON "notifications"("organizationId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_eventId_idx" ON "notifications"("eventId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_isRead_idx" ON "notifications"("isRead");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "message_recipients_providerMessageId_idx" ON "message_recipients"("providerMessageId");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "saved_segments" ADD CONSTRAINT "saved_segments_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
