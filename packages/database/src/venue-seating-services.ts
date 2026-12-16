import crypto from "crypto";
import { prisma } from "./index";
import {
  type VenueLayoutType,
  type StagePosition,
  type SectionCategory,
  type SeatCategory,
  type SeatStatus,
  type UpsertVenueMapInput,
  type CreateVenueSectionInput,
  type UpdateVenueSectionInput,
  type BatchGenerateSeatsInput,
  type CreateVenueSeatInput,
  type UpdateVenueSeatInput,
  type HoldSeatsInput,
  type ReleaseSeatsHoldInput,
  type ConfirmSeatBookingInput,
  type VenueMapOverview,
  type VenueMapDetails,
  type VenueMapStats,
  type VenueSectionItem,
  type VenueSeatItem,
  type GateSeatAdmissionInfo,
  HOLD_DURATION_MINUTES,
  resolveEffectiveSeatStatus,
  isSeatEffectivelyAvailable,
} from "@sharrifna/shared";

// =========================================================================
// ERROR TYPES
// =========================================================================

export class SeatingConflictError extends Error {
  public readonly statusCode = 409;
  public readonly code = "SEAT_ALREADY_RESERVED";
  constructor(message: string) {
    super(message);
    this.name = "SeatingConflictError";
  }
}

export class SeatingNotFoundError extends Error {
  public readonly statusCode = 404;
  public readonly code = "NOT_FOUND";
  constructor(message: string) {
    super(message);
    this.name = "SeatingNotFoundError";
  }
}

export class SeatingValidationError extends Error {
  public readonly statusCode = 400;
  public readonly code = "INVALID_REQUEST";
  constructor(message: string) {
    super(message);
    this.name = "SeatingValidationError";
  }
}

// =========================================================================
// 1. SECTION CAPACITY SYNCHRONIZATION (ISS-03)
// =========================================================================

/**
 * ISS-03 Resolution:
 * Automatically computes and persists section.capacity matching the actual seat count.
 */
export async function syncSectionCapacity(sectionId: string, tx: any = prisma): Promise<number> {
  const count = await tx.venueSeat.count({
    where: { sectionId },
  });
  await tx.venueSection.update({
    where: { id: sectionId },
    data: { capacity: count },
  });
  return count;
}

// =========================================================================
// 2. VENUE MAP CRUD & OVERVIEW
// =========================================================================

