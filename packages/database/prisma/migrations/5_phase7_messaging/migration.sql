-- Phase 7: Omnichannel Messaging + Notifications + Campaigns + Delivery Tracking Migration

-- 1. Create Enums
DO $$ BEGIN
    CREATE TYPE "MessageChannel" AS ENUM ('WHATSAPP', 'SMS', 'EMAIL', 'IN_APP');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "MessageCampaignStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'QUEUED', 'PROCESSING', 'COMPLETED', 'PARTIAL_FAILURE', 'FAILED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "MessageRecipientStatus" AS ENUM ('PENDING', 'QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'BOUNCED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "MessageTemplateCategory" AS ENUM ('INVITATION', 'RSVP_REMINDER', 'EVENT_REMINDER', 'REGISTRATION_CONFIRMATION', 'TICKET_CONFIRMATION', 'PAYMENT_CONFIRMATION', 'CHECKIN_REMINDER', 'CUSTOM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create message_templates table
CREATE TABLE IF NOT EXISTS "message_templates" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "category" "MessageTemplateCategory" NOT NULL,
    "channel" "MessageChannel" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_templates_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "message_templates_organizationId_idx" ON "message_templates"("organizationId");
CREATE INDEX IF NOT EXISTS "message_templates_category_idx" ON "message_templates"("category");
CREATE INDEX IF NOT EXISTS "message_templates_channel_idx" ON "message_templates"("channel");

-- 3. Create message_campaigns table
CREATE TABLE IF NOT EXISTS "message_campaigns" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "templateId" TEXT,
    "channel" "MessageChannel" NOT NULL,
    "title" TEXT NOT NULL,
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "targetGroupId" TEXT,
    "status" "MessageCampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledFor" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "totalRecipients" INTEGER NOT NULL DEFAULT 0,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "deliveredCount" INTEGER NOT NULL DEFAULT 0,
    "readCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_campaigns_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "message_campaigns_eventId_idx" ON "message_campaigns"("eventId");
CREATE INDEX IF NOT EXISTS "message_campaigns_status_idx" ON "message_campaigns"("status");
CREATE INDEX IF NOT EXISTS "message_campaigns_channel_idx" ON "message_campaigns"("channel");

-- 4. Create message_recipients table
CREATE TABLE IF NOT EXISTS "message_recipients" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "guestId" TEXT,
    "registrationId" TEXT,
    "ticketId" TEXT,
    "destination" TEXT NOT NULL,
    "recipientName" TEXT NOT NULL,
    "renderedSubject" TEXT,
    "renderedContent" TEXT NOT NULL,
    "status" "MessageRecipientStatus" NOT NULL DEFAULT 'PENDING',
    "providerMessageId" TEXT,
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_recipients_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "message_recipients_providerMessageId_key" ON "message_recipients"("providerMessageId");
CREATE INDEX IF NOT EXISTS "message_recipients_campaignId_idx" ON "message_recipients"("campaignId");
CREATE INDEX IF NOT EXISTS "message_recipients_status_idx" ON "message_recipients"("status");
CREATE INDEX IF NOT EXISTS "message_recipients_destination_idx" ON "message_recipients"("destination");

-- 5. Create message_delivery_events table
CREATE TABLE IF NOT EXISTS "message_delivery_events" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerEventId" TEXT NOT NULL,
    "status" "MessageRecipientStatus" NOT NULL,
    "rawPayload" JSONB,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "message_delivery_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "message_delivery_events_providerEventId_key" ON "message_delivery_events"("providerEventId");
CREATE INDEX IF NOT EXISTS "message_delivery_events_campaignId_idx" ON "message_delivery_events"("campaignId");
CREATE INDEX IF NOT EXISTS "message_delivery_events_recipientId_idx" ON "message_delivery_events"("recipientId");
CREATE INDEX IF NOT EXISTS "message_delivery_events_occurredAt_idx" ON "message_delivery_events"("occurredAt");

-- 6. Create communication_preferences table
CREATE TABLE IF NOT EXISTS "communication_preferences" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "channel" "MessageChannel" NOT NULL,
    "optedOut" BOOLEAN NOT NULL DEFAULT false,
    "optedOutAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communication_preferences_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "communication_preferences_eventId_destination_channel_key" ON "communication_preferences"("eventId", "destination", "channel");
CREATE INDEX IF NOT EXISTS "communication_preferences_destination_idx" ON "communication_preferences"("destination");

-- 7. Add Foreign Keys
ALTER TABLE "message_campaigns" ADD CONSTRAINT "message_campaigns_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "message_campaigns" ADD CONSTRAINT "message_campaigns_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "message_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "message_recipients" ADD CONSTRAINT "message_recipients_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "message_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "message_recipients" ADD CONSTRAINT "message_recipients_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "message_recipients" ADD CONSTRAINT "message_recipients_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "message_recipients" ADD CONSTRAINT "message_recipients_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "message_delivery_events" ADD CONSTRAINT "message_delivery_events_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "message_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "message_delivery_events" ADD CONSTRAINT "message_delivery_events_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "message_recipients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "communication_preferences" ADD CONSTRAINT "communication_preferences_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
