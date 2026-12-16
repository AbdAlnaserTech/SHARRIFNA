import { prisma } from "./index";
import { checkDatabaseConnection, memoryStore, isPhaseCTestMemoryMockEnabled } from "./services";
import {
  type TaskPriority,
  type TaskStatus,
  type TaskCategory,
  type BudgetCategory,
  type VendorCategory,
  type VendorStatus,
  type TableShape,
  type EventTask as PrismaEventTask,
  type EventTimelineItem as PrismaEventTimelineItem,
  type EventBudgetPlan as PrismaEventBudgetPlan,
  type EventExpense as PrismaEventExpense,
  type EventVendor as PrismaEventVendor,
  type EventTable as PrismaEventTable,
  type TableSeatAssignment as PrismaTableSeatAssignment,
} from "@prisma/client";
import {
  type EventTask,
  type CreateTaskInput,
  type UpdateTaskInput,
  type TimelineItem,
  type TimelineConflict,
  type CreateTimelineItemInput,
  type UpdateTimelineItemInput,
  detectTimelineConflicts,
  type BudgetPlanItem,
  type ExpenseEntry,
  type BudgetSummary,
  type CreateBudgetPlanInput,
  type CreateExpenseInput,
  type EventVendor,
  type CreateVendorInput,
  type UpdateVendorInput,
  type EventTable,
  type TableSeatAssignment,
  type EventTableWithGuests,
  type SeatingPlanOverview,
  type CreateTableInput,
  type UpdateTableInput,
} from "@sharrifna/shared";

// =========================================================================
// PHASE C: FAIL-SAFE PERSISTENCE GUARDS & TEST MOCK CONTROLLER
// =========================================================================