export async function getVenueMap(eventId: string, organizationId?: string): Promise<VenueMapOverview | null> {
  const whereClause: any = { eventId };
  if (organizationId) {
    whereClause.organizationId = organizationId;
  }

  const venueMap = await prisma.venueMap.findFirst({
    where: whereClause,
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
        include: {
          gate: { select: { id: true, name: true } },
          ticketType: { select: { id: true, name: true } },
          seats: {
            orderBy: [{ rowLabel: "asc" }, { seatIndex: "asc" }],
          },
        },
      },
    },
  });

  if (!venueMap) return null;

  let totalCapacity = 0;
  let availableCount = 0;
  let heldCount = 0;
  let bookedCount = 0;
  let checkedInCount = 0;
  let blockedCount = 0;
  let vipCount = 0;
  let accessibleCount = 0;

  const now = new Date();

  const formattedSections: VenueSectionItem[] = venueMap.sections.map((section) => {
    const formattedSeats: VenueSeatItem[] = section.seats.map((seat) => {
      totalCapacity++;
      if (seat.category === "VIP") vipCount++;
      if (seat.category === "WHEELCHAIR_ACCESSIBLE" || seat.category === "COMPANION") accessibleCount++;

      // Effective state calculation (ISS-02)
      const effectiveStatus = resolveEffectiveSeatStatus(seat);

      if (effectiveStatus === "AVAILABLE") availableCount++;
      else if (effectiveStatus === "HELD") heldCount++;
      else if (effectiveStatus === "BOOKED") bookedCount++;
      else if (effectiveStatus === "CHECKED_IN") checkedInCount++;
      else if (effectiveStatus === "BLOCKED") blockedCount++;

      return {
        id: seat.id,
        sectionId: seat.sectionId,
        eventId: seat.eventId,
        organizationId: seat.organizationId,
        rowLabel: seat.rowLabel,
        seatIndex: seat.seatIndex,
        seatNumber: seat.seatNumber,
        category: seat.category as SeatCategory,
        status: effectiveStatus,
        renderX: seat.renderX,
        renderY: seat.renderY,
        priceMinorOverride: seat.priceMinorOverride,
        holdExpiresAt: seat.holdExpiresAt?.toISOString() ?? null,
        holderIdentifier: seat.holderIdentifier,
        ticketId: seat.ticketId,
        guestId: seat.guestId,
        registrationId: seat.registrationId,
        createdAt: seat.createdAt.toISOString(),
        updatedAt: seat.updatedAt.toISOString(),
      };
    });

    return {
      id: section.id,
      venueMapId: section.venueMapId,
      eventId: section.eventId,
      organizationId: section.organizationId,
      nameAr: section.nameAr,
      nameEn: section.nameEn,
      category: section.category as SectionCategory,
      colorCode: section.colorCode,
      gateId: section.gateId,
      gateName: section.gate?.name ?? null,
      ticketTypeId: section.ticketTypeId,
      ticketTypeName: section.ticketType?.name ?? null,
      capacity: section.capacity,
      sortOrder: section.sortOrder,
      renderX: section.renderX,
      renderY: section.renderY,
      rotation: section.rotation,
      curveAngle: section.curveAngle,
      seats: formattedSeats,
      createdAt: section.createdAt.toISOString(),
      updatedAt: section.updatedAt.toISOString(),
    };
  });

  const stats: VenueMapStats = {
    totalCapacity,
    availableCount,
    heldCount,
    bookedCount,
    checkedInCount,
    blockedCount,
    vipCount,
    accessibleCount,
  };

  const formattedMap: VenueMapDetails = {
    id: venueMap.id,
    eventId: venueMap.eventId,
    organizationId: venueMap.organizationId,
    name: venueMap.name,
    layoutType: venueMap.layoutType as VenueLayoutType,
    stagePosition: venueMap.stagePosition as StagePosition,
    stageLabelAr: venueMap.stageLabelAr,
    stageLabelEn: venueMap.stageLabelEn,
    canvasWidth: venueMap.canvasWidth,
    canvasHeight: venueMap.canvasHeight,
    canvasConfig: venueMap.canvasConfig as Record<string, any> | null,
    sections: formattedSections,
    createdAt: venueMap.createdAt.toISOString(),
    updatedAt: venueMap.updatedAt.toISOString(),
  };

  return { venueMap: formattedMap, stats };
}

export async function upsertVenueMap(
  eventId: string,
  organizationId: string,
  input: UpsertVenueMapInput
): Promise<VenueMapDetails> {
  const existingEvent = await prisma.event.findFirst({
    where: { id: eventId, organizationId },
    select: { id: true },
  });

  if (!existingEvent) {
    throw new SeatingNotFoundError(`Event not found or access denied`);
  }

  const venueMap = await prisma.venueMap.upsert({
    where: { eventId },
    create: {
      eventId,
      organizationId,
      name: input.name,
      layoutType: input.layoutType,
      stagePosition: input.stagePosition,
      stageLabelAr: input.stageLabelAr,
      stageLabelEn: input.stageLabelEn,
      canvasWidth: input.canvasWidth,
      canvasHeight: input.canvasHeight,
      canvasConfig: input.canvasConfig ?? undefined,
    },
    update: {
      name: input.name,
      layoutType: input.layoutType,
      stagePosition: input.stagePosition,
      stageLabelAr: input.stageLabelAr,
      stageLabelEn: input.stageLabelEn,
      canvasWidth: input.canvasWidth,
      canvasHeight: input.canvasHeight,
      canvasConfig: input.canvasConfig ?? undefined,
    },
    include: {
      sections: {
        include: {
          gate: { select: { id: true, name: true } },
          ticketType: { select: { id: true, name: true } },
          seats: true,
        },
      },
    },
  });

  const overview = await getVenueMap(eventId, organizationId);
  return overview!.venueMap;
}

