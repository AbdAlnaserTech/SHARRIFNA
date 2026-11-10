import { z } from "zod";

// ==========================================
// 1. EVENT MILESTONES & TASK MANAGEMENT
// ==========================================

export const taskPriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
export type TaskPriority = z.infer<typeof taskPriorityEnum>;

export const taskStatusEnum = z.enum(["TODO", "IN_PROGRESS", "COMPLETED", "BLOCKED"]);
export type TaskStatus = z.infer<typeof taskStatusEnum>;

export const taskCategoryEnum = z.enum([
  "LOGISTICS",
  "CREATIVE",
  "CATERING",
  "SECURITY",
  "PROGRAM",
  "GENERAL",
  "VENUE",
]);
export type TaskCategory = z.infer<typeof taskCategoryEnum>;

export interface EventTask {
  id: string;
  eventId: string;
  organizationId: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  assignedToName?: string;
  assignedToEmail?: string;
  assignedVendorId?: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Task title must be at least 2 characters").max(200),
  description: z.string().trim().max(2000).optional(),
  category: taskCategoryEnum.default("GENERAL"),
  priority: taskPriorityEnum.default("MEDIUM"),
  status: taskStatusEnum.default("TODO"),
  dueDate: z.string().datetime({ offset: true }).optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
  assignedToName: z.string().trim().max(100).optional(),
  assignedToEmail: z.string().trim().email().optional().or(z.literal("")),
  assignedVendorId: z.string().trim().optional(),
});
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = createTaskSchema.partial().extend({
  completedAt: z.string().nullable().optional(),
});
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;


// ==========================================
// 2. EVENT-DAY RUN OF SHOW (TIMELINE)
// ==========================================

export interface TimelineItem {
  id: string;
  eventId: string;
  organizationId: string;
  title: string;
  description?: string;
  startTime: string; // "HH:MM" 24h
  endTime: string;   // "HH:MM" 24h
  location?: string;
  responsiblePerson?: string;
  notes?: string;
  sortOrder: number;
  isKeyMoment: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimelineConflict {
  itemAId: string;
  itemBId: string;
  itemATitle: string;
  itemBTitle: string;
  location?: string;
  reason: string;
}

const timeStringRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const timelineItemBaseSchema = z.object({
  title: z.string().trim().min(2, "Activity title must be at least 2 characters").max(200),
  description: z.string().trim().max(2000).optional(),
  startTime: z.string().regex(timeStringRegex, "Start time must be HH:MM in 24h format"),
  endTime: z.string().regex(timeStringRegex, "End time must be HH:MM in 24h format"),
  location: z.string().trim().max(100).optional(),
  responsiblePerson: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(1000).optional(),
  sortOrder: z.number().int().default(0),
  isKeyMoment: z.boolean().default(false),
});

export const createTimelineItemSchema = timelineItemBaseSchema.refine(
  (data) => {
    return data.startTime < data.endTime;
  },
  {
    message: "Start time must precede end time",
    path: ["endTime"],
  }
);
export type CreateTimelineItemInput = z.infer<typeof createTimelineItemSchema>;

export const updateTimelineItemSchema = timelineItemBaseSchema.partial().refine(
  (data) => {
    if (data.startTime && data.endTime) {
      return data.startTime < data.endTime;
    }
    return true;
  },
  {
    message: "Start time must precede end time",
    path: ["endTime"],
  }
);
export type UpdateTimelineItemInput = z.infer<typeof updateTimelineItemSchema>;

/**
 * Utility to convert "HH:MM" to minute offset from midnight
 */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Detects overlapping activities within the same event location or overlapping run-of-show cues.
 */
export function detectTimelineConflicts(items: TimelineItem[]): TimelineConflict[] {
  const conflicts: TimelineConflict[] = [];
  const sorted = [...items].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i]!;
      const b = sorted[j]!;

