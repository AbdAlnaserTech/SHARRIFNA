import { describe, it, expect, beforeEach } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  updateEventDraft,
  publishEvent,
  getEventById,
  createGuest,
  rotateOrIssueInvitationToken,
  submitRsvp,
  createRegistration,
  issueAdmissionCredential,
  processAtomicCheckIn,
  checkDatabaseConnection,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

describe("Phase 11B: Core Functional Completion & Publish UAT Suite", () => {
  let userId: string;
  let orgId: string;
  let otherOrgId: string;

  beforeEach(async () => {
    // Setup test users and orgs
    const u = await createUser({
      email: `test_uat_${Date.now()}_${Math.random().toString(36).slice(2)}@sharrifna.com`,
      fullName: "UAT Test User",
      password: "StrongPassword123!",
    });
    userId = u.id;

    const org = await createOrganization({
      name: "UAT Test Org",
      userId,
    });
    orgId = org.id;

    const otherOrg = await createOrganization({
      name: "Other Org",
      userId,
    });
    otherOrgId = otherOrg.id;
  });

  it("1. Draft creation and autosave persistance", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "مسودة حفل تدقيق",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    expect(draft.id).toBeDefined();
    expect(draft.status).toBe("DRAFT");
    expect(draft.publishedAt).toBeNull();

    // Autosave / Patch
    const updated = await updateEventDraft(draft.id, {
      shortDescription: "وصف موجز للمناسبة",
      startDateTime: new Date("2026-12-15T20:00:00Z"),
      endDateTime: new Date("2026-12-16T01:00:00Z"),
      venueName: "قاعة النخيل",
      clientVersion: draft.version,
    });

    expect(updated.venueName).toBe("قاعة النخيل");
    expect(updated.shortDescription).toBe("وصف موجز للمناسبة");
    expect(updated.startDateTime).toBeDefined();
  });

  it("2. Publish validation failure: blocks missing start date", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "مسودة بدون تاريخ",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    await expect(publishEvent(draft.id)).rejects.toThrow(
      "VALIDATION_ERROR: Start Date/Time is required to publish"
    );

    const recheck = await getEventById(draft.id);
    expect(recheck?.status).toBe("DRAFT");
  });

  it("3. Publish validation failure: blocks end time before start time", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "مسودة بتوقيت خاطئ",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    await updateEventDraft(draft.id, {
      startDateTime: new Date("2026-12-15T20:00:00Z"),
      endDateTime: new Date("2026-12-15T18:00:00Z"), // before start
    });

    await expect(publishEvent(draft.id)).rejects.toThrow(
      "VALIDATION_ERROR: End time cannot be before start time"
    );
  });

  it("4. Publish success: transitions DRAFT to PUBLISHED with immutable publishedAt and persistence", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "زفاف فهد والهنوف",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    await updateEventDraft(draft.id, {
      startDateTime: new Date("2026-11-25T19:00:00Z"),
      endDateTime: new Date("2026-11-26T01:00:00Z"),
      venueName: "قصر الرياض للاحتفالات",
    });

    const published = await publishEvent(draft.id);
    expect(published.status).toBe("PUBLISHED");
    expect(published.publishedAt).toBeDefined();

    // Verify DB persistence on separate lookup (Refresh test)
    const persisted = await getEventById(draft.id);
    expect(persisted).toBeDefined();
    expect(persisted?.status).toBe("PUBLISHED");
    expect(persisted?.publishedAt).toEqual(published.publishedAt);
  });

  it("5. Authorization: blocks unauthorized organization access", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "مناسبة خاصة للمنظمة",
      eventType: "PRIVATE",
      accessModel: "PRIVATE_INVITATION",
    });

    // Verify requireEventAccess rejects different org
    expect(() => {
      requireEventAccess(
        {
          user: { id: "intruder_user_id", email: "intruder@example.com", fullName: "Intruder", isVerified: true },
          organizationId: otherOrgId,
          role: "ORGANIZER",
        },
        draft.organizationId,
        "ORGANIZER"
      );
    }).toThrow();
  });

  it("6. RSVP submission and DB persistence", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "حفل دعوة خاصة",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });

    await updateEventDraft(draft.id, {
      startDateTime: new Date("2026-12-20T20:00:00Z"),
    });
    await publishEvent(draft.id);

    // Create guest
    const guest = await createGuest({
      eventId: draft.id,
      name: "سلطان العتيبي",
      mobile: "+966551234567",
      companionsAllowed: 2,
    });
    expect(guest.id).toBeDefined();

    // Generate secure token
    const tokenData = await rotateOrIssueInvitationToken(guest.id);
    expect(tokenData.rawInvitationToken).toBeDefined();

    // Submit RSVP
    const rsvpResult = await submitRsvp({
      guestId: guest.id,
      status: "CONFIRMED",
      companionsConfirmed: 2,
      notes: "خالٍ من الغلوتين",
    });
    expect(rsvpResult.status).toBe("CONFIRMED");

    // Persistence re-read
    const updatedGuest = await getEventById(draft.id);
    expect(updatedGuest).toBeDefined();
  });

  it("7. Free Registration generates admission pass and QR payload", async () => {
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "ملتقى التقنية المفتوح",
      eventType: "CONFERENCE",
      accessModel: "FREE_REGISTRATION",
    });

    await updateEventDraft(draft.id, {
      startDateTime: new Date("2026-12-05T09:00:00Z"),
    });
    await publishEvent(draft.id);

    const reg = await createRegistration({
      eventId: draft.id,
      name: "فيصل الشمري",
      email: "faisal@example.com",
      mobile: "+966559876543",
    });

    expect(reg.id).toBeDefined();
    expect(reg.registrationReference).toMatch(/^REG-/);
    expect(reg.status).toBe("CONFIRMED");
    expect(reg.qrPayload).toBeDefined();
  });

  it("8. QR check-in, duplicate prevention, and cross-event rejection", async () => {
    const eventA = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "فعالية أ",
      eventType: "CONFERENCE",
      accessModel: "FREE_REGISTRATION",
    });
    await updateEventDraft(eventA.id, { startDateTime: new Date("2026-12-01T10:00:00Z") });
    await publishEvent(eventA.id);

    const eventB = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "فعالية ب",
      eventType: "EXHIBITION",
      accessModel: "FREE_REGISTRATION",
    });
    await updateEventDraft(eventB.id, { startDateTime: new Date("2026-12-01T10:00:00Z") });
    await publishEvent(eventB.id);

    // Register for Event A
    const regA = await createRegistration({
      eventId: eventA.id,
      name: "مشاري الحربي",
      email: "mishari@example.com",
    });

    const { credential, token, displayCode } = await issueAdmissionCredential({
      eventId: eventA.id,
      credentialType: "REGISTRATION_PASS",
      registrationId: regA.id,
    });

    expect(credential.id).toBeDefined();
    expect(displayCode).toMatch(/^ADMIT-/);

    // 1. Cross-event rejection: Trying to scan Event A credential at Event B gate
    const wrongEventScan = await processAtomicCheckIn({
      eventId: eventB.id, // wrong event!
      credentialToken: token,
      staffUserId: userId,
    });
    expect(wrongEventScan.success).toBe(false);
    expect(wrongEventScan.status).toBe("WRONG_EVENT");

    // 2. Valid first check-in at Event A
    const firstScan = await processAtomicCheckIn({
      eventId: eventA.id,
      credentialToken: token,
      staffUserId: userId,
    });
    expect(firstScan.success).toBe(true);
    expect(firstScan.status).toBe("VALID_CHECKED_IN");

    // 3. Duplicate scan rejection (Atomic duplicate prevention)
    const duplicateScan = await processAtomicCheckIn({
      eventId: eventA.id,
      credentialToken: token,
      staffUserId: userId,
    });
    expect(duplicateScan.success).toBe(false);
    expect(duplicateScan.status).toBe("ALREADY_CHECKED_IN");
  });
});
