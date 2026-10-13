import { describe, it, expect } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  createGuestGroup,
  getGuestGroupsByEvent,
  createGuest,
  getGuestsByEvent,
  rotateOrIssueInvitationToken,
  findGuestByInvitationToken,
  revokeInvitationToken,
  submitRsvp,
  getEventRsvpMetrics,
  commitGuestImport,
  parseAndValidateGuestRows,
} from "@sharrifna/database";

describe("Phase 3 Guest Management & RSVP Full E2E Flow", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let groupId: string;
  let guestId: string;
  let rawInvitationToken: string;

  it("Step 1: Setup Organizer, Org, and Event", async () => {
    const user = await createUser({
      email: "organizer.p3@sharrifna.com",
      fullName: "منسق المناسبات",
      password: "StrongPassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "شركة تنظيم المناسبات الفاخرة",
      userId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "حفل زفاف عبد الله ونورة الفاخر",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });
    eventId = event.id;
    expect(eventId).toBeDefined();
  });

  it("Step 2: Create Guest Groups", async () => {
    const group = await createGuestGroup({
      eventId,
      name: "عائلة العريس",
      description: "المقربون من الدرجة الأولى",
      sortOrder: 1,
    });
    expect(group.id).toBeDefined();
    expect(group.name).toBe("عائلة العريس");
    groupId = group.id;

    const groups = await getGuestGroupsByEvent(eventId);
    expect(groups.length).toBeGreaterThanOrEqual(1);
    expect(groups.find((g: any) => g.id === groupId)).toBeDefined();
  });

  it("Step 3: Manually Create a Guest with Companions Allowed", async () => {
    const guest = await createGuest({
      eventId,
      guestGroupId: groupId,
      name: "فيصل العبداللطيف",
      mobile: "+966505551234",
      email: "faisal@example.com",
      companionsAllowed: 2,
      accessType: "VIP",
      notes: "طاولة رقم 1",
    });

    expect(guest.id).toBeDefined();
    expect(guest.name).toBe("فيصل العبداللطيف");
    expect(guest.companionsAllowed).toBe(2);
    expect(guest.companionsConfirmed).toBe(0);
    expect(guest.rsvpStatus).toBe("PENDING");
    expect(guest.neverResponded).toBe(true);
    expect(guest.rawInvitationToken).toBeDefined();
    expect(guest.rawInvitationToken.length).toBe(64); // 32 bytes hex = 64 hex chars

    guestId = guest.id;
    rawInvitationToken = guest.rawInvitationToken;
  });

  it("Step 4: Resolve Public Invitation by Opaque Token (Never sequential IDs)", async () => {
    const resolvedGuest = await findGuestByInvitationToken(rawInvitationToken);
    expect(resolvedGuest).not.toBeNull();
    expect(resolvedGuest?.id).toBe(guestId);
    expect(resolvedGuest?.name).toBe("فيصل العبداللطيف");
    expect(resolvedGuest?.event.name).toBe("حفل زفاف عبد الله ونورة الفاخر");
  });

  it("Step 5: Enforce Companion Limit Security Validation", async () => {
    // Attempting to confirm 3 companions when only 2 are allowed must throw
    await expect(
      submitRsvp({
        guestId,
        status: "CONFIRMED",
        companionsConfirmed: 3,
        companionNames: ["Zaid", "Omar", "Khaled"],
      })
    ).rejects.toThrow("COMPANION_LIMIT_EXCEEDED");
  });

  it("Step 6: Guest Submits Valid RSVP with Allowed Companions", async () => {
    const rsvp = await submitRsvp({
      guestId,
      status: "CONFIRMED",
      companionsConfirmed: 2,
      companionNames: ["سعود العبداللطيف", "خالد العبداللطيف"],
      notes: "نتشرف بالحضور وألف مبروك للعروسين",
    });

    expect(rsvp.id).toBeDefined();
    expect(rsvp.status).toBe("CONFIRMED");
    expect(rsvp.companionsConfirmed).toBe(2);

    // Verify guest state updated
    const guests = await getGuestsByEvent(eventId);
    const updated = guests.find((g: any) => g.id === guestId);
    expect(updated?.rsvpStatus).toBe("CONFIRMED");
    expect(updated?.companionsConfirmed).toBe(2);
    expect(updated?.neverResponded).toBe(false);
  });

  it("Step 7: Check Live RSVP Telemetry Metrics", async () => {
    const metrics = await getEventRsvpMetrics(eventId);
    expect(metrics.totalGuests).toBe(1);
    expect(metrics.confirmedGuests).toBe(1);
    expect(metrics.confirmedCompanions).toBe(2);
    expect(metrics.totalExpectedHeadcount).toBe(3); // 1 guest + 2 companions
    expect(metrics.declinedGuests).toBe(0);
    expect(metrics.pendingGuests).toBe(0);
    expect(metrics.responseRatePercentage).toBe(100);
  });

  it("Step 8: Bulk Import Guests via CSV Preview & Commit", async () => {
    const rawRows = [
      { name: "أحمد المنصور", mobile: "+966501112244", companions: 1, group: "الأصدقاء" },
      { name: "سلطان الحربي", mobile: "+966503334455", companions: 0, group: "زملاء العمل" },
    ];

    const preview = parseAndValidateGuestRows(rawRows, []);
    expect(preview.validRows).toHaveLength(2);

    const commitResult = await commitGuestImport(eventId, preview.validRows);
    expect(commitResult.importedCount).toBe(2);

    const allGuests = await getGuestsByEvent(eventId);
    expect(allGuests.length).toBe(3); // 1 manual + 2 imported
  });

  it("Step 9: Revoke Invitation Token and Verify Access is Immediately Denied", async () => {
    await revokeInvitationToken(guestId);
    const lookupAfterRevoke = await findGuestByInvitationToken(rawInvitationToken);
    expect(lookupAfterRevoke).toBeNull();
  });

  it("Step 10: Regenerate/Rotate Invitation Token and Verify Access Restored", async () => {
    const rotation = await rotateOrIssueInvitationToken(guestId);
    expect(rotation.rawInvitationToken).toBeDefined();
    expect(rotation.rawInvitationToken).not.toBe(rawInvitationToken);

    const lookupNew = await findGuestByInvitationToken(rotation.rawInvitationToken);
    expect(lookupNew).not.toBeNull();
    expect(lookupNew?.id).toBe(guestId);
  });
});