      const aStart = timeToMinutes(a.startTime);
      const aEnd = timeToMinutes(a.endTime);
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);

      // Check temporal intersection: start of B is before end of A
      if (bStart < aEnd && aStart < bEnd) {
        // If same location or general hall
        const sameLocation =
          a.location && b.location && a.location.trim().toLowerCase() === b.location.trim().toLowerCase();

        conflicts.push({
          itemAId: a.id,
          itemBId: b.id,
          itemATitle: a.title,
          itemBTitle: b.title,
          location: a.location || b.location,
          reason: sameLocation
            ? `تداخل زمني في نفس الموقع (${a.location}): ${a.startTime}-${a.endTime} مع ${b.startTime}-${b.endTime}`
            : `تداخل زمني متزامن: ${a.startTime}-${a.endTime} مع ${b.startTime}-${b.endTime}`,
        });
      }
    }
  }

  return conflicts;
}


// ==========================================
// 3. BUDGET AND EXPENSE TRACKING
// ==========================================

export const budgetCategoryEnum = z.enum([
  "VENUE",
  "CATERING",
  "PRODUCTION",
  "MARKETING",
  "HOSPITALITY",
  "LOGISTICS",
  "SECURITY",
  "OTHER",
]);
export type BudgetCategory = z.infer<typeof budgetCategoryEnum>;

