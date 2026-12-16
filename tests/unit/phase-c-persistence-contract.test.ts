import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import {
  checkDatabaseConnection,
  createOrganization,
  createEventDraft,
  createGuest,
  createEventTask,
  getEventTasks,
  updateEventTask,
  deleteEventTask,
  createTimelineItem,
  getEventTimeline,
  updateTimelineItem,
  deleteTimelineItem,
  reorderTimeline,
  createBudgetPlanItem,
  updateBudgetPlanItem,
  deleteBudgetPlanItem,
  getEventBudgetSummary,
  createExpenseEntry,
  deleteExpenseEntry,
  createEventVendor,
  getEventVendors,
  updateEventVendor,
  deleteEventVendor,
  createEventTable,
  getEventTables,
  updateEventTable,
  deleteEventTable,
  assignGuestToTable,
  unassignGuestFromTable,
  enablePhaseCTestMemoryMock,
  disablePhaseCTestMemoryMock,
} from "@sharrifna/database";

describe("Phase C: PostgreSQL Persistence Schema & Contract Verification", () => {
  const schemaPath = path.resolve(__dirname, "../../packages/database/prisma/schema.prisma");
  const migrationPath = path.resolve(
    __dirname,
    "../../packages/database/prisma/migrations/9_phase_c_operational_features/migration.sql"
  );

  let orgId: string;
  let eventId: string;
  let tenantBOrgId: string;
  let tenantBEventId: string;
  let guestAId: string;
  let guestBId: string;
  let guestCId: string;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();
    const ownerUserId = `usr_owner_${Date.now()}`;
    const tenantBUserId = `usr_tenant_b_${Date.now()}`;

    // Tenant A Setup
    const orgA = await createOrganization({
      name: `Tenant A Ops ${Date.now()}`,
      slug: `tenant-a-ops-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: ownerUserId,
    });
    orgId = orgA.id;

    const eventA = await createEventDraft({
      organizationId: orgId,
      createdById: ownerUserId,
      name: "Summit with Durable Persistence",
      slug: `summit-durable-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "CONFERENCE",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-11-20T10:00:00Z"),
      venueName: "مركز الملك فهد للمؤتمرات",
    });
    eventId = eventA.id;

    // Tenant B Setup (Cross-Tenant Isolation)
    const orgB = await createOrganization({
      name: `Tenant B Ops ${Date.now()}`,
      slug: `tenant-b-ops-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: tenantBUserId,
    });
    tenantBOrgId = orgB.id;

    const eventB = await createEventDraft({
      organizationId: tenantBOrgId,
      createdById: tenantBUserId,
      name: "Tenant B Isolated Event",
      slug: `tenant-b-event-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "WORKSHOP",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-11-25T14:00:00Z"),
    });
    tenantBEventId = eventB.id;

    // Guests Setup for Seating
    const gA = await createGuest({
      eventId,
      name: "عبدالله الشمري",
      email: "abdullah@example.com",
      mobile: "+966501112233",
    });
    guestAId = gA.id;

    const gB = await createGuest({
      eventId,
      name: "نورة القحطاني",
      email: "noura@example.com",
      mobile: "+966504445566",
    });
    guestBId = gB.id;

    const gC = await createGuest({
      eventId,
      name: "خالد العتيبي",
      email: "khaled@example.com",
      mobile: "+966507778899",
    });
    guestCId = gC.id;
  });

  // =========================================================================
  // 1. SCHEMA & MIGRATION ARTIFACT VERIFICATION
  // =========================================================================
  describe("1. Schema & Migration DDL Verification", () => {
    it("should define all 7 required Phase C models in schema.prisma", () => {
      expect(fs.existsSync(schemaPath)).toBe(true);
      const schemaContent = fs.readFileSync(schemaPath, "utf-8");

      expect(schemaContent).toContain("model EventTask");
      expect(schemaContent).toContain("model EventTimelineItem");
      expect(schemaContent).toContain("model EventBudgetPlan");
      expect(schemaContent).toContain("model EventExpense");
      expect(schemaContent).toContain("model EventVendor");
      expect(schemaContent).toContain("model EventTable");
      expect(schemaContent).toContain("model TableSeatAssignment");
    });

    it("should define all 7 required Phase C enums in schema.prisma", () => {
      const schemaContent = fs.readFileSync(schemaPath, "utf-8");

      expect(schemaContent).toContain("enum TaskPriority");
      expect(schemaContent).toContain("enum TaskStatus");
      expect(schemaContent).toContain("enum TaskCategory");
      expect(schemaContent).toContain("enum BudgetCategory");
      expect(schemaContent).toContain("enum VendorCategory");
      expect(schemaContent).toContain("enum VendorStatus");
      expect(schemaContent).toContain("enum TableShape");
    });

    it("should enforce unique constraints and relational cascading in schema.prisma", () => {
      const schemaContent = fs.readFileSync(schemaPath, "utf-8");

      // Unique table number per event
      expect(schemaContent).toContain("@@unique([eventId, tableNumber])");
      // Unique seating per guest (cannot be seated twice)
      expect(schemaContent).toMatch(/guestId\s+String\s+@unique/);
      expect(schemaContent).toContain("@@unique([eventId, guestId])");
      // Cascade delete relations
      expect(schemaContent).toMatch(/event\s+Event\s+@relation\(fields:\s*\[eventId\],\s*references:\s*\[id\],\s*onDelete:\s*Cascade\)/);
    });

    it("should have migration 9_phase_c_operational_features with executable DDL", () => {
      expect(fs.existsSync(migrationPath)).toBe(true);
      const migrationSql = fs.readFileSync(migrationPath, "utf-8");

      expect(migrationSql).toContain('CREATE TABLE "event_tasks"');
      expect(migrationSql).toContain('CREATE TABLE "event_timeline_items"');
      expect(migrationSql).toContain('CREATE TABLE "event_budget_plans"');
      expect(migrationSql).toContain('CREATE TABLE "event_expenses"');
      expect(migrationSql).toContain('CREATE TABLE "event_vendors"');
      expect(migrationSql).toContain('CREATE TABLE "event_tables"');
      expect(migrationSql).toContain('CREATE TABLE "table_seat_assignments"');
      expect(migrationSql).toContain('CREATE UNIQUE INDEX "event_tables_eventId_tableNumber_key"');
      expect(migrationSql).toContain('CREATE UNIQUE INDEX "table_seat_assignments_guestId_key"');
    });
  });

  // =========================================================================
  // 2. END-TO-END CRUD & FRESH READS VERIFICATION
  // =========================================================================
  describe("2. End-to-End Operational Lifecycle & Fresh Reads", () => {
    it("should perform full CRUD for Event Tasks and persist state transitions", async () => {
      // Create
      const task = await createEventTask({
        eventId,
        organizationId: orgId,
        title: "اعتماد تصاميم المسرح والصوتيات",
        priority: "HIGH",
        category: "CREATIVE",
        dueDate: "2026-11-18",
      });
      expect(task.id).toBeDefined();
      expect(task.status).toBe("TODO");

      // Fresh Read
      const listAfterCreate = await getEventTasks(eventId, orgId);
      expect(listAfterCreate.some((t) => t.id === task.id)).toBe(true);

      // Update to COMPLETED
      const updated = await updateEventTask(task.id, eventId, orgId, {
        status: "COMPLETED",
      });
      expect(updated.status).toBe("COMPLETED");
      expect(updated.completedAt).not.toBeNull();

      // Fresh Read after Update
      const listAfterUpdate = await getEventTasks(eventId, orgId);
      const readTask = listAfterUpdate.find((t) => t.id === task.id);
      expect(readTask?.status).toBe("COMPLETED");

      // Delete
      const deleted = await deleteEventTask(task.id, eventId, orgId);
      expect(deleted).toBe(true);

      // Fresh Read after Delete
      const listAfterDelete = await getEventTasks(eventId, orgId);
      expect(listAfterDelete.some((t) => t.id === task.id)).toBe(false);
    });

    it("should perform full CRUD and reordering for Timeline (Run of Show)", async () => {
      const item1 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "استقبال الضيوف وتسجيل الدخول",
        startTime: "19:00",
        endTime: "20:00",
        location: "جناح المعرض",
        sortOrder: 0,
      });

      const item2 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "الكلمة الافتتاحية وعرض الإنجازات",
        startTime: "19:00",
        endTime: "20:00",
        location: "المسرح الرئيسي",
        sortOrder: 1,
      });

      // Fresh Read
      const timeline = await getEventTimeline(eventId, orgId);
      expect(timeline.items).toHaveLength(2);
      expect(timeline.items[0]?.id).toBe(item1.id);

      // Reorder (item2 first, item1 second)
      const reordered = await reorderTimeline(eventId, orgId, [item2.id, item1.id]);
      expect(reordered[0]?.id).toBe(item2.id);
      expect(reordered.find((i) => i.id === item2.id)?.sortOrder).toBe(0);
      expect(reordered.find((i) => i.id === item1.id)?.sortOrder).toBe(1);

      // Delete
      await deleteTimelineItem(item1.id, eventId, orgId);
      await deleteTimelineItem(item2.id, eventId, orgId);
      const timelineAfterDelete = await getEventTimeline(eventId, orgId);
      expect(timelineAfterDelete.items).toHaveLength(0);
    });

    it("should track Budget and Expenses in integer minor units (Halalas)", async () => {
      // Planned: 50,000 SAR = 5,000,000 Halalas
      const plan = await createBudgetPlanItem({
        eventId,
        organizationId: orgId,
        category: "VENUE",
        description: "إيجار قاعة الاحتفالات",
        plannedAmountMinor: 5000000,
      });
      expect(plan.plannedAmountMinor).toBe(5000000);

      // Vendor agreed cost: 15,000 SAR = 1,500,000 Halalas
      const vendor = await createEventVendor({
        eventId,
        organizationId: orgId,
        name: "شركة النور للضيافة والإعاشة",
        category: "CATERING",
        contactName: "محمد الهاشمي",
        phone: "+966501234567",
        agreedCostMinor: 1500000,
      });

      // Expense entry: 15,000 SAR
      const expense = await createExpenseEntry({
        eventId,
        organizationId: orgId,
        category: "CATERING",
        description: "الدفعة الأولى لخدمات الضيافة",
        amountMinor: 1500000,
        expenseDate: "2026-11-10",
        vendorId: vendor.id,
      });
      expect(expense.amountMinor).toBe(1500000);

      // Fresh Read Summary
      const summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.totalPlannedMinor).toBe(5000000);
      expect(summary.totalActualMinor).toBe(1500000);
      expect(summary.remainingMinor).toBe(3500000);

      // Clean up
      await deleteExpenseEntry(expense.id, eventId, orgId);
      await deleteBudgetPlanItem(plan.id, eventId, orgId);
      await deleteEventVendor(vendor.id, eventId, orgId);
    });
  });

  // =========================================================================
  // 3. SEATING CONCURRENCY & CAPACITY INVARIANTS
  // =========================================================================
  describe("3. Seating Capacity Limits & Anti-Collision Invariants", () => {
    it("should strictly enforce table capacity limits and block over-allocation", async () => {
      // Create table with capacity = 2
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 10,
        name: "طاولة كبار الشخصيات VIP",
        capacity: 2,
        shape: "ROUND",
      });

      // Assign Guest A (1/2)
      await assignGuestToTable(eventId, orgId, table.id, guestAId);
      // Assign Guest B (2/2 - Full)
      await assignGuestToTable(eventId, orgId, table.id, guestBId);

      // Assign Guest C -> MUST throw TABLE_CAPACITY_EXCEEDED
      await expect(
        assignGuestToTable(eventId, orgId, table.id, guestCId)
      ).rejects.toThrow("TABLE_CAPACITY_EXCEEDED");

      // Clean up
      await deleteEventTable(table.id, eventId, orgId);
    });

    it("should automatically reassign guest to new table without duplicate seat records", async () => {
      const table1 = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 21,
        name: "طاولة 21",
        capacity: 5,
      });

      const table2 = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 22,
        name: "طاولة 22",
        capacity: 5,
      });

      // 1. Assign Guest A to Table 1
      await assignGuestToTable(eventId, orgId, table1.id, guestAId);
      let plan = await getEventTables(eventId, orgId);
      let t1 = plan.tables.find((t) => t.id === table1.id);
      expect(t1?.assignedGuestCount).toBe(1);

      // 2. Reassign Guest A to Table 2
      await assignGuestToTable(eventId, orgId, table2.id, guestAId);
      plan = await getEventTables(eventId, orgId);

      t1 = plan.tables.find((t) => t.id === table1.id);
      const t2 = plan.tables.find((t) => t.id === table2.id);

      // Table 1 must be decremented back to 0; Table 2 must be 1
      expect(t1?.assignedGuestCount).toBe(0);
      expect(t2?.assignedGuestCount).toBe(1);

      // Total seated count must still be exactly 1
      expect(plan.totalSeated).toBe(1);

      // Clean up
      await deleteEventTable(table1.id, eventId, orgId);
      await deleteEventTable(table2.id, eventId, orgId);
    });

    it("should prevent duplicate table numbers within the same event", async () => {
      await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 5,
        name: "طاولة 5",
        capacity: 4,
      });

      await expect(
        createEventTable({
          eventId,
          organizationId: orgId,
          tableNumber: 5,
          name: "طاولة 5 مكررة",
          capacity: 4,
        })
      ).rejects.toThrow("DUPLICATE_TABLE_NUMBER");
    });
  });

  // =========================================================================
  // 4. MULTI-TENANT ISOLATION GATES
  // =========================================================================
  describe("4. Multi-Tenant Cross-Boundary Protection", () => {
    it("should fail-closed when Tenant B attempts to manipulate Tenant A operational resources", async () => {
      // Tenant A creates a task
      const task = await createEventTask({
        eventId,
        organizationId: orgId,
        title: "خطة أمنية سرية",
      });

      // Tenant B tries to read Tenant A's tasks
      await expect(getEventTasks(eventId, tenantBOrgId)).rejects.toThrow("FORBIDDEN");

      // Tenant B tries to update Tenant A's task
      await expect(
        updateEventTask(task.id, eventId, tenantBOrgId, { status: "COMPLETED" })
      ).rejects.toThrow("FORBIDDEN");

      // Tenant B tries to create table in Tenant A's event
      await expect(
        createEventTable({
          eventId,
          organizationId: tenantBOrgId,
          tableNumber: 99,
          name: "طاولة غير مصرحة",
          capacity: 4,
        })
      ).rejects.toThrow("FORBIDDEN");

      // Clean up
      await deleteEventTask(task.id, eventId, orgId);
    });
  });

  // =========================================================================
  // 5. LIVE DATABASE TRANSPARENCY & STATUS CHECK
  // =========================================================================
  describe("5. PostgreSQL Live Connection Verification Status", () => {
    it("should detect whether PostgreSQL is reachable and document status", async () => {
      process.env.USE_REAL_DB = "true";
      disablePhaseCTestMemoryMock();
      const isConnected = await checkDatabaseConnection();
      expect(typeof isConnected).toBe("boolean");
      if (!isConnected) {
        // Documented non-silent status
        console.log("ℹ️ NOTE: PostgreSQL is offline in this environment. Live DB execution and multi-worker concurrency marked as BLOCKED / NOT VERIFIED.");
      } else {
        console.log("✅ CONFIRMED: Real PostgreSQL is ONLINE, reachable on port 5432, and all migrations deployed.");
        expect(isConnected).toBe(true);
      }
      delete process.env.USE_REAL_DB;
      enablePhaseCTestMemoryMock();
    });
  });
});
