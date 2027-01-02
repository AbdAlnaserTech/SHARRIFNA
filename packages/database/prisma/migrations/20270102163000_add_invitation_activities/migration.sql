-- Additive, idempotent migration for INVAILIX unified cross-guest interactive activities.
-- Safe for existing production and preview databases; does not alter or remove existing rows.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'InvitationActivityStatus') THEN
    CREATE TYPE "InvitationActivityStatus" AS ENUM ('PENDING', 'APPROVED', 'HIDDEN', 'CANCELLED');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "invitation_activities" (
  "id"            TEXT NOT NULL,
  "eventId"       TEXT NOT NULL,
  "invitationId"  TEXT NOT NULL,
  "guestId"       TEXT,
  "moduleKey"     TEXT NOT NULL,
  "uniqueSlotKey" TEXT,
  "authorName"    TEXT,
  "status"        "InvitationActivityStatus" NOT NULL DEFAULT 'APPROVED',
  "payloadJson"   JSONB NOT NULL,
  "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "invitation_activities_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "invitation_activities_eventId_fkey"
    FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "invitation_activities_invitationId_fkey"
    FOREIGN KEY ("invitationId") REFERENCES "invitations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "invitation_activities_guestId_fkey"
    FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "invitation_activities_invitationId_moduleKey_uniqueSlotKey_key"
  ON "invitation_activities"("invitationId", "moduleKey", "uniqueSlotKey");

CREATE INDEX IF NOT EXISTS "invitation_activities_invitationId_moduleKey_status_idx"
  ON "invitation_activities"("invitationId", "moduleKey", "status");

CREATE INDEX IF NOT EXISTS "invitation_activities_eventId_moduleKey_idx"
  ON "invitation_activities"("eventId", "moduleKey");

CREATE INDEX IF NOT EXISTS "invitation_activities_guestId_idx"
  ON "invitation_activities"("guestId");