// =========================================================================
// 3. VENUE SECTIONS CRUD
// =========================================================================

export async function createVenueSection(
  eventId: string,
  organizationId: string,
  input: CreateVenueSectionInput
): Promise<VenueSectionItem> {
  // Ensure venue map exists
  let venueMap = await prisma.venueMap.findUnique({
    where: { eventId },
  });

  if (!venueMap) {
    venueMap = await prisma.venueMap.create({
      data: {
        eventId,
        organizationId,
        name: "مخطط القاعة الرئيسي",
        layoutType: "NUMBERED_SEATS",
      },
    });
  }

  const section = await prisma.venueSection.create({
    data: {
      venueMapId: venueMap.id,
      eventId,
      organizationId,
      nameAr: input.nameAr,
      nameEn: input.nameEn,
      category: input.category,
      colorCode: input.colorCode,
      gateId: input.gateId,
      ticketTypeId: input.ticketTypeId,
      sortOrder: input.sortOrder ?? 0,
      renderX: input.renderX ?? 0,
      renderY: input.renderY ?? 0,
      rotation: input.rotation ?? 0,
      curveAngle: input.curveAngle ?? 0,
    },
    include: {
      gate: { select: { id: true, name: true } },
      ticketType: { select: { id: true, name: true } },
    },
  });

  return {
    id: section.id,
    venueMapId: section.venueMapId,
    eventId: section.eventId,
    organizationId: section.organizationId,
    nameAr: section.nameAr,
    nameEn: section.nameEn,
    category: section.category as SectionCategory,
    colorCode: section.colorCode,
    gateId: section.gateId,
    gateName: section.gate?.name ?? null,
    ticketTypeId: section.ticketTypeId,
    ticketTypeName: section.ticketType?.name ?? null,
    capacity: 0,
    sortOrder: section.sortOrder,
    renderX: section.renderX,
    renderY: section.renderY,
    rotation: section.rotation,
    curveAngle: section.curveAngle,
    seats: [],
    createdAt: section.createdAt.toISOString(),
    updatedAt: section.updatedAt.toISOString(),
  };
}

