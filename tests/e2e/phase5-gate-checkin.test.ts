import { describe, it, expect, beforeAll } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  createRegistration,
  createGate,
  getOrCreateTicketCredential,
  getOrCreateRegistrationCredential,
  processAtomicCheckIn,
  getEventAttendanceMetrics,
  getEventCheckInFeed,
  reverseCheckIn,
} from "@sharrifna/database";

describe("Phase 5 E2E: Complete Gate Admission & Attendance Journeys", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let gateNorthId: string;
  let gateSouthId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `e2e.gate.${Date.now()}@sharrifna.com`,
      fullName: "مشرف التحضير الشامل",
      password: "E2EGatePassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "Global Tech Summit Riyadh",
      userId,
    });
    orgId = org.id;

    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Saudi AI & Cloud Summit 2026",
      slug: `saudi-ai-summit-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      startDateTime: new Date("2026-11-30T09:00:00Z"),
      endDateTime: new Date("2026-11-30T19:00:00Z"),
      capacity: 500,
    });
    const event = await publishEvent(draft.id);
    eventId = event.id;

    const gNorth = await createGate({
      eventId,
      nameEn: "North VIP Gate",
      nameAr: "بوابة كبار الشخصيات الشمالية",
    });
    gateNorthId = gNorth.id;

    const gSouth = await createGate({
      eventId,
      nameEn: "South General Gate",
      nameAr: "البوابة الجنوبية العامة",
    });
    gateSouthId = gSouth.id;
  });

  it("Journey A: Paid Ticket -> QR Credential -> Fast Scan -> Attendance Metric Updated -> Duplicate Rejection", async () => {
    // 1. Paid ticket purchase
    const ticketTier = await createTicketType({
      eventId,
      name: "Executive Delegate",
      priceMinor: 150000,
      capacity: 100,
    });

    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Eng. Faisal Al-Harbi",
      buyerEmail: "faisal@alharbi-tech.sa",
      items: [{ ticketTypeId: ticketTier.id, quantity: 1 }],
    });

    const payment = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR_CREDIT_CARD",
      paymentReference: "PAY-FAISAL-001",
    });
    expect(payment.tickets.length).toBe(1);
    const ticket = payment.tickets[0];

    // 2. Issue secure credential
    const cred = await getOrCreateTicketCredential(ticket.id);
    expect(cred.token).toBeDefined();
    expect(cred.displayCode).toBeDefined();

    // 3. Attendee arrives at North VIP Gate: Scan
    const scan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: gateNorthId,
      staffUserId: "vip-staff-1",
      deviceInfo: "Zebra-TC57",
    });

    expect(scan.success).toBe(true);
    expect(scan.status).toBe("VALID_CHECKED_IN");
    expect(scan.attendeeName).toBe("Eng. Faisal Al-Harbi");
    expect(scan.attendeeSummary?.tierOrRole).toBe("Executive Delegate");

    // 4. Metrics verify +1 checkedIn
    const metrics = await getEventAttendanceMetrics(eventId);
    expect(metrics.checkedIn).toBeGreaterThanOrEqual(1);
    expect(metrics.paidTicketAttendance).toBeGreaterThanOrEqual(1);

    // 5. Immediate duplicate scan at South General Gate is firmly rejected
    const duplicateScan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: gateSouthId,
      staffUserId: "south-staff-2",
    });

    expect(duplicateScan.success).toBe(false);
    expect(duplicateScan.status).toBe("ALREADY_CHECKED_IN");
    expect(duplicateScan.firstCheckedInAt).toBeDefined();
  });

  it("Journey B: Free Registration -> Secure Digital Pass QR -> Admitted -> Check-in Feed Logged", async () => {
    // 1. Free registration
    const reg = await createRegistration({
      eventId,
      name: "Noura Al-Otaibi",
      email: "noura@academic.edu.sa",
      mobile: "+966551122334",
    });

    // 2. Digital pass credential
    const cred = await getOrCreateRegistrationCredential(reg.id);
    expect(cred.token).toBeDefined();

    // 3. Scan at South General Gate
    const scan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: gateSouthId,
      staffUserId: "south-staff-1",
    });

    expect(scan.success).toBe(true);
    expect(scan.status).toBe("VALID_CHECKED_IN");
    expect(scan.attendeeName).toBe("Noura Al-Otaibi");

    // 4. Activity feed reflects the recent check-in
    const feed = await getEventCheckInFeed(eventId, 10);
    const feedItem = feed.find((f) => f.attendeeName === "Noura Al-Otaibi");
    expect(feedItem).toBeDefined();
    expect(feedItem?.status).toBe("VALID_CHECKED_IN");
  });

  it("Journey C: Accidental Admission Reversal -> Re-admission Success", async () => {
    const reg = await createRegistration({
      eventId,
      name: "Bandar Al-Sudairy",
      email: "bandar@example.sa",
    });
    const cred = await getOrCreateRegistrationCredential(reg.id);

    // Initial scan
    const firstScan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: gateNorthId,
    });
    expect(firstScan.success).toBe(true);

    // Reversal / Undo
    const reversal = await reverseCheckIn({
      eventId,
      checkInId: firstScan.checkInId!,
      staffUserId: "supervisor-1",
      reason: "Badged wrong person in queue",
    });
    expect(reversal.status).toBe("REVERSED");

    // Re-scan allowed now
    const reAdmit = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: gateNorthId,
    });
    expect(reAdmit.success).toBe(true);
    expect(reAdmit.status).toBe("VALID_CHECKED_IN");
  });
});
