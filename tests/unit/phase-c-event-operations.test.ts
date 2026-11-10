import { describe, it, expect, beforeEach } from "vitest";
import {
  createOrganization,
  createEventDraft,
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
  getEventBudgetSummary,
  createExpenseEntry,
  deleteExpenseEntry,
  createEventVendor,
  getEventVendors,
  updateEventVendor,
  deleteEventVendor,
  createEventTable,
  getEventTables,
  assignGuestToTable,
  unassignGuestFromTable,
  deleteEventTable,
  createGuest,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";
import {
  detectTimelineConflicts,
  timeToMinutes,
  TimelineItem,
} from "@sharrifna/shared";

describe("Phase C: Event Planning & Operational Features Test Suite", () => {
  let orgId: string;
  let eventId: string;
  let attackerOrgId: string;
  let attackerEventId: string;
  const ownerUserId = `usr_owner_${Date.now()}`;
  const attackerUserId = `usr_attacker_${Date.now()}`;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();
    // 1. Setup primary organization and event
    const org = await createOrganization({
      name: `Ops Test Org ${Date.now()}`,
      slug: `ops-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: ownerUserId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: ownerUserId,
      name: "Operational Planning Summit 2026",
      slug: `ops-summit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "GALA",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-11-20T20:00:00Z"),
      venueName: "قصر الثقافة والمؤتمرات",
    });
    eventId = event.id;

    // 2. Setup attacker organization and event for tenant isolation tests
    const attackerOrg = await createOrganization({
      name: `Rogue Org ${Date.now()}`,
      slug: `rogue-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: attackerUserId,
    });
    attackerOrgId = attackerOrg.id;

    const attackerEvent = await createEventDraft({
      organizationId: attackerOrgId,
      createdById: attackerUserId,
      name: "Unauthorized Target Event",
      slug: `rogue-event-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "CONFERENCE",
      accessModel: "PUBLIC_TICKETED",
      startDateTime: new Date("2026-11-25T10:00:00Z"),
    });
    attackerEventId = attackerEvent.id;
  });

  // =========================================================================
  // 1. EVENT MILESTONES & TASK MANAGEMENT (REQ-OPS-01)
  // =========================================================================
  describe("REQ-OPS-01: Event Milestones & Task Management", () => {
    it("should create tasks with default priority, category, and assignee", async () => {
      const task = await createEventTask({
        eventId,
        organizationId: orgId,
        title: "حجز قاعة الاحتفالات الرئيسية",
        description: "مراجعة العقد مع إدارة الفندق واعتماد القاعة الكبرى",
        priority: "URGENT",
        category: "VENUE",
        assignedToName: "سارة الأحمد",
        dueDate: "2026-11-15",
      });

      expect(task).toBeDefined();
      expect(task.id).toMatch(/^task_/);
      expect(task.eventId).toBe(eventId);
      expect(task.organizationId).toBe(orgId);
      expect(task.title).toBe("حجز قاعة الاحتفالات الرئيسية");
      expect(task.status).toBe("TODO");
      expect(task.priority).toBe("URGENT");
      expect(task.category).toBe("VENUE");
      expect(task.assignedToName).toBe("سارة الأحمد");
      expect(task.dueDate).toBe("2026-11-15");
      expect(task.completedAt).toBeNull();
    });

    it("should list tasks strictly isolated to event and organization", async () => {
      await createEventTask({ eventId, organizationId: orgId, title: "مهمة 1" });
      await createEventTask({ eventId, organizationId: orgId, title: "مهمة 2" });
      await createEventTask({
        eventId: attackerEventId,
        organizationId: attackerOrgId,
        title: "مهمة دخيلة",
      });

      const tasks = await getEventTasks(eventId, orgId);
      expect(tasks).toHaveLength(2);
      expect(tasks.map((t) => t.title)).toContain("مهمة 1");
      expect(tasks.map((t) => t.title)).toContain("مهمة 2");
      expect(tasks.map((t) => t.title)).not.toContain("مهمة دخيلة");
    });

    it("should update task status, auto-set completedAt on completion, and clear it on reopen", async () => {
      const task = await createEventTask({ eventId, organizationId: orgId, title: "طباعة بطاقات الحضور" });
      expect(task.status).toBe("TODO");
      expect(task.completedAt).toBeNull();

      // Progress to IN_PROGRESS
      const inProgress = await updateEventTask(task.id, eventId, orgId, {
        status: "IN_PROGRESS",
      });
      expect(inProgress.status).toBe("IN_PROGRESS");
      expect(inProgress.completedAt).toBeNull();

      // Mark COMPLETED
      const completed = await updateEventTask(task.id, eventId, orgId, {
        status: "COMPLETED",
      });
      expect(completed.status).toBe("COMPLETED");
      expect(completed.completedAt).toBeTruthy();

      // Reopen to TODO
      const reopened = await updateEventTask(task.id, eventId, orgId, {
        status: "TODO",
      });
      expect(reopened.status).toBe("TODO");
      expect(reopened.completedAt).toBeNull();
    });

    it("should delete task and remove it from the list", async () => {
      const task = await createEventTask({ eventId, organizationId: orgId, title: "مهمة ملغاة" });
      const beforeDelete = await getEventTasks(eventId, orgId);
      expect(beforeDelete.some((t) => t.id === task.id)).toBe(true);

      const success = await deleteEventTask(task.id, eventId, orgId);
      expect(success).toBe(true);

      const afterDelete = await getEventTasks(eventId, orgId);
      expect(afterDelete.some((t) => t.id === task.id)).toBe(false);
    });

    it("should reject cross-tenant task creation, update, and deletion", async () => {
      const task = await createEventTask({ eventId, organizationId: orgId, title: "مهمة آمنة" });

      // Attacker trying to view
      await expect(getEventTasks(eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );

      // Attacker trying to modify
      await expect(
        updateEventTask(task.id, eventId, attackerOrgId, { status: "COMPLETED" })
      ).rejects.toThrow("FORBIDDEN: Event belongs to a different organization");

      // Attacker trying to delete
      await expect(deleteEventTask(task.id, eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );
    });
  });

  // =========================================================================
  // 2. RUN OF SHOW & TIMELINE CONFLICTS (REQ-OPS-02)
  // =========================================================================
  describe("REQ-OPS-02: Event-Day Run of Show & Conflict Detection", () => {
    it("should create timeline items and sort by startTime and sortOrder", async () => {
      const item1 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "استقبال كبار الشخصيات والضيوف",
        startTime: "18:00",
        endTime: "19:00",
        location: "البهو الرئيسي",
        responsiblePerson: "فهد السالم",
        sortOrder: 0,
        isKeyMoment: true,
      });

      const item2 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "افتتاح الحفل والكلمة الترحيبية",
        startTime: "19:00",
        endTime: "19:30",
        location: "المسرح الرئيسي",
        responsiblePerson: "سارة الأحمد",
        sortOrder: 1,
        isKeyMoment: true,
      });

      expect(item1.id).toMatch(/^run_/);
      expect(item1.sortOrder).toBe(0);
      expect(item2.sortOrder).toBe(1);

      const { items: timeline } = await getEventTimeline(eventId, orgId);
      expect(timeline).toHaveLength(2);
      expect(timeline[0]!.title).toBe("استقبال كبار الشخصيات والضيوف");
      expect(timeline[1]!.title).toBe("افتتاح الحفل والكلمة الترحيبية");
    });

    it("should enforce startTime < endTime validation", async () => {
      await expect(
        createTimelineItem({
          eventId,
          organizationId: orgId,
          title: "جلسة غير صالحة زمنياً",
          startTime: "19:30",
          endTime: "19:00", // Invalid: endTime is before startTime
        })
      ).rejects.toThrow("INVALID_TIME_RANGE");

      await expect(
        createTimelineItem({
          eventId,
          organizationId: orgId,
          title: "جلسة متطابقة البداية والنهاية",
          startTime: "19:00",
          endTime: "19:00", // Invalid: zero duration
        })
      ).rejects.toThrow("INVALID_TIME_RANGE");
    });

    it("should detect temporal conflicts between items using detectTimelineConflicts", () => {
      const items: TimelineItem[] = [
        {
          id: "1",
          eventId,
          organizationId: orgId,
          sortOrder: 0,
          title: "جلسة نقاش التقنية",
          startTime: "14:00",
          endTime: "15:30",
          location: "القاعة أ",
          isKeyMoment: false,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "2",
          eventId,
          organizationId: orgId,
          sortOrder: 1,
          title: "ورشة عمل الأمن السيبراني",
          startTime: "15:00", // Overlaps with item 1 (14:00-15:30)
          endTime: "16:00",
          location: "القاعة أ", // Same location
          isKeyMoment: false,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "3",
          eventId,
          organizationId: orgId,
          sortOrder: 2,
          title: "العشاء الختامي",
          startTime: "16:30", // No overlap
          endTime: "18:00",
          location: "القاعة أ",
          isKeyMoment: true,
          createdAt: "",
          updatedAt: "",
        },
      ];

      const conflicts = detectTimelineConflicts(items);
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0]!.itemAId).toBe("1");
      expect(conflicts[0]!.itemBId).toBe("2");
      expect(conflicts[0]!.location).toBe("القاعة أ");
      expect(conflicts[0]!.reason).toContain("تداخل زمني في نفس الموقع (القاعة أ)");
    });

    it("should reorder timeline items correctly", async () => {
      const it1 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "الفقرة الأولى",
        startTime: "10:00",
        endTime: "11:00",
      });
      const it2 = await createTimelineItem({
        eventId,
        organizationId: orgId,
        title: "الفقرة الثانية",
        startTime: "10:00",
        endTime: "11:00",
      });

      // Swap orders
      const reordered = await reorderTimeline(eventId, orgId, [it2.id, it1.id]);
      expect(reordered[0]!.id).toBe(it2.id);
      expect(reordered[0]!.sortOrder).toBe(0);
      expect(reordered[1]!.id).toBe(it1.id);
      expect(reordered[1]!.sortOrder).toBe(1);
    });

    it("should correctly convert 24h time to minutes", () => {
      expect(timeToMinutes("00:00")).toBe(0);
      expect(timeToMinutes("01:30")).toBe(90);
      expect(timeToMinutes("14:45")).toBe(14 * 60 + 45);
      expect(timeToMinutes("23:59")).toBe(23 * 60 + 59);
    });
  });

  // =========================================================================
  // 3. BUDGET & EXPENSE TRACKING (REQ-OPS-03)
  // =========================================================================
  describe("REQ-OPS-03: Budget & Expense Tracking (Internal Ledger)", () => {
    it("should record planned budget items and calculate total planned amount", async () => {
      await createBudgetPlanItem({
        eventId,
        organizationId: orgId,
        category: "VENUE",
        description: "إيجار مركز الملك فهد الثقافي",
        plannedAmountMinor: 5000000, // 50,000.00 SAR
      });

      await createBudgetPlanItem({
        eventId,
        organizationId: orgId,
        category: "CATERING",
        description: "ضيافة عشاء فاخر 300 شخص",
        plannedAmountMinor: 3000000, // 30,000.00 SAR
      });

      const summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.totalPlannedMinor).toBe(8000000); // 80,000.00 SAR
      expect(summary.totalActualMinor).toBe(0);
      expect(summary.remainingMinor).toBe(8000000);
      expect(summary.currency).toBe("SAR");
    });

    it("should record actual expenses and compute accurate variance", async () => {
      await createBudgetPlanItem({
        eventId,
        organizationId: orgId,
        category: "PRODUCTION",
        description: "شاشات LED وإضاءة المسرح",
        plannedAmountMinor: 2000000, // 20,000.00 SAR
      });

      // Expense 1
      await createExpenseEntry({
        eventId,
        organizationId: orgId,
        category: "PRODUCTION",
        description: "دفعة أولى لمؤسسة الصوتيات",
        amountMinor: 1200000, // 12,000.00 SAR
        expenseDate: "2026-10-20",
        receiptRef: "INV-2026-001",
      });

      // Expense 2
      await createExpenseEntry({
        eventId,
        organizationId: orgId,
        category: "PRODUCTION",
        description: "تأجير مايكات إضافية",
        amountMinor: 300000, // 3,000.00 SAR
        expenseDate: "2026-10-21",
      });

      const summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.totalPlannedMinor).toBe(2000000);
      expect(summary.totalActualMinor).toBe(1500000); // 15,000.00 SAR
      expect(summary.remainingMinor).toBe(500000); // 5,000.00 SAR surplus remaining

      const prodCategory = summary.categories.find((c) => c.category === "PRODUCTION");
      expect(prodCategory).toBeDefined();
      expect(prodCategory!.plannedMinor).toBe(2000000);
      expect(prodCategory!.actualMinor).toBe(1500000);
      expect(prodCategory!.remainingMinor).toBe(500000);
    });

    it("should handle budget overrun (negative remaining variance)", async () => {
      await createBudgetPlanItem({
        eventId,
        organizationId: orgId,
        category: "HOSPITALITY",
        description: "هدايا تذكارية للضيوف",
        plannedAmountMinor: 100000, // 1,000.00 SAR
      });

      await createExpenseEntry({
        eventId,
        organizationId: orgId,
        category: "HOSPITALITY",
        description: "شراء هدايا إضافية بالطلب المستعجل",
        amountMinor: 140000, // 1,400.00 SAR
        expenseDate: "2026-10-22",
      });

      const summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.remainingMinor).toBe(-40000); // Deficit of 400.00 SAR
    });

    it("should delete expense entry and update totals immediately", async () => {
      const exp = await createExpenseEntry({
        eventId,
        organizationId: orgId,
        category: "MARKETING",
        description: "إعلانات سناب شات ترويجية",
        amountMinor: 500000,
        expenseDate: "2026-10-22",
      });

      let summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.totalActualMinor).toBe(500000);

      const deleted = await deleteExpenseEntry(exp.id, eventId, orgId);
      expect(deleted).toBe(true);

      summary = await getEventBudgetSummary(eventId, orgId);
      expect(summary.totalActualMinor).toBe(0);
    });
  });

  // =========================================================================
  // 4. VENDOR DIRECTORY & SERVICE ASSIGNMENTS (REQ-OPS-04)
  // =========================================================================
  describe("REQ-OPS-04: Vendor Directory & Service Assignments", () => {
    it("should create vendor profile with contact details, category, and agreed cost", async () => {
      const vendor = await createEventVendor({
        eventId,
        organizationId: orgId,
        name: "رتوش استوديو للإنتاج",
        companyName: "شركة رتوش العالمية المحدودة",
        category: "PHOTOGRAPHY",
        contactName: "عبدالله الشمري",
        phone: "0505123456",
        email: "contact@rotoush.sa",
        status: "CONTRACTED",
        agreedCostMinor: 1800000, // 18,000.00 SAR
        notes: "شامل تصوير فيديو 4K وبث مباشر عبر الشاشات",
      });

      expect(vendor.id).toMatch(/^vnd_/);
      expect(vendor.eventId).toBe(eventId);
      expect(vendor.organizationId).toBe(orgId);
      expect(vendor.name).toBe("رتوش استوديو للإنتاج");
      expect(vendor.category).toBe("PHOTOGRAPHY");
      expect(vendor.status).toBe("CONTRACTED");
      expect(vendor.agreedCostMinor).toBe(1800000);
    });

    it("should update vendor status and notes", async () => {
      const vendor = await createEventVendor({
        eventId,
        organizationId: orgId,
        name: "شركة النخبة للأمن والحراسات",
        category: "SECURITY",
        contactName: "خالد المنصور",
        phone: "0555987654",
      });
      expect(vendor.status).toBe("INQUIRY");

      const updated = await updateEventVendor(vendor.id, eventId, orgId, {
        status: "CONFIRMED",
        agreedCostMinor: 750000, // 7,500.00 SAR
        notes: "تم الاتفاق على توفير 10 حراس أمن و4 مشرفات بوابات",
      });

      expect(updated.status).toBe("CONFIRMED");
      expect(updated.agreedCostMinor).toBe(750000);
      expect(updated.notes).toContain("10 حراس أمن");
    });

    it("should delete vendor and verify multi-tenant protection", async () => {
      const vendor = await createEventVendor({
        eventId,
        organizationId: orgId,
        name: "مطابع الرياض الحديثة",
        category: "PRINTING",
        contactName: "محمد العمري",
        phone: "0544112233",
      });

      // Attacker cannot view or delete
      await expect(getEventVendors(eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );
      await expect(deleteEventVendor(vendor.id, eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );

      // Authorized owner deletes
      const deleted = await deleteEventVendor(vendor.id, eventId, orgId);
      expect(deleted).toBe(true);

      const list = await getEventVendors(eventId, orgId);
      expect(list.some((v) => v.id === vendor.id)).toBe(false);
    });
  });

  // =========================================================================
  // 5. SEATING & TABLE ARRANGEMENT (REQ-OPS-05)
  // =========================================================================
  describe("REQ-OPS-05: Seating and Table Arrangement", () => {
    let guest1Id: string;
    let guest2Id: string;
    let guest3Id: string;

    beforeEach(async () => {
      // Create test guests in the event
      const g1 = await createGuest({
        eventId,
        name: "صاحب السمو الأمير فيصل",
        email: "faisal@example.com",
        mobile: "+966500000001",
      });
      guest1Id = g1.id;

      const g2 = await createGuest({
        eventId,
        name: "معالي الدكتور إبراهيم العساف",
        email: "ibrahim@example.com",
        mobile: "+966500000002",
      });
      guest2Id = g2.id;

      const g3 = await createGuest({
        eventId,
        name: "المهندس سلطان الروقي",
        email: "sultan@example.com",
        mobile: "+966500000003",
      });
      guest3Id = g3.id;
    });

    it("should create tables with designated shape and capacity", async () => {
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "طاولة الشرف الملكية",
        capacity: 2,
        shape: "ROUND",
        zoneName: "المنصة الرئيسية",
      });

      expect(table.id).toMatch(/^tbl_/);
      expect(table.tableNumber).toBe(1);
      expect(table.name).toBe("طاولة الشرف الملكية");
      expect(table.capacity).toBe(2);
      expect(table.shape).toBe("ROUND");
      expect(table.assignedGuestCount).toBe(0);
    });

    it("should assign guest to table and accurately compute seating overview", async () => {
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "طاولة كبار الضيوف",
        capacity: 10,
        shape: "ROUND",
      });

      const seat = await assignGuestToTable(
        eventId,
        orgId,
        table.id,
        guest1Id,
        1,
        "المقعد الشرفي الأيمن"
      );

      expect(seat).toBeDefined();
      expect(seat.tableId).toBe(table.id);
      expect(seat.guestId).toBe(guest1Id);
      expect(seat.guestName).toBe("صاحب السمو الأمير فيصل");
      expect(seat.seatNumber).toBe(1);

      // Verify overview
      const overview = await getEventTables(eventId, orgId);
      expect(overview.totalCapacity).toBe(10);
      expect(overview.totalSeated).toBe(1);
      expect(overview.unassignedCount).toBe(2); // guest2 and guest3 are still unassigned
      expect(overview.unassignedGuests.map((g) => g.id)).toContain(guest2Id);
      expect(overview.unassignedGuests.map((g) => g.id)).toContain(guest3Id);
      expect(overview.unassignedGuests.map((g) => g.id)).not.toContain(guest1Id);
    });

    it("should prevent duplicate seating by automatically reassigning the guest", async () => {
      const tableA = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "الطاولة A",
        capacity: 5,
      });

      const tableB = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 2,
        name: "الطاولة B",
        capacity: 5,
      });

      // 1. Seat guest on Table A
      await assignGuestToTable(eventId, orgId, tableA.id, guest1Id, 1);

      let overview = await getEventTables(eventId, orgId);
      const tableAInfo1 = overview.tables.find((t) => t.id === tableA.id);
      expect(tableAInfo1!.assignedGuests).toHaveLength(1);

      // 2. Reassign same guest to Table B
      await assignGuestToTable(eventId, orgId, tableB.id, guest1Id, 3);

      overview = await getEventTables(eventId, orgId);
      const tableAInfo2 = overview.tables.find((t) => t.id === tableA.id);
      const tableBInfo2 = overview.tables.find((t) => t.id === tableB.id);

      // Table A now has 0 guests (guest was automatically removed)
      expect(tableAInfo2!.assignedGuests).toHaveLength(0);
      expect(tableAInfo2!.assignedGuestCount).toBe(0);

      // Table B now has 1 guest
      expect(tableBInfo2!.assignedGuests).toHaveLength(1);
      expect(tableBInfo2!.assignedGuests[0]!.guestId).toBe(guest1Id);
      expect(tableBInfo2!.assignedGuests[0]!.seatNumber).toBe(3);
    });

    it("should enforce capacity limit and reject seating when table is full", async () => {
      // Table with strict capacity = 1
      const smallTable = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 5,
        name: "طاولة فردية مخصصة",
        capacity: 1,
      });

      // Seat first guest -> SUCCESS
      await assignGuestToTable(eventId, orgId, smallTable.id, guest1Id);

      // Attempt to seat second guest -> FAILS with TABLE_CAPACITY_EXCEEDED
      await expect(
        assignGuestToTable(eventId, orgId, smallTable.id, guest2Id)
      ).rejects.toThrow("TABLE_CAPACITY_EXCEEDED");
    });

    it("should unassign guest from table and restore to unassigned tray", async () => {
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "طاولة الحفل",
        capacity: 5,
      });

      await assignGuestToTable(eventId, orgId, table.id, guest1Id);

      let overview = await getEventTables(eventId, orgId);
      expect(overview.totalSeated).toBe(1);

      // Unassign guest
      const success = await unassignGuestFromTable(eventId, orgId, guest1Id);
      expect(success).toBe(true);

      overview = await getEventTables(eventId, orgId);
      expect(overview.totalSeated).toBe(0);
      expect(overview.unassignedGuests.some((g) => g.id === guest1Id)).toBe(true);
    });

    it("should delete table and auto-unassign seated guests", async () => {
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "طاولة مؤقتة",
        capacity: 5,
      });

      await assignGuestToTable(eventId, orgId, table.id, guest1Id);

      const deleted = await deleteEventTable(table.id, eventId, orgId);
      expect(deleted).toBe(true);

      const overview = await getEventTables(eventId, orgId);
      expect(overview.tables.some((t) => t.id === table.id)).toBe(false);
      expect(overview.unassignedGuests.some((g) => g.id === guest1Id)).toBe(true);
    });

    it("should reject cross-tenant seating operations", async () => {
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "طاولة آمنة",
        capacity: 5,
      });

      await expect(getEventTables(eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );
      await expect(
        assignGuestToTable(eventId, attackerOrgId, table.id, guest1Id)
      ).rejects.toThrow("FORBIDDEN: Event belongs to a different organization");
      await expect(deleteEventTable(table.id, eventId, attackerOrgId)).rejects.toThrow(
        "FORBIDDEN: Event belongs to a different organization"
      );
    });
  });
});
