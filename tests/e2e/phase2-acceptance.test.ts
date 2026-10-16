import { describe, it, expect, beforeAll } from "vitest";
import {
  createUser,
  findUserByEmail,
  createOrganization,
  createSessionToken,
  getSession,
  createEventDraft,
  getEventById,
  updateEventDraft,
  publishEvent,
  getEventsByOrganization,
} from "@sharrifna/database";

describe("Phase 2 Full E2E Acceptance Flow", () => {
  let userId: string;
  let organizationId: string;
  let sessionToken: string;
  let eventId: string;

  it("Step 1: Sign up a new user with valid credentials", async () => {
    const user = await createUser({
      email: "nasser.founder@sharrifna.com",
      fullName: "ناصر الحسون",
      password: "StrongSecurePassword123!",
      phoneNumber: "+966500000000",
    });

    expect(user.id).toBeDefined();
    expect(user.email).toBe("nasser.founder@sharrifna.com");
    expect(user.passwordHash).toBeDefined();
    userId = user.id;
  });

  it("Step 2: Create Organization and assign OWNER role to user", async () => {
    const org = await createOrganization({
      name: "مؤسسة شَرِّفنا للفعاليات",
      userId,
    });

    expect(org.id).toBeDefined();
    expect(org.slug).toContain("مؤسسة-شرفنا-للفعاليات");
    expect(org.members).toHaveLength(1);
    expect(org.members[0]?.role).toBe("OWNER");
    organizationId = org.id;
  });

  it("Step 3: Issue secure session token and authenticate user", () => {
    sessionToken = createSessionToken(userId, organizationId, "OWNER");
    expect(sessionToken).toMatch(/^sess_[A-Za-z0-9+/=_-]+\.[a-f0-9]{64}$/);

    const session = getSession(sessionToken);
    expect(session).not.toBeNull();
    expect(session?.userId).toBe(userId);
    expect(session?.organizationId).toBe(organizationId);
  });

  it("Step 4: Create new Event Draft via Wizard", async () => {
    const draft = await createEventDraft({
      organizationId,
      createdById: userId,
      name: "زفاف فهد ونورة 2026",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    expect(draft.id).toBeDefined();
    expect(draft.status).toBe("DRAFT");
    expect(draft.version).toBe(1);
    expect(draft.brand).toBeDefined();
    expect(draft.brand?.primaryColor).toBe("#BC9368");
    eventId = draft.id;
  });

  it("Step 5: Autosave & complete all 7 steps of the Wizard into database", async () => {
    const updated = await updateEventDraft(eventId, {
      name: "حفل زفاف فهد ونورة الملكي",
      shortDescription: "نتشرف بدعوتكم لمشاركتنا فرحة العمر",
      description: "حفل زفاف في قاعة الفخامة بالرياض",
      startDateTime: new Date("2026-12-15T20:00:00Z"),
      endDateTime: new Date("2026-12-16T02:00:00Z"),
      timezone: "Asia/Riyadh",
      venueName: "قاعة الفخامة الكبرى",
      address: "طريق الملك فهد، الرياض",
      instructions: "يرجى الحضور في تمام الموعد المحدد",
      guestModeEnabled: true,
      registrationEnabled: false,
      ticketingEnabled: false,
      brand: {
        primaryColor: "#BC9368",
        secondaryColor: "#252322",
        fontPreference: "IBM Plex Sans Arabic",
      },
      schedules: [
        { title: "استقبال الضيوف والترحيب", time: "08:00 م" },
        { title: "الزفة والاحتفال", time: "10:30 م" },
        { title: "مأدبة العشاء", time: "11:30 م" },
      ],
      clientVersion: 1,
    });

    expect(updated).not.toBeNull();
    expect(updated?.version).toBe(2);
    expect(updated?.venueName).toBe("قاعة الفخامة الكبرى");
    expect(updated?.schedules).toHaveLength(3);
  });

  it("Step 6: Simulate browser refresh & verify draft resume from server", async () => {
    const resumedEvent = await getEventById(eventId);
    expect(resumedEvent).not.toBeNull();
    expect(resumedEvent?.name).toBe("حفل زفاف فهد ونورة الملكي");
    expect(resumedEvent?.status).toBe("DRAFT");
    expect(resumedEvent?.version).toBe(2);
    expect(resumedEvent?.schedules).toHaveLength(3);
  });

  it("Step 7: Enforce publish validation gates and publish event", async () => {
    // Attempting to publish without a start date throws error
    const draftWithoutDate = await createEventDraft({
      organizationId,
      createdById: userId,
      name: "مناسبة غير مكتملة",
    });
    await expect(publishEvent(draftWithoutDate.id)).rejects.toThrow("VALIDATION_ERROR");

    // Publishing valid event succeeds
    const published = await publishEvent(eventId);
    expect(published.status).toBe("PUBLISHED");
    expect(published.publishedAt).toBeDefined();
  });

  it("Step 8: Re-login and confirm event persists in Organization Dashboard", async () => {
    // Re-fetch user by email (simulating login)
    const reloadedUser = await findUserByEmail("nasser.founder@sharrifna.com");
    expect(reloadedUser).not.toBeNull();

    // Query events by organization
    const orgEvents = await getEventsByOrganization(organizationId);
    expect(orgEvents.length).toBeGreaterThanOrEqual(1);

    const found = orgEvents.find((e) => e.id === eventId);
    expect(found).toBeDefined();
    expect(found?.name).toBe("حفل زفاف فهد ونورة الملكي");
    expect(found?.status).toBe("PUBLISHED");
  });
});
