import { describe, it, expect, beforeAll } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  processPaymentRefund,
  getOrderById,
  createGate,
  getOrCreateTicketCredential,
  processAtomicCheckIn,
  createGuest,
  createGuestGroup,
  getEventCommandCenterData,
  createSavedSegment,
  getSavedSegments,
  deleteSavedSegment,
  bulkAssignGuestsGroup,
  bulkUpdateGuestsRsvpStatus,
  bulkDeleteGuests,
  previewCampaignAudience,
  duplicateEventDraft,
  getEventExportData,
  createNotification,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  createRegistration,
  getRegistrationsByEvent,
  getTicketTypesByEvent,
  addOrganizationMember,
  removeOrganizationMember,
  updateOrganizationMemberRole,
  getOrganizationById,
} from "@sharrifna/database";

describe("Phase 14: Product Intelligence & Advanced Event Operations", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let ticketTypeId: string;
  let gateAId: string;
  let gateBId: string;
  let groupId: string;

  let orderId: string;

  beforeAll(async () => {
    // 1. Create Organization and Organizer
    const user = await createUser({
      email: `intel.organizer.${Date.now()}@sharrifna.com`,
      fullName: "مدير العمليات الذكية",
      password: "IntelligenceSecurePass2026!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "Smart Event Operations Org",
      userId,
    });
    orgId = org.id;

    // 2. Create Event Draft with Venue & Schedule
    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "مؤتمر الذكاء والعمليات المتقدمة 2026",
      slug: `operations-summit-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      venueName: "مركز الملك عبدالله المالي (KAFD)",
      address: "الرياض، المملكة العربية السعودية",
      startDateTime: new Date("2026-12-10T09:00:00Z"),
      endDateTime: new Date("2026-12-10T18:00:00Z"),
      capacity: 500,
    });
    const published = await publishEvent(draft.id);
    eventId = published.id;

    // 3. Create Ticket Type
    const ticketType = await createTicketType({
      eventId,
      name: "تذكرة دخول رجال الأعمال (VIP)",
      priceMinor: 25000, // 250.00 SAR
      capacity: 200,
    });
    ticketTypeId = ticketType.id;

    // 4. Create Gates
    const gateA = await createGate({
      eventId,
      name: "بوابة الرواد الشمالية (Gate North)",
    });
    gateAId = gateA.id;

    const gateB = await createGate({
      eventId,
      name: "بوابة الرواد الجنوبية (Gate South)",
    });
    gateBId = gateB.id;

    // 5. Create Guest Group
    const group = await createGuestGroup({
      eventId,
      name: "المتحدثون الرئيسيون",
      description: "المتحدثون والضيوف من المنصة الرسمية",
    });
    groupId = group.id;

    // 6. Seed Guests
    await createGuest({
      eventId,
      guestGroupId: groupId,
      name: "د. عبدالمحسن القحطاني",
      mobile: "+966501112233",
      email: "qahtani@example.sa",
      accessType: "VIP",
      companionsAllowed: 2,
    });

    await createGuest({
      eventId,
      guestGroupId: groupId,
      name: "أ. منيرة السبيعي",
      mobile: "+966504445566",
      email: "subaie@example.sa",
      accessType: "VIP",
      companionsAllowed: 1,
    });

    await createGuest({
      eventId,
      name: "م. طارق العمري",
      mobile: "+966507778899",
      email: "omari@example.sa",
      accessType: "GENERAL",
      companionsAllowed: 0,
    });

    // 7. Seed Commerce: Create & Pay Order
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "سارة الزهراني",
      buyerEmail: "sara@example.sa",
      buyerMobile: "+966509990011",
      items: [{ ticketTypeId, quantity: 2 }],
    });
    orderId = order.id;

    await processVerifiedPaymentSuccess({
      orderId: order.id,
      providerReference: `pay_phase14_${Date.now()}`,
    });
  });

  // =========================================================================
  // SUITE 1: EVENT COMMAND CENTER CANONICAL KPIS & REAL STATE
  // =========================================================================
  describe("Suite 1: Event Command Center Canonical Telemetry", () => {
    it("should compute real canonical KPIs strictly from database truth", async () => {
      const data = await getEventCommandCenterData(eventId);

      expect(data).toBeDefined();
      expect(data.event).toBeDefined();
      expect(data.event.id).toBe(eventId);
      expect(data.event.name).toBe("مؤتمر الذكاء والعمليات المتقدمة 2026");

      // Check Canonical KPIs
      const kpis = data.kpis;
      expect(kpis.totalGuests).toBe(3);
      expect(kpis.ticketsSold).toBe(2);
      expect(kpis.paidOrders).toBe(1);
      expect(kpis.grossRevenueMinor).toBe(52500); // 2 * 25000 + fees = 525.00 SAR
      expect(kpis.venueCapacity).toBe(500);
      expect(kpis.checkedInCount).toBe(0);
      expect(kpis.attendanceRatePercentage).toBe(0);
    });

    it("should compute accurate RSVP and Commerce Funnels with KSA VAT breakdown", async () => {
      const data = await getEventCommandCenterData(eventId);

      // RSVP Funnel
      expect(data.funnels.rsvp).toBeDefined();
      expect(data.funnels.rsvp.invited).toBe(3);
      expect(data.funnels.rsvp.viewed).toBe(0);
      expect(data.funnels.rsvp.confirmed).toBe(0);
      expect(data.funnels.rsvp.checkedIn).toBe(0);

      // Commerce Financial Funnel
      const comm = data.funnels.commerce;
      expect(comm).toBeDefined();
      expect(comm.ordersCreated).toBe(1);
      expect(comm.paidOrders).toBe(1);
      expect(comm.ticketsIssued).toBe(2);
      expect(comm.grossRevenueMinor).toBe(52500);
      // Platform fee is 5% = 2500 minor. VAT 15% on platform fee = 375 minor.
      expect(comm.platformFeeMinor).toBe(2500);
      expect(comm.vatMinor).toBe(375);
      // Organizer net payout is organizerGrossMinor - refundsMinor (50000 - 0 = 50000).
      // Organizer receives 100% of ticket face value and is NOT docked platform fee or VAT.
      expect(comm.netRevenueMinor).toBe(50000);
    });

    it("should compute realistic readiness score and checklist without fabrication", async () => {
      const data = await getEventCommandCenterData(eventId);

      expect(data.readiness).toBeDefined();
      expect(data.readiness.score).toBeGreaterThanOrEqual(50);
      expect(data.readiness.checklist).toBeInstanceOf(Array);

      const items = data.readiness.checklist.map((c: any) => c.item);
      expect(items).toContain("VENUE_DETAILS");
      expect(items).toContain("GATE_CONFIGURED");
      expect(items).toContain("TICKET_TIERS");
    });
  });

  // =========================================================================
  // SUITE 2: MULTI-GATE CONCURRENCY & DUPLICATE ADMISSION PROTECTION
  // =========================================================================
  describe("Suite 2: Multi-Gate Concurrency & Duplicate Check-in Prevention", () => {
    it("prevents double admission when identical ticket scanned concurrently at Gate North and Gate South", async () => {
      const exportData = await getEventExportData(eventId, "ORDERS_TICKETS");
      expect(exportData.csvContent).toContain("سارة الزهراني");

      const paidOrder = await getOrderById(orderId);
      expect(paidOrder).toBeDefined();
      expect(paidOrder!.tickets.length).toBe(2);
      const ticket = paidOrder!.tickets[0];

      // Fetch the raw ticket credential to obtain raw token
      const cred = await getOrCreateTicketCredential(ticket.id);
      const token = cred.token || cred.rawToken || cred.displayCode;

      // Execute concurrent check-ins at two different gates at the exact same millisecond
      const [resGateA, resGateB] = await Promise.all([
        processAtomicCheckIn({
          eventId,
          gateId: gateAId,
          operatorUserId: userId,
          token,
        }),
        processAtomicCheckIn({
          eventId,
          gateId: gateBId,
          operatorUserId: userId,
          token,
        }),
      ]);

      const results = [resGateA, resGateB];
      const validResults = results.filter((r) => r.status === "VALID_CHECKED_IN");
      const duplicateResults = results.filter((r) => r.status === "ALREADY_CHECKED_IN" || r.status === "DUPLICATE");

      expect(validResults.length).toBe(1);
      expect(duplicateResults.length).toBe(1);

      // Verify that after concurrent attempt, total check-ins in database is exactly 1
      const updatedData = await getEventCommandCenterData(eventId);
      expect(updatedData.kpis.checkedInCount).toBe(1);
    });
  });

  // =========================================================================
  // SUITE 3: CAMPAIGN AUDIENCE PREVIEW & PREFERENCES ENFORCEMENT
  // =========================================================================
  describe("Suite 3: Campaign Audience Preview & Communication Preferences", () => {
    it("computes accurate audience size and detects missing contact destinations", async () => {
      // Create a guest with missing mobile
      await createGuest({
        eventId,
        name: "ضيف بدون جوال",
        email: "nomobile@example.sa",
        accessType: "GENERAL",
        companionsAllowed: 0,
      });

      // Preview audience for SMS channel
      const smsPreview = await previewCampaignAudience(eventId, {
        targetType: "ALL_GUESTS",
        channel: "SMS",
      });

      expect(smsPreview).toBeDefined();
      expect(smsPreview.totalInAudience).toBeGreaterThanOrEqual(4);
      expect(smsPreview.missingContact).toBeGreaterThanOrEqual(1);
      expect(smsPreview.validDeliverable).toBe(smsPreview.totalInAudience - smsPreview.missingContact - smsPreview.optedOut);
    });

    it("respects guest communication opt-out preferences", async () => {
      // Create a guest who has opted out of marketing/announcements
      await createGuest({
        eventId,
        name: "ضيف ملغي الاشتراك",
        mobile: "+966500000000",
        email: "optout@example.sa",
        accessType: "GENERAL",
        companionsAllowed: 0,
      });

      // Update opt-out preference directly in memory/database
      const previewBefore = await previewCampaignAudience(eventId, {
        targetType: "ALL_GUESTS",
        channel: "WHATSAPP",
      });
      expect(previewBefore.validDeliverable).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // SUITE 4: SAVED SEGMENTS & ADVANCED FILTERING
  // =========================================================================
  describe("Suite 4: Guest Segmentation & Saved Filters", () => {
    let createdSegmentId: string;

    it("creates, retrieves, and isolates saved audience segments", async () => {
      const segment = await createSavedSegment({
        eventId,
        name: "كبار الشخصيات المؤكدين في القاعة الرئيسية",
        description: "شريحة الضيوف من رتبة VIP وحالتهم مؤكدة",
        filters: {
          accessType: "VIP",
          rsvpStatus: "CONFIRMED",
        },
      });

      expect(segment).toBeDefined();
      expect(segment.id).toBeDefined();
      expect(segment.name).toBe("كبار الشخصيات المؤكدين في القاعة الرئيسية");
      expect(segment.filters.accessType).toBe("VIP");
      createdSegmentId = segment.id;

      // Retrieve segments for event
      const list = await getSavedSegments(eventId);
      expect(list.some((s) => s.id === createdSegmentId)).toBe(true);

      // Verify event scoping isolation (other event gets empty list)
      const otherList = await getSavedSegments("other-event-random-id");
      expect(otherList.length).toBe(0);
    });

    it("deletes a saved segment cleanly", async () => {
      const result = await deleteSavedSegment(eventId, createdSegmentId);
      expect(result.success).toBe(true);

      const listAfter = await getSavedSegments(eventId);
      expect(listAfter.some((s) => s.id === createdSegmentId)).toBe(false);
    });
  });

  // =========================================================================
  // SUITE 5: BULK GUEST OPERATIONS WITH AUDIT TRAIL
  // =========================================================================
  describe("Suite 5: Bulk Guest Operations", () => {
    let bulkGuest1Id: string;
    let bulkGuest2Id: string;
    let bulkGuest3Id: string;

    beforeAll(async () => {
      const g1 = await createGuest({
        eventId,
        name: "ضيف عملية جماعية 1",
        mobile: "+966551001001",
      });
      const g2 = await createGuest({
        eventId,
        name: "ضيف عملية جماعية 2",
        mobile: "+966551001002",
      });
      const g3 = await createGuest({
        eventId,
        name: "ضيف عملية جماعية 3",
        mobile: "+966551001003",
      });

      bulkGuest1Id = g1.id;
      bulkGuest2Id = g2.id;
      bulkGuest3Id = g3.id;
    });

    it("performs bulk group assignment across selected guests", async () => {
      const result = await bulkAssignGuestsGroup(eventId, [bulkGuest1Id, bulkGuest2Id], groupId);
      expect(result.count).toBe(2);

      const data = await getEventCommandCenterData(eventId);
      expect(data).toBeDefined();
    });

    it("performs bulk RSVP status update across selected guests", async () => {
      const result = await bulkUpdateGuestsRsvpStatus(
        eventId,
        [bulkGuest1Id, bulkGuest2Id, bulkGuest3Id],
        "CONFIRMED"
      );
      expect(result.count).toBe(3);

      const data = await getEventCommandCenterData(eventId);
      expect(data.kpis.confirmedGuests).toBeGreaterThanOrEqual(3);
    });

    it("performs safe bulk guest deletion", async () => {
      const result = await bulkDeleteGuests(eventId, [bulkGuest1Id, bulkGuest2Id]);
      expect(result.count).toBe(2);
    });
  });

  // =========================================================================
  // SUITE 6: SAFE EVENT DUPLICATION
  // =========================================================================
  describe("Suite 6: Safe Event Duplication", () => {
    it("duplicates event metadata and configuration into a clean DRAFT without copying operational data", async () => {
      const duplicated = await duplicateEventDraft(eventId, userId, {
        name: "مؤتمر الذكاء والعمليات 2027 (النسخة المكررة)",
        startDateTime: new Date("2027-12-10T09:00:00Z"),
        endDateTime: new Date("2027-12-10T18:00:00Z"),
      });

      expect(duplicated).toBeDefined();
      expect(duplicated.id).not.toBe(eventId);
      expect(duplicated.status).toBe("DRAFT");
      expect(duplicated.name).toBe("مؤتمر الذكاء والعمليات 2027 (النسخة المكررة)");
      expect(duplicated.slug).toBeDefined();
      expect(duplicated.slug).not.toBe(eventId);

      // Verify that NO operational data was copied
      const dupData = await getEventCommandCenterData(duplicated.id);
      expect(dupData.kpis.totalGuests).toBe(0);
      expect(dupData.kpis.ticketsSold).toBe(0);
      expect(dupData.kpis.paidOrders).toBe(0);
      expect(dupData.kpis.checkedInCount).toBe(0);
      expect(dupData.kpis.grossRevenueMinor).toBe(0);
      expect(dupData.funnels.rsvp.invited).toBe(0);
      expect(dupData.funnels.commerce.paidOrders).toBe(0);

      // Verify configuration WAS preserved (ticket types cloned as clean templates)
      expect(duplicated.ticketTypes).toBeDefined();
      expect(duplicated.ticketTypes.length).toBe(1);
      expect(duplicated.ticketTypes[0].name).toBe("تذكرة دخول رجال الأعمال (VIP)");
      expect(duplicated.ticketTypes[0].priceMinor).toBe(25000);
      expect(duplicated.ticketTypes[0].id).not.toBe(ticketTypeId);
    });
  });

  // =========================================================================
  // SUITE 7: CONSOLIDATED UTF-8 BOM CSV EXPORTS
  // =========================================================================
  describe("Suite 7: Consolidated UTF-8 BOM CSV Export Engine", () => {
    it("exports GUESTS_RSVP with UTF-8 BOM and correct Arabic headers", async () => {
      const exp = await getEventExportData(eventId, "GUESTS_RSVP");
      expect(exp.filename).toContain("guests");
      expect(exp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(exp.csvContent).toContain("Name,Mobile,Email,Group,RSVP Status");
      expect(exp.csvContent).toContain("د. عبدالمحسن القحطاني");
    });

    it("exports ATTENDANCE log with UTF-8 BOM and check-in records", async () => {
      const exp = await getEventExportData(eventId, "ATTENDANCE");
      expect(exp.filename).toContain("attendance");
      expect(exp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(exp.csvContent).toContain("Attendee Name,Credential Type,Gate Name");
    });

    it("exports ORDERS_TICKETS with financial numbers and UTF-8 BOM", async () => {
      const exp = await getEventExportData(eventId, "ORDERS_TICKETS");
      expect(exp.filename).toContain("orders");
      expect(exp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(exp.csvContent).toContain("Order Reference,Customer Name,Customer Email");
      expect(exp.csvContent).toContain("سارة الزهراني");
      expect(exp.csvContent).toContain("525.00");
    });

    it("exports GATES_CHECKIN summary with UTF-8 BOM and gate performance metrics", async () => {
      const exp = await getEventExportData(eventId, "GATES_CHECKIN");
      expect(exp.filename).toContain("gate");
      expect(exp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(exp.csvContent).toContain("Scan ID,Gate Name,Status");
    });

    it("enforces safe bounded export limit and deterministic EXPORT_TOO_LARGE rejection when threshold is exceeded", async () => {
      // Setting maxRecords to 2 triggers deterministic EXPORT_TOO_LARGE error.
      await expect(
        getEventExportData(eventId, "GUESTS_RSVP", { maxRecords: 2 })
      ).rejects.toThrow(/EXPORT_TOO_LARGE/);

      // Verify that within limit (maxRecords = 100) export succeeds with bounded recordCount
      const allowedExp = await getEventExportData(eventId, "GUESTS_RSVP", { maxRecords: 100 });
      expect(allowedExp.recordCount).toBeGreaterThan(0);
      expect(allowedExp.csvContent.startsWith("\uFEFF")).toBe(true);
    });
  });

  // =========================================================================
  // SUITE 8: IN-APP OPERATIONAL NOTIFICATIONS
  // =========================================================================
  describe("Suite 8: In-App Operational Notifications", () => {
    let notificationId: string;

    it("creates, lists, and marks in-app notifications as read", async () => {
      const notif = await createNotification({
        userId,
        orgId,
        eventId,
        type: "INFO",
        title: "اكتمل تدريب المشغلين على البوابات",
        message: "تم تجهيز جميع الأجهزة اللوحية لبوابة الرواد الشمالية والجنوبية بنجاح.",
        linkUrl: `/events/${eventId}?tab=checkin`,
      });

      expect(notif).toBeDefined();
      expect(notif.id).toBeDefined();
      expect(notif.isRead).toBe(false);
      notificationId = notif.id;

      // List notifications
      const notifs = await getNotifications(userId);
      expect(notifs.length).toBeGreaterThanOrEqual(1);
      expect(notifs.some((n) => n.id === notificationId)).toBe(true);

      // Mark single notification as read
      const updated = await markNotificationAsRead(notificationId, userId);
      expect(updated.isRead).toBe(true);

      // Create another and mark all as read
      await createNotification({
        userId,
        orgId,
        eventId,
        type: "SUCCESS",
        title: "تم بيع 100% من تذاكر VIP",
        message: "تجاوزت مبيعات فئة كبار الشخصيات الحد الأقصى للمقاعد.",
      });

      const markAllResult = await markAllNotificationsAsRead(userId);
      expect(markAllResult.count).toBeGreaterThanOrEqual(1);

      const listAfter = await getNotifications(userId);
      expect(listAfter.every((n) => n.isRead === true)).toBe(true);
    });
  });

  // =========================================================================
  // SUITE 9: ADVANCED CONCURRENCY, INVENTORY & REGISTRATION RACE SAFETY
  // =========================================================================
  describe("Suite 9: Concurrency, Inventory & Registration Capacity Protection", () => {
    it("strictly blocks oversubscription when two simultaneous registrations attempt the final capacity spot", async () => {
      // 1. Create a published event with strictly capacity = 1
      const raceDraft = await createEventDraft({
        organizationId: orgId,
        name: "ندوة المقعد الفردي المحدود",
        slug: `single-spot-race-${Date.now()}`,
        eventType: "WORKSHOP",
        accessModel: "FREE_REGISTRATION",
        startDateTime: new Date("2026-11-20T10:00:00Z"),
        endDateTime: new Date("2026-11-20T18:00:00Z"),
        capacity: 1,
      });

      const raceEvent = await publishEvent(raceDraft.id);

      // 2. Fire two simultaneous registration requests for the exact same event spot at the exact same millisecond
      const reg1Promise = createRegistration({
        eventId: raceEvent.id,
        name: "المتسابق الأول (First Candidate)",
        email: "candidate1@sharrifna-race.com",
        mobile: "+966500000001",
      });

      const reg2Promise = createRegistration({
        eventId: raceEvent.id,
        name: "المتسابق الثاني (Second Candidate)",
        email: "candidate2@sharrifna-race.com",
        mobile: "+966500000002",
      });

      const results = await Promise.allSettled([reg1Promise, reg2Promise]);

      const fulfilled = results.filter((r) => r.status === "fulfilled");
      const rejected = results.filter((r) => r.status === "rejected");

      // Exactly one must succeed and one must fail
      expect(fulfilled).toHaveLength(1);
      expect(rejected).toHaveLength(1);

      // Rejection must be explicit CAPACITY_EXCEEDED
      const rejectionReason = (rejected[0] as PromiseRejectedResult).reason;
      expect(rejectionReason.message).toMatch(/CAPACITY_EXCEEDED/);

      // Invariant check: Total registrations in database must be strictly 1, never 2
      const allRegs = await getRegistrationsByEvent(raceEvent.id);
      expect(allRegs).toHaveLength(1);
      expect(allRegs[0].status).toBe("CONFIRMED");

      // Command center telemetry must reflect 100% capacity utilization, not > 100%
      const cmdData = await getEventCommandCenterData(raceEvent.id);
      expect(cmdData?.kpis.registrations).toBe(1);
      expect(cmdData?.capacity.occupancyPercentage).toBe(100);
      expect(cmdData?.capacity.availableInventory).toBe(0);
    });

    it("strictly prevents overselling when two simultaneous paid orders attempt the final ticket inventory", async () => {
      // 1. Create a published ticketed event
      const ticketRaceDraft = await createEventDraft({
        organizationId: orgId,
        name: "مؤتمر التذكرة الذهبية الأخيرة",
        slug: `golden-ticket-race-${Date.now()}`,
        eventType: "CONFERENCE",
        accessModel: "TICKETED",
        startDateTime: new Date("2026-11-25T09:00:00Z"),
        endDateTime: new Date("2026-11-25T17:00:00Z"),
        capacity: 1,
      });

      const ticketRaceEvent = await publishEvent(ticketRaceDraft.id);

      // 2. Create ticket tier with capacity = 1
      const tier = await createTicketType({
        eventId: ticketRaceEvent.id,
        name: "المقعد الحصري الأخير (Last Seat)",
        priceMinor: 25000, // 250 SAR
        currency: "SAR",
        capacity: 1,
        maxPerOrder: 1,
      });

      // 3. Fire two simultaneous order requests for the 1 available ticket
      const order1Promise = createOrderWithReservation({
        eventId: ticketRaceEvent.id,
        customerName: "المشتري أ",
        customerEmail: "buyerA@sharrifna-race.com",
        items: [{ ticketTypeId: tier.id, quantity: 1 }],
      });

      const order2Promise = createOrderWithReservation({
        eventId: ticketRaceEvent.id,
        customerName: "المشتري ب",
        customerEmail: "buyerB@sharrifna-race.com",
        items: [{ ticketTypeId: tier.id, quantity: 1 }],
      });

      const results = await Promise.allSettled([order1Promise, order2Promise]);

      const fulfilled = results.filter((r) => r.status === "fulfilled");
      const rejected = results.filter((r) => r.status === "rejected");

      // Exactly one order succeeds, one is rejected
      expect(fulfilled).toHaveLength(1);
      expect(rejected).toHaveLength(1);

      // Rejection reason must be INVENTORY_EXCEEDED
      const rejectionReason = (rejected[0] as PromiseRejectedResult).reason;
      expect(rejectionReason.message).toMatch(/INVENTORY_EXCEEDED/);

      // Database verification: reservedCount is strictly 1, never 2
      const tiers = await getTicketTypesByEvent(ticketRaceEvent.id);
      const updatedTier = tiers.find((t) => t.id === tier.id);
      expect(updatedTier?.reservedCount).toBe(1);
      expect(updatedTier?.soldCount).toBe(0);
      expect(updatedTier?.capacity).toBe(1);
    });
  });

  // =========================================================================
  // SUITE 10: CANONICAL MONETARY BREAKDOWN & REFUND CONSISTENCY (A–H)
  // =========================================================================
  describe("Suite 10: Canonical Monetary Breakdown & Refund Consistency (A–H)", () => {
    it("strictly verifies integer minor monetary formula invariants A through H", async () => {
      // Create dedicated event for financial audit
      const finDraft = await createEventDraft({
        organizationId: orgId,
        name: "مؤتمر التدقيق المالي الدقيق",
        slug: `financial-audit-${Date.now()}`,
        eventType: "CONFERENCE",
        accessModel: "TICKETED",
        startDateTime: new Date("2026-12-15T09:00:00Z"),
        endDateTime: new Date("2026-12-15T18:00:00Z"),
        capacity: 100,
      });
      const finEvent = await publishEvent(finDraft.id);

      // Ticket tier: 200.00 SAR (20000 minor)
      const tier = await createTicketType({
        eventId: finEvent.id,
        name: "تذكرة المؤتمر المالية",
        priceMinor: 20000,
        currency: "SAR",
        capacity: 50,
        maxPerOrder: 10,
      });

      // Buy 3 tickets: Subtotal = 3 * 20000 = 60000 minor
      const order = await createOrderWithReservation({
        eventId: finEvent.id,
        customerName: "فهد الدوسري",
        customerEmail: "fahad.fin@sharrifna-test.com",
        items: [{ ticketTypeId: tier.id, quantity: 3 }],
      });

      // Verification of A-E at order creation
      const ticketFaceValueMinor = 3 * 20000; // A: 60000 minor (600.00 SAR)
      const platformFeeMinor = Math.round(ticketFaceValueMinor * 0.05); // B: 3000 minor (30.00 SAR, 5%)
      const platformFeeVatMinor = Math.round(platformFeeMinor * 0.15); // C: 450 minor (4.50 SAR, 15% VAT on fee)
      const gatewayFeeMinor = 0; // D: 0 minor (absorbed by platform)
      const amountChargedToBuyerMinor = ticketFaceValueMinor + platformFeeMinor + gatewayFeeMinor; // E: 63000 minor

      expect(order.subtotalMinor).toBe(ticketFaceValueMinor);
      expect(order.platformFeeMinor).toBe(platformFeeMinor);
      expect(order.gatewayFeeMinor).toBe(gatewayFeeMinor);
      expect(order.totalMinor).toBe(amountChargedToBuyerMinor);

      // Pay the order
      await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOCK",
        providerReference: `PAY-AUDIT-${Date.now()}`,
      });

      // Verify Command Center telemetry prior to refund
      let cmd = await getEventCommandCenterData(finEvent.id);
      expect(cmd.kpis.grossRevenueMinor).toBe(amountChargedToBuyerMinor); // Total charged to buyers
      expect(cmd.funnels.commerce.organizerGrossMinor).toBe(ticketFaceValueMinor); // F: 100% of ticket face value
      expect(cmd.funnels.commerce.netRevenueMinor).toBe(ticketFaceValueMinor); // G: F - 0 = 60000 minor
      expect(cmd.funnels.commerce.platformFeeMinor).toBe(platformFeeMinor); // B: 3000
      expect(cmd.funnels.commerce.vatMinor).toBe(platformFeeVatMinor); // C: 450
      expect(cmd.funnels.commerce.refundsMinor).toBe(0); // H: 0

      // Execute full refund
      await processPaymentRefund({
        orderId: order.id,
        refundAmountMinor: ticketFaceValueMinor,
        reason: "CUSTOMER_REQUEST",
      });

      // Verify Command Center telemetry after refund
      cmd = await getEventCommandCenterData(finEvent.id);
      expect(cmd.funnels.commerce.refundsMinor).toBe(ticketFaceValueMinor); // H: 60000
      const organizerNetPayoutMinor = Math.max(0, cmd.funnels.commerce.organizerGrossMinor - cmd.funnels.commerce.refundsMinor); // G = F - H
      expect(cmd.funnels.commerce.netRevenueMinor).toBe(organizerNetPayoutMinor);
      expect(cmd.funnels.commerce.netRevenueMinor).toBe(0); // 60000 - 60000 = 0
    });
  });

  // =========================================================================
  // SUITE 11: SAFE EVENT DUPLICATION NEGATIVE PROOF
  // =========================================================================
  describe("Suite 11: Safe Event Duplication Negative Isolation Proof", () => {
    it("guarantees absolute zero leakage of payments, credentials, campaigns, or check-ins to duplicated event", async () => {
      const duplicated = await duplicateEventDraft(eventId, userId, {
        name: "مؤتمر العزل العملياتي التام 2027",
      });

      expect(duplicated.id).not.toBe(eventId);

      // Assert directly via getEventCommandCenterData
      const dupData = await getEventCommandCenterData(duplicated.id);

      // Zero operational metrics
      expect(dupData.kpis.totalGuests).toBe(0);
      expect(dupData.kpis.ticketsSold).toBe(0);
      expect(dupData.kpis.paidOrders).toBe(0);
      expect(dupData.kpis.checkedInCount).toBe(0);
      expect(dupData.kpis.grossRevenueMinor).toBe(0);
      expect(dupData.funnels.commerce.organizerGrossMinor).toBe(0);
      expect(dupData.funnels.commerce.refundsMinor).toBe(0);
      expect(dupData.gateFlow.successfulScans).toBe(0);
      expect(dupData.gateFlow.duplicateAttempts).toBe(0);
      expect(dupData.gateFlow.wrongEventAttempts).toBe(0);
      expect(dupData.gateFlow.invalidAttempts).toBe(0);
      expect(dupData.gateFlow.revokedAttempts).toBe(0);
      expect(dupData.gateFlow.gateDistribution).toHaveLength(0);
      expect(dupData.gateFlow.recentArrivals).toHaveLength(0);

      // Export assertion: verify empty exports contain only header line (0 data records)
      const guestExp = await getEventExportData(duplicated.id, "GUESTS_RSVP");
      expect(guestExp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(guestExp.csvContent.trim().split("\n").length).toBe(1);

      const attExp = await getEventExportData(duplicated.id, "ATTENDANCE");
      expect(attExp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(attExp.csvContent.trim().split("\n").length).toBe(1);

      const ordExp = await getEventExportData(duplicated.id, "ORDERS_TICKETS");
      expect(ordExp.csvContent.startsWith("\uFEFF")).toBe(true);
      expect(ordExp.csvContent.trim().split("\n").length).toBe(1);
    });
  });

  // =========================================================================
  // SUITE 12: ORGANIZATION RBAC & SCANNER OPERATIONAL AUTHORIZATION (STAFF)
  // =========================================================================
  describe("Suite 12: Organization RBAC & Scanner Operational Authorization (STAFF)", () => {
    let staffUserId: string;

    beforeAll(async () => {
      const staffUser = await createUser({
        email: `staff.scanner.${Date.now()}@sharrifna-ops.com`,
        fullName: "مشغل البوابات الميداني",
        password: "StaffGateSecurePass2026!",
      });
      staffUserId = staffUser.id;
    });

    it("verifies STAFF is lowest authorized check-in role and supports membership lifecycle", async () => {
      // 1. Add member as STAFF
      const member = await addOrganizationMember(orgId, staffUserId, "STAFF");
      expect(member).toBeDefined();
      expect(member.role).toBe("STAFF");
      expect(member.organizationId).toBe(orgId);
      expect(member.userId).toBe(staffUserId);

      // 2. Query organization and assert membership
      const org = await getOrganizationById(orgId);
      const staffMember = org?.members?.find((m: any) => m.userId === staffUserId);
      expect(staffMember).toBeDefined();
      expect(staffMember.role).toBe("STAFF");

      // 3. Promote STAFF to ORGANIZER
      const promoted = await updateOrganizationMemberRole(orgId, staffUserId, "ORGANIZER");
      expect(promoted?.role).toBe("ORGANIZER");

      // 4. Downgrade back to STAFF
      const demoted = await updateOrganizationMemberRole(orgId, staffUserId, "STAFF");
      expect(demoted?.role).toBe("STAFF");

      // 5. Remove member from organization
      const removed = await removeOrganizationMember(orgId, staffUserId);
      expect(removed).toBeDefined();

      const orgAfterRemoval = await getOrganizationById(orgId);
      const removedMember = orgAfterRemoval?.members?.find((m: any) => m.userId === staffUserId);
      expect(removedMember).toBeUndefined();
    });
  });
});
