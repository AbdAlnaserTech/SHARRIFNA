import { describe, it, expect, beforeAll } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createGuestGroup,
  createGuest,
  rotateOrIssueInvitationToken,
  findGuestByInvitationToken,
  submitRsvp,
  createRegistration,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  createGate,
  getOrCreateGuestCredential,
  getOrCreateRegistrationCredential,
  getOrCreateTicketCredential,
  processAtomicCheckIn,
  getEventAttendanceMetrics,
} from "@sharrifna/database";

describe("E2E Release Scenario 1: Private Wedding & VIP RSVP Journey", () => {
  let organizerUserId: string;
  let organizationId: string;
  let eventId: string;
  let gateId: string;
  let guestId: string;
  let guestCredentialToken: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    const user = await createUser({
      email: `wedding.organizer.${Date.now()}@sharrifna.com`,
      fullName: "عبد الرحمن بن فيصل السديري",
      password: "WeddingPassword123!",
    });
    organizerUserId = user.id;

    const org = await createOrganization({
      name: "مؤسسة المناسبات الراقية المحدودة",
      userId: organizerUserId,
    });
    organizationId = org.id;

    const draft = await createEventDraft({
      organizationId,
      createdById: organizerUserId,
      name: "حفل زفاف آل السديري والرشيد 2026",
      slug: `wedding-alsudairy-${Date.now()}`,
      accessModel: "PRIVATE",
      eventType: "WEDDING",
      startDateTime: new Date("2026-12-15T18:00:00Z"),
      endDateTime: new Date("2026-12-15T23:59:00Z"),
      capacity: 350,
    });
    eventId = draft.id;
    await publishEvent(eventId);

    const gate = await createGate({
      eventId,
      name: "بوابة كبار الشخصيات - القاعة الكبرى",
      code: "VIP-ROYAL-01",
    });
    gateId = gate.id;
  });

  it("completes full private wedding workflow: guest upload -> token issuance -> RSVP with companions -> digital pass -> gate check-in", async () => {
    // 1. Organizer creates VIP guest group
    const group = await createGuestGroup({
      eventId,
      name: "كبار الضيوف والشخصيات الاعتبارية",
    });
    expect(group.id).toBeDefined();

    // 2. Organizer registers VIP guest with allowed companions
    const guest = await createGuest({
      eventId,
      groupId: group.id,
      name: "معالي الدكتور سعود بن عبد العزيز المحمد",
      email: "dr.saud@vip.gov.sa",
      mobile: "+966501234567",
      companionsAllowed: 2,
    });
    guestId = guest.id;
    expect(guest.id).toBeDefined();

    // 3. System issues secure invitation token
    const tokenRes = await rotateOrIssueInvitationToken(guestId);
    expect(tokenRes.rawInvitationToken).toBeDefined();

    // 4. Guest resolves invitation by token
    const loadedGuest = await findGuestByInvitationToken(tokenRes.rawInvitationToken);
    expect(loadedGuest).toBeDefined();
    expect(loadedGuest.name).toBe("معالي الدكتور سعود بن عبد العزيز المحمد");

    // 5. Guest submits RSVP with +2 companions
    const rsvpResult: any = await submitRsvp({
      guestId,
      status: "CONFIRMED",
      companionsConfirmed: 2,
      companionNames: ["حرم معالي الدكتور", "المهندس عبد العزيز سعود"],
      notes: "يشرفنا الحضور والمشاركة ونتمنى للعروسين التوفيق والسعادة",
    });
    expect(rsvpResult.status).toBe("CONFIRMED");
    expect(rsvpResult.companionsConfirmed).toBe(2);
    expect(rsvpResult.displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);

    // 6. Retrieve active admission pass credential
    const cred = await getOrCreateGuestCredential(guestId);
    expect(cred.token).toBeDefined();
    guestCredentialToken = cred.token!;

    // 7. Gate scan admits guest at venue entrance
    const checkIn = await processAtomicCheckIn({
      eventId,
      token: guestCredentialToken,
      gateId,
      staffUserId: organizerUserId,
      deviceInfo: "Scanner-Terminal-VIP",
    });

    expect(checkIn.success).toBe(true);
    expect(checkIn.status).toBe("VALID_CHECKED_IN");
    expect(checkIn.attendeeName).toBe("معالي الدكتور سعود بن عبد العزيز المحمد");

    // 8. Attendance metrics reflect the admission
    const metrics = await getEventAttendanceMetrics(eventId);
    expect(metrics.checkedIn).toBeGreaterThanOrEqual(1);

    // 9. Immediate duplicate scan at the gate is rejected
    const duplicate = await processAtomicCheckIn({
      eventId,
      token: guestCredentialToken,
      gateId,
      staffUserId: organizerUserId,
    });
    expect(duplicate.success).toBe(false);
    expect(duplicate.status).toBe("ALREADY_CHECKED_IN");
  });
});