export async function updateVenueSection(
  sectionId: string,
  organizationId: string,
  input: UpdateVenueSectionInput
): Promise<VenueSectionItem> {
  const existing = await prisma.venueSection.findFirst({
    where: { id: sectionId, organizationId },
    include: { gate: true, ticketType: true },
  });

  if (!existing) {
    throw new SeatingNotFoundError(`Section not found`);
  }

  const updated = await prisma.venueSection.update({
    where: { id: sectionId },
    data: {
      nameAr: input.nameAr ?? undefined,
      nameEn: input.nameEn ?? undefined,
      category: input.category ?? undefined,
      colorCode: input.colorCode ?? undefined,
      gateId: input.gateId !== undefined ? input.gateId : undefined,
      ticketTypeId: input.ticketTypeId !== undefined ? input.ticketTypeId : undefined,
      sortOrder: input.sortOrder ?? undefined,
      renderX: input.renderX ?? undefined,
      renderY: input.renderY ?? undefined,
      rotation: input.rotation ?? undefined,
      curveAngle: input.curveAngle ?? undefined,
    },
    include: {
      gate: { select: { id: true, name: true } },
      ticketType: { select: { id: true, name: true } },
    },
  });

  return {
    id: updated.id,
    venueMapId: updated.venueMapId,
    eventId: updated.eventId,
    organizationId: updated.organizationId,
    nameAr: updated.nameAr,
    nameEn: updated.nameEn,
    category: updated.category as SectionCategory,
    colorCode: updated.colorCode,
    gateId: updated.gateId,
    gateName: updated.gate?.name ?? null,
    ticketTypeId: updated.ticketTypeId,
    ticketTypeName: updated.ticketType?.name ?? null,
    capacity: updated.capacity,
    sortOrder: updated.sortOrder,
    renderX: updated.renderX,
    renderY: updated.renderY,
    rotation: updated.rotation,
    curveAngle: updated.curveAngle,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function deleteVenueSection(sectionId: string, organizationId: string): Promise<boolean> {
  const existing = await prisma.venueSection.findFirst({
    where: { id: sectionId, organizationId },
  });
  if (!existing) {
    throw new SeatingNotFoundError(`Section not found`);
  }
  await prisma.venueSection.delete({
    where: { id: sectionId },
  });
  return true;
}

// =========================================================================
// 4. BATCH SEAT GENERATION & MANAGEMENT
// =========================================================================

export async function batchGenerateSeats(
  eventId: string,
  organizationId: string,
  input: BatchGenerateSeatsInput
): Promise<{ createdCount: number; sectionCapacity: number }> {
  const section = await prisma.venueSection.findFirst({
    where: { id: input.sectionId, organizationId, eventId },
  });

  if (!section) {
    throw new SeatingNotFoundError(`Section not found for this event`);
  }

  const seatsToCreate: any[] = [];

  for (let rIdx = 0; rIdx < input.rows.length; rIdx++) {
    const rowSpec = input.rows[rIdx]!;
    const startIndex = rowSpec.startSeatIndex ?? 1;

    for (let sIdx = 0; sIdx < rowSpec.seatCount; sIdx++) {
      const currentSeatIndex = startIndex + sIdx;
      const seatNumber = `${rowSpec.rowLabel}-${currentSeatIndex}`;

      let seatCategory: SeatCategory = rowSpec.category ?? "STANDARD";
      if (rowSpec.accessibleSeatIndices?.includes(currentSeatIndex)) {
        seatCategory = "WHEELCHAIR_ACCESSIBLE";
      } else if (rowSpec.companionSeatIndices?.includes(currentSeatIndex)) {
        seatCategory = "COMPANION";
      }

      seatsToCreate.push({
        sectionId: section.id,
        eventId,
        organizationId,
        rowLabel: rowSpec.rowLabel,
        seatIndex: currentSeatIndex,
        seatNumber,
        category: seatCategory,
        status: "AVAILABLE",
        renderX: sIdx * 35 + section.renderX,
        renderY: rIdx * 40 + section.renderY,
        priceMinorOverride: rowSpec.priceMinorOverride ?? null,
      });
    }
  }

  // Transactionally insert and synchronize capacity (ISS-03)
  const result = await prisma.$transaction(async (tx) => {
    // Delete existing seats in this section with same rowLabels to avoid duplicate conflicts
    const rowLabels = input.rows.map((r) => r.rowLabel);
    await tx.venueSeat.deleteMany({
      where: {
        sectionId: section.id,
        rowLabel: { in: rowLabels },
      },
    });

    await tx.venueSeat.createMany({
      data: seatsToCreate,
      skipDuplicates: true,
    });

    // ISS-03: Synchronize capacity immediately
    const totalCapacity = await syncSectionCapacity(section.id, tx);
    return { createdCount: seatsToCreate.length, sectionCapacity: totalCapacity };
  });

  return result;
}

export async function createVenueSeat(
  eventId: string,
  organizationId: string,
  input: CreateVenueSeatInput
): Promise<VenueSeatItem> {
  const section = await prisma.venueSection.findFirst({
    where: { id: input.sectionId, organizationId, eventId },
  });

  if (!section) {
    throw new SeatingNotFoundError(`Section not found`);
  }

  const seat = await prisma.$transaction(async (tx) => {
    const created = await tx.venueSeat.create({
      data: {
        sectionId: section.id,
        eventId,
        organizationId,
        rowLabel: input.rowLabel,
        seatIndex: input.seatIndex,
        seatNumber: input.seatNumber,
        category: input.category,
        status: input.status,
        renderX: input.renderX ?? 0,
        renderY: input.renderY ?? 0,
        priceMinorOverride: input.priceMinorOverride ?? null,
      },
    });

    // ISS-03: Update capacity
    await syncSectionCapacity(section.id, tx);
    return created;
  });

  return {
    id: seat.id,
    sectionId: seat.sectionId,
    eventId: seat.eventId,
    organizationId: seat.organizationId,
    rowLabel: seat.rowLabel,
    seatIndex: seat.seatIndex,
    seatNumber: seat.seatNumber,
    category: seat.category as SeatCategory,
    status: seat.status as SeatStatus,
    renderX: seat.renderX,
    renderY: seat.renderY,
    priceMinorOverride: seat.priceMinorOverride,
    createdAt: seat.createdAt.toISOString(),
    updatedAt: seat.updatedAt.toISOString(),
  };
}

export async function deleteVenueSeat(seatId: string, organizationId: string): Promise<boolean> {
  const existing = await prisma.venueSeat.findFirst({
    where: { id: seatId, organizationId },
    select: { id: true, sectionId: true },
  });

  if (!existing) {
    throw new SeatingNotFoundError(`Seat not found`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.venueSeat.delete({ where: { id: seatId } });
    await syncSectionCapacity(existing.sectionId, tx); // ISS-03
  });

  return true;
}

// =========================================================================
// 5. PUBLIC SEAT MAP (ISS-02 RESOLUTION)
// =========================================================================

export async function getPublicSeatMap(slug: string): Promise<{
  event: { id: string; name: string; slug: string };
  venueMap: VenueMapDetails | null;
  pricingBySection: Record<string, number | null>;
}> {
  const event = await prisma.event.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, organizationId: true },
  });

  if (!event) {
    throw new SeatingNotFoundError(`Event not found`);
  }

  const overview = await getVenueMap(event.id);
  if (!overview) {
    return {
      event,
      venueMap: null,
      pricingBySection: {},
    };
  }

  // ISS-02 Resolution:
  // For the public view, any seat with an expired hold MUST be visibly AVAILABLE,
  // and sensitive session holder identifiers must be removed for attendee privacy.
  const publicSections = overview.venueMap.sections.map((section) => ({
    ...section,
    seats: section.seats?.map((seat) => ({
      ...seat,
      status: resolveEffectiveSeatStatus(seat),
      holderIdentifier: null, // Privacy masking
      ticketId: null,
      guestId: null,
      registrationId: null,
    })),
  }));

  const pricingBySection: Record<string, number | null> = {};
  for (const s of overview.venueMap.sections) {
    pricingBySection[s.id] = null;
  }

  return {
    event,
    venueMap: {
      ...overview.venueMap,
      sections: publicSections,
    },
    pricingBySection,
  };
}