export class DatabaseUnavailableError extends Error {
  public readonly statusCode = 503;
  public readonly code = "DATABASE_UNAVAILABLE";
  constructor(message = "Database service is temporarily unavailable. Operational changes cannot be persisted in memory.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

export function isDatabaseError(error: any): boolean {
  if (!error) return false;
  return (
    error instanceof DatabaseUnavailableError ||
    error.code === "DATABASE_UNAVAILABLE" ||
    error.statusCode === 503 ||
    error.name === "DatabaseUnavailableError" ||
    error.name === "PrismaClientInitializationError" ||
    error.name === "PrismaClientRustPanicError" ||
    error.code === "P1001" ||
    error.code === "P1002" ||
    error.code === "P1003" ||
    error.code === "P1008" ||
    error.code === "P1017" ||
    (typeof error.message === "string" && (
      error.message.includes("DATABASE_UNAVAILABLE") ||
      error.message.includes("Can't reach database server") ||
      error.message.includes("Connection refused") ||
      error.message.includes("Connection closed")
    ))
  );
}

export function formatOperationalErrorResponse(error: any): { status: number; body: { error: string; message: string; details?: any } } {
  if (isDatabaseError(error)) {
    return {
      status: 503,
      body: {
        error: "DATABASE_UNAVAILABLE",
        message: "Database service is temporarily unavailable. Operational changes cannot be persisted in memory.",
      },
    };
  }
  if (typeof error?.message === "string") {
    if (error.message.startsWith("NOT_FOUND")) {
      return { status: 404, body: { error: "NOT_FOUND", message: error.message } };
    }
    if (error.message.startsWith("FORBIDDEN")) {
      return { status: 403, body: { error: "FORBIDDEN", message: error.message } };
    }
    if (
      error.message.includes("DUPLICATE") ||
      error.message.includes("CAPACITY") ||
      error.message.includes("INVALID")
    ) {
      return { status: 400, body: { error: "BAD_REQUEST", message: error.message } };
    }
  }
  return {
    status: error?.statusCode || 500,
    body: {
      error: error?.code || "INTERNAL_ERROR",
      message: error?.message || "An unexpected operational error occurred",
    },
  };
}

export {
  enablePhaseCTestMemoryMock,
  disablePhaseCTestMemoryMock,
  isPhaseCTestMemoryMockEnabled,
} from "./services";

export async function ensureDatabaseConnected(): Promise<void> {
  if (isPhaseCTestMemoryMockEnabled()) {
    return;
  }
  const connected = await checkDatabaseConnection();
  if (!connected) {
    throw new DatabaseUnavailableError(
      "DATABASE_UNAVAILABLE: PostgreSQL database is offline. Operational records require durable persistence and cannot be saved to memory."
    );
  }
}

/**
 * Validates tenant ownership for an event. Throws if event does not belong to the organization.
 */
export async function validateEventTenantAccess(eventId: string, organizationId: string): Promise<any> {
  if (isPhaseCTestMemoryMockEnabled()) {
    const event = memoryStore.events.get(eventId);
    if (!event || event.deletedAt) {
      throw new Error("NOT_FOUND: Event not found");
    }
    if (event.organizationId !== organizationId) {
      throw new Error("FORBIDDEN: Event belongs to a different organization");
    }
    return event;
  }

  await ensureDatabaseConnected();
  try {
    const event = await prisma.event.findFirst({
      where: { id: eventId, deletedAt: null },
    });
    if (!event) {
      throw new Error("NOT_FOUND: Event not found");
    }
    if (event.organizationId !== organizationId) {
      throw new Error("FORBIDDEN: Event belongs to a different organization");
    }
    return event;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

// -------------------------------------------------------------------------
// 1. EVENT MILESTONES & TASK MANAGEMENT
// -------------------------------------------------------------------------

export async function createEventTask(
  data: CreateTaskInput & { eventId: string; organizationId: string }
): Promise<EventTask> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const id = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const task: EventTask = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      title: data.title.trim(),
      description: data.description?.trim(),
      category: data.category || "GENERAL",
      priority: data.priority || "MEDIUM",
      status: data.status || "TODO",
      dueDate: data.dueDate,
      assignedToName: data.assignedToName?.trim(),
      assignedToEmail: data.assignedToEmail?.trim(),
      assignedVendorId: data.assignedVendorId,
      completedAt: data.status === "COMPLETED" ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventTasks.set(id, task);
    return task;
  }

  await ensureDatabaseConnected();
  try {
    const created = await prisma.eventTask.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        category: (data.category as TaskCategory) || "GENERAL",
        priority: (data.priority as TaskPriority) || "MEDIUM",
        status: (data.status as TaskStatus) || "TODO",
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        assignedToName: data.assignedToName?.trim() || null,
        assignedToEmail: data.assignedToEmail?.trim() || null,
        assignedVendorId: data.assignedVendorId || null,
        completedAt: data.status === "COMPLETED" ? new Date() : null,
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      title: created.title,
      description: created.description || undefined,
      category: created.category as any,
      priority: created.priority as any,
      status: created.status as any,
      dueDate: created.dueDate ? created.dueDate.toISOString().split("T")[0] : undefined,
      assignedToName: created.assignedToName || undefined,
      assignedToEmail: created.assignedToEmail || undefined,
      assignedVendorId: created.assignedVendorId || undefined,
      completedAt: created.completedAt ? created.completedAt.toISOString() : null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function getEventTasks(eventId: string, organizationId: string): Promise<EventTask[]> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const tasks = Array.from(memoryStore.eventTasks.values()).filter(
      (t: EventTask) => t.eventId === eventId && t.organizationId === organizationId
    );
    return tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  await ensureDatabaseConnected();
  try {
    const tasks = await prisma.eventTask.findMany({
      where: { eventId, organizationId },
      orderBy: { createdAt: "desc" },
    });

    return tasks.map((t) => ({
      id: t.id,
      eventId: t.eventId,
      organizationId: t.organizationId,
      title: t.title,
      description: t.description || undefined,
      category: t.category as any,
      priority: t.priority as any,
      status: t.status as any,
      dueDate: t.dueDate ? t.dueDate.toISOString().split("T")[0] : undefined,
      assignedToName: t.assignedToName || undefined,
      assignedToEmail: t.assignedToEmail || undefined,
      assignedVendorId: t.assignedVendorId || undefined,
      completedAt: t.completedAt ? t.completedAt.toISOString() : null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }));
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function updateEventTask(
  taskId: string,
  eventId: string,
  organizationId: string,
  updates: UpdateTaskInput
): Promise<EventTask> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTasks.get(taskId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Task not found in this event");
    }

    const now = new Date().toISOString();
    let completedAt = existing.completedAt;
    if (updates.status) {
      if (updates.status === "COMPLETED" && existing.status !== "COMPLETED") {
        completedAt = now;
      } else if (updates.status !== "COMPLETED") {
        completedAt = null;
      }
    }

    const updated: EventTask = {
      ...existing,
      ...updates,
      completedAt,
      updatedAt: now,
    };
    memoryStore.eventTasks.set(taskId, updated);
    return updated;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTask.findFirst({
      where: { id: taskId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Task not found in this event");
    }

    let completedAt = existing.completedAt;
    if (updates.status) {
      if (updates.status === "COMPLETED" && existing.status !== "COMPLETED") {
        completedAt = new Date();
      } else if (updates.status !== "COMPLETED") {
        completedAt = null;
      }
    }

    const updated = await prisma.eventTask.update({
      where: { id: taskId },
      data: {
        title: updates.title !== undefined ? updates.title.trim() : undefined,
        description: updates.description !== undefined ? updates.description?.trim() || null : undefined,
        category: updates.category ? (updates.category as TaskCategory) : undefined,
        priority: updates.priority ? (updates.priority as TaskPriority) : undefined,
        status: updates.status ? (updates.status as TaskStatus) : undefined,
        dueDate: updates.dueDate !== undefined ? (updates.dueDate ? new Date(updates.dueDate) : null) : undefined,
        assignedToName: updates.assignedToName !== undefined ? updates.assignedToName?.trim() || null : undefined,
        assignedToEmail: updates.assignedToEmail !== undefined ? updates.assignedToEmail?.trim() || null : undefined,
        assignedVendorId: updates.assignedVendorId !== undefined ? updates.assignedVendorId || null : undefined,
        completedAt,
      },
    });

    return {
      id: updated.id,
      eventId: updated.eventId,
      organizationId: updated.organizationId,
      title: updated.title,
      description: updated.description || undefined,
      category: updated.category as any,
      priority: updated.priority as any,
      status: updated.status as any,
      dueDate: updated.dueDate ? updated.dueDate.toISOString().split("T")[0] : undefined,
      assignedToName: updated.assignedToName || undefined,
      assignedToEmail: updated.assignedToEmail || undefined,
      assignedVendorId: updated.assignedVendorId || undefined,
      completedAt: updated.completedAt ? updated.completedAt.toISOString() : null,
      createdAt: createdTaskDate(updated.createdAt),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

function createdTaskDate(d: Date): string {
  return d.toISOString();
}

export async function deleteEventTask(taskId: string, eventId: string, organizationId: string): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTasks.get(taskId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Task not found in this event");
    }
    memoryStore.eventTasks.delete(taskId);
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTask.findFirst({
      where: { id: taskId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Task not found in this event");
    }
    await prisma.eventTask.delete({ where: { id: taskId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

// -------------------------------------------------------------------------
// 2. EVENT-DAY RUN OF SHOW (TIMELINE)
// -------------------------------------------------------------------------

export async function createTimelineItem(
  data: CreateTimelineItemInput & { eventId: string; organizationId: string }
): Promise<TimelineItem> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (data.startTime >= data.endTime) {
    throw new Error("INVALID_TIME_RANGE: Start time must precede end time");
  }

  if (isPhaseCTestMemoryMockEnabled()) {
    const id = `run_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const item: TimelineItem = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      title: data.title.trim(),
      description: data.description?.trim(),
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location?.trim(),
      responsiblePerson: data.responsiblePerson?.trim(),
      notes: data.notes?.trim(),
      sortOrder: data.sortOrder ?? 0,
      isKeyMoment: data.isKeyMoment ?? false,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventTimeline.set(id, item);
    return item;
  }

  await ensureDatabaseConnected();
  try {
    const created = await prisma.eventTimelineItem.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        startTime: data.startTime,
        endTime: data.endTime,
        location: data.location?.trim() || null,
        responsiblePerson: data.responsiblePerson?.trim() || null,
        notes: data.notes?.trim() || null,
        sortOrder: data.sortOrder ?? 0,
        isKeyMoment: data.isKeyMoment ?? false,
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      title: created.title,
      description: created.description || undefined,
      startTime: created.startTime,
      endTime: created.endTime,
      location: created.location || undefined,
      responsiblePerson: created.responsiblePerson || undefined,
      notes: created.notes || undefined,
      sortOrder: created.sortOrder,
      isKeyMoment: created.isKeyMoment,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function getEventTimeline(
  eventId: string,
  organizationId: string
): Promise<{ items: TimelineItem[]; conflicts: TimelineConflict[] }> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const items = Array.from(memoryStore.eventTimeline.values()).filter(
      (t: TimelineItem) => t.eventId === eventId && t.organizationId === organizationId
    );
    items.sort((a, b) => {
      if (a.startTime !== b.startTime) {
        return a.startTime.localeCompare(b.startTime);
      }
      return a.sortOrder - b.sortOrder;
    });
    const conflicts = detectTimelineConflicts(items);
    return { items, conflicts };
  }

  await ensureDatabaseConnected();
  try {
    const dbItems = await prisma.eventTimelineItem.findMany({
      where: { eventId, organizationId },
      orderBy: [{ startTime: "asc" }, { sortOrder: "asc" }],
    });

    const items: TimelineItem[] = dbItems.map((item) => ({
      id: item.id,
      eventId: item.eventId,
      organizationId: item.organizationId,
      title: item.title,
      description: item.description || undefined,
      startTime: item.startTime,
      endTime: item.endTime,
      location: item.location || undefined,
      responsiblePerson: item.responsiblePerson || undefined,
      notes: item.notes || undefined,
      sortOrder: item.sortOrder,
      isKeyMoment: item.isKeyMoment,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));

    const conflicts = detectTimelineConflicts(items);
    return { items, conflicts };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function updateTimelineItem(
  itemId: string,
  eventId: string,
  organizationId: string,
  updates: UpdateTimelineItemInput
): Promise<TimelineItem> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTimeline.get(itemId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Timeline item not found in this event");
    }

    const startTime = updates.startTime ?? existing.startTime;
    const endTime = updates.endTime ?? existing.endTime;

    if (startTime >= endTime) {
      throw new Error("INVALID_TIME_RANGE: Start time must precede end time");
    }

    const now = new Date().toISOString();
    const updated: TimelineItem = {
      ...existing,
      ...updates,
      startTime,
      endTime,
      updatedAt: now,
    };
    memoryStore.eventTimeline.set(itemId, updated);
    return updated;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTimelineItem.findFirst({
      where: { id: itemId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Timeline item not found in this event");
    }

    const startTime = updates.startTime ?? existing.startTime;
    const endTime = updates.endTime ?? existing.endTime;

    if (startTime >= endTime) {
      throw new Error("INVALID_TIME_RANGE: Start time must precede end time");
    }

    const updated = await prisma.eventTimelineItem.update({
      where: { id: itemId },
      data: {
        title: updates.title !== undefined ? updates.title.trim() : undefined,
        description: updates.description !== undefined ? updates.description?.trim() || null : undefined,
        startTime,
        endTime,
        location: updates.location !== undefined ? updates.location?.trim() || null : undefined,
        responsiblePerson: updates.responsiblePerson !== undefined ? updates.responsiblePerson?.trim() || null : undefined,
        notes: updates.notes !== undefined ? updates.notes?.trim() || null : undefined,
        sortOrder: updates.sortOrder !== undefined ? updates.sortOrder : undefined,
        isKeyMoment: updates.isKeyMoment !== undefined ? updates.isKeyMoment : undefined,
      },
    });

    return {
      id: updated.id,
      eventId: updated.eventId,
      organizationId: updated.organizationId,
      title: updated.title,
      description: updated.description || undefined,
      startTime: updated.startTime,
      endTime: updated.endTime,
      location: updated.location || undefined,
      responsiblePerson: updated.responsiblePerson || undefined,
      notes: updated.notes || undefined,
      sortOrder: updated.sortOrder,
      isKeyMoment: updated.isKeyMoment,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function deleteTimelineItem(
  itemId: string,
  eventId: string,
  organizationId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTimeline.get(itemId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Timeline item not found in this event");
    }
    memoryStore.eventTimeline.delete(itemId);
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTimelineItem.findFirst({
      where: { id: itemId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Timeline item not found in this event");
    }
    await prisma.eventTimelineItem.delete({ where: { id: itemId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function reorderTimeline(
  eventId: string,
  organizationId: string,
  orderedIds: string[]
): Promise<TimelineItem[]> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    orderedIds.forEach((id, index) => {
      const existing = memoryStore.eventTimeline.get(id);
      if (existing && existing.eventId === eventId && existing.organizationId === organizationId) {
        existing.sortOrder = index;
        memoryStore.eventTimeline.set(id, existing);
      }
    });
    const { items } = await getEventTimeline(eventId, organizationId);
    return items;
  }

  await ensureDatabaseConnected();
  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.eventTimelineItem.updateMany({
          where: { id, eventId, organizationId },
          data: { sortOrder: index },
        })
      )
    );
    const { items } = await getEventTimeline(eventId, organizationId);
    return items;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

// -------------------------------------------------------------------------
// 3. BUDGET AND EXPENSE TRACKING (INTERNAL LEDGER ONLY)
// -------------------------------------------------------------------------

const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, { ar: string; en: string }> = {
  VENUE: { ar: "القاعة والموقع", en: "Venue & Hall" },
  CATERING: { ar: "الضيافة والإعاشة", en: "Catering & Hospitality" },
  PRODUCTION: { ar: "الإنتاج والصوتيات والإضاءة", en: "Production & AV" },
  MARKETING: { ar: "التسويق والإعلام والطباعة", en: "Marketing & Media" },
  HOSPITALITY: { ar: "استقبال كبار الشخصيات والبروتوكول", en: "VIP & Protocol" },
  LOGISTICS: { ar: "اللوجستيات والمواصلات", en: "Logistics & Transport" },
  SECURITY: { ar: "الحراسة والسلامة والتنظيم", en: "Security & Safety" },
  OTHER: { ar: "مصروفات متنوعة واحتياطي", en: "Miscellaneous / Reserve" },
};

export async function getEventBudgetSummary(
  eventId: string,
  organizationId: string
): Promise<BudgetSummary & { plans: BudgetPlanItem[]; expenses: ExpenseEntry[] }> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const plans = Array.from(memoryStore.eventBudgets.values()).filter(
      (p: BudgetPlanItem) => p.eventId === eventId && p.organizationId === organizationId
    );
    const expenses = Array.from(memoryStore.eventExpenses.values()).filter(
      (e: ExpenseEntry) => e.eventId === eventId && e.organizationId === organizationId
    );

    const totalPlannedMinor = plans.reduce((sum, p) => sum + (p.plannedAmountMinor || 0), 0);
    const totalActualMinor = expenses.reduce((sum, e) => sum + (e.amountMinor || 0), 0);
    const remainingMinor = totalPlannedMinor - totalActualMinor;

    const categories: BudgetSummary["categories"] = (
      Object.keys(BUDGET_CATEGORY_LABELS) as BudgetCategory[]
    ).map((cat) => {
      const catPlanned = plans.filter((p) => p.category === cat).reduce((s, p) => s + p.plannedAmountMinor, 0);
      const catActual = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amountMinor, 0);
      return {
        category: cat,
        categoryNameAr: BUDGET_CATEGORY_LABELS[cat].ar,
        categoryNameEn: BUDGET_CATEGORY_LABELS[cat].en,
        plannedMinor: catPlanned,
        actualMinor: catActual,
        remainingMinor: catPlanned - catActual,
      };
    });

    return {
      totalPlannedMinor,
      totalActualMinor,
      remainingMinor,
      currency: "SAR",
      categories,
      plans,
      expenses: expenses.sort((a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime()),
    };
  }

  await ensureDatabaseConnected();
  try {
    const dbPlans = await prisma.eventBudgetPlan.findMany({
      where: { eventId, organizationId },
      orderBy: { createdAt: "desc" },
    });
    const dbExpenses = await prisma.eventExpense.findMany({
      where: { eventId, organizationId },
      orderBy: { createdAt: "desc" },
    });

    const plans: BudgetPlanItem[] = dbPlans.map((p) => ({
      id: p.id,
      eventId: p.eventId,
      organizationId: p.organizationId,
      category: p.category as any,
      description: p.description,
      plannedAmountMinor: p.plannedAmountMinor,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    const expenses: ExpenseEntry[] = dbExpenses.map((e) => ({
      id: e.id,
      eventId: e.eventId,
      organizationId: e.organizationId,
      category: e.category as any,
      description: e.description,
      amountMinor: e.amountMinor,
      expenseDate: e.expenseDate,
      vendorId: e.vendorId || null,
      vendorName: e.vendorName || null,
      receiptRef: e.receiptRef || null,
      notes: e.notes || null,
      createdAt: e.createdAt.toISOString(),
    }));

    const totalPlannedMinor = plans.reduce((sum, p) => sum + (p.plannedAmountMinor || 0), 0);
    const totalActualMinor = expenses.reduce((sum, e) => sum + (e.amountMinor || 0), 0);
    const remainingMinor = totalPlannedMinor - totalActualMinor;

    const categories: BudgetSummary["categories"] = (
      Object.keys(BUDGET_CATEGORY_LABELS) as BudgetCategory[]
    ).map((cat) => {
      const catPlanned = plans.filter((p) => p.category === cat).reduce((s, p) => s + p.plannedAmountMinor, 0);
      const catActual = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amountMinor, 0);
      return {
        category: cat,
        categoryNameAr: BUDGET_CATEGORY_LABELS[cat].ar,
        categoryNameEn: BUDGET_CATEGORY_LABELS[cat].en,
        plannedMinor: catPlanned,
        actualMinor: catActual,
        remainingMinor: catPlanned - catActual,
      };
    });

    return {
      totalPlannedMinor,
      totalActualMinor,
      remainingMinor,
      currency: "SAR",
      categories,
      plans,
      expenses,
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function createBudgetPlanItem(
  data: CreateBudgetPlanInput & { eventId: string; organizationId: string }
): Promise<BudgetPlanItem> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (data.plannedAmountMinor < 0) {
    throw new Error("INVALID_AMOUNT: Planned amount must be non-negative");
  }

  if (isPhaseCTestMemoryMockEnabled()) {
    const id = `bplan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const item: BudgetPlanItem = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      category: data.category,
      description: (data.description || "").trim(),
      plannedAmountMinor: Math.round(data.plannedAmountMinor),
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventBudgets.set(id, item);
    return item;
  }

  await ensureDatabaseConnected();
  try {
    const created = await prisma.eventBudgetPlan.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        category: data.category as BudgetCategory,
        description: (data.description || "").trim(),
        plannedAmountMinor: Math.round(data.plannedAmountMinor),
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      category: created.category as any,
      description: created.description,
      plannedAmountMinor: created.plannedAmountMinor,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function updateBudgetPlanItem(
  itemId: string,
  eventId: string,
  organizationId: string,
  updates: Partial<CreateBudgetPlanInput>
): Promise<BudgetPlanItem> {
  await validateEventTenantAccess(eventId, organizationId);

  if (updates.plannedAmountMinor !== undefined && updates.plannedAmountMinor < 0) {
    throw new Error("INVALID_AMOUNT: Planned amount must be non-negative");
  }

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventBudgets.get(itemId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Budget plan item not found");
    }
    const now = new Date().toISOString();
    const updated: BudgetPlanItem = {
      ...existing,
      ...updates,
      plannedAmountMinor: updates.plannedAmountMinor !== undefined ? Math.round(updates.plannedAmountMinor) : existing.plannedAmountMinor,
      updatedAt: now,
    };
    memoryStore.eventBudgets.set(itemId, updated);
    return updated;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventBudgetPlan.findFirst({
      where: { id: itemId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Budget plan item not found");
    }

    const updated = await prisma.eventBudgetPlan.update({
      where: { id: itemId },
      data: {
        category: updates.category ? (updates.category as BudgetCategory) : undefined,
        description: updates.description !== undefined ? updates.description.trim() : undefined,
        plannedAmountMinor: updates.plannedAmountMinor !== undefined ? Math.round(updates.plannedAmountMinor) : undefined,
      },
    });

    return {
      id: updated.id,
      eventId: updated.eventId,
      organizationId: updated.organizationId,
      category: updated.category as any,
      description: updated.description,
      plannedAmountMinor: updated.plannedAmountMinor,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function deleteBudgetPlanItem(
  itemId: string,
  eventId: string,
  organizationId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventBudgets.get(itemId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Budget plan item not found");
    }
    memoryStore.eventBudgets.delete(itemId);
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventBudgetPlan.findFirst({
      where: { id: itemId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Budget plan item not found");
    }
    await prisma.eventBudgetPlan.delete({ where: { id: itemId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function createExpenseEntry(
  data: CreateExpenseInput & { eventId: string; organizationId: string }
): Promise<ExpenseEntry> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (data.amountMinor <= 0) {
    throw new Error("INVALID_AMOUNT: Expense amount must be positive");
  }

  if (isPhaseCTestMemoryMockEnabled()) {
    const id = `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    let vendorName = data.vendorName;
    if (data.vendorId && !vendorName) {
      const vendor = memoryStore.eventVendors.get(data.vendorId);
      if (vendor && vendor.eventId === data.eventId) {
        vendorName = vendor.name;
      }
    }

    const expense: ExpenseEntry = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      category: data.category,
      description: (data.description || "").trim(),
      amountMinor: Math.round(data.amountMinor),
      expenseDate: data.expenseDate,
      vendorId: data.vendorId || null,
      vendorName: vendorName || null,
      receiptRef: data.receiptRef?.trim() || null,
      notes: data.notes?.trim() || null,
      createdAt: now,
    };
    memoryStore.eventExpenses.set(id, expense);
    return expense;
  }

  await ensureDatabaseConnected();
  try {
    let vendorName = data.vendorName;
    if (data.vendorId && !vendorName) {
      const vendor = await prisma.eventVendor.findFirst({
        where: { id: data.vendorId, eventId: data.eventId },
      });
      if (vendor) {
        vendorName = vendor.name;
      }
    }

    const created = await prisma.eventExpense.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        category: data.category as BudgetCategory,
        description: (data.description || "").trim(),
        amountMinor: Math.round(data.amountMinor),
        expenseDate: data.expenseDate,
        vendorId: data.vendorId || null,
        vendorName: vendorName || null,
        receiptRef: data.receiptRef?.trim() || null,
        notes: data.notes?.trim() || null,
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      category: created.category as any,
      description: created.description,
      amountMinor: created.amountMinor,
      expenseDate: created.expenseDate,
      vendorId: created.vendorId || null,
      vendorName: created.vendorName || null,
      receiptRef: created.receiptRef || null,
      notes: created.notes || null,
      createdAt: created.createdAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function deleteExpenseEntry(
  expenseId: string,
  eventId: string,
  organizationId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventExpenses.get(expenseId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Expense entry not found");
    }
    memoryStore.eventExpenses.delete(expenseId);
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventExpense.findFirst({
      where: { id: expenseId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Expense entry not found");
    }
    await prisma.eventExpense.delete({ where: { id: expenseId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

// -------------------------------------------------------------------------
// 4. VENDOR DIRECTORY & SERVICE ASSIGNMENTS
// -------------------------------------------------------------------------

export async function createEventVendor(
  data: CreateVendorInput & { eventId: string; organizationId: string }
): Promise<EventVendor> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const id = `vnd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const vendor: EventVendor = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      name: data.name.trim(),
      companyName: data.companyName?.trim(),
      category: data.category || "OTHER",
      contactName: data.contactName.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || undefined,
      status: data.status || "INQUIRY",
      agreedCostMinor: Math.round(data.agreedCostMinor || 0),
      notes: data.notes?.trim(),
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventVendors.set(id, vendor);
    return vendor;
  }

  await ensureDatabaseConnected();
  try {
    const created = await prisma.eventVendor.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        name: data.name.trim(),
        companyName: data.companyName?.trim() || null,
        category: (data.category as VendorCategory) || "OTHER",
        contactName: data.contactName.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        status: (data.status as VendorStatus) || "INQUIRY",
        agreedCostMinor: Math.round(data.agreedCostMinor || 0),
        notes: data.notes?.trim() || null,
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      name: created.name,
      companyName: created.companyName || undefined,
      category: created.category as any,
      contactName: created.contactName,
      phone: created.phone,
      email: created.email || undefined,
      status: created.status as any,
      agreedCostMinor: created.agreedCostMinor,
      notes: created.notes || undefined,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function getEventVendors(eventId: string, organizationId: string): Promise<EventVendor[]> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const vendors = Array.from(memoryStore.eventVendors.values()).filter(
      (v: EventVendor) => v.eventId === eventId && v.organizationId === organizationId
    );
    return vendors.sort((a, b) => a.name.localeCompare(b.name));
  }

  await ensureDatabaseConnected();
  try {
    const vendors = await prisma.eventVendor.findMany({
      where: { eventId, organizationId },
      orderBy: { name: "asc" },
    });

    return vendors.map((v) => ({
      id: v.id,
      eventId: v.eventId,
      organizationId: v.organizationId,
      name: v.name,
      companyName: v.companyName || undefined,
      category: v.category as any,
      contactName: v.contactName,
      phone: v.phone,
      email: v.email || undefined,
      status: v.status as any,
      agreedCostMinor: v.agreedCostMinor,
      notes: v.notes || undefined,
      createdAt: v.createdAt.toISOString(),
      updatedAt: v.updatedAt.toISOString(),
    }));
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function updateEventVendor(
  vendorId: string,
  eventId: string,
  organizationId: string,
  updates: UpdateVendorInput
): Promise<EventVendor> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventVendors.get(vendorId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Vendor not found in this event");
    }
    const now = new Date().toISOString();
    const updated: EventVendor = {
      ...existing,
      ...updates,
      agreedCostMinor: updates.agreedCostMinor !== undefined ? Math.round(updates.agreedCostMinor) : existing.agreedCostMinor,
      updatedAt: now,
    };
    memoryStore.eventVendors.set(vendorId, updated);
    return updated;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventVendor.findFirst({
      where: { id: vendorId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Vendor not found in this event");
    }

    const updated = await prisma.eventVendor.update({
      where: { id: vendorId },
      data: {
        name: updates.name !== undefined ? updates.name.trim() : undefined,
        companyName: updates.companyName !== undefined ? updates.companyName?.trim() || null : undefined,
        category: updates.category ? (updates.category as VendorCategory) : undefined,
        contactName: updates.contactName !== undefined ? updates.contactName.trim() : undefined,
        phone: updates.phone !== undefined ? updates.phone.trim() : undefined,
        email: updates.email !== undefined ? updates.email?.trim() || null : undefined,
        status: updates.status ? (updates.status as VendorStatus) : undefined,
        agreedCostMinor: updates.agreedCostMinor !== undefined ? Math.round(updates.agreedCostMinor) : undefined,
        notes: updates.notes !== undefined ? updates.notes?.trim() || null : undefined,
      },
    });

    return {
      id: updated.id,
      eventId: updated.eventId,
      organizationId: updated.organizationId,
      name: updated.name,
      companyName: updated.companyName || undefined,
      category: updated.category as any,
      contactName: updated.contactName,
      phone: updated.phone,
      email: updated.email || undefined,
      status: updated.status as any,
      agreedCostMinor: updated.agreedCostMinor,
      notes: updated.notes || undefined,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function deleteEventVendor(
  vendorId: string,
  eventId: string,
  organizationId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventVendors.get(vendorId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Vendor not found in this event");
    }
    memoryStore.eventVendors.delete(vendorId);
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventVendor.findFirst({
      where: { id: vendorId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Vendor not found in this event");
    }
    await prisma.eventVendor.delete({ where: { id: vendorId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

// -------------------------------------------------------------------------
// 5. SEATING AND TABLE ARRANGEMENT
// -------------------------------------------------------------------------

export async function createEventTable(
  data: CreateTableInput & { eventId: string; organizationId: string }
): Promise<EventTable> {
  await validateEventTenantAccess(data.eventId, data.organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existingWithNumber = Array.from(memoryStore.eventTables.values()).find(
      (t: EventTable) => t.eventId === data.eventId && t.tableNumber === data.tableNumber
    );
    if (existingWithNumber) {
      throw new Error(`DUPLICATE_TABLE_NUMBER: Table number ${data.tableNumber} already exists`);
    }

    const id = `tbl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const table: EventTable = {
      id,
      eventId: data.eventId,
      organizationId: data.organizationId,
      tableNumber: data.tableNumber,
      name: data.name.trim(),
      capacity: Math.round(data.capacity),
      shape: data.shape || "ROUND",
      zoneName: data.zoneName?.trim(),
      notes: data.notes?.trim(),
      assignedGuestCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventTables.set(id, table);
    return table;
  }

  await ensureDatabaseConnected();
  try {
    const existingWithNumber = await prisma.eventTable.findFirst({
      where: { eventId: data.eventId, tableNumber: data.tableNumber },
    });
    if (existingWithNumber) {
      throw new Error(`DUPLICATE_TABLE_NUMBER: Table number ${data.tableNumber} already exists`);
    }

    const created = await prisma.eventTable.create({
      data: {
        eventId: data.eventId,
        organizationId: data.organizationId,
        tableNumber: data.tableNumber,
        name: data.name.trim(),
        capacity: Math.round(data.capacity),
        shape: (data.shape as TableShape) || "ROUND",
        zoneName: data.zoneName?.trim() || null,
        notes: data.notes?.trim() || null,
      },
    });

    return {
      id: created.id,
      eventId: created.eventId,
      organizationId: created.organizationId,
      tableNumber: created.tableNumber,
      name: created.name,
      capacity: created.capacity,
      shape: created.shape as any,
      zoneName: created.zoneName || undefined,
      notes: created.notes || undefined,
      assignedGuestCount: 0,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function getEventTables(eventId: string, organizationId: string): Promise<SeatingPlanOverview> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const tables = Array.from(memoryStore.eventTables.values())
      .filter((t: EventTable) => t.eventId === eventId && t.organizationId === organizationId)
      .sort((a, b) => a.tableNumber - b.tableNumber);

    const assignments = Array.from(memoryStore.tableSeatAssignments.values()).filter(
      (a: TableSeatAssignment) => a.eventId === eventId && a.organizationId === organizationId
    );

    const tablesWithGuests: EventTableWithGuests[] = tables.map((t) => {
      const tableGuests = assignments.filter((a) => a.tableId === t.id);
      return {
        ...t,
        assignedGuestCount: tableGuests.length,
        assignedGuests: tableGuests,
      };
    });

    const seatedGuestIds = new Set(assignments.map((a) => a.guestId));
    const allGuests = Array.from(memoryStore.guests.values()).filter((g: any) => g.eventId === eventId);
    const unassignedGuests = allGuests
      .filter((g: any) => !seatedGuestIds.has(g.id))
      .map((g: any) => ({
        id: g.id,
        name: (g.name || `${g.firstName || ""} ${g.lastName || ""}`).trim(),
        email: g.email || null,
        phone: g.mobile || g.phone || null,
        groupName: g.group?.name || null,
      }));

    const totalCapacity = tables.reduce((sum, t) => sum + (t.capacity || 0), 0);
    const totalSeated = assignments.length;

    return {
      tables: tablesWithGuests,
      unassignedGuests,
      totalCapacity,
      totalSeated,
      unassignedCount: unassignedGuests.length,
    };
  }

  await ensureDatabaseConnected();
  try {
    const dbTables = await prisma.eventTable.findMany({
      where: { eventId, organizationId },
      include: { seatAssignments: true },
      orderBy: { tableNumber: "asc" },
    });

    const tables: EventTableWithGuests[] = dbTables.map((t) => {
      const assignedGuests: TableSeatAssignment[] = t.seatAssignments.map((a) => ({
        id: a.id,
        eventId: a.eventId,
        organizationId: a.organizationId,
        tableId: a.tableId,
        guestId: a.guestId,
        guestName: a.guestName,
        seatNumber: a.seatNumber,
        notes: a.notes,
        assignedAt: a.assignedAt.toISOString(),
      }));

      return {
        id: t.id,
        eventId: t.eventId,
        organizationId: t.organizationId,
        tableNumber: t.tableNumber,
        name: t.name,
        capacity: t.capacity,
        shape: t.shape as any,
        zoneName: t.zoneName || undefined,
        notes: t.notes || undefined,
        assignedGuestCount: assignedGuests.length,
        assignedGuests,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      };
    });

    const seatedGuestIds = new Set(
      dbTables.flatMap((t) => t.seatAssignments.map((a) => a.guestId))
    );

    const allGuests = await prisma.guest.findMany({
      where: { eventId },
      include: { group: true },
    });

    const unassignedGuests = allGuests
      .filter((g) => !seatedGuestIds.has(g.id))
      .map((g) => ({
        id: g.id,
        name: (g.name || `${(g as any).firstName || ""} ${(g as any).lastName || ""}`).trim(),
        email: g.email || null,
        phone: g.mobile || (g as any).phone || null,
        groupName: g.group?.name || null,
      }));

    const totalCapacity = tables.reduce((sum, t) => sum + (t.capacity || 0), 0);
    const totalSeated = seatedGuestIds.size;

    return {
      tables,
      unassignedGuests,
      totalCapacity,
      totalSeated,
      unassignedCount: unassignedGuests.length,
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function updateEventTable(
  tableId: string,
  eventId: string,
  organizationId: string,
  updates: UpdateTableInput
): Promise<EventTable> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTables.get(tableId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Table not found in this event");
    }

    if (updates.tableNumber !== undefined && updates.tableNumber !== existing.tableNumber) {
      const duplicate = Array.from(memoryStore.eventTables.values()).find(
        (t: EventTable) => t.eventId === eventId && t.tableNumber === updates.tableNumber && t.id !== tableId
      );
      if (duplicate) {
        throw new Error(`DUPLICATE_TABLE_NUMBER: Table number ${updates.tableNumber} already exists`);
      }
    }

    if (updates.capacity !== undefined) {
      const currentAssignments = Array.from(memoryStore.tableSeatAssignments.values()).filter(
        (a: TableSeatAssignment) => a.tableId === tableId
      );
      if (updates.capacity < currentAssignments.length) {
        throw new Error(
          `CAPACITY_LESS_THAN_SEATED: Cannot reduce capacity to ${updates.capacity}. Table currently has ${currentAssignments.length} seated guests.`
        );
      }
    }

    const now = new Date().toISOString();
    const updated: EventTable = {
      ...existing,
      ...updates,
      capacity: updates.capacity !== undefined ? Math.round(updates.capacity) : existing.capacity,
      updatedAt: now,
    };
    memoryStore.eventTables.set(tableId, updated);
    return updated;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTable.findFirst({
      where: { id: tableId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Table not found in this event");
    }

    if (updates.tableNumber !== undefined && updates.tableNumber !== existing.tableNumber) {
      const duplicate = await prisma.eventTable.findFirst({
        where: { eventId, tableNumber: updates.tableNumber, NOT: { id: tableId } },
      });
      if (duplicate) {
        throw new Error(`DUPLICATE_TABLE_NUMBER: Table number ${updates.tableNumber} already exists`);
      }
    }

    if (updates.capacity !== undefined) {
      const currentSeatedCount = await prisma.tableSeatAssignment.count({
        where: { tableId },
      });
      if (updates.capacity < currentSeatedCount) {
        throw new Error(
          `CAPACITY_LESS_THAN_SEATED: Cannot reduce capacity to ${updates.capacity}. Table currently has ${currentSeatedCount} seated guests.`
        );
      }
    }

    const updated = await prisma.eventTable.update({
      where: { id: tableId },
      data: {
        tableNumber: updates.tableNumber !== undefined ? updates.tableNumber : undefined,
        name: updates.name !== undefined ? updates.name.trim() : undefined,
        capacity: updates.capacity !== undefined ? Math.round(updates.capacity) : undefined,
        shape: updates.shape ? (updates.shape as TableShape) : undefined,
        zoneName: updates.zoneName !== undefined ? updates.zoneName?.trim() || null : undefined,
        notes: updates.notes !== undefined ? updates.notes?.trim() || null : undefined,
      },
    });

    const seatedCount = await prisma.tableSeatAssignment.count({ where: { tableId } });

    return {
      id: updated.id,
      eventId: updated.eventId,
      organizationId: updated.organizationId,
      tableNumber: updated.tableNumber,
      name: updated.name,
      capacity: updated.capacity,
      shape: updated.shape as any,
      zoneName: updated.zoneName || undefined,
      notes: updated.notes || undefined,
      assignedGuestCount: seatedCount,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function deleteEventTable(
  tableId: string,
  eventId: string,
  organizationId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const existing = memoryStore.eventTables.get(tableId);
    if (!existing || existing.eventId !== eventId || existing.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Table not found in this event");
    }
    memoryStore.eventTables.delete(tableId);
    for (const [assignId, a] of memoryStore.tableSeatAssignments.entries()) {
      if (a.tableId === tableId) {
        memoryStore.tableSeatAssignments.delete(assignId);
      }
    }
    return true;
  }

  await ensureDatabaseConnected();
  try {
    const existing = await prisma.eventTable.findFirst({
      where: { id: tableId, eventId, organizationId },
    });
    if (!existing) {
      throw new Error("NOT_FOUND: Table not found in this event");
    }
    await prisma.eventTable.delete({ where: { id: tableId } });
    return true;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function assignGuestToTable(
  eventId: string,
  organizationId: string,
  tableId: string,
  guestId: string,
  seatNumber?: number | null,
  notes?: string | null
): Promise<TableSeatAssignment> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    const table = memoryStore.eventTables.get(tableId);
    if (!table || table.eventId !== eventId || table.organizationId !== organizationId) {
      throw new Error("NOT_FOUND: Table not found in this event");
    }

    const currentSeated = Array.from(memoryStore.tableSeatAssignments.values()).filter(
      (a: TableSeatAssignment) => a.tableId === tableId && a.guestId !== guestId
    );
    if (currentSeated.length >= table.capacity) {
      throw new Error(`TABLE_CAPACITY_EXCEEDED: Table '${table.name}' has reached its maximum capacity of ${table.capacity}`);
    }

    for (const [assignId, existingAssignment] of memoryStore.tableSeatAssignments.entries()) {
      if (existingAssignment.eventId === eventId && existingAssignment.guestId === guestId) {
        memoryStore.tableSeatAssignments.delete(assignId);
      }
    }

    const guest = memoryStore.guests.get(guestId);
    const guestName = guest
      ? (guest.name || `${guest.firstName || ""} ${guest.lastName || ""}`).trim()
      : "ضيف كريم";

    const id = `seat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const assignment: TableSeatAssignment = {
      id,
      eventId,
      organizationId,
      tableId,
      guestId,
      guestName,
      seatNumber: seatNumber || null,
      notes: notes?.trim() || null,
      assignedAt: new Date().toISOString(),
    };

    memoryStore.tableSeatAssignments.set(id, assignment);
    table.assignedGuestCount = currentSeated.length + 1;
    memoryStore.eventTables.set(tableId, table);
    return assignment;
  }

  await ensureDatabaseConnected();
  try {
    return await prisma.$transaction(async (tx) => {
      const table = await tx.eventTable.findFirst({
        where: { id: tableId, eventId, organizationId },
      });
      if (!table) {
        throw new Error("NOT_FOUND: Table not found in this event");
      }

      const currentSeated = await tx.tableSeatAssignment.count({
        where: { tableId, NOT: { guestId } },
      });
      if (currentSeated >= table.capacity) {
        throw new Error(`TABLE_CAPACITY_EXCEEDED: Table '${table.name}' has reached its maximum capacity of ${table.capacity}`);
      }

      await tx.tableSeatAssignment.deleteMany({
        where: { eventId, guestId },
      });

      const guest = await tx.guest.findUnique({
        where: { id: guestId },
      });
      const guestName = guest
        ? (guest.name || `${(guest as any).firstName || ""} ${(guest as any).lastName || ""}`).trim()
        : "ضيف كريم";

      const created = await tx.tableSeatAssignment.create({
        data: {
          eventId,
          organizationId,
          tableId,
          guestId,
          guestName,
          seatNumber: seatNumber || null,
          notes: notes?.trim() || null,
        },
      });

      return {
        id: created.id,
        eventId: created.eventId,
        organizationId: created.organizationId,
        tableId: created.tableId,
        guestId: created.guestId,
        guestName: created.guestName,
        seatNumber: created.seatNumber,
        notes: created.notes,
        assignedAt: created.assignedAt.toISOString(),
      };
    });
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}

export async function unassignGuestFromTable(
  eventId: string,
  organizationId: string,
  guestId: string
): Promise<boolean> {
  await validateEventTenantAccess(eventId, organizationId);

  if (isPhaseCTestMemoryMockEnabled()) {
    let unassigned = false;
    for (const [assignId, a] of memoryStore.tableSeatAssignments.entries()) {
      if (a.eventId === eventId && a.guestId === guestId) {
        memoryStore.tableSeatAssignments.delete(assignId);
        unassigned = true;

        const table = memoryStore.eventTables.get(a.tableId);
        if (table) {
          table.assignedGuestCount = Math.max(0, table.assignedGuestCount - 1);
          memoryStore.eventTables.set(a.tableId, table);
        }
      }
    }
    return unassigned;
  }

  await ensureDatabaseConnected();
  try {
    const deleted = await prisma.tableSeatAssignment.deleteMany({
      where: { eventId, organizationId, guestId },
    });
    return deleted.count > 0;
  } catch (err: any) {
    if (isDatabaseError(err)) {
      throw new DatabaseUnavailableError("DATABASE_UNAVAILABLE: " + err.message);
    }
    throw err;
  }
}
