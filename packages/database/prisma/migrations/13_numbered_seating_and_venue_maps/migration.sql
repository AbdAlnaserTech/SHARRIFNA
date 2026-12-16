-- CreateEnum
CREATE TYPE "VenueLayoutType" AS ENUM ('TABLES_ONLY', 'NUMBERED_SEATS', 'HYBRID');

-- CreateEnum
CREATE TYPE "StagePosition" AS ENUM ('NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTER');

-- CreateEnum
CREATE TYPE "SectionCategory" AS ENUM ('ORCHESTRA', 'BALCONY', 'MEZZANINE', 'BOX_TIER', 'AUDITORIUM', 'BANQUET_FLOOR', 'VIP_LOUNGE', 'GENERAL_ADMISSION');

-- CreateEnum
CREATE TYPE "SeatCategory" AS ENUM ('STANDARD', 'VIP', 'WHEELCHAIR_ACCESSIBLE', 'COMPANION', 'RESTRICTED_VIEW', 'BLOCKED_PRODUCTION');

-- CreateEnum
CREATE TYPE "SeatStatus" AS ENUM ('AVAILABLE', 'HELD', 'BOOKED', 'CHECKED_IN', 'BLOCKED');

-- CreateTable
CREATE TABLE "venue_maps" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'مخطط القاعة الرئيسي',
    "layoutType" "VenueLayoutType" NOT NULL DEFAULT 'NUMBERED_SEATS',
    "stagePosition" "StagePosition" NOT NULL DEFAULT 'NORTH',
    "stageLabelAr" TEXT NOT NULL DEFAULT 'خشبة المسرح / شاشة العرض',
    "stageLabelEn" TEXT NOT NULL DEFAULT 'Stage / Screen',
    "canvasWidth" INTEGER NOT NULL DEFAULT 1200,
    "canvasHeight" INTEGER NOT NULL DEFAULT 800,
    "canvasConfig" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "venue_maps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venue_sections" (
    "id" TEXT NOT NULL,
    "venueMapId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "category" "SectionCategory" NOT NULL DEFAULT 'ORCHESTRA',
    "colorCode" TEXT NOT NULL DEFAULT '#BC9368',
    "gateId" TEXT,
    "ticketTypeId" TEXT,
    "capacity" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "renderX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "renderY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rotation" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "curveAngle" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "venue_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venue_seats" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "rowLabel" TEXT NOT NULL,
    "seatIndex" INTEGER NOT NULL,
    "seatNumber" TEXT NOT NULL,
    "category" "SeatCategory" NOT NULL DEFAULT 'STANDARD',
    "status" "SeatStatus" NOT NULL DEFAULT 'AVAILABLE',
    "renderX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "renderY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "priceMinorOverride" INTEGER,
    "currentHoldToken" TEXT,
    "holdExpiresAt" TIMESTAMP(3),
    "holderIdentifier" TEXT,
    "ticketId" TEXT,
    "guestId" TEXT,
    "registrationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "venue_seats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "venue_maps_eventId_key" ON "venue_maps"("eventId");

-- CreateIndex
CREATE INDEX "venue_maps_eventId_idx" ON "venue_maps"("eventId");

-- CreateIndex
CREATE INDEX "venue_maps_organizationId_idx" ON "venue_maps"("organizationId");

-- CreateIndex
CREATE INDEX "venue_sections_venueMapId_idx" ON "venue_sections"("venueMapId");

-- CreateIndex
CREATE INDEX "venue_sections_eventId_idx" ON "venue_sections"("eventId");

-- CreateIndex
CREATE INDEX "venue_sections_organizationId_idx" ON "venue_sections"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "venue_seats_ticketId_key" ON "venue_seats"("ticketId");

-- CreateIndex
CREATE UNIQUE INDEX "venue_seats_guestId_key" ON "venue_seats"("guestId");

-- CreateIndex
CREATE UNIQUE INDEX "venue_seats_registrationId_key" ON "venue_seats"("registrationId");

-- CreateIndex
CREATE INDEX "venue_seats_eventId_status_idx" ON "venue_seats"("eventId", "status");

-- CreateIndex
CREATE INDEX "venue_seats_sectionId_idx" ON "venue_seats"("sectionId");

-- CreateIndex
CREATE INDEX "venue_seats_holdExpiresAt_idx" ON "venue_seats"("holdExpiresAt");

-- CreateIndex
CREATE INDEX "venue_seats_currentHoldToken_idx" ON "venue_seats"("currentHoldToken");

-- CreateIndex
CREATE INDEX "venue_seats_organizationId_idx" ON "venue_seats"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "venue_seats_sectionId_rowLabel_seatIndex_key" ON "venue_seats"("sectionId", "rowLabel", "seatIndex");

-- AddForeignKey
ALTER TABLE "venue_maps" ADD CONSTRAINT "venue_maps_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_sections" ADD CONSTRAINT "venue_sections_venueMapId_fkey" FOREIGN KEY ("venueMapId") REFERENCES "venue_maps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_sections" ADD CONSTRAINT "venue_sections_gateId_fkey" FOREIGN KEY ("gateId") REFERENCES "gates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_sections" ADD CONSTRAINT "venue_sections_ticketTypeId_fkey" FOREIGN KEY ("ticketTypeId") REFERENCES "ticket_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_seats" ADD CONSTRAINT "venue_seats_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "venue_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_seats" ADD CONSTRAINT "venue_seats_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_seats" ADD CONSTRAINT "venue_seats_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venue_seats" ADD CONSTRAINT "venue_seats_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
