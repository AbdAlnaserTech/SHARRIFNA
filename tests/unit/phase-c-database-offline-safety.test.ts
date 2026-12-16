import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import {
  createEventTask,
  getEventTasks,
  createTimelineItem,
  createBudgetPlanItem,
  createExpenseEntry,
  createEventVendor,
  createEventTable,
  assignGuestToTable,
  enablePhaseCTestMemoryMock,
  disablePhaseCTestMemoryMock,
  isPhaseCTestMemoryMockEnabled,
  setSimulateDbOffline,
  DatabaseUnavailableError,
  createUser,
  createOrganization,
  createEventDraft,
  createSessionToken,
  memoryStore,
} from "@sharrifna/database";
import { POST as postTasksRoute, GET as getTasksRoute } from "../../apps/web/src/app/api/v1/events/[id]/tasks/route";
import { POST as postTimelineRoute } from "../../apps/web/src/app/api/v1/events/[id]/timeline/route";
import { POST as postBudgetPlanRoute } from "../../apps/web/src/app/api/v1/events/[id]/budget/route";
import { POST as postVendorRoute } from "../../apps/web/src/app/api/v1/events/[id]/vendors/route";
import { POST as postTableRoute } from "../../apps/web/src/app/api/v1/events/[id]/seating/route";

