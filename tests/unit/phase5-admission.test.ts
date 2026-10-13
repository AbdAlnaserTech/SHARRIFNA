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
  getGatesByEvent,
  getOrCreateTicketCredential,
  getOrCreateRegistrationCredential,
  processAtomicCheckIn,
  processManualCheckIn,
  reverseCheckIn,
  revokeAdmissionCredential,
  getEventAttendanceMetrics,
  getEventCheckInFeed,
  searchEventAttendees,
} from "@sharrifna/database";

describe("Phase 5 Admission Engine & Check-in Verification", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let otherEventId: string;
  let gateId: string;
  let vipGateId: string;

  beforeAll(async () => {
    // 1. Setup user & organization
    const user = await createUser({
      email: `gatekeeper.${Date.now()}@sharrifna.com`,
      fullName: "مشرف بوابات الدخول",
      password: "GateKeeperPassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "Phase 5 Gates Org",
      userId,
    });
    orgId = org.id;

    // 2. Setup Events
    const draftEvent = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Summit of Tomorrow 2026",
      slug: `summit-2026-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      startDateTime: new Date("2026-11-20T10:00:00Z"),
      endDateTime: new Date("2026-11-20T18:00:00Z"),
      capacity: 500,
    });
    const publishedEvent = await publishEvent(draftEvent.id);
    eventId = publishedEvent.id;

    const otherDraft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Secondary Gala",
      slug: `gala-${Date.now()}`,
      accessModel: "PUBLIC_REGISTRATION",
      eventType: "GALA",
      startDateTime: new Date("2026-12-01T19:00:00Z"),
      endDateTime: new Date("2026-12-01T23:00:00Z"),
      capacity: 200,
    });
    const publishedOther = await publishEvent(otherDraft.id);
    otherEventId = publishedOther.id;

    // 3. Setup Gates
    const mainGate = await createGate({
      eventId,
      nameEn: "Main Entrance Gate",
      nameAr: "البوابة الرئيسية",
      gateType: "MAIN",
    });
    gateId = mainGate.id;

    const vipGate = await createGate({
      eventId,
      nameEn: "VIP Fast-Track",
      nameAr: "بوابة كبار الشخصيات",
      gateType: "VIP",
    });
    vipGateId = vipGate.id;
  });

  it("1. Verifies gate management and event retrieval", async () => {
    const gates = await getGatesByEvent(eventId);
    expect(gates.length).toBeGreaterThanOrEqual(2);
    expect(gates.find((g) => g.id === gateId)).toBeDefined();
    expect(gates.find((g) => g.id === vipGateId)).toBeDefined();
  });

  it("2. Issues ticket credential for paid attendee and executes valid scan", async () => {
    // Setup ticket type, order, and payment verification
    const ticketType = await createTicketType({
      eventId,
      name: "Platinum Keynote",
      priceMinor: 50000,
      capacity: 50,
    });

    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Tariq Al-Mansoor",
      buyerEmail: "tariq@example.sa",
      items: [{ ticketTypeId: ticketType.id, quantity: 1 }],
    });

    const paymentResult = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "TEST_PAYMENT_GATEWAY",
    });
    expect(paymentResult.tickets.length).toBe(1);
    const ticket = paymentResult.tickets[0];

    // Issue / Retrieve Admission Credential
    const cred = await getOrCreateTicketCredential(ticket.id);
    expect(cred.token).toBeDefined();
    expect(cred.tokenHash).toBeDefined();
    expect(cred.displayCode).toMatch(/^ADMIT-/);
    expect(cred.status).toBe("ACTIVE");

    // Scan at Main Gate
    const scanResult = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      scannedBy: "staff-unit-01",
      deviceInfo: "Scanner-Handheld-A1",
    });

    expect(scanResult.success).toBe(true);
    expect(scanResult.status).toBe("VALID_CHECKED_IN");
    expect(scanResult.attendeeName).toBe("Tariq Al-Mansoor");
    expect(scanResult.checkInId).toBeDefined();
  });

  it("3. Enforces duplicate scan prevention (re-scanning same token rejects with ALREADY_CHECKED_IN)", async () => {
    const ticketType = await createTicketType({
      eventId,
      name: "Duplicate Test Pass",
      priceMinor: 10000,
      capacity: 10,
    });
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Re-scan User",
      buyerEmail: "rescan@example.sa",
      items: [{ ticketTypeId: ticketType.id, quantity: 1 }],
    });
    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "TEST_PAYMENT_GATEWAY",
    });
    const cred = await getOrCreateTicketCredential(tickets[0].id);

    // First scan -> Success
    const firstScan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
      scannedBy: "gate-door-1",
    });
    expect(firstScan.success).toBe(true);
    expect(firstScan.status).toBe("VALID_CHECKED_IN");

    // Second scan -> Duplicate rejection
    const secondScan = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId: vipGateId,
      scannedBy: "gate-door-2",
    });
    expect(secondScan.success).toBe(false);
    expect(secondScan.status).toBe("ALREADY_CHECKED_IN");
    expect(secondScan.firstCheckedInAt).toBeDefined();
  });

  it("4. Rejects scan for non-matching event (WRONG_EVENT)", async () => {
    // Create registration in otherEvent
    const reg = await createRegistration({
      eventId: otherEventId,
      name: "Gala Attendee",
      email: "gala@example.sa",
      mobile: "+966500000099",
    });
    const cred = await getOrCreateRegistrationCredential(reg.id);

    // Attempt scanning at summit eventId
    const wrongEventScan = await processAtomicCheckIn({
      eventId: eventId, // Wrong event!
      token: cred.token,
      gateId,
    });

    expect(wrongEventScan.success).toBe(false);
    expect(wrongEventScan.status).toBe("WRONG_EVENT");
  });

  it("5. Rejects unknown/tampered QR token (INVALID_TOKEN)", async () => {
    const fakeScan = await processAtomicCheckIn({
      eventId,
      token: "CRED-TAMPERED-QR-TOKEN-MALICIOUS",
      gateId,
    });

    expect(fakeScan.success).toBe(false);
    expect(fakeScan.status).toBe("INVALID_TOKEN");
  });

  it("6. Rejects revoked credential (CREDENTIAL_REVOKED)", async () => {
    const reg = await createRegistration({
      eventId,
      name: "Revoked VIP Guest",
      email: "revoked@example.sa",
      mobile: "+966500000088",
    });
    const cred = await getOrCreateRegistrationCredential(reg.id);

    // Revoke
    await revokeAdmissionCredential(cred.id, "Security clearance cancelled");

    const scanRevoked = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
    });

    expect(scanRevoked.success).toBe(false);
    expect(scanRevoked.status).toBe("CREDENTIAL_REVOKED");
  });

  it("7. Executes manual check-in by displayCode and attendee search", async () => {
    const reg = await createRegistration({
      eventId,
      name: "Sami Al-Fulan",
      email: "sami@example.sa",
      mobile: "+966511223344",
    });
    const cred = await getOrCreateRegistrationCredential(reg.id);

    // Search attendee
    const searchResults = await searchEventAttendees(eventId, "Sami");
    expect(searchResults.length).toBeGreaterThanOrEqual(1);
    const found = searchResults.find((a) => a.id === reg.id);
    expect(found).toBeDefined();

    // Manual check-in via displayCode
    const manualResult = await processManualCheckIn({
      eventId,
      displayCode: cred.displayCode,
      gateId,
      checkedInBy: "manual-desk-agent",
      notes: "Battery died, manual desk admission",
    });

    expect(manualResult.success).toBe(true);
    expect(manualResult.status).toBe("VALID_CHECKED_IN");
    expect(manualResult.attendeeName).toBe("Sami Al-Fulan");

    // Second manual check-in fails
    const reManual = await processManualCheckIn({
      eventId,
      displayCode: cred.displayCode,
      gateId,
    });
    expect(reManual.success).toBe(false);
    expect(reManual.status).toBe("ALREADY_CHECKED_IN");
  });

  it("8. Reverses check-in gracefully without deleting audit trail", async () => {
    const reg = await createRegistration({
      eventId,
      name: "Mistaken Entry Guest",
      email: "mistake@example.sa",
      mobile: "+966599887766",
    });
    const cred = await getOrCreateRegistrationCredential(reg.id);

    const checkIn = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
    });
    expect(checkIn.success).toBe(true);
    const checkInId = checkIn.checkInId!;

    // Reverse check-in
    const reversed = await reverseCheckIn(checkInId, "Entered wrong door, escorted out");
    expect(reversed.success).toBe(true);
    expect(reversed.status).toBe("REVERSED");

    // Re-scanning is now allowed because previous check-in is reversed
    const reAdmit = await processAtomicCheckIn({
      eventId,
      token: cred.token,
      gateId,
    });
    expect(reAdmit.success).toBe(true);
    expect(reAdmit.status).toBe("VALID_CHECKED_IN");
  });

  it("9. Verifies live attendance telemetry metrics and activity feed", async () => {
    const metrics = await getEventAttendanceMetrics(eventId);
    expect(metrics.totalEligible).toBeGreaterThan(0);
    expect(metrics.checkedIn).toBeGreaterThan(0);
    expect(metrics.notCheckedIn).toBeGreaterThanOrEqual(0);
    expect(metrics.checkInRate).toBeGreaterThanOrEqual(0);
    expect(metrics.checkInRate).toBeLessThanOrEqual(100);

    const feed = await getEventCheckInFeed(eventId, 10);
    expect(feed.length).toBeGreaterThan(0);
    expect(feed[0].attendeeName).toBeDefined();
    expect(feed[0].status).toBeDefined();
  });
});
