-- Phase 5 Admission, Gates, and Check-In Schema Migration

-- Drop rigid unique constraints on registrations allowing shared family/corporate contact info
DROP INDEX IF EXISTS "registrations_eventId_email_key";
DROP INDEX IF EXISTS "registrations_eventId_mobile_key";

-- Add helpful indexes on registrations
CREATE INDEX IF NOT EXISTS "registrations_eventId_email_idx" ON "registrations"("eventId", "email");
CREATE INDEX IF NOT EXISTS "registrations_eventId_mobile_idx" ON "registrations"("eventId", "mobile");

-- Create CredentialType enum
DO $$ BEGIN
    CREATE TYPE "CredentialType" AS ENUM ('TICKET', 'REGISTRATION_PASS', 'GUEST_INVITATION');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create CredentialStatus enum
DO $$ BEGIN
    CREATE TYPE "CredentialStatus" AS ENUM ('ACTIVE', 'REVOKED', 'EXPIRED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create CheckInStatus enum
DO $$ BEGIN
    CREATE TYPE "CheckInStatus" AS ENUM ('VALID_CHECKED_IN', 'REVERSED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create gates table
CREATE TABLE IF NOT EXISTS "gates" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gates_pkey" PRIMARY KEY ("id")
);

-- Create admission_credentials table
CREATE TABLE IF NOT EXISTS "admission_credentials" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "credentialType" "CredentialType" NOT NULL,
    "ticketId" TEXT,
    "registrationId" TEXT,
    "guestId" TEXT,
    "tokenHash" TEXT NOT NULL,
    "displayCode" TEXT NOT NULL,
    "status" "CredentialStatus" NOT NULL DEFAULT 'ACTIVE',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_credentials_pkey" PRIMARY KEY ("id")
);

-- Create check_ins table
CREATE TABLE IF NOT EXISTS "check_ins" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "credentialId" TEXT NOT NULL,
    "ticketId" TEXT,
    "registrationId" TEXT,
    "guestId" TEXT,
    "gateId" TEXT,
    "checkedInAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkedInByUserId" TEXT,
    "deviceId" TEXT,
    "status" "CheckInStatus" NOT NULL DEFAULT 'VALID_CHECKED_IN',
    "isReversed" BOOLEAN NOT NULL DEFAULT false,
    "reversedAt" TIMESTAMP(3),
    "reversedByUserId" TEXT,
    "reversalReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "check_ins_pkey" PRIMARY KEY ("id")
);

-- Unique constraints & indexes
CREATE UNIQUE INDEX IF NOT EXISTS "admission_credentials_ticketId_key" ON "admission_credentials"("ticketId");
CREATE UNIQUE INDEX IF NOT EXISTS "admission_credentials_registrationId_key" ON "admission_credentials"("registrationId");
CREATE UNIQUE INDEX IF NOT EXISTS "admission_credentials_guestId_key" ON "admission_credentials"("guestId");
CREATE UNIQUE INDEX IF NOT EXISTS "admission_credentials_tokenHash_key" ON "admission_credentials"("tokenHash");
CREATE UNIQUE INDEX IF NOT EXISTS "admission_credentials_displayCode_key" ON "admission_credentials"("displayCode");

CREATE INDEX IF NOT EXISTS "gates_eventId_idx" ON "gates"("eventId");
CREATE INDEX IF NOT EXISTS "admission_credentials_eventId_idx" ON "admission_credentials"("eventId");
CREATE INDEX IF NOT EXISTS "admission_credentials_tokenHash_idx" ON "admission_credentials"("tokenHash");
CREATE INDEX IF NOT EXISTS "admission_credentials_displayCode_idx" ON "admission_credentials"("displayCode");
CREATE INDEX IF NOT EXISTS "admission_credentials_status_idx" ON "admission_credentials"("status");

CREATE INDEX IF NOT EXISTS "check_ins_eventId_idx" ON "check_ins"("eventId");
CREATE INDEX IF NOT EXISTS "check_ins_credentialId_idx" ON "check_ins"("credentialId");
CREATE INDEX IF NOT EXISTS "check_ins_checkedInAt_idx" ON "check_ins"("checkedInAt");

-- Foreign key constraints
ALTER TABLE "gates" ADD CONSTRAINT "gates_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "admission_credentials" ADD CONSTRAINT "admission_credentials_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "admission_credentials" ADD CONSTRAINT "admission_credentials_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "admission_credentials" ADD CONSTRAINT "admission_credentials_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "admission_credentials" ADD CONSTRAINT "admission_credentials_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_credentialId_fkey" FOREIGN KEY ("credentialId") REFERENCES "admission_credentials"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_gateId_fkey" FOREIGN KEY ("gateId") REFERENCES "gates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