describe("Phase C: Database Offline Safety, No Silent Memory Fallback & Fail-Safe Invariants", () => {
  let orgId: string;
  let eventId: string;
  let sessionToken: string;
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(async () => {
    // 1. Temporarily enable mock to set up event harness in memory
    enablePhaseCTestMemoryMock();
    const user = await createUser({
      email: `fail-safe-${Date.now()}@example.com`,
      password: "Password123!",
      fullName: "Fail Safe Tester",
    });
    const org = await createOrganization({
      name: `Fail Safe Org ${Date.now()}`,
      slug: `fail-safe-org-${Date.now()}`,
      ownerId: user.id,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: user.id,
      name: "Fail Safe Gala 2026",
      slug: `fail-safe-event-${Date.now()}`,
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
    });
    eventId = event.id;

    sessionToken = createSessionToken({
      userId: user.id,
      organizationId: orgId,
      role: "OWNER",
    });

    // 2. Disable mock mode and simulate DB offline so normal runtime fail-safe rules take effect
    disablePhaseCTestMemoryMock();
    setSimulateDbOffline(true);
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    disablePhaseCTestMemoryMock();
    setSimulateDbOffline(false);
  });

  describe("1. Service Layer Fail-Safe Protection (Database Offline)", () => {
    it("should strictly reject createEventTask and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createEventTask({
          eventId,
          organizationId: orgId,
          title: "Setup Grand Hall Stage",
          category: "LOGISTICS",
          priority: "HIGH",
          status: "TODO",
        })
      ).rejects.toThrow(DatabaseUnavailableError);

      // Verify no record was leaked into memoryStore
      const leaked = Array.from(memoryStore.eventTasks.values()).filter(
        (t: any) => t.title === "Setup Grand Hall Stage"
      );
      expect(leaked.length).toBe(0);
    });

    it("should strictly reject getEventTasks and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(getEventTasks(eventId, orgId)).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject createTimelineItem and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createTimelineItem({
          eventId,
          organizationId: orgId,
          title: "Keynote Address",
          startTime: "19:00",
          endTime: "20:00",
        })
      ).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject createBudgetPlanItem and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createBudgetPlanItem({
          eventId,
          organizationId: orgId,
          category: "VENUE",
          description: "Main Hall Booking",
          plannedAmountMinor: 5000000,
        })
      ).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject createExpenseEntry and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createExpenseEntry({
          eventId,
          organizationId: orgId,
          category: "CATERING",
          description: "Royal Dinner Buffet",
          amountMinor: 2500000,
          expenseDate: "2026-11-20",
        })
      ).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject createEventVendor and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createEventVendor({
          eventId,
          organizationId: orgId,
          name: "Lumiere A/V",
          contactName: "Ahmad",
          phone: "+966501234567",
        })
      ).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject createEventTable and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        createEventTable({
          eventId,
          organizationId: orgId,
          tableNumber: 1,
          name: "VIP Table 1",
          capacity: 10,
        })
      ).rejects.toThrow(DatabaseUnavailableError);
    });

    it("should strictly reject assignGuestToTable and throw DatabaseUnavailableError when DB is unreachable", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      await expect(
        assignGuestToTable(eventId, orgId, "tbl_dummy", "gst_dummy")
      ).rejects.toThrow(DatabaseUnavailableError);
    });
  });

  describe("2. HTTP API Fail-Safe & False-Success Prevention (503 Service Unavailable)", () => {
    it("should return HTTP 503 DATABASE_UNAVAILABLE from POST /api/v1/events/[id]/tasks when DB is offline", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      const req = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/tasks`, {
        method: "POST",
        headers: {
          Cookie: `sharrifna_session=${sessionToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Audio Check",
          category: "LOGISTICS",
          priority: "HIGH",
        }),
      });

      const res = await postTasksRoute(req, { params: Promise.resolve({ id: eventId }) });
      expect(res.status).toBe(503);

      const json = await res.json();
      expect(json.error).toBe("DATABASE_UNAVAILABLE");
      expect(json.message).toContain("Database service is temporarily unavailable");
    });

    it("should return HTTP 503 DATABASE_UNAVAILABLE from GET /api/v1/events/[id]/tasks when DB is offline", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      const req = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/tasks`, {
        method: "GET",
        headers: { Cookie: `sharrifna_session=${sessionToken}` },
      });

      const res = await getTasksRoute(req, { params: Promise.resolve({ id: eventId }) });
      expect(res.status).toBe(503);

      const json = await res.json();
      expect(json.error).toBe("DATABASE_UNAVAILABLE");
    });

    it("should return HTTP 503 from timeline, budget, vendors, and seating APIs when DB is offline", async () => {
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);

      // Timeline POST
      const timeReq = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/timeline`, {
        method: "POST",
        headers: { Cookie: `sharrifna_session=${sessionToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Opening", startTime: "18:00", endTime: "19:00" }),
      });
      const timeRes = await postTimelineRoute(timeReq, { params: Promise.resolve({ id: eventId }) });
      expect(timeRes.status).toBe(503);

      // Budget Plan POST
      const bReq = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/budget`, {
        method: "POST",
        headers: { Cookie: `sharrifna_session=${sessionToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ category: "VENUE", description: "Hall", plannedAmountMinor: 10000 }),
      });
      const bRes = await postBudgetPlanRoute(bReq, { params: Promise.resolve({ id: eventId }) });
      expect(bRes.status).toBe(503);

      // Vendors POST
      const vReq = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/vendors`, {
        method: "POST",
        headers: { Cookie: `sharrifna_session=${sessionToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Caterer", contactName: "Chef", phone: "+966500000000" }),
      });
      const vRes = await postVendorRoute(vReq, { params: Promise.resolve({ id: eventId }) });
      expect(vRes.status).toBe(503);

      // Seating POST
      const sReq = new NextRequest(`http://localhost:3000/api/v1/events/${eventId}/seating`, {
        method: "POST",
        headers: { Cookie: `sharrifna_session=${sessionToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ tableNumber: 1, name: "Table 1", capacity: 8 }),
      });
      const sRes = await postTableRoute(sReq, { params: Promise.resolve({ id: eventId }) });
      expect(sRes.status).toBe(503);
    });
  });

  describe("3. Production Environment Lockdown & Anti-Tamper Guard", () => {
    it("should strictly forbid enablePhaseCTestMemoryMock in production environment", () => {
      process.env.NODE_ENV = "production";

      expect(() => enablePhaseCTestMemoryMock()).toThrow("SECURITY_VIOLATION");
      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);
    });

    it("should always return false for isPhaseCTestMemoryMockEnabled in production mode", () => {
      // Even if flag was previously toggled before switching to production
      enablePhaseCTestMemoryMock();
      process.env.NODE_ENV = "production";

      expect(isPhaseCTestMemoryMockEnabled()).toBe(false);
    });
  });
});