// =========================================================================
// 6. MANDATORY CONCURRENCY ENGINE & HOLD PROTOCOL (ISS-01 & ISS-02)
// =========================================================================

export interface HoldSeatsOutput {
  success: boolean;
  holdToken: string;
  holdExpiresAt: string;
  heldSeats: Array<{
    id: string;
    seatNumber: string;
    rowLabel: string;
    sectionNameAr: string;
    category: SeatCategory;
  }>;
}

/**
 * ISS-01 & ISS-02 Implementation:
 * Deterministic seat-lock ordering via PostgreSQL FOR UPDATE
 * to eliminate deadlock risks and guarantee single-buyer reservation.
 */
export async function holdSeats(eventId: string, input: HoldSeatsInput): Promise<HoldSeatsOutput> {
  if (!input.seatIds || input.seatIds.length === 0) {
    throw new SeatingValidationError("At least one seat must be selected");
  }

  // ISS-01: Deterministic lexicographical sorting of seat IDs to prevent deadlocks
  const sortedSeatIds = Array.from(new Set(input.seatIds)).sort();
  const ttlMinutes = input.ttlMinutes ?? HOLD_DURATION_MINUTES;
  const holdExpiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  const holdToken = crypto.randomBytes(24).toString("hex");

  const result = await prisma.$transaction(
    async (tx) => {
      // 1. Acquire row-level locks on the selected seats in deterministic sorted order
      // Using PostgreSQL SELECT ... FOR UPDATE
      const lockedSeats: any[] = await tx.$queryRaw`
        SELECT 
          s.id, 
          s."sectionId", 
          s."rowLabel", 
          s."seatNumber", 
          s.category, 
          s.status, 
          s."holdExpiresAt", 
          s."holderIdentifier",
          sec."nameAr" as "sectionNameAr"
        FROM venue_seats s
        INNER JOIN venue_sections sec ON s."sectionId" = sec.id
        WHERE s.id = ANY(${sortedSeatIds}::text[]) 
          AND s."eventId" = ${eventId}
        ORDER BY s.id ASC
        FOR UPDATE;
      `;

      if (lockedSeats.length !== sortedSeatIds.length) {
        throw new SeatingNotFoundError("One or more selected seats could not be found");
      }

      const now = new Date();

      // 2. ISS-02: Verify that each seat is genuinely available (or hold has expired)
      for (const seat of lockedSeats) {
        const isEffectivelyAvailable =
          seat.status === "AVAILABLE" ||
          (seat.status === "HELD" && seat.holdExpiresAt && new Date(seat.holdExpiresAt) <= now) ||
          (seat.status === "HELD" && seat.holderIdentifier === input.holderIdentifier);

        if (!isEffectivelyAvailable) {
          throw new SeatingConflictError(
            `المقعد ${seat.seatNumber} (${seat.sectionNameAr}) غير متاح حالياً أو تم حجزه بواسطة عميل آخر.`
          );
        }
      }

      // 3. Atomically update all seats to HELD with holdToken and TTL
      await tx.venueSeat.updateMany({
        where: { id: { in: sortedSeatIds } },
        data: {
          status: "HELD",
          currentHoldToken: holdToken,
          holdExpiresAt,
          holderIdentifier: input.holderIdentifier,
        },
      });

      return lockedSeats.map((s) => ({
        id: s.id,
        seatNumber: s.seatNumber,
        rowLabel: s.rowLabel,
        sectionNameAr: s.sectionNameAr,
        category: s.category as SeatCategory,
      }));
    },
    {
      isolationLevel: "ReadCommitted", // FOR UPDATE guarantees row-level concurrency isolation
      timeout: 10000,
    }
  );

  return {
    success: true,
    holdToken,
    holdExpiresAt: holdExpiresAt.toISOString(),
    heldSeats: result,
  };
}