describe("E2E Release Scenario 2: Free Tech Exhibition & Digital Badge Flow", () => {
  let organizerUserId: string;
  let organizationId: string;
  let eventId: string;
  let gateId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `expo.organizer.${Date.now()}@sharrifna.com`,
      fullName: "نورة بنت عبد الله السالم",
      password: "ExpoPassword123!",
    });
    organizerUserId = user.id;

    const org = await createOrganization({
      name: "منتدى الابتكار والتقنية السعودي",
      userId: organizerUserId,
    });
    organizationId = org.id;

    const draft = await createEventDraft({
      organizationId,
      createdById: organizerUserId,
      name: "معرض الرياض للذكاء الاصطناعي والحوسبة السحابية 2026",
      slug: `riyadh-ai-cloud-expo-${Date.now()}`,
      accessModel: "FREE_REGISTRATION",
      eventType: "EXHIBITION",
      startDateTime: new Date("2026-11-20T08:00:00Z"),
      endDateTime: new Date("2026-11-22T20:00:00Z"),
      capacity: 500,
    });
    eventId = draft.id;
    await publishEvent(eventId);

    const gate = await createGate({
      eventId,
      name: "البوابة الرئيسية - صالة المعارض رقم 1",
      code: "MAIN-HALL-1",
    });
    gateId = gate.id;
  });

  it("completes free visitor flow: registration -> digital badge pass -> admission scan -> duplicate protection", async () => {
    // 1. Visitor submits free registration
    const reg = await createRegistration({
      eventId,
      name: "المهندس طارق بن منصور العتيبي",
      email: "tariq.alotaibi@cloudtech.sa",
      mobile: "+966559876543",
    });
    expect(reg.id).toBeDefined();
    expect(reg.publicReference).toMatch(/^REG-/);

    // 2. Issue digital badge pass credential
    const cred = await getOrCreateRegistrationCredential(reg.id);
    expect(cred.token).toBeDefined();
    expect(cred.displayCode).toBeDefined();

    // 3. Gate admission scan
    const scan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      staffUserId: organizerUserId,
      deviceInfo: "Tablet-Gate-South",
    });

    expect(scan.success).toBe(true);
    expect(scan.status).toBe("VALID_CHECKED_IN");
    expect(scan.attendeeName).toBe("المهندس طارق بن منصور العتيبي");

    // 4. Duplicate scan is rejected
    const duplicate = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      staffUserId: organizerUserId,
    });
    expect(duplicate.success).toBe(false);
    expect(duplicate.status).toBe("ALREADY_CHECKED_IN");
  });
});

describe("E2E Release Scenario 3: Paid Conference & Anti-Duplicate Check-in", () => {
  let organizerUserId: string;
  let organizationId: string;
  let eventId: string;
  let gateId: string;
  let ticketTierId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `conf.organizer.${Date.now()}@sharrifna.com`,
      fullName: "ماجد بن فهد التميمي",
      password: "ConfPassword123!",
    });
    organizerUserId = user.id;

    const org = await createOrganization({
      name: "شركة المؤتمرات التنفيذية الدولية",
      userId: organizerUserId,
    });
    organizationId = org.id;

    const draft = await createEventDraft({
      organizationId,
      createdById: organizerUserId,
      name: "القمة المصرفية والتقنية المالية 2026",
      slug: `fintech-summit-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      startDateTime: new Date("2026-12-05T09:00:00Z"),
      endDateTime: new Date("2026-12-06T18:00:00Z"),
      capacity: 300,
    });
    eventId = draft.id;
    await publishEvent(eventId);

    const ticketType = await createTicketType({
      eventId,
      name: "تذكرة الحضور التنفيذي الشامل (VIP Delegate)",
      priceMinor: 75000, // 750.00 SAR
      capacity: 100,
    });
    ticketTierId = ticketType.id;

    const gate = await createGate({
      eventId,
      name: "بوابة القاعة المصرفية الرئيسية",
      code: "GATE-FINTECH-01",
    });
    gateId = gate.id;
  });

  it("handles ticket reservation lock -> mock payment webhook -> ticket credential -> single valid check-in -> anti-duplicate 409 rejection", async () => {
    // 1. Delegate selects ticket and places 15-minute inventory reservation
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "سليمان بن إبراهيم الحكير",
      buyerEmail: "soliman.alhokair@investment.sa",
      items: [{ ticketTypeId: ticketTierId, quantity: 1 }],
    });
    expect(order.id).toBeDefined();
    expect(order.status).toBe("PENDING_PAYMENT");
    expect(order.expiresAt).toBeDefined();

    // 2. Mock payment webhook confirms order
    const paymentResult = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR_CREDIT_CARD",
      paymentReference: `PAY-FINTECH-${Date.now()}`,
    });
    expect(paymentResult.order.status).toBe("PAID");
    expect(paymentResult.tickets.length).toBe(1);
    const ticket = paymentResult.tickets[0];

    // 3. Issue authoritative admission credential
    const cred = await getOrCreateTicketCredential(ticket.id);
    expect(cred.token).toBeDefined();
    expect(cred.displayCode).toBeDefined();

    // 4. First gate scan: successful admission
    const scan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      staffUserId: organizerUserId,
      deviceInfo: "Scanner-Gate-01",
    });

    expect(scan.success).toBe(true);
    expect(scan.status).toBe("VALID_CHECKED_IN");
    expect(scan.attendeeName).toBe("سليمان بن إبراهيم الحكير");

    // 5. Second scan attempt at the gate: firmly rejected with ALREADY_CHECKED_IN
    const duplicateScan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      staffUserId: organizerUserId,
      deviceInfo: "Scanner-Gate-02",
    });

    expect(duplicateScan.success).toBe(false);
    expect(duplicateScan.status).toBe("ALREADY_CHECKED_IN");
    expect(duplicateScan.firstCheckedInAt).toBeDefined();
  });

  afterAll(() => {
    delete process.env.USE_REAL_DB;
  });
});