export interface BudgetPlanItem {
  id: string;
  eventId: string;
  organizationId: string;
  category: BudgetCategory;
  description: string;
  plannedAmountMinor: number; // In Halalas (e.g. 100 SAR = 10000 Halalas)
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseEntry {
  id: string;
  eventId: string;
  organizationId: string;
  category: BudgetCategory;
  description: string;
  amountMinor: number; // In Halalas
  expenseDate: string; // YYYY-MM-DD
  vendorId?: string | null;
  vendorName?: string | null;
  receiptRef?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface BudgetCategorySummary {
  category: BudgetCategory;
  categoryNameAr: string;
  categoryNameEn: string;
  plannedMinor: number;
  actualMinor: number;
  remainingMinor: number;
}

export interface BudgetSummary {
  totalPlannedMinor: number;
  totalActualMinor: number;
  remainingMinor: number;
  currency: "SAR";
  categories: BudgetCategorySummary[];
}

export const createBudgetPlanSchema = z.object({
  category: budgetCategoryEnum,
  description: z.string().trim().min(2, "Description must be at least 2 characters").max(200),
  plannedAmountMinor: z.number().int().nonnegative("Planned amount must be non-negative integer Halalas"),
});
export type CreateBudgetPlanInput = z.infer<typeof createBudgetPlanSchema>;

export const createExpenseSchema = z.object({
  category: budgetCategoryEnum,
  description: z.string().trim().min(2, "Description must be at least 2 characters").max(200),
  amountMinor: z.number().int().positive("Expense amount must be a positive integer in Halalas"),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  vendorId: z.string().trim().optional().nullable(),
  vendorName: z.string().trim().max(100).optional().nullable(),
  receiptRef: z.string().trim().max(100).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;


// ==========================================
// 4. VENDOR DIRECTORY & SERVICE ASSIGNMENTS
// ==========================================

export const vendorCategoryEnum = z.enum([
  "CATERING",
  "PHOTOGRAPHY",
  "AV_LIGHTING",
  "FLORAL_DECOR",
  "SECURITY",
  "HOSPITALITY",
  "PRINTING",
  "ENTERTAINMENT",
  "LOGISTICS",
  "OTHER",
]);
export type VendorCategory = z.infer<typeof vendorCategoryEnum>;

export const vendorStatusEnum = z.enum([
  "INQUIRY",
  "PROPOSAL_RECEIVED",
  "CONTRACTED",
  "CONFIRMED",
  "DELIVERED",
  "CANCELLED",
]);
export type VendorStatus = z.infer<typeof vendorStatusEnum>;

export interface EventVendor {
  id: string;
  eventId: string;
  organizationId: string;
  name: string;
  companyName?: string;
  category: VendorCategory;
  contactName: string;
  phone: string;
  email?: string;
  status: VendorStatus;
  agreedCostMinor: number; // In Halalas
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const createVendorSchema = z.object({
  name: z.string().trim().min(2, "Vendor name must be at least 2 characters").max(100),
  companyName: z.string().trim().max(100).optional(),
  category: vendorCategoryEnum.default("OTHER"),
  contactName: z.string().trim().min(2, "Contact person name required").max(100),
  phone: z.string().trim().min(8, "Phone number required").max(30),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  status: vendorStatusEnum.default("INQUIRY"),
  agreedCostMinor: z.number().int().nonnegative().default(0),
  notes: z.string().trim().max(2000).optional(),
});
export type CreateVendorInput = z.infer<typeof createVendorSchema>;

export const updateVendorSchema = createVendorSchema.partial();
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;


// ==========================================
// 5. SEATING AND TABLE ARRANGEMENT
// ==========================================

export const tableShapeEnum = z.enum(["ROUND", "RECTANGULAR", "U_SHAPE", "LONG", "LOUNGE"]);
export type TableShape = z.infer<typeof tableShapeEnum>;

export interface EventTable {
  id: string;
  eventId: string;
  organizationId: string;
  tableNumber: number;
  name: string;
  capacity: number;
  shape: TableShape;
  zoneName?: string;
  notes?: string;
  assignedGuestCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TableSeatAssignment {
  id: string;
  eventId: string;
  organizationId: string;
  tableId: string;
  guestId: string;
  guestName: string;
  seatNumber?: number | null;
  notes?: string | null;
  assignedAt: string;
}

export interface EventTableWithGuests extends EventTable {
  assignedGuests: TableSeatAssignment[];
}

export interface SeatingPlanOverview {
  tables: EventTableWithGuests[];
  unassignedGuests: Array<{
    id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    groupName?: string | null;
  }>;
  totalCapacity: number;
  totalSeated: number;
  unassignedCount: number;
}

export const createTableSchema = z.object({
  tableNumber: z.number().int().positive("Table number must be positive"),
  name: z.string().trim().min(2, "Table name must be at least 2 characters").max(100),
  capacity: z.number().int().min(1, "Capacity must be at least 1").max(100, "Capacity maximum 100"),
  shape: tableShapeEnum.default("ROUND"),
  zoneName: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(1000).optional(),
});
export type CreateTableInput = z.infer<typeof createTableSchema>;

export const updateTableSchema = createTableSchema.partial();
export type UpdateTableInput = z.infer<typeof updateTableSchema>;

export const assignSeatSchema = z.object({
  tableId: z.string().trim().min(1, "Table ID is required"),
  guestId: z.string().trim().min(1, "Guest ID is required"),
  seatNumber: z.number().int().positive().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});
export type AssignSeatInput = z.infer<typeof assignSeatSchema>;

export const unassignSeatSchema = z.object({
  guestId: z.string().trim().min(1, "Guest ID is required"),
});
export type UnassignSeatInput = z.infer<typeof unassignSeatSchema>;

// ==========================================
// 6. RISK ADVISOR & EVENT READINESS ENGINE
// ==========================================

export const riskSeverityEnum = z.enum(["CRITICAL", "WARNING", "INFO"]);
export type RiskSeverity = z.infer<typeof riskSeverityEnum>;

export const riskCategoryEnum = z.enum([
  "BUDGET",
  "TIMELINE",
  "TASKS",
  "VENDORS",
  "SEATING",
  "REGISTRATION",
]);
export type RiskCategory = z.infer<typeof riskCategoryEnum>;

export const readinessGradeEnum = z.enum(["READY", "NEEDS_ATTENTION", "HIGH_RISK"]);
export type ReadinessGrade = z.infer<typeof readinessGradeEnum>;

export interface EventRisk {
  id: string;
  category: RiskCategory;
  severity: RiskSeverity;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  recommendationAr: string;
  recommendationEn: string;
  targetTab: string; // "budget" | "schedule" | "tasks" | "vendors" | "seating" | "guests"
  metadata?: Record<string, any>;
}

export interface ActionableRecommendation {
  id: string;
  priority: number;
  category: RiskCategory;
  severity: RiskSeverity;
  titleAr: string;
  titleEn: string;
  actionAr: string;
  actionEn: string;
  targetTab: string;
}

export interface EventRiskAssessment {
  eventId: string;
  organizationId: string;
  readinessScore: number; // 0 - 100
  readinessGrade: ReadinessGrade;
  criticalRisksCount: number;
  warningRisksCount: number;
  infoRisksCount: number;
  totalRisksCount: number;
  risks: EventRisk[];
  recommendations: ActionableRecommendation[];
  computedAt: string;
}

// ==========================================
// 7. MY EVENT ASSISTANT (GROUNDING ENGINE)
// ==========================================

export const assistantIntentEnum = z.enum([
  "BUDGET",
  "GUESTS",
  "TASKS",
  "VENDORS",
  "TIMELINE",
  "READINESS",
  "GENERAL",
]);
export type AssistantIntent = z.infer<typeof assistantIntentEnum>;

export const assistantQuerySchema = z.object({
  query: z.string().trim().min(1, "Query cannot be empty").max(1000, "Query maximum 1000 characters"),
});
export type AssistantQueryInput = z.infer<typeof assistantQuerySchema>;

export interface AssistantResponse {
  query: string;
  detectedIntent: AssistantIntent;
  answerAr: string;
  answerEn: string;
  dataPoints: Record<string, any>;
  groundedSources: string[];
  timestamp: string;
}

// ==========================================
// 8. TEAM COORDINATOR & WORKLOAD
// ==========================================

export interface TeamMemberWorkload {
  userId: string;
  name: string;
  email: string;
  role: string;
  assignedTasksCount: number;
  completedTasksCount: number;
  inProgressTasksCount: number;
  overdueTasksCount: number;
  completionPercentage: number;
}

export interface TeamWorkloadOverview {
  eventId: string;
  totalTasks: number;
  completedTasks: number;
  unassignedTasksCount: number;
  overallCompletionPercentage: number;
  members: TeamMemberWorkload[];
}

// ==========================================
// 9. POST-EVENT OPERATIONS (SUMMARY, FEEDBACK, ALBUM)
// ==========================================

export interface PostEventSummary {
  eventId: string;
  expectedHeadcount: number;
  checkedInHeadcount: number;
  attendanceRatePercentage: number;
  noShowCount: number;
  totalBudgetPlannedMinor: number;
  totalBudgetActualMinor: number;
  budgetVarianceMinor: number;
  isBudgetOverrun: boolean;
  tasksTotal: number;
  tasksCompleted: number;
  taskCompletionRatePercentage: number;
  vendorsTotal: number;
  vendorsContractedOrPaid: number;
  averageFeedbackRating: number | null;
  feedbackResponsesCount: number;
}

export const createFeedbackSchema = z.object({
  rating: z.number().int("Rating must be an integer").min(1, "Rating minimum is 1").max(5, "Rating maximum is 5"),
  category: z.string().trim().max(100).optional(),
  comment: z.string().trim().max(2000, "Comment cannot exceed 2000 characters").optional(),
  attendeeName: z.string().trim().max(100).optional(),
  attendeeEmail: z.string().trim().email("Invalid email").optional().or(z.literal("")),
});
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;

export interface EventFeedbackItem {
  id: string;
  eventId: string;
  rating: number;
  category?: string;
  comment?: string;
  attendeeName?: string;
  createdAt: string;
}

export interface EventFeedbackSummary {
  eventId: string;
  averageRating: number | null;
  totalResponses: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  feedbackItems: EventFeedbackItem[];
}

export const createAlbumPhotoSchema = z.object({
  url: z.string().url("Valid photo URL is required"),
  caption: z.string().trim().max(500).optional(),
  uploaderName: z.string().trim().max(100).optional(),
});
export type CreateAlbumPhotoInput = z.infer<typeof createAlbumPhotoSchema>;

export const addAlbumPhotosSchema = z.object({
  photos: z.array(createAlbumPhotoSchema).min(1, "At least one photo is required").max(50, "Maximum 50 photos per batch"),
});
export type AddAlbumPhotosInput = z.infer<typeof addAlbumPhotosSchema>;

export interface EventAlbumPhoto {
  id: string;
  albumId: string;
  url: string;
  caption?: string;
  uploaderName?: string;
  createdAt: string;
}

export interface EventAlbum {
  id: string;
  eventId: string;
  organizationId: string;
  title: string;
  description?: string;
  isPublic: boolean;
  photos: EventAlbumPhoto[];
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// 10. PLANNING MILESTONES & PROGRESS
// ==========================================

export interface PlanningMilestone {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  isCompleted: boolean;
  targetTab: string;
  details?: Record<string, any>;
}

export interface EventPlanningProgress {
  eventId: string;
  overallProgressPercentage: number;
  totalMilestones: number;
  completedMilestones: number;
  milestones: PlanningMilestone[];
  tasksMetrics: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    blocked: number;
    overdue: number;
  };
}
