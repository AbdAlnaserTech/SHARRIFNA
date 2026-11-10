import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createUser,
  createOrganization,
  createSessionToken,
  getSession,
  createEventDraft,
  getEventById,
  getEventBySlug,
  updateEventDraft,
  publishEvent,
  createRegistration,
  getTicketByReference,
  createGate,
  getGatesByEvent,
  processAtomicCheckIn,
  processManualCheckIn,
  searchEventAttendees,
  getEventAttendanceMetrics,
  getEventCheckInFeed,
  getEventExportData,
  createGuestGroup,
  createGuest,
  rotateOrIssueInvitationToken,
  findGuestByInvitationToken,
  submitRsvp,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

describe("Phase A: Core Event Lifecycle & Free Registration Verification", () => {
  let organizerUserId: string;
  let organizationId: string;
  let sessionToken: string;
  let eventId: string;
  let eventSlug: string;

  let attackerUserId: string;
  let attackerOrgId: string;
  let attackerSessionToken: string;

  let reg1Reference: string;
  let reg1DisplayCode: string;
  let reg1Token: string;

  let reg2Reference: string;
  let reg2DisplayCode: string;

  let mainGateId: string;
  let vipGateId: string;

  let guestId: string;
  let guestToken: string;
  let guestDisplayCode: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    // 1. Create primary organizer user & organization
    const orgUser = await createUser({
      email: `organizer.phasea.${Date.now()}@sharrifna.com`,
      fullName: "سلطان الراشد",
      password: "StrongSecurePassword123!",
      phoneNumber: "+966501112233",
    });
    organizerUserId = orgUser.id;

    const org = await createOrganization({
      name: "مؤسسة الرواد للفعاليات والمؤتمرات",
      userId: organizerUserId,
    });
    organizationId = org.id;
    sessionToken = createSessionToken(organizerUserId, organizationId, "OWNER");

    // 2. Create isolated secondary organization for multi-tenant boundary tests
    const attacker = await createUser({
      email: `attacker.phasea.${Date.now()}@sharrifna.com`,
      fullName: "مستخدم منظمة أخرى",
      password: "AnotherPassword123!",
    });
    attackerUserId = attacker.id;

    const otherOrg = await createOrganization({
      name: "مؤسسة المنافسين",
      userId: attackerUserId,
    });
    attackerOrgId = otherOrg.id;
    attackerSessionToken = createSessionToken(attackerUserId, attackerOrgId, "OWNER");
  });

  it("1. Event Creation Wizard: creates draft with FREE_REGISTRATION model", async () => {
    eventSlug = `saudi-future-summit-${Date.now()}`;
    const startDateTime = new Date("2026-12-15T18:00:00Z");
    const endDateTime = new Date("2026-12-15T23:00:00Z");

    const draft = await createEventDraft({
      organizationId,
      createdById: organizerUserId,
      name: "ملتقى المستقبل السعودي للابتكار 2026",
      slug: eventSlug,
      eventType: "CONFERENCE",
      accessModel: "FREE_REGISTRATION",
      startDateTime,
      endDateTime,
      capacity: 150,
    });

    expect(draft.id).toBeDefined();
    expect(draft.status).toBe("DRAFT");
    expect(draft.accessModel).toBe("FREE_REGISTRATION");
    eventId = draft.id;
  });

  it("2. Event Configuration & Branding: updates metadata and visual theme", async () => {
    const updated = await updateEventDraft(eventId, {
      shortDescription: "الملتقى الوطني الأول للمبتكرين ورواد الأعمال",
      description: "جلسات حوارية وورش عمل متخصصة بمشاركة نخبة من قادة التقنية في المملكة العربية السعودية.",
      venueName: "مركز الملك عبد الله المالي - KAFD",
      address: "طريق الملك فهد، العقيق، الرياض",
      registrationEnabled: true,
      brand: {
        primaryColor: "#BC9368",
        secondaryColor: "#252322",
        fontPreference: "Tajawal",
      },
      schedules: [
        { title: "استقبال المشاركين والتسجيل", time: "06:00 م", description: "استلام بطاقات الدخول الرقمية" },
        { title: "الجلسة الافتتاحية: آفاق الذكاء الاصطناعي", time: "07:00 م", description: "كلمة معالي وزير الاتصالات" },
        { title: "حفل التكريم ومأدبة العشاء", time: "09:30 م", description: "تكريم الفائزين بجوائز الابتكار" },
      ],
    });

    expect(updated.venueName).toBe("مركز الملك عبد الله المالي - KAFD");
    expect(updated.registrationEnabled).toBe(true);
    expect(updated.brand?.primaryColor).toBe("#BC9368");
    expect(updated.schedules).toHaveLength(3);
  });

  it("3. Publication Lifecycle Gate: publishes event to live state", async () => {
    const published = await publishEvent(eventId);
    expect(published.status).toBe("PUBLISHED");
    expect(published.publishedAt).toBeDefined();

    // Verify public query retrieves published event
    const publicEvent: any = await getEventBySlug(eventSlug);
    expect(publicEvent).toBeDefined();
    expect(publicEvent.id).toBe(eventId);
    expect(publicEvent.status).toBe("PUBLISHED");
  });

  it("4. Free Registration: attendee registers and receives immediate cryptographic admission pass", async () => {
    const regResult = await createRegistration({
      eventId,
      name: "سعد بن خالد القحطاني",
      email: "saad.alqahtani@example.com",
      mobile: "+966551234567",
    });

    expect(regResult.id).toBeDefined();
    expect(regResult.publicReference).toMatch(/^REG-[0-9A-F]{32}$/);
    expect(regResult.status).toBe("CONFIRMED");
    expect(regResult.displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);
    expect(regResult.admissionToken).toMatch(/^CRED-[0-9A-F]{64}$/);

    reg1Reference = regResult.publicReference;
    reg1DisplayCode = regResult.displayCode;
    reg1Token = regResult.admissionToken;
  });

  it("5. Duplicate Detection: rejects duplicate registration with identical name and email", async () => {
    await expect(
      createRegistration({
        eventId,
        name: "سعد بن خالد القحطاني",
        email: "saad.alqahtani@example.com",
        mobile: "+966551234567",
      })
    ).rejects.toThrow(/DUPLICATE_REGISTRATION/);
  });

  it("6. Family / Colleague Sharing: permits different attendee with shared contact details", async () => {
    const reg2 = await createRegistration({
      eventId,
      name: "نوف بنت خالد القحطاني",
      email: "saad.alqahtani@example.com", // Shared family contact
      mobile: "+966551234567",
    });

    expect(reg2.id).toBeDefined();
    expect(reg2.name).toBe("نوف بنت خالد القحطاني");
    expect(reg2.publicReference).toMatch(/^REG-[0-9A-F]{32}$/);
    expect(reg2.displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);

    reg2Reference = reg2.publicReference;
    reg2DisplayCode = reg2.displayCode;
  });

  it("7. Public Ticket / Pass View: retrieves digital pass with verified SVG QR code", async () => {
    const ticketPass: any = await getTicketByReference(reg1Reference);
    expect(ticketPass).toBeDefined();
    expect(ticketPass.publicReference).toBe(reg1Reference);
    expect(ticketPass.holderName).toBe("سعد بن خالد القحطاني");
    expect(ticketPass.status).toBe("ISSUED");
    expect(ticketPass.displayCode).toBe(reg1DisplayCode);
    expect(ticketPass.qrCodeSvg).toBeDefined();
    expect(ticketPass.qrCodeSvg).toContain("<svg");
    expect(ticketPass.qrPayloadType).toBe("ADMISSION_CREDENTIAL");
  });

  it("8. Gate Setup: provisions entrance gates for event check-in", async () => {
    const mainGate = await createGate({
      eventId,
      name: "البوابة الشمالية الرئيسية",
      description: "بوابة الدخول للمشاركين والمسجلين عامة",
    });
    mainGateId = mainGate.id;

    const vipGate = await createGate({
      eventId,
      name: "بوابة كبار الشخصيات VIP",
      description: "مدخل القاعة الملكية",
    });
    vipGateId = vipGate.id;

    const allGates = await getGatesByEvent(eventId);
    expect(allGates.length).toBeGreaterThanOrEqual(2);
  });

  it("9. Gate QR Check-in: atomically scans token and admits attendee", async () => {
    const scanResult = await processAtomicCheckIn({
      eventId,
      credentialToken: reg1Token,
      gateId: mainGateId,
      staffUserId: organizerUserId,
      deviceId: "gate_tablet_01",
    });

    expect(scanResult.success).toBe(true);
    expect(scanResult.status).toBe("VALID_CHECKED_IN");
    expect(scanResult.attendee?.name).toBe("سعد بن خالد القحطاني");
    expect(scanResult.attendee?.tierOrRole).toBe("تسجيل مجاني");
  });

  it("10. Double-Entry Prevention: rejects duplicate check-in with audit trail", async () => {
    const duplicateResult = await processAtomicCheckIn({
      eventId,
      credentialToken: reg1Token,
      gateId: mainGateId,
      staffUserId: organizerUserId,
      deviceId: "gate_tablet_01",
    });

    expect(duplicateResult.success).toBe(false);
    expect(duplicateResult.status).toBe("ALREADY_CHECKED_IN");
    expect(duplicateResult.message).toContain("تم تحضير هذا الحاضر مسبقاً");
  });

  it("11. Gate Reference Lookup & Check-in: validates pass via publicReference", async () => {
    // Attendee 2 presents their REG-... public reference
    const refResult = await processAtomicCheckIn({
      eventId,
      credentialToken: reg2Reference,
      gateId: mainGateId,
      staffUserId: organizerUserId,
    });

    expect(refResult.success).toBe(true);
    expect(refResult.status).toBe("VALID_CHECKED_IN");
    expect(refResult.attendee?.name).toBe("نوف بنت خالد القحطاني");
  });

  it("12. Private VIP Guest RSVP & Credential Issuance: supports VIP guests alongside free registrations", async () => {
    const group = await createGuestGroup({
      eventId,
      name: "ضيوف الشرف وكبار الشخصيات",
    });

    const guest = await createGuest({
      eventId,
      groupId: group.id,
      name: "المهندس عبد العزيز الشمري",
      mobile: "+966509988776",
      email: "abdulaziz.alshammari@example.com",
      companionsAllowed: 2,
    });
    guestId = guest.id;

    const tokenRes = await rotateOrIssueInvitationToken(guestId);
    guestToken = tokenRes.token;

    // Guest confirms RSVP
    const rsvpResult: any = await submitRsvp({
      guestId,
      status: "CONFIRMED",
      companionsConfirmed: 1,
      companionNames: ["حرم المهندس عبد العزيز"],
      notes: "يشرفنا الحضور والمشاركة في الملتقى",
    });

    expect(rsvpResult.status).toBe("CONFIRMED");
    expect(rsvpResult.companionsConfirmed).toBe(1);
    expect(rsvpResult.displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);
    guestDisplayCode = rsvpResult.displayCode;
  });

  it("13. Gate Staff Search: finds attendees across tickets, registrations, and confirmed guests", async () => {
    // Search by attendee name
    const searchResults = await searchEventAttendees(eventId, "عبد العزيز");
    expect(searchResults.length).toBeGreaterThanOrEqual(1);

    const foundGuest = searchResults.find((a) => a.id === guestId);
    expect(foundGuest).toBeDefined();
    expect(foundGuest?.sourceType).toBe("GUEST");
    expect(foundGuest?.displayCode).toBe(guestDisplayCode);
    expect(foundGuest?.isCheckedIn).toBe(false);

    // Search by registration name
    const regSearchResults = await searchEventAttendees(eventId, "سعد بن خالد");
    const foundReg = regSearchResults.find((a) => a.id.includes(reg1Reference) || a.reference === reg1Reference);
    expect(foundReg).toBeDefined();
    expect(foundReg?.isCheckedIn).toBe(true);
  });

  it("14. Manual Gate Check-in for VIP Guest: staff verifies and checks in guest", async () => {
    const manualResult = await processManualCheckIn({
      eventId,
      sourceType: "GUEST",
      sourceId: guestId,
      gateId: vipGateId,
      staffUserId: organizerUserId,
      reason: "التحقق المباشر عند بوابة كبار الشخصيات",
    });

    expect(manualResult.success).toBe(true);
    expect(manualResult.status).toBe("VALID_CHECKED_IN");
    expect(manualResult.attendee?.name).toBe("المهندس عبد العزيز الشمري");
    expect(manualResult.attendee?.tierOrRole).toBe("دعوة خاصة");
  });

  it("15. Live Attendance Telemetry: computes accurate check-in counts and rate", async () => {
    const metrics = await getEventAttendanceMetrics(eventId);

    expect(metrics.checkedIn).toBe(3); // 2 registrations + 1 VIP guest
    expect(metrics.totalEligible).toBe(3); // 2 registrations + 1 VIP guest
    expect(metrics.checkInRate).toBe(100);
    expect(metrics.freeRegistrationAttendance).toBe(2);
    expect(metrics.guestAttendance).toBe(1);
    expect(metrics.activeGatesCount).toBeGreaterThanOrEqual(2);

    const feed = await getEventCheckInFeed(eventId, 10);
    expect(feed.length).toBeGreaterThanOrEqual(3);
    expect(feed.some((f) => f.attendeeName === "سعد بن خالد القحطاني")).toBe(true);
    expect(feed.some((f) => f.attendeeName === "المهندس عبد العزيز الشمري")).toBe(true);
  });

  it("16. Consolidated CSV Export: exports UTF-8 BOM CSV containing registrations and guests", async () => {
    const exportResult = await getEventExportData(eventId, "GUESTS_RSVP");

    expect(exportResult.filename).toContain(`invailix-guests-${eventId}`);
    expect(exportResult.csvContent.startsWith("\uFEFF")).toBe(true); // UTF-8 BOM header
    expect(exportResult.recordCount).toBeGreaterThanOrEqual(3); // 1 guest + 2 registrations
    expect(exportResult.csvContent).toContain("سعد بن خالد القحطاني");
    expect(exportResult.csvContent).toContain("نوف بنت خالد القحطاني");
    expect(exportResult.csvContent).toContain("المهندس عبد العزيز الشمري");
    expect(exportResult.csvContent).toContain("تسجيل عام مجاني (Public Registration)");

    // Test Gate Attendance CSV export
    const attendanceExport = await getEventExportData(eventId, "ATTENDANCE");
    expect(attendanceExport.csvContent.startsWith("\uFEFF")).toBe(true);
    expect(attendanceExport.recordCount).toBeGreaterThanOrEqual(2);
  });

  it("17. Multi-Tenant Authorization Security: blocks cross-organization access", async () => {
    const event = await getEventById(eventId);
    expect(event).toBeDefined();

    // Verify attacker session cannot access Organization 1's event
    expect(() => {
      requireEventAccess(
        {
          user: { id: attackerUserId, email: "attacker@other.com", fullName: "Attacker", isVerified: true },
          organizationId: attackerOrgId,
          role: "OWNER",
        },
        event.organizationId
      );
    }).toThrow(/Cross-organization access forbidden/);
  });

  afterAll(() => {
    delete process.env.USE_REAL_DB;
  });
});