export async function releaseSeatsHold(eventId: string, input: ReleaseSeatsHoldInput): Promise<boolean> {
  const sortedSeatIds = Array.from(new Set(input.seatIds)).sort();

  await prisma.venueSeat.updateMany({
    where: {
      id: { in: sortedSeatIds },
      eventId,
      currentHoldToken: input.holdToken,
      status: "HELD",
    },
    data: {
      status: "AVAILABLE",
      currentHoldToken: null,
      holdExpiresAt: null,
      holderIdentifier: null,
    },
  });

  return true;
}

export async function confirmSeatBooking(eventId: string, input: ConfirmSeatBookingInput): Promise<boolean> {
  const sortedSeatIds = Array.from(new Set(input.seatIds)).sort();

  await prisma.$transaction(async (tx) => {
    // Lock seats in order
    const lockedSeats: any[] = await tx.$queryRaw`
      SELECT id, status, "currentHoldToken", "ticketId", "guestId", "registrationId"
      FROM venue_seats
      WHERE id = ANY(${sortedSeatIds}::text[]) AND "eventId" = ${eventId}
      ORDER BY id ASC
      FOR UPDATE;
    `;

    if (lockedSeats.length !== sortedSeatIds.length) {
      throw new SeatingNotFoundError("One or more seats not found");
    }

    // Idempotency check:
    // If all seats are already booked with the given ticket/guest/registration, return true
    const alreadyBooked = lockedSeats.every((seat) => {
      if (input.ticketId && seat.ticketId === input.ticketId) return true;
      if (input.guestId && seat.guestId === input.guestId) return true;
      if (input.registrationId && seat.registrationId === input.registrationId) return true;
      return false;
    });

    if (alreadyBooked) {
      return true;
    }

    // Verify hold token matches
    for (const seat of lockedSeats) {
      if (seat.status === "BOOKED") {
        throw new SeatingConflictError(`المقعد محجوز مسبقاً`);
      }
      if (seat.currentHoldToken !== input.holdToken) {
        throw new SeatingConflictError(`انتهت صلاحية جلسة الحجز أو الرمز غير صالح`);
      }
    }

    // Commit booking
    for (const seat of lockedSeats) {
      await tx.venueSeat.update({
        where: { id: seat.id },
        data: {
          status: "BOOKED",
          currentHoldToken: null,
          holdExpiresAt: null,
          holderIdentifier: null,
          ticketId: input.ticketId ?? null,
          guestId: input.guestId ?? null,
          registrationId: input.registrationId ?? null,
        },
      });
    }

    return true;
  });

  return true;
}

