import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  SECTOR_PROFILE_IDS,
  SECTOR_PROFILES,
  EVENT_TYPE_TO_SECTOR,
  getSectorProfileByEventType,
  getAllSectorProfiles,
  getModulesForEventType,
  validateEventSectorInvariants,
  switchEventSectorProfile,
  WORKSPACE_MODULE_IDS,
} from "@sharrifna/shared";
import {
  prisma,
  checkDatabaseConnection,
  createEventDraft,
  updateEventDraft,
  getEventById,
  disablePhaseCTestMemoryMock,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";

describe("Phase 1: Sector Profile Engine & Dynamic Module Adaptation", () => {
  // -------------------------------------------------------------
  // 1. Sector Profile Definitions & Completeness
  // -------------------------------------------------------------
  describe("1. Sector Profile Definitions & Completeness", () => {
    it("defines exactly the 7 stakeholder-approved sectors", () => {
      expect(SECTOR_PROFILE_IDS).toHaveLength(7);
      expect(SECTOR_PROFILE_IDS).toEqual([
        "PRIVATE_SOCIAL",
        "CORPORATE",
        "CONFERENCES_EXPOS",
        "TOURISM_HOSPITALITY",
        "FESTIVALS_ENTERTAINMENT",
        "CINEMA_EVENTS",
        "THEATRE_PERFORMING_ARTS",
      ]);
    });

    it("ensures every sector has complete Arabic and English metadata", () => {
      const profiles = getAllSectorProfiles();
      expect(profiles).toHaveLength(7);

      for (const profile of profiles) {
        expect(profile.id).toBeDefined();
        expect(profile.nameAr).toBeTruthy();
        expect(profile.nameEn).toBeTruthy();
        expect(profile.badgeAr).toBeTruthy();
        expect(profile.badgeEn).toBeTruthy();
        expect(profile.descriptionAr).toBeTruthy();
        expect(profile.descriptionEn).toBeTruthy();
        expect(profile.defaultEventType).toBeTruthy();
        expect(profile.defaultAccessModel).toBeTruthy();
        expect(profile.supportedAccessModels.length).toBeGreaterThan(0);
        expect(profile.primaryModules.length).toBeGreaterThan(0);
        expect(profile.optionalModules.length).toBeGreaterThan(0);
      }
    });

    it("verifies explicit scope boundaries on Tourism and Cinema sectors", () => {
      const tourism = SECTOR_PROFILES.TOURISM_HOSPITALITY;
      expect(tourism.features.scopeNoticeAr).toContain("لا تشمل حجز غرف الفنادق أو تذاكر الطيران");
      expect(tourism.features.scopeNoticeEn).toContain("does not handle hotel room or flight bookings");

      const cinema = SECTOR_PROFILES.CINEMA_EVENTS;
      expect(cinema.features.scopeNoticeAr).toContain("وليس منفذاً لبيع تذاكر دور السينما اليومية");
      expect(cinema.features.scopeNoticeEn).toContain("not daily consumer cinema box-office ticketing");

      const theatre = SECTOR_PROFILES.THEATRE_PERFORMING_ARTS;
      expect(theatre.features.scopeNoticeAr).toContain("للمسارح والعروض الثقافية");
      expect(theatre.features.scopeNoticeEn).toContain("theatrical, musical, and cultural");
    });
  });

  // -------------------------------------------------------------
  // 2. EventType to Sector Mapping & Fallbacks
  // -------------------------------------------------------------
  describe("2. EventType to Sector Canonical Resolution", () => {
    it("maps all Private & Social celebration types to PRIVATE_SOCIAL", () => {
      const types = ["WEDDING", "ENGAGEMENT", "BIRTHDAY", "GRADUATION", "PRIVATE", "NEWBORN"];
      for (const t of types) {
        const profile = getSectorProfileByEventType(t);
        expect(profile.id).toBe("PRIVATE_SOCIAL");
        expect(profile.nameAr).toBe("الأفراد والمناسبات الخاصة");
      }
    });

    it("maps all Corporate types to CORPORATE", () => {
      const types = ["CORPORATE", "PRODUCT_LAUNCH", "WORKSHOP"];
      for (const t of types) {
        const profile = getSectorProfileByEventType(t);
        expect(profile.id).toBe("CORPORATE");
        expect(profile.nameAr).toBe("فعاليات الشركات والمؤسسات");
      }
    });

    it("maps Conference and Exhibition types to CONFERENCES_EXPOS", () => {
      expect(getSectorProfileByEventType("CONFERENCE").id).toBe("CONFERENCES_EXPOS");
      expect(getSectorProfileByEventType("EXHIBITION").id).toBe("CONFERENCES_EXPOS");
    });

    it("maps Tourism and Hospitality to TOURISM_HOSPITALITY", () => {
      expect(getSectorProfileByEventType("TOURISM").id).toBe("TOURISM_HOSPITALITY");
      expect(getSectorProfileByEventType("HOSPITALITY").id).toBe("TOURISM_HOSPITALITY");
    });

    it("maps Festival and Entertainment to FESTIVALS_ENTERTAINMENT", () => {
      expect(getSectorProfileByEventType("FESTIVAL").id).toBe("FESTIVALS_ENTERTAINMENT");
      expect(getSectorProfileByEventType("ENTERTAINMENT").id).toBe("FESTIVALS_ENTERTAINMENT");
    });

    it("maps Cinema to CINEMA_EVENTS", () => {
      expect(getSectorProfileByEventType("CINEMA").id).toBe("CINEMA_EVENTS");
    });

    it("maps Theatre and Performing Arts to THEATRE_PERFORMING_ARTS", () => {
      expect(getSectorProfileByEventType("THEATRE").id).toBe("THEATRE_PERFORMING_ARTS");
      expect(getSectorProfileByEventType("PERFORMING_ARTS").id).toBe("THEATRE_PERFORMING_ARTS");
    });

    it("handles case-insensitivity and falls back cleanly for unknown types", () => {
      expect(getSectorProfileByEventType("wedding").id).toBe("PRIVATE_SOCIAL");
      expect(getSectorProfileByEventType("tourism").id).toBe("TOURISM_HOSPITALITY");
      expect(getSectorProfileByEventType("cinema").id).toBe("CINEMA_EVENTS");
      expect(getSectorProfileByEventType("UNKNOWN_CUSTOM_TYPE").id).toBe("CORPORATE");
    });
  });

  // -------------------------------------------------------------
  // 3. Dynamic Module Resolution & Non-destructive Guarantees
  // -------------------------------------------------------------
  describe("3. Dynamic Module Resolution & Non-destructive Adaptation", () => {
    it("returns prioritized primary modules and distinct optional modules for Weddings", () => {
      const config = getModulesForEventType("WEDDING");
      expect(config.primaryModules).toContain("guests");
      expect(config.primaryModules).toContain("invitation");
      expect(config.primaryModules).toContain("seating");
      expect(config.optionalModules).toContain("budget");
      expect(config.optionalModules).toContain("vendors");
      expect(config.allModules).toEqual([...WORKSPACE_MODULE_IDS]);
    });

    it("prioritizes ticketing and multi-gate checkin for Festivals", () => {
      const config = getModulesForEventType("FESTIVAL");
      expect(config.primaryModules).toContain("tickets");
      expect(config.primaryModules).toContain("checkin");
      expect(config.primaryModules).toContain("reports");
      expect(config.optionalModules).toContain("invitation");
      expect(config.optionalModules).toContain("seating");
    });

    it("allows organizers to dynamically enable optional modules without losing them", () => {
      const configWithBudget = getModulesForEventType("WEDDING", ["budget", "vendors"]);
      expect(configWithBudget.activeModules).toContain("budget");
      expect(configWithBudget.activeModules).toContain("vendors");
      expect(configWithBudget.activeModules).toContain("guests");
      expect(configWithBudget.optionalModules).not.toContain("budget");
      expect(configWithBudget.optionalModules).not.toContain("vendors");
    });

    it("switches sector profile non-destructively and retains data integrity", () => {
      const event = {
        id: "evt_123",
        eventType: "WEDDING",
        accessModel: "PRIVATE_INVITATION",
        name: "زفاف فخم",
      };

      const result = switchEventSectorProfile(event, "CORPORATE");
      expect(result.updatedEventType).toBe("CORPORATE");
      expect(result.recommendedAccessModel).toBe("PRIVATE_INVITATION"); // Supported by corporate
      expect(result.retainedDataNotice).toContain("جميع بيانات الضيوف، المقاعد، الميزانية، والمهام السابقة محفوظة بالكامل");

      // Switching to a sector that doesn't support private invitation switches to target default
      const festivalResult = switchEventSectorProfile(event, "FESTIVAL");
      expect(festivalResult.updatedEventType).toBe("FESTIVAL");
      expect(festivalResult.recommendedAccessModel).toBe("PAID_TICKETS");
    });
  });

  // -------------------------------------------------------------
  // 4. Sector Invariant Validation
  // -------------------------------------------------------------
  describe("4. Business Invariant Validation", () => {
    it("validates compliant access model for Wedding", () => {
      const check = validateEventSectorInvariants("WEDDING", "PRIVATE_INVITATION");
      expect(check.valid).toBe(true);
      expect(check.errors).toHaveLength(0);
    });

    it("warns when an unrecommended access model is assigned", () => {
      const check = validateEventSectorInvariants("WEDDING", "PAID_TICKETS");
      expect(check.valid).toBe(false);
      expect(check.errors[0]).toContain("not recommended for sector");
    });

    it("flags paid ticketing configuration when sector disallows paid tickets", () => {
      const check = validateEventSectorInvariants("WEDDING", "PRIVATE_INVITATION", {
        ticketingEnabled: true,
      });
      expect(check.valid).toBe(false);
      expect(check.errors[0]).toContain("does not support paid ticketing mode");
    });
  });

  // -------------------------------------------------------------
  // 5. Live PostgreSQL DDL, Persistence & Profile Switching
  // -------------------------------------------------------------
  describe("5. Live PostgreSQL DDL & Event Creation across all 7 Sectors", () => {
    let testOrgId: string;
    let testUserId: string;

    beforeAll(async () => {
      process.env.USE_REAL_DB = "true";
      disablePhaseCTestMemoryMock();
      const isConnected = await checkDatabaseConnection();
      expect(isConnected).toBe(true);

      testOrgId = `org_sector_test_${Date.now()}`;
      testUserId = `usr_sector_test_${Date.now()}`;

      // Create test user and organization
      await prisma.user.create({
        data: {
          id: testUserId,
          email: `${testUserId}@example.com`,
          fullName: "Sector Test Lead",
          isVerified: true,
        },
      });

      await prisma.organization.create({
        data: {
          id: testOrgId,
          name: "Sector Testing Org",
          slug: testOrgId,
          status: "ACTIVE",
          members: {
            create: {
              userId: testUserId,
              role: "OWNER",
            },
          },
        },
      });
    });

    const sectorCases = [
      { sector: "PRIVATE_SOCIAL", eventType: "WEDDING", accessModel: "PRIVATE_INVITATION", name: "زفاف فخم" },
      { sector: "CORPORATE", eventType: "CORPORATE", accessModel: "FREE_REGISTRATION", name: "ملتقى الشركات التقنية" },
      { sector: "CONFERENCES_EXPOS", eventType: "CONFERENCE", accessModel: "MIXED", name: "المؤتمر السعودي للتقنية" },
      { sector: "TOURISM_HOSPITALITY", eventType: "TOURISM", accessModel: "FREE_REGISTRATION", name: "ملتقى تجارب الضيافة" },
      { sector: "FESTIVALS_ENTERTAINMENT", eventType: "FESTIVAL", accessModel: "PAID_TICKETS", name: "مهرجان الرياض الحي" },
      { sector: "CINEMA_EVENTS", eventType: "CINEMA", accessModel: "PRIVATE_INVITATION", name: "العرض الخاص لفيلم الافتتاح" },
      { sector: "THEATRE_PERFORMING_ARTS", eventType: "THEATRE", accessModel: "PAID_TICKETS", name: "العرض المسرحي الغنائي" },
    ] as const;

    for (const sc of sectorCases) {
      it(`creates and persists event in PostgreSQL for ${sc.sector} (${sc.eventType})`, async () => {
        const created = await createEventDraft({
          organizationId: testOrgId,
          createdById: testUserId,
          name: sc.name,
          eventType: sc.eventType as any,
          accessModel: sc.accessModel as any,
        });

        expect(created).toBeDefined();
        expect(created.id).toBeDefined();
        expect(created.eventType).toBe(sc.eventType);
        expect(created.accessModel).toBe(sc.accessModel);

        // Fetch back from real PostgreSQL
        const fetched = await getEventById(created.id);
        expect(fetched).toBeDefined();
        expect(fetched?.eventType).toBe(sc.eventType);
        expect(fetched?.name).toBe(sc.name);
      });
    }

    it("supports switching event sector on live PostgreSQL without data loss", async () => {
      // 1. Create a Wedding event
      const wedding = await createEventDraft({
        organizationId: testOrgId,
        createdById: testUserId,
        name: "حفل زفاف قابل للتغيير",
        eventType: "WEDDING" as any,
        accessModel: "PRIVATE_INVITATION" as any,
      });

      expect(wedding.eventType).toBe("WEDDING");

      // 2. Add an operational schedule item
      await updateEventDraft(wedding.id, {
        schedules: [
          { title: "استقبال الضيوف", time: "20:00", description: "بخور وقهوة" },
        ],
      });

      // 3. Switch sector to CINEMA on live PostgreSQL
      const switched = await updateEventDraft(wedding.id, {
        eventType: "CINEMA" as any,
      });

      expect(switched.eventType).toBe("CINEMA");

      // 4. Verify schedule data is completely preserved
      const fetchedCinema = await getEventById(wedding.id);
      expect(fetchedCinema?.eventType).toBe("CINEMA");
      expect(fetchedCinema?.schedules).toHaveLength(1);
      expect(fetchedCinema?.schedules[0].title).toBe("استقبال الضيوف");
    });

    afterAll(() => {
      delete process.env.USE_REAL_DB;
      enablePhaseCTestMemoryMock();
    });
  });
});
