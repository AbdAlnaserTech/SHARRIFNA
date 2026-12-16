import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "crypto";
import {
  prisma,
  getVenueMap,
  upsertVenueMap,
  createVenueSection,
  updateVenueSection,
  deleteVenueSection,
  batchGenerateSeats,
  createVenueSeat,
  deleteVenueSeat,
  syncSectionCapacity,
  createEventTable,
  getEventTables,
  assignGuestToTable,
  unassignGuestFromTable,
  createEventDraft,
  disablePhaseCTestMemoryMock,
} from "@sharrifna/database";
import {
  SECTION_CATEGORY_LABELS,
  SEAT_CATEGORY_LABELS,
  SEAT_STATUS_LABELS,
  HOLD_DURATION_MINUTES,
} from "@sharrifna/shared";

describe("Phase 2: Numbered Seating & Venue Map Engine (Unit & Integration)", () => {
  let testOrgId: string;
  let testUserId: string;
  let testEventId: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    // Ensure test user and organization exist in PostgreSQL
    const org = await prisma.organization.create({
      data: {
        name: `Test Theatre Org ${Date.now()}`,
        slug: `theatre-org-${Date.now()}`,
      },
    });
    testOrgId = org.id;

    const user = await prisma.user.create({
      data: {
        email: `theatre-director-${Date.now()}@sharrifna.test`,
        fullName: "مدير المسرح الوطني",
        passwordHash: "mock_hash",
        isVerified: true,
      },
    });
    testUserId = user.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: testOrgId,
        userId: testUserId,
        role: "OWNER",
      },
    });

    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "حفل الأوبرا والمسرح الوطني — موسم الرياض",
      slug: `opera-national-${Date.now()}`,
      eventType: "THEATRE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;
  });

  afterAll(async () => {
    // Cleanup
    try {
      if (testEventId) {
        await prisma.event.delete({ where: { id: testEventId } }).catch(() => {});
      }
      if (testOrgId) {
        await prisma.organization.delete({ where: { id: testOrgId } }).catch(() => {});
      }
      if (testUserId) {
        await prisma.user.delete({ where: { id: testUserId } }).catch(() => {});
      }
    } catch (e) {
      // ignore cleanup errors
    }
  });

  // -------------------------------------------------------------
  // 1. Venue Map Creation & Layout Types
  // -------------------------------------------------------------
  describe("1. Venue Map Setup & Layout Types", () => {
    it("creates a new venue map with default NUMBERED_SEATS layout", async () => {
      const venueMap = await upsertVenueMap(testEventId, testOrgId, {
        name: "المسرح الملكي الكبير",
        layoutType: "NUMBERED_SEATS",
        stagePosition: "NORTH",
        stageLabelAr: "خشبة المسرح الرئيسية",
        stageLabelEn: "Main Stage",
        canvasWidth: 1200,
        canvasHeight: 800,
      });

      expect(venueMap).toBeDefined();
      expect(venueMap.name).toBe("المسرح الملكي الكبير");
      expect(venueMap.layoutType).toBe("NUMBERED_SEATS");
      expect(venueMap.stagePosition).toBe("NORTH");
      expect(venueMap.stageLabelAr).toBe("خشبة المسرح الرئيسية");
      expect(venueMap.sections).toEqual([]);
    });

    it("supports switching layoutType to HYBRID for mixed conferences/theatres", async () => {
      const updated = await upsertVenueMap(testEventId, testOrgId, {
        name: "المسرح الملكي الكبير — تهيئة هجينة",
        layoutType: "HYBRID",
        stagePosition: "NORTH",
        stageLabelAr: "منصة المتحدثين الرئيسية",
        stageLabelEn: "Keynote Stage",
        canvasWidth: 1400,
        canvasHeight: 900,
      });

      expect(updated.layoutType).toBe("HYBRID");
      expect(updated.canvasWidth).toBe(1400);
    });
  });

  // -------------------------------------------------------------
  // 2. Sections Management & Categorization
  // -------------------------------------------------------------
  describe("2. Venue Section Management", () => {
    let orchestraSectionId: string;

    it("creates an ORCHESTRA section with custom color and capacity 0 initially", async () => {
      const section = await createVenueSection(testEventId, testOrgId, {
        nameAr: "المقصورة الرئيسية (Orchestra)",
        nameEn: "Main Orchestra",
        category: "ORCHESTRA",
        colorCode: "#BC9368",
        sortOrder: 1,
      });

      expect(section).toBeDefined();
      expect(section.nameAr).toBe("المقصورة الرئيسية (Orchestra)");
      expect(section.category).toBe("ORCHESTRA");
      expect(section.capacity).toBe(0);
      orchestraSectionId = section.id;
    });

    it("creates a BALCONY section for upper seating tiers", async () => {
      const balcony = await createVenueSection(testEventId, testOrgId, {
        nameAr: "الشرفة الملكية (Royal Balcony)",
        nameEn: "Royal Balcony",
        category: "BALCONY",
        colorCode: "#A68158",
        sortOrder: 2,
      });

      expect(balcony.category).toBe("BALCONY");
    });

    it("updates section metadata and color code correctly", async () => {
      const updated = await updateVenueSection(orchestraSectionId, testOrgId, {
        nameAr: "المقصورة الملكية المطورة",
        colorCode: "#C89A6A",
      });

      expect(updated.nameAr).toBe("المقصورة الملكية المطورة");
      expect(updated.colorCode).toBe("#C89A6A");
    });
  });

  // -------------------------------------------------------------
  // 3. Batch Seat Generation & ISS-03 Capacity Sync
  // -------------------------------------------------------------
  describe("3. Batch Seat Generation & ISS-03 Capacity Synchronization", () => {
    let sectionId: string;

    beforeAll(async () => {
      const section = await createVenueSection(testEventId, testOrgId, {
        nameAr: "مدرج القاعة الجنوبية",
        nameEn: "South Auditorium",
        category: "AUDITORIUM",
        colorCode: "#3B82F6",
      });
      sectionId = section.id;
    });

    it("generates 3 rows of 10 seats each (total 30 seats) and triggers ISS-03 capacity sync", async () => {
      const result = await batchGenerateSeats(testEventId, testOrgId, {
        sectionId,
        rows: [
          {
            rowLabel: "A",
            seatCount: 10,
            category: "VIP",
            startSeatIndex: 1,
          },
          {
            rowLabel: "B",
            seatCount: 10,
            category: "STANDARD",
            startSeatIndex: 1,
            accessibleSeatIndices: [1, 2], // Saudi Accessibility Code
            companionSeatIndices: [3, 4],
          },
          {
            rowLabel: "C",
            seatCount: 10,
            category: "STANDARD",
            startSeatIndex: 1,
          },
        ],
      });

      expect(result.createdCount).toBe(30);
      expect(result.sectionCapacity).toBe(30);

      // Verify that database section capacity was updated automatically (ISS-03)
      const sectionInDb = await prisma.venueSection.findUnique({
        where: { id: sectionId },
      });
      expect(sectionInDb?.capacity).toBe(30);
    });

    it("verifies accurate row labeling and seat numbering", async () => {
      const seats = await prisma.venueSeat.findMany({
        where: { sectionId },
        orderBy: [{ rowLabel: "asc" }, { seatIndex: "asc" }],
      });

      expect(seats).toHaveLength(30);

      // Check Row A (VIP)
      const rowASeats = seats.filter((s) => s.rowLabel === "A");
      expect(rowASeats).toHaveLength(10);
      expect(rowASeats[0]?.seatNumber).toBe("A-1");
      expect(rowASeats[0]?.category).toBe("VIP");

      // Check Row B (Accessible & Companion)
      const b1 = seats.find((s) => s.seatNumber === "B-1");
      const b2 = seats.find((s) => s.seatNumber === "B-2");
      const b3 = seats.find((s) => s.seatNumber === "B-3");
      const b5 = seats.find((s) => s.seatNumber === "B-5");

      expect(b1?.category).toBe("WHEELCHAIR_ACCESSIBLE");
      expect(b2?.category).toBe("WHEELCHAIR_ACCESSIBLE");
      expect(b3?.category).toBe("COMPANION");
      expect(b5?.category).toBe("STANDARD");
    });

    it("decrements capacity automatically when a seat is deleted (ISS-03)", async () => {
      const seatToDelete = await prisma.venueSeat.findFirst({
        where: { sectionId, seatNumber: "C-10" },
      });
      expect(seatToDelete).toBeDefined();

      await deleteVenueSeat(seatToDelete!.id, testOrgId);

      const sectionInDb = await prisma.venueSection.findUnique({
        where: { id: sectionId },
      });
      expect(sectionInDb?.capacity).toBe(29);
    });

    it("prevents duplicate seat creation inside the same row (Unique Constraint)", async () => {
      await expect(
        createVenueSeat(testEventId, testOrgId, {
          sectionId,
          rowLabel: "A",
          seatIndex: 1, // Duplicate index in Row A!
          seatNumber: "A-1",
        })
      ).rejects.toThrow();
    });
  });

  // -------------------------------------------------------------
  // 4. Invariant: Backward Compatibility with Wedding/Banquet Tables
  // -------------------------------------------------------------
  describe("4. Invariant Preservation: Wedding Table Seating System", () => {
    let testTableId: string;
    let testGuestId: string;

    beforeAll(async () => {
      // Create guest
      const guest = await prisma.guest.create({
        data: {
          eventId: testEventId,
          name: "الشيخ فهد بن خالد آل سعود",
          rsvpStatus: "CONFIRMED",
        },
      });
      testGuestId = guest.id;
    });

    it("creates a wedding/banquet table (EventTable) without any error", async () => {
      const table = await createEventTable({
        eventId: testEventId,
        organizationId: testOrgId,
        tableNumber: 101,
        name: "طاولة كبار الشخصيات (VIP Table 1)",
        capacity: 8,
        shape: "ROUND",
        zoneName: "صالة الحفل الملكية",
      });

      expect(table).toBeDefined();
      expect(table.tableNumber).toBe(101);
      expect(table.capacity).toBe(8);
      testTableId = table.id;
    });

    it("assigns guest to banquet table via TableSeatAssignment", async () => {
      const assignment = await assignGuestToTable(
        testEventId,
        testOrgId,
        testTableId,
        testGuestId,
        1
      );

      expect(assignment).toBeDefined();
      expect(assignment.tableId).toBe(testTableId);
      expect(assignment.guestId).toBe(testGuestId);
    });

    it("retrieves seating overview combining tables and unassigned guests", async () => {
      const overview = await getEventTables(testEventId, testOrgId);
      expect(overview.tables.length).toBeGreaterThanOrEqual(1);
      const targetTable = overview.tables.find((t) => t.id === testTableId);
      expect(targetTable).toBeDefined();
      expect(targetTable?.assignedGuests.length).toBe(1);
      expect(targetTable?.assignedGuests[0]?.guestName).toBe("الشيخ فهد بن خالد آل سعود");
    });

    it("unassigns guest from table cleanly", async () => {
      await unassignGuestFromTable(testEventId, testOrgId, testGuestId);
      const overview = await getEventTables(testEventId, testOrgId);
      const targetTable = overview.tables.find((t) => t.id === testTableId);
      expect(targetTable?.assignedGuests.length).toBe(0);
    });
  });
});
