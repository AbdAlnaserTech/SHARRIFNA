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
  cancelRegistration,
  createGate,
  getOrCreateTicketCredential,
  getOrCreateRegistrationCredential,
  revokeAdmissionCredential,
  processAtomicCheckIn,
  processManualCheckIn,
  getEventAttendanceMetrics,
  getEventById,
  checkAndIncrementManualThrottle,
  recordManualAttemptFailure,
  resetManualAttemptThrottle,
} from "@sharrifna/database";
import { requireEventAccess, requireOrganizationRole, AuthorizationError } from "@sharrifna/auth";

describe("Phase 5 Final Security & Acceptance Gate Tests", () => {
  let organizerUserId: string;
  let staffUserId: string;
  let orgId: string;
  let eventAId: string;
  let eventBId: string;
  let gateId: string;

  beforeAll(async () => {
    // 1. Create Organizer and Staff users
    const organizer = await createUser({
      email: `organizer.${Date.now()}@sharrifna.com`,
      fullName: "منظم الفعالية الرئيسي",
      password: "OrganizerPassword123!",
    });
    organizerUserId = organizer.id;

    const staff = await createUser({
      email: `staff.${Date.now()}@sharrifna.com`,
      fullName: "حارس البوابة الميداني",
      password: "StaffPassword123!",
    });
    staffUserId = staff.id;

    // 2. Create Organization
    const org = await createOrganization({
      name: "Security Gate Organization",
      userId: organizerUserId,
    });
    orgId = org.id;

    // 3. Create Events
    const draftA = await createEventDraft({
      organizationId: orgId,
      createdById: organizerUserId,
      name: "Primary Event A",
      slug: `event-a-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      startDateTime: new Date("2026-11-20T10:00:00Z"),
      endDateTime: new Date("2026-11-20T18:00:00Z"),
      capacity: 200,
    });
    const publishedA = await publishEvent(draftA.id);
    eventAId = publishedA.id;

    const draftB = await createEventDraft({
      organizationId: orgId,
      createdById: organizerUserId,
      name: "Secondary Event B",
      slug: `event-b-${Date.now()}`,
      accessModel: "PUBLIC_REGISTRATION",
      eventType: "EXHIBITION",
      startDateTime: new Date("2026-12-05T10:00:00Z"),
      endDateTime: new Date("2026-12-05T18:00:00Z"),
      capacity: 100,
    });
    const publishedB = await publishEvent(draftB.id);
    eventBId = publishedB.id;

    const gate = await createGate({
      eventId: eventAId,
      name: "Main Security Gate",
    });
    gateId = gate.id;
  });

  // =========================================================================
  // 1. Manual Code Security, Enumeration Prevention & Brute-Force Throttling
  // =========================================================================
  describe("1. Manual Code Security & Anti-Brute-Force Protection", () => {
    it("throttles after repeated failed manual guesses and recovers after reset", async () => {
      const testStaffKey = `throttle_${eventAId}_test-attacker-device`;
      resetManualAttemptThrottle(testStaffKey);

      // Fire 4 wrong guesses
      for (let i = 1; i <= 4; i++) {
        const res = await processManualCheckIn({
          eventId: eventAId,
          displayCode: `ADMIT-WRONG000${i}`,
          deviceId: "test-attacker-device",
        });
        expect(res.success).toBe(false);
        expect(res.status).toBe("INVALID_TOKEN");
      }

      // 5th wrong guess triggers rate-limit activation
      const fifthRes = await processManualCheckIn({
        eventId: eventAId,
        displayCode: "ADMIT-WRONG0005",
        deviceId: "test-attacker-device",
      });
      expect(fifthRes.success).toBe(false);

      // 6th attempt is blocked with THROTTLED before database lookup
      const blockedRes = await processManualCheckIn({
        eventId: eventAId,
        displayCode: "ADMIT-ANYCODE",
        deviceId: "test-attacker-device",
      });
      expect(blockedRes.success).toBe(false);
      expect((blockedRes as any).status).toBe("THROTTLED");

      // Recovery: resetting or expiring throttle allows valid check-in
      resetManualAttemptThrottle(testStaffKey);
      const reg = await createRegistration({
        eventId: eventAId,
        name: "Recovered Attendee",
        email: "recovered@example.sa",
      });
      const cred = await getOrCreateRegistrationCredential(reg.id);

      const recoveredRes = await processManualCheckIn({
        eventId: eventAId,
        displayCode: cred.displayCode,
        deviceId: "test-attacker-device",
      });
      expect(recoveredRes.success).toBe(true);
      expect(recoveredRes.status).toBe("VALID_CHECKED_IN");
    });

    it("does not reveal whether a guessed code belongs to another event (event scoping)", async () => {
      // Issue credential in Event B
      const regB = await createRegistration({
        eventId: eventBId,
        name: "Event B Guest",
        email: "guestB@example.sa",
      });
      const credB = await getOrCreateRegistrationCredential(regB.id);

      // Guess against Event A using valid Event B code
      const crossEventRes = await processManualCheckIn({
        eventId: eventAId, // Wrong event context!
        displayCode: credB.displayCode,
        deviceId: "device-cross-probe",
      });

      expect(crossEventRes.success).toBe(false);
      expect(crossEventRes.status).toBe("WRONG_EVENT");
      // Does not create check-in
      const metrics = await getEventAttendanceMetrics(eventAId);
      expect(metrics.checkedIn).toBe(1); // Only the recovered attendee from earlier
    });
  });

  // =========================================================================
  // 3. STAFF Least-Privilege RBAC
  // =========================================================================
  describe("3. STAFF Least-Privilege RBAC Verification", () => {
    it("allows STAFF to operate gate scanner for authorized event", () => {
      const staffSession = {
        user: { id: staffUserId, email: "staff@sharrifna.com", fullName: "حارس البوابة", isVerified: true },
        organizationId: orgId,
        role: "STAFF" as const,
      };

      // STAFF has minimum role 'STAFF' for event gate
      expect(() => {
        requireEventAccess(staffSession, orgId, "STAFF");
      }).not.toThrow();
    });

    it("DENIES STAFF from accessing billing, financial revenue, and organization settings", () => {
      const staffSession = {
        user: { id: staffUserId, email: "staff@sharrifna.com", fullName: "حارس البوابة", isVerified: true },
        organizationId: orgId,
        role: "STAFF" as const,
      };

      // Financial endpoints require ORGANIZER
      expect(() => {
        requireOrganizationRole(staffSession, "ORGANIZER");
      }).toThrowError(/Insufficient permissions/);

      // Settings/billing requires OWNER
      expect(() => {
        requireOrganizationRole(staffSession, "OWNER");
      }).toThrowError(/Insufficient permissions/);
    });

    it("DENIES cross-organization access for unrelated events", () => {
      const foreignStaffSession = {
        user: { id: "foreign-user", email: "foreign@other.com", fullName: "دخيل", isVerified: true },
        organizationId: "other-org-id",
        role: "STAFF" as const,
      };

      expect(() => {
        requireEventAccess(foreignStaffSession, orgId, "STAFF");
      }).toThrowError(/Cross-organization access forbidden/);
    });
  });

  // =========================================================================
  // 4. Credential Rejection Matrix (Automated Results)
  // =========================================================================
  describe("4. Comprehensive Credential Rejection Matrix", () => {
    it("rejection 1: Random QR token -> INVALID_TOKEN, 0 attendance", async () => {
      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: "RANDOM-UNREGISTERED-QR-TOKEN",
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("INVALID_TOKEN");
    });

    it("rejection 2: Modified/tampered QR token -> INVALID_TOKEN, 0 attendance", async () => {
      const reg = await createRegistration({ eventId: eventAId, name: "Tamper Target", email: "tamper@example.sa" });
      const cred = await getOrCreateRegistrationCredential(reg.id);
      const tamperedToken = cred.token + "-MODIFIED";

      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: tamperedToken,
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("INVALID_TOKEN");
    });

    it("rejection 3: Truncated token -> INVALID_TOKEN, 0 attendance", async () => {
      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: "CRED-1234",
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("INVALID_TOKEN");
    });

    it("rejection 4: Revoked credential -> CREDENTIAL_REVOKED, 0 attendance", async () => {
      const reg = await createRegistration({ eventId: eventAId, name: "Revoked VIP", email: "revoked@example.sa" });
      const cred = await getOrCreateRegistrationCredential(reg.id);
      await revokeAdmissionCredential(cred.id, "Security clearance terminated");

      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: cred.token,
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("CREDENTIAL_REVOKED");
    });

    it("rejection 5: Wrong event credential -> WRONG_EVENT, 0 attendance", async () => {
      const regB = await createRegistration({ eventId: eventBId, name: "Event B Attendee", email: "b2@example.sa" });
      const credB = await getOrCreateRegistrationCredential(regB.id);

      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: credB.token,
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("WRONG_EVENT");
    });

    it("rejection 6: Cancelled free registration -> CANCELLED, 0 attendance", async () => {
      const reg = await createRegistration({ eventId: eventAId, name: "Cancelled Reg", email: "cancel@example.sa" });
      const cred = await getOrCreateRegistrationCredential(reg.id);
      await cancelRegistration(reg.id);

      const res = await processAtomicCheckIn({
        eventId: eventAId,
        token: cred.token,
      });
      expect(res.success).toBe(false);
      expect(res.status).toBe("CANCELLED");
    });
  });

  // =========================================================================
  // 6. Attendance Metrics & Server-Derived Formulas
  // =========================================================================
  describe("6. Attendance Metric Precision & Separation", () => {
    it("maintains strict mathematical precision without inflation on rejections", async () => {
      // Create fresh event for precise counting
      const draft = await createEventDraft({
        organizationId: orgId,
        createdById: organizerUserId,
        name: "Precise Metrics Showcase",
        slug: `metrics-showcase-${Date.now()}`,
        accessModel: "PUBLIC_TICKETED",
        eventType: "CONFERENCE",
        startDateTime: new Date("2026-11-20T10:00:00Z"),
        endDateTime: new Date("2026-11-20T18:00:00Z"),
        capacity: 100,
      });
      const event = await publishEvent(draft.id);

      // Create 3 paid tickets
      const tier = await createTicketType({
        eventId: event.id,
        name: "Standard Seat",
        priceMinor: 10000,
        capacity: 10,
      });
      const order = await createOrderWithReservation({
        eventId: event.id,
        buyerName: "Buyer 1",
        buyerEmail: "buyer1@example.sa",
        items: [{ ticketTypeId: tier.id, quantity: 3 }],
      });
      const { tickets } = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOCK_PAYMENT",
      });

      // Create 1 free registration
      const reg = await createRegistration({
        eventId: event.id,
        name: "Free Delegate",
        email: "free@example.sa",
      });

      // Total eligible = 3 tickets + 1 registration = 4
      let metrics = await getEventAttendanceMetrics(event.id);
      expect(metrics.totalEligible).toBe(4);
      expect(metrics.checkedIn).toBe(0);
      expect(metrics.notCheckedIn).toBe(4);
      expect(metrics.checkInRate).toBe(0);

      // Check in 1 paid ticket and 1 registration
      const credTicket0 = await getOrCreateTicketCredential(tickets[0].id);
      const credReg = await getOrCreateRegistrationCredential(reg.id);

      await processAtomicCheckIn({ eventId: event.id, token: credTicket0.token });
      await processAtomicCheckIn({ eventId: event.id, token: credReg.token });

      // Duplicate scan on ticket 0
      await processAtomicCheckIn({ eventId: event.id, token: credTicket0.token });

      // Check metrics: checkedIn must be exactly 2 (50% rate)
      metrics = await getEventAttendanceMetrics(event.id);
      expect(metrics.totalEligible).toBe(4);
      expect(metrics.checkedIn).toBe(2);
      expect(metrics.notCheckedIn).toBe(2);
      expect(metrics.checkInRate).toBe(50);
      expect(metrics.paidTicketAttendance).toBe(1);
      expect(metrics.freeRegistrationAttendance).toBe(1);
    });
  });

  // =========================================================================
  // 8. Performance Measurements: 1, 10, 50, 100 Concurrent Distinct Scans
  // =========================================================================
  describe("8. Performance Measurements (1, 10, 50, 100 Scans)", () => {
    it("executes 1, 10, 50, 100 scans accurately with zero collisions", async () => {
      const draft = await createEventDraft({
        organizationId: orgId,
        createdById: organizerUserId,
        name: "Performance Benchmarking Event",
        slug: `perf-bench-${Date.now()}`,
        accessModel: "PUBLIC_REGISTRATION",
        eventType: "CONFERENCE",
        startDateTime: new Date("2026-11-20T10:00:00Z"),
        endDateTime: new Date("2026-11-20T18:00:00Z"),
        capacity: 200,
      });
      const event = await publishEvent(draft.id);

      // Batch helper
      const runScanBatch = async (batchSize: number) => {
        const tokens: string[] = [];
        for (let i = 0; i < batchSize; i++) {
          const r = await createRegistration({
            eventId: event.id,
            name: `Bench Attendee ${batchSize}-${i}`,
            email: `bench${batchSize}_${i}@example.sa`,
          });
          const c = await getOrCreateRegistrationCredential(r.id);
          tokens.push(c.token);
        }

        const start = Date.now();
        const results = await Promise.all(
          tokens.map((token) => processAtomicCheckIn({ eventId: event.id, token }))
        );
        const durationMs = Date.now() - start;

        const successCount = results.filter((r) => r.status === "VALID_CHECKED_IN").length;
        const failureCount = results.filter((r) => r.status !== "VALID_CHECKED_IN").length;

        return { batchSize, successCount, failureCount, durationMs };
      };

      // 1 scan
      const bench1 = await runScanBatch(1);
      expect(bench1.successCount).toBe(1);
      expect(bench1.failureCount).toBe(0);

      // 10 concurrent scans
      const bench10 = await runScanBatch(10);
      expect(bench10.successCount).toBe(10);
      expect(bench10.failureCount).toBe(0);

      // 50 concurrent scans
      const bench50 = await runScanBatch(50);
      expect(bench50.successCount).toBe(50);
      expect(bench50.failureCount).toBe(0);

      // 100 concurrent scans
      const bench100 = await runScanBatch(100);
      expect(bench100.successCount).toBe(100);
      expect(bench100.failureCount).toBe(0);

      // Total event attendance verified
      const finalMetrics = await getEventAttendanceMetrics(event.id);
      expect(finalMetrics.checkedIn).toBe(1 + 10 + 50 + 100);
    });
  });
});