// =========================================================================
// 7. QR GATE ADMISSION INTEGRATION
// =========================================================================

/**
 * Resolves seat information for an admitted attendee and checks gate matching.
 */
export async function getSeatAdmissionInfoForCredential(params: {
  ticketId?: string | null;
  guestId?: string | null;
  registrationId?: string | null;
  gateId?: string | null;
}): Promise<GateSeatAdmissionInfo | null> {
  const { ticketId, guestId, registrationId, gateId } = params;

  if (!ticketId && !guestId && !registrationId) return null;

  const whereClause: any = {};
  if (ticketId) whereClause.ticketId = ticketId;
  else if (guestId) whereClause.guestId = guestId;
  else if (registrationId) whereClause.registrationId = registrationId;

  const seat = await prisma.venueSeat.findFirst({
    where: whereClause,
    include: {
      section: {
        include: {
          gate: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!seat) return null;

  const assignedGateId = seat.section.gateId ?? null;
  const assignedGateName = seat.section.gate?.name ?? null;

  // Gate matching logic:
  // If section has a specific gate configured, verify that scanned gateId matches it.
  const isGateMatched = !assignedGateId || (gateId ? assignedGateId === gateId : true);

  // If attendee checked in, update seat status to CHECKED_IN
  if (seat.status !== "CHECKED_IN") {
    await prisma.venueSeat.update({
      where: { id: seat.id },
      data: { status: "CHECKED_IN" },
    });
  }

  return {
    sectionNameAr: seat.section.nameAr,
    sectionNameEn: seat.section.nameEn,
    rowLabel: seat.rowLabel,
    seatNumber: seat.seatNumber,
    seatCategory: seat.category as SeatCategory,
    assignedGateName,
    assignedGateId,
    isGateMatched,
  };
}
/**
 * ISS-02 Resolution:
 * Explicit vacuum/cleanup of expired holds.
 * Transitions seats whose holdExpiresAt <= now back to AVAILABLE.
 */
export async function cleanExpiredSeatHolds(eventId?: string): Promise<number> {
  const now = new Date();
  const whereClause: any = {
    status: "HELD",
    holdExpiresAt: { lte: now },
  };
  if (eventId) {
    whereClause.eventId = eventId;
  }
  const result = await prisma.venueSeat.updateMany({
    where: whereClause,
    data: {
      status: "AVAILABLE",
      currentHoldToken: null,
      holdExpiresAt: null,
      holderIdentifier: null,
    },
  });
  return result.count;
}

