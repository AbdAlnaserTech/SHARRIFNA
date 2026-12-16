import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as getTasksRoute, POST as postTasksRoute } from "../../apps/web/src/app/api/v1/events/[id]/tasks/route";
import { PATCH as patchTaskRoute, DELETE as deleteTaskRoute } from "../../apps/web/src/app/api/v1/events/[id]/tasks/[taskId]/route";
import { GET as getTimelineRoute, POST as postTimelineRoute, PUT as putTimelineRoute } from "../../apps/web/src/app/api/v1/events/[id]/timeline/route";
import { PATCH as patchTimelineRoute, DELETE as deleteTimelineRoute } from "../../apps/web/src/app/api/v1/events/[id]/timeline/[itemId]/route";
import { GET as getBudgetRoute, POST as postBudgetPlanRoute } from "../../apps/web/src/app/api/v1/events/[id]/budget/route";
import { POST as postExpenseRoute } from "../../apps/web/src/app/api/v1/events/[id]/budget/expenses/route";
import { DELETE as deleteExpenseRoute } from "../../apps/web/src/app/api/v1/events/[id]/budget/expenses/[expenseId]/route";
import { GET as getVendorsRoute, POST as postVendorsRoute } from "../../apps/web/src/app/api/v1/events/[id]/vendors/route";
import { PATCH as patchVendorRoute, DELETE as deleteVendorRoute } from "../../apps/web/src/app/api/v1/events/[id]/vendors/[vendorId]/route";
import { GET as getSeatingRoute, POST as postTableRoute } from "../../apps/web/src/app/api/v1/events/[id]/seating/route";
import { POST as assignSeatRoute } from "../../apps/web/src/app/api/v1/events/[id]/seating/assign/route";
import { POST as unassignSeatRoute } from "../../apps/web/src/app/api/v1/events/[id]/seating/unassign/route";
import {
  createUser,
  createOrganization,
  createEventDraft,
  createSessionToken,
  createGuest,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";

describe("Phase C: Operational APIs Security, RBAC & Tenant Isolation Suite", () => {
  let ownerUser: any;
  let ownerOrg: any;
  let ownerEvent: any;
  let ownerSessionToken: string;

  let attackerUser: any;
  let attackerOrg: any;
  let attackerSessionToken: string;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();
    // 1. Authorized Owner setup
    ownerUser = await createUser({
      email: `owner-${Date.now()}-${Math.random().toString(36).substring(2, 6)}@example.com`,
      password: "Password123!",
      fullName: "Owner User",
    });

    ownerOrg = await createOrganization({
      name: `Owner Org ${Date.now()}`,
      slug: `owner-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: ownerUser.id,
    });

    ownerEvent = await createEventDraft({
      organizationId: ownerOrg.id,
      createdById: ownerUser.id,
      name: "Security Audited Gala 2026",
      slug: `audit-gala-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "GALA",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-12-01T18:00:00Z"),
    });

    ownerSessionToken = createSessionToken(ownerUser.id, ownerOrg.id, "OWNER");

    // 2. Attacker / Tenant B setup
    attackerUser = await createUser({
      email: `attacker-${Date.now()}-${Math.random().toString(36).substring(2, 6)}@example.com`,
      password: "Password123!",
      fullName: "Rogue User",
    });

    attackerOrg = await createOrganization({
      name: `Rogue Org ${Date.now()}`,
      slug: `rogue-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: attackerUser.id,
    });

    attackerSessionToken = createSessionToken(attackerUser.id, attackerOrg.id, "OWNER");
  });

  const createReq = (url: string, method = "GET", body?: any, token?: string) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["cookie"] = `sharrifna_session=${token}`;
    }
    return new NextRequest(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  // =========================================================================
  // 1. UNAUTHENTICATED REQUESTS (401)
  // =========================================================================
  describe("Authentication Gate (401 Unauthorized)", () => {
    it("rejects unauthenticated requests to tasks API", async () => {
      const res = await getTasksRoute(createReq(`http://localhost/api/v1/events/${ownerEvent.id}/tasks`), {
        params: Promise.resolve({ id: ownerEvent.id }),
      });
      expect(res.status).toBe(401);
    });

    it("rejects unauthenticated requests to timeline API", async () => {
      const res = await getTimelineRoute(createReq(`http://localhost/api/v1/events/${ownerEvent.id}/timeline`), {
        params: Promise.resolve({ id: ownerEvent.id }),
      });
      expect(res.status).toBe(401);
    });

    it("rejects unauthenticated requests to budget API", async () => {
      const res = await getBudgetRoute(createReq(`http://localhost/api/v1/events/${ownerEvent.id}/budget`), {
        params: Promise.resolve({ id: ownerEvent.id }),
      });
      expect(res.status).toBe(401);
    });

    it("rejects unauthenticated requests to vendors API", async () => {
      const res = await getVendorsRoute(createReq(`http://localhost/api/v1/events/${ownerEvent.id}/vendors`), {
        params: Promise.resolve({ id: ownerEvent.id }),
      });
      expect(res.status).toBe(401);
    });

    it("rejects unauthenticated requests to seating API", async () => {
      const res = await getSeatingRoute(createReq(`http://localhost/api/v1/events/${ownerEvent.id}/seating`), {
        params: Promise.resolve({ id: ownerEvent.id }),
      });
      expect(res.status).toBe(401);
    });
  });

  // =========================================================================
  // 2. CROSS-TENANT ISOLATION (403 FORBIDDEN)
  // =========================================================================
  describe("Multi-Tenant Isolation (403 Forbidden)", () => {
    it("strictly blocks Tenant B from reading or creating tasks for Tenant A", async () => {
      // Read
      const getRes = await getTasksRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/tasks`, "GET", undefined, attackerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(getRes.status).toBe(403);

      // Create
      const postRes = await postTasksRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/tasks`, "POST", { title: "مهمة خبيثة" }, attackerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(postRes.status).toBe(403);
    });

    it("strictly blocks Tenant B from accessing or creating timeline items for Tenant A", async () => {
      const postRes = await postTimelineRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/timeline`,
          "POST",
          { title: "فقرة دخيلة", startTime: "10:00", endTime: "11:00" },
          attackerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(postRes.status).toBe(403);
    });

    it("strictly blocks Tenant B from reading or altering Tenant A's budget and expenses", async () => {
      // Read budget
      const getRes = await getBudgetRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/budget`, "GET", undefined, attackerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(getRes.status).toBe(403);

      // Create expense
      const postRes = await postExpenseRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/budget/expenses`,
          "POST",
          { category: "OTHER", description: "مصروف احتيالي", amountMinor: 100000, expenseDate: "2026-10-26" },
          attackerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(postRes.status).toBe(403);
    });

    it("strictly blocks Tenant B from reading or creating vendors for Tenant A", async () => {
      const postRes = await postVendorsRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/vendors`,
          "POST",
          { name: "مورد دخيل", contactName: "مهاجم", phone: "0500000000" },
          attackerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(postRes.status).toBe(403);
    });

    it("strictly blocks Tenant B from modifying or assigning seating for Tenant A", async () => {
      const postRes = await postTableRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating`,
          "POST",
          { tableNumber: 99, name: "طاولة دخيلة", capacity: 10 },
          attackerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(postRes.status).toBe(403);
    });
  });

  // =========================================================================
  // 3. INPUT VALIDATION & BUSINESS RULES (400)
  // =========================================================================
  describe("Input Validation & Invariant Enforcement", () => {
    it("validates task input and rejects empty title (400)", async () => {
      const res = await postTasksRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/tasks`, "POST", { title: "" }, ownerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("VALIDATION_ERROR");
    });

    it("validates timeline input and rejects inverted time range (400)", async () => {
      const res = await postTimelineRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/timeline`,
          "POST",
          { title: "جلسة زمنية معكوسة", startTime: "20:00", endTime: "19:00" },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("VALIDATION_ERROR");
    });

    it("validates budget plan input and rejects negative amount (400)", async () => {
      const res = await postBudgetPlanRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/budget`,
          "POST",
          { category: "VENUE", description: "مبلغ سالب", plannedAmountMinor: -500 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("VALIDATION_ERROR");
    });

    it("validates vendor input and rejects short/missing phone (400)", async () => {
      const res = await postVendorsRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/vendors`,
          "POST",
          { name: "مورد بدون هاتف", contactName: "علي", phone: "123" },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("VALIDATION_ERROR");
    });

    it("validates table input and rejects zero/negative capacity (400)", async () => {
      const res = await postTableRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating`,
          "POST",
          { tableNumber: 1, name: "طاولة سعة صفر", capacity: 0 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("VALIDATION_ERROR");
    });
  });

  // =========================================================================
  // 4. END-TO-END OPERATIONAL LIFECYCLE THROUGH API ROUTES
  // =========================================================================
  describe("End-to-End Operational Lifecycle & Invariants via API", () => {
    it("manages task creation, completion toggle via PATCH, and deletion via API", async () => {
      // 1. Create Task
      const createRes = await postTasksRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/tasks`,
          "POST",
          { title: "تجهيز بطاقات الدعوة", priority: "HIGH", category: "CREATIVE" },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(createRes.status).toBe(201);
      const { data: task } = await createRes.json();
      expect(task.status).toBe("TODO");

      // 2. Patch Task to COMPLETED
      const patchRes = await patchTaskRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/tasks/${task.id}`,
          "PATCH",
          { status: "COMPLETED" },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id, taskId: task.id }) }
      );
      expect(patchRes.status).toBe(200);
      const patchedJson = await patchRes.json();
      expect(patchedJson.data.status).toBe("COMPLETED");
      expect(patchedJson.data.completedAt).toBeTruthy();

      // 3. Delete Task
      const delRes = await deleteTaskRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/tasks/${task.id}`,
          "DELETE",
          undefined,
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id, taskId: task.id }) }
      );
      expect(delRes.status).toBe(200);

      // 4. Verify Task is Gone
      const getRes = await getTasksRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/tasks`, "GET", undefined, ownerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      const getJson = await getRes.json();
      expect(getJson.data.some((t: any) => t.id === task.id)).toBe(false);
    });

    it("enforces table seating limits and duplicate seat migration via API", async () => {
      // 1. Create Guest
      const guest = await createGuest({
        eventId: ownerEvent.id,
        name: "عبدالعزيز التميمي",
        mobile: "+966551234567",
      });

      // 2. Create Table A (capacity 1)
      const tableARes = await postTableRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating`,
          "POST",
          { tableNumber: 1, name: "الطاولة أ", capacity: 1 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(tableARes.status).toBe(201);
      const { data: tableA } = await tableARes.json();

      // 3. Create Table B (capacity 5)
      const tableBRes = await postTableRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating`,
          "POST",
          { tableNumber: 2, name: "الطاولة ب", capacity: 5 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      const { data: tableB } = await tableBRes.json();

      // 4. Assign Guest to Table A
      const assignRes = await assignSeatRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating/assign`,
          "POST",
          { tableId: tableA.id, guestId: guest.id, seatNumber: 1 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(assignRes.status).toBe(200);

      // 5. Attempting to seat another guest on Table A (now full) -> FAILS
      const guest2 = await createGuest({
        eventId: ownerEvent.id,
        name: "سعود الدوسري",
        mobile: "+966559876543",
      });
      const overflowRes = await assignSeatRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating/assign`,
          "POST",
          { tableId: tableA.id, guestId: guest2.id },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(overflowRes.status).toBe(409);
      const overflowJson = await overflowRes.json();
      expect(overflowJson.error).toBe("CAPACITY_EXCEEDED");
      expect(overflowJson.message).toContain("TABLE_CAPACITY_EXCEEDED");

      // 6. Move Guest 1 to Table B -> auto-unseats from Table A
      const moveRes = await assignSeatRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating/assign`,
          "POST",
          { tableId: tableB.id, guestId: guest.id, seatNumber: 2 },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(moveRes.status).toBe(200);

      // 7. Check Seating Overview
      const seatingRes = await getSeatingRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/seating`, "GET", undefined, ownerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      const { data: seatingData } = await seatingRes.json();
      const updatedTableA = seatingData.tables.find((t: any) => t.id === tableA.id);
      const updatedTableB = seatingData.tables.find((t: any) => t.id === tableB.id);

      expect(updatedTableA.assignedGuests).toHaveLength(0); // Freed up
      expect(updatedTableB.assignedGuests).toHaveLength(1); // Seated on Table B

      // 8. Unassign Guest
      const unseatRes = await unassignSeatRoute(
        createReq(
          `http://localhost/api/v1/events/${ownerEvent.id}/seating/unassign`,
          "POST",
          { guestId: guest.id },
          ownerSessionToken
        ),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      expect(unseatRes.status).toBe(200);

      // Verify guest is back in unassigned guests list
      const finalSeatingRes = await getSeatingRoute(
        createReq(`http://localhost/api/v1/events/${ownerEvent.id}/seating`, "GET", undefined, ownerSessionToken),
        { params: Promise.resolve({ id: ownerEvent.id }) }
      );
      const { data: finalSeatingData } = await finalSeatingRes.json();
      expect(finalSeatingData.unassignedGuests.some((g: any) => g.id === guest.id)).toBe(true);
    });
  });
});
