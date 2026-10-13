-- Migration for Phase 3: Guest Management & RSVP
-- Creates Enums: RsvpStatus, AccessType
-- Creates Tables: guest_groups, guests, rsvps
-- Creates Indexes and Foreign Keys

-- CreateEnum
CREATE TYPE "RsvpStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DECLINED');

-- CreateEnum
CREATE TYPE "AccessType" AS ENUM ('VIP', 'GENERAL', 'STAFF');

-- CreateTable
CREATE TABLE "guest_groups" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guest_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guests" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "guestGroupId" TEXT,
    "name" TEXT NOT NULL,
    "mobile" TEXT,
    "email" TEXT,
    "companionsAllowed" INTEGER NOT NULL DEFAULT 0,
    "companionsConfirmed" INTEGER NOT NULL DEFAULT 0,
    "rsvpStatus" "RsvpStatus" NOT NULL DEFAULT 'PENDING',
    "accessType" "AccessType" NOT NULL DEFAULT 'GENERAL',
    "invitationTokenHash" TEXT,
    "invitationTokenCreatedAt" TIMESTAMP(3),
    "invitationTokenRevokedAt" TIMESTAMP(3),
    "notes" TEXT,
    "neverResponded" BOOLEAN NOT NULL DEFAULT true,
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rsvps" (
    "id" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "status" "RsvpStatus" NOT NULL,
    "companionsConfirmed" INTEGER NOT NULL DEFAULT 0,
    "companionNames" JSONB,
    "notes" TEXT,
    "respondedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rsvps_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "guest_groups_eventId_sortOrder_idx" ON "guest_groups"("eventId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "guests_invitationTokenHash_key" ON "guests"("invitationTokenHash");

-- CreateIndex
CREATE INDEX "guests_eventId_idx" ON "guests"("eventId");

-- CreateIndex
CREATE INDEX "guests_guestGroupId_idx" ON "guests"("guestGroupId");

-- CreateIndex
CREATE INDEX "guests_rsvpStatus_idx" ON "guests"("rsvpStatus");

-- CreateIndex
CREATE INDEX "rsvps_guestId_idx" ON "rsvps"("guestId");

-- AddForeignKey
ALTER TABLE "guest_groups" ADD CONSTRAINT "guest_groups_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guests" ADD CONSTRAINT "guests_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guests" ADD CONSTRAINT "guests_guestGroupId_fkey" FOREIGN KEY ("guestGroupId") REFERENCES "guest_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rsvps" ADD CONSTRAINT "rsvps_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
