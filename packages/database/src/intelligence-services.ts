import crypto from "crypto";
import { prisma } from "./index";
import {
  checkDatabaseConnection,
  memoryStore,
  getEventById,
  logAudit,
} from "./services";
import {
  getEventTasks,
  getEventTimeline,
  getEventBudgetSummary,
  getEventVendors,
  getEventTables,
  validateEventTenantAccess,
  isPhaseCTestMemoryMockEnabled,
  formatOperationalErrorResponse,
} from "./phase-c-services";
import {
  type EventPlanningProgress,
  type PlanningMilestone,
  type EventRiskAssessment,
  type EventRisk,
  type ActionableRecommendation,
  type AssistantResponse,
  type AssistantIntent,
  type TeamWorkloadOverview,
  type TeamMemberWorkload,
  type PostEventSummary,
  type CreateFeedbackInput,
  type EventFeedbackItem,
  type EventFeedbackSummary,
  type CreateAlbumPhotoInput,
  type EventAlbumPhoto,
  type EventAlbum,
  detectTimelineConflicts,
} from "@sharrifna/shared";

// =========================================================================
// 1. EVENT PLANNING PROGRESS & MILESTONES
// =========================================================================

export async function getEventPlanningProgress(
  eventId: string,
  organizationId: string
): Promise<EventPlanningProgress> {
  await validateEventTenantAccess(eventId, organizationId);
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const [tasks, timeline, budget, vendors, seating] = await Promise.all([
    getEventTasks(eventId, organizationId),
    getEventTimeline(eventId, organizationId),
    getEventBudgetSummary(eventId, organizationId),
    getEventVendors(eventId, organizationId),
    getEventTables(eventId, organizationId),
  ]);

  const now = new Date();

  // Task metrics calculation
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const inProgressTasks = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const todoTasks = tasks.filter((t) => t.status === "TODO").length;
  const blockedTasks = tasks.filter((t) => t.status === "BLOCKED").length;
  const overdueTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED" || !t.dueDate) return false;
    return new Date(t.dueDate) < now;
  }).length;

  // 9 Canonical Planning Milestones
  const milestones: PlanningMilestone[] = [
    {
      id: "venue_details",
      titleAr: "بيانات المكان والموعد",
      titleEn: "Venue & Schedule Details",
      descriptionAr: "تحديد اسم القاعة، العنوان الدقيق، وتاريخ ووقت الفعالية",
      descriptionEn: "Configuring venue name, precise address, start and end datetime",
      isCompleted: Boolean(event.venueName && event.address && event.startDateTime),
      targetTab: "settings",
      details: { venueName: event.venueName, startDateTime: event.startDateTime },
    },
    {
      id: "invitation_branding",
      titleAr: "هوية واستوديو الدعوة",
      titleEn: "Invitation Studio & Branding",
      descriptionAr: "تصميم بطاقة الدعوة ونشرها للضيوف",
      descriptionEn: "Customizing and publishing the digital invitation canvas",
      isCompleted: Boolean(event.status === "PUBLISHED" || event.shortDescription),
      targetTab: "invitation",
    },
    {
      id: "guest_list",
      titleAr: "قائمة الضيوف والمدعوين",
      titleEn: "Guest List & Registrations",
      descriptionAr: "إضافة المدعوين أو فتح التسجيل للجمهور",
      descriptionEn: "Adding invited guests or opening public attendee registration",
      isCompleted: Boolean(seating.unassignedGuests.length > 0 || seating.totalSeated > 0),
      targetTab: "guests",
      details: { totalAudience: seating.unassignedGuests.length + seating.totalSeated },
    },
    {
      id: "run_of_show",
      titleAr: "الجدول الزمني (Run of Show)",
      titleEn: "Run of Show & Schedule",
      descriptionAr: "إضافة فقرات الحفل وأوقات البدء والانتهاء",
      descriptionEn: "Defining event day program items, speakers, and milestones",
      isCompleted: timeline.items.length > 0,
      targetTab: "schedule",
      details: { itemCount: timeline.items.length },
    },
    {
      id: "operational_tasks",
      titleAr: "المهام والمسؤوليات التشغيلية",
      titleEn: "Operational Tasks & Logistics",
      descriptionAr: "توزيع مهام العمل وتعيين المسؤولين وتحديد مواعيد التسليم",
      descriptionEn: "Creating action tasks, assigning team members, and tracking progress",
      isCompleted: totalTasks > 0 && completedTasks > 0,
      targetTab: "tasks",
      details: { totalTasks, completedTasks },
    },
    {
      id: "budget_ledger",
      titleAr: "الميزانية والمصروفات",
      titleEn: "Budget & Expense Ledger",
      descriptionAr: "تحديد الميزانية التقديرية وتوثيق المصروفات الفعلية",
      descriptionEn: "Setting target budget plans and recording actual paid expenses",
      isCompleted: budget.totalPlannedMinor > 0,
      targetTab: "budget",
      details: { totalPlannedMinor: budget.totalPlannedMinor, totalActualMinor: budget.totalActualMinor },
    },
    {
      id: "vendor_contracts",
      titleAr: "الموردين والخدمات اللوجستية",
      titleEn: "Vendors & Service Providers",
      descriptionAr: "التعاقد مع موردي الضيافة، الصوتيات، والتصوير",
      descriptionEn: "Contracting catering, audio-visual, photography, and key service providers",
      isCompleted: vendors.some((v) => v.status === "CONFIRMED" || v.status === "DELIVERED"),
      targetTab: "vendors",
      details: { vendorCount: vendors.length },
    },
    {
      id: "seating_plan",
      titleAr: "مخطط الطاولات والجلوس",
      titleEn: "Seating & Table Arrangement",
      descriptionAr: "تجهيز الطاولات وتوزيع الضيوف المؤكدين",
      descriptionEn: "Arranging tables and assigning confirmed guests to dedicated seats",
      isCompleted: seating.tables.length > 0 && seating.totalSeated > 0,
      targetTab: "seating",
      details: { tableCount: seating.tables.length, totalSeated: seating.totalSeated },
    },
    {
      id: "event_published",
      titleAr: "نشر الفعالية رسمياً",
      titleEn: "Official Event Publication",
      descriptionAr: "نشر الفعالية وتفعيل بوابات التحضير الإلكترونية",
      descriptionEn: "Transitioning event to PUBLISHED and activating check-in terminals",
      isCompleted: event.status === "PUBLISHED",
      targetTab: "settings",
    },
  ];

  const completedMilestones = milestones.filter((m) => m.isCompleted).length;
  const overallProgressPercentage = Math.round((completedMilestones / milestones.length) * 100);

  return {
    eventId,
    overallProgressPercentage,
    totalMilestones: milestones.length,
    completedMilestones,
    milestones,
    tasksMetrics: {
      total: totalTasks,
      completed: completedTasks,
      inProgress: inProgressTasks,
      todo: todoTasks,
      blocked: blockedTasks,
      overdue: overdueTasks,
    },
  };
}

// =========================================================================
// 2. RISK ADVISOR & EVENT READINESS ENGINE
// =========================================================================

export async function getEventRiskAssessment(
  eventId: string,
  organizationId: string
): Promise<EventRiskAssessment> {
  await validateEventTenantAccess(eventId, organizationId);
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const [tasks, timeline, budget, vendors, seating] = await Promise.all([
    getEventTasks(eventId, organizationId),
    getEventTimeline(eventId, organizationId),
    getEventBudgetSummary(eventId, organizationId),
    getEventVendors(eventId, organizationId),
    getEventTables(eventId, organizationId),
  ]);

  const now = new Date();
  const startTime = event.startDateTime ? new Date(event.startDateTime) : null;
  const daysUntilStart = startTime ? Math.round((startTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;

  const risks: EventRisk[] = [];
  const recommendations: ActionableRecommendation[] = [];

  // -------------------------------------------------------------
  // Vector 1: BUDGET RISKS
  // -------------------------------------------------------------
  if (budget.totalPlannedMinor > 0 && budget.totalActualMinor > budget.totalPlannedMinor) {
    const overrunMinor = budget.totalActualMinor - budget.totalPlannedMinor;
    const overrunSar = (overrunMinor / 100).toLocaleString();
    risks.push({
      id: "risk_budget_overrun",
      category: "BUDGET",
      severity: "CRITICAL",
      titleAr: "تجاوز الميزانية التقديرية",
      titleEn: "Budget Overrun Detected",
      descriptionAr: `المصروفات الفعلية تجاوزت الميزانية المخططة بمقدار ${overrunSar} ر.س.`,
      descriptionEn: `Actual expenses exceed planned allocation by ${overrunSar} SAR.`,
      recommendationAr: "راجع بنود المصروفات غير الضرورية أو اضبط الميزانية المخصصة في سجل المصروفات.",
      recommendationEn: "Review optional line items or adjust planned allocations in the budget ledger.",
      targetTab: "budget",
      metadata: { overrunMinor, plannedMinor: budget.totalPlannedMinor, actualMinor: budget.totalActualMinor },
    });
    recommendations.push({
      id: "rec_budget_overrun",
      priority: 1,
      category: "BUDGET",
      severity: "CRITICAL",
      titleAr: "معالجة عجز الميزانية",
      titleEn: "Reconcile Budget Deficit",
      actionAr: "افتح سجل الميزانية وقم بإعادة توزيع المبالغ أو تقليص التكاليف المعلقة",
      actionEn: "Open budget ledger and reallocate funds or reduce pending costs",
      targetTab: "budget",
    });
  } else if (budget.totalPlannedMinor === 0 && budget.totalActualMinor > 0) {
    risks.push({
      id: "risk_unplanned_expenses",
      category: "BUDGET",
      severity: "WARNING",
      titleAr: "مصروفات مسجلة دون خطة ميزانية",
      titleEn: "Expenses Incurred Without Planned Budget",
      descriptionAr: "تم توثيق فواتير فعلية دون تحديد سقف ميزانية تقديري للمناسبة.",
      descriptionEn: "Actual expenses have been recorded without an overall target budget ceiling.",
      recommendationAr: "حدد الميزانية التقديرية لتتمكن المنظومة من حساب نسب الفائض والعجز بدقة.",
      recommendationEn: "Set planned budget targets to enable accurate financial variance tracking.",
      targetTab: "budget",
    });
  }

  // -------------------------------------------------------------
  // Vector 2: TIMELINE & SCHEDULE CONFLICTS
  // -------------------------------------------------------------
  const conflicts = detectTimelineConflicts(timeline.items);
  if (conflicts.length > 0) {
    risks.push({
      id: "risk_timeline_conflicts",
      category: "TIMELINE",
      severity: "CRITICAL",
      titleAr: `تداخل في الجدول الزمني (${conflicts.length} تداخل)`,
      titleEn: `Schedule Conflicts Detected (${conflicts.length} conflicts)`,
      descriptionAr: `يوجد تداخل زمني بين فقرات الحفل (${conflicts.map((c) => `${c.itemATitle} مع ${c.itemBTitle}`).join(", ")}) في نفس التوقيت والموقع.`,
      descriptionEn: `Time overlapping detected between schedule activities in the same location.`,
      recommendationAr: "اضبط أوقات البدء والانتهاء للفقرات المتعارضة لتجنب إرباك اليوم التشغيلي.",
      recommendationEn: "Adjust start and end times of overlapping activities to ensure smooth execution.",
      targetTab: "schedule",
      metadata: { conflictsCount: conflicts.length },
    });
    recommendations.push({
      id: "rec_timeline_conflicts",
      priority: 2,
      category: "TIMELINE",
      severity: "CRITICAL",
      titleAr: "فض تعارض الفقرات الزمنية",
      titleEn: "Resolve Schedule Overlaps",
      actionAr: "افتح الجدول التشغيلي وافصل بين توقيت الفقرات المتداخلة",
      actionEn: "Open Run of Show and adjust start/end times of colliding activities",
      targetTab: "schedule",
    });
  }

  if (daysUntilStart !== null && daysUntilStart <= 3 && timeline.items.length === 0) {
    risks.push({
      id: "risk_empty_timeline",
      category: "TIMELINE",
      severity: "WARNING",
      titleAr: "الجدول الزمني غير محدد والفعالية قريبة",
      titleEn: "Empty Timeline Near Event Date",
      descriptionAr: "المناسبة تبدأ خلال أقل من 3 أيام ولا توجد أي فقرة مضافة في الجدول التشغيلي.",
      descriptionEn: "Event starts in under 3 days but no schedule items have been defined.",
      recommendationAr: "أضف فقرات البرنامج ومواعيد وصول الضيوف والمراسم الرئيسية.",
      recommendationEn: "Add event program items, arrival times, and ceremony milestones.",
      targetTab: "schedule",
    });
  }

  // -------------------------------------------------------------
  // Vector 3: OPERATIONAL TASK RISKS
  // -------------------------------------------------------------
  const criticalOverdueTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED" || !t.dueDate) return false;
    const isPast = new Date(t.dueDate) < now;
    return isPast && (t.priority === "URGENT" || t.priority === "HIGH");
  });

  const generalOverdueTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED" || !t.dueDate) return false;
    return new Date(t.dueDate) < now;
  });

  if (criticalOverdueTasks.length > 0) {
    risks.push({
      id: "risk_critical_overdue_tasks",
      category: "TASKS",
      severity: "CRITICAL",
      titleAr: `مهام حرجة متأخرة عن موعدها (${criticalOverdueTasks.length} مهام)`,
      titleEn: `Critical Tasks Overdue (${criticalOverdueTasks.length} tasks)`,
      descriptionAr: `توجد مهام عاجلة/عالية الأهمية تجاوزت موعد تسليمها: ${criticalOverdueTasks.map((t) => `"${t.title}"`).slice(0, 3).join(", ")}.`,
      descriptionEn: `High/Urgent priority tasks have passed their due dates without completion.`,
      recommendationAr: "قم بتحديث حالة هذه المهام فوراً أو إعادة تعيينها لأعضاء الفريق.",
      recommendationEn: "Update status of these tasks immediately or reassign to available team members.",
      targetTab: "tasks",
      metadata: { count: criticalOverdueTasks.length },
    });
    recommendations.push({
      id: "rec_critical_overdue_tasks",
      priority: 3,
      category: "TASKS",
      severity: "CRITICAL",
      titleAr: "إنجاز المهام الحرجة المتأخرة",
      titleEn: "Complete Overdue Critical Tasks",
      actionAr: "افتح قائمة المهام وأكمل أو حدث المهام ذات الأولوية العالية",
      actionEn: "Open tasks tab and complete or reschedule overdue high-priority items",
      targetTab: "tasks",
    });
  } else if (generalOverdueTasks.length > 0) {
    risks.push({
      id: "risk_general_overdue_tasks",
      category: "TASKS",
      severity: "WARNING",
      titleAr: `مهام متأخرة عن موعد التسليم (${generalOverdueTasks.length} مهام)`,
      titleEn: `Tasks Overdue (${generalOverdueTasks.length} tasks)`,
      descriptionAr: `توجد ${generalOverdueTasks.length} مهام تشغيلية تجاوزت تاريخ استحقاقها المحدد.`,
      descriptionEn: `${generalOverdueTasks.length} operational tasks have passed their target due dates.`,
      recommendationAr: "تابع مع المكلفين بالمهام لإنجازها أو تمديد الموعد النهائي.",
      recommendationEn: "Follow up with assignees to complete pending deliverables.",
      targetTab: "tasks",
    });
  }

  // -------------------------------------------------------------
  // Vector 4: VENDOR & SERVICE CONTRACTS
  // -------------------------------------------------------------
  const contractedVendors = vendors.filter((v) => v.status === "CONFIRMED" || v.status === "DELIVERED");
  const contractedCategories = new Set(contractedVendors.map((v) => v.category));

  if (daysUntilStart !== null && daysUntilStart <= 14) {
    const essentialCategories = ["VENUE", "CATERING", "AUDIO_VISUAL"];
    const missingEssentials = essentialCategories.filter((cat) => !contractedCategories.has(cat as any));

    if (missingEssentials.length > 0 && vendors.length > 0) {
      risks.push({
        id: "risk_missing_essential_vendors",
        category: "VENDORS",
        severity: "CRITICAL",
        titleAr: "خدمات أساسية لم يتم توقيع عقودها",
        titleEn: "Essential Services Uncontracted",
        descriptionAr: `المناسبة تقترب (${daysUntilStart} يوم) وبعض الخدمات الأساسية (${missingEssentials.join(", ")}) ما زالت غير مؤكدة بعقد.`,
        descriptionEn: `Event is within ${daysUntilStart} days and essential services are not confirmed under contract.`,
        recommendationAr: "قم بتأكيد العقود مع موردي الضيافة والقاعة والتقنيات الصوتية في أسرع وقت.",
        recommendationEn: "Confirm formal contracts with venue, catering, and AV vendors immediately.",
        targetTab: "vendors",
        metadata: { missingEssentials },
      });
    }
  }

  // -------------------------------------------------------------
  // Vector 5: SEATING ARRANGEMENT & CAPACITY
  // -------------------------------------------------------------
  if (seating.tables.length > 0 && seating.unassignedCount > 0) {
    risks.push({
      id: "risk_unseated_guests",
      category: "SEATING",
      severity: "WARNING",
      titleAr: `ضيوف مؤكدين بدون طاولات (${seating.unassignedCount} ضيف)`,
      titleEn: `Confirmed Guests Unassigned to Tables (${seating.unassignedCount} guests)`,
      descriptionAr: `يوجد ${seating.unassignedCount} ضيف مؤكد لم يتم تعيينهم على أي طاولة جلوس حتى الآن.`,
      descriptionEn: `${seating.unassignedCount} confirmed guests have not been seated at designated tables.`,
      recommendationAr: "قم بتوزيع الضيوف على الطاولات المتاحة لضمان استقبال منظم في يوم الحفل.",
      recommendationEn: "Assign confirmed guests to available tables to ensure organized reception.",
      targetTab: "seating",
      metadata: { unassignedCount: seating.unassignedCount },
    });
    recommendations.push({
      id: "rec_unseated_guests",
      priority: 4,
      category: "SEATING",
      severity: "WARNING",
      titleAr: "توزيع الضيوف على الطاولات",
      titleEn: "Assign Guests to Tables",
      actionAr: "افتح مخطط الجلوس ووزع الضيوف المتبقين على الطاولات الشاغرة",
      actionEn: "Open seating plan and seat remaining guests at available tables",
      targetTab: "seating",
    });
  }

  // Check table overcapacity
  for (const table of seating.tables) {
    if (table.assignedGuestCount > table.capacity) {
      risks.push({
        id: `risk_table_overcapacity_${table.id}`,
        category: "SEATING",
        severity: "CRITICAL",
        titleAr: `تجاوز سعة طاولة: ${table.name}`,
        titleEn: `Table Overcapacity: ${table.name}`,
        descriptionAr: `الطاولة تتسع لـ ${table.capacity} أشخاص ولكن تم تعيين ${table.assignedGuestCount} ضيف عليها.`,
        descriptionEn: `Table capacity is ${table.capacity} but has ${table.assignedGuestCount} guests seated.`,
        recommendationAr: "قم بنقل الضيوف الزائدين إلى طاولة أخرى تتسع لهم.",
        recommendationEn: "Move excess guests to an alternative table with spare capacity.",
        targetTab: "seating",
      });
      break;
    }
  }

  // -------------------------------------------------------------
  // Vector 6: REGISTRATION & CAPACITY
  // -------------------------------------------------------------
  if (daysUntilStart !== null && daysUntilStart <= 2 && event.status === "DRAFT") {
    risks.push({
      id: "risk_event_starts_soon_draft",
      category: "REGISTRATION",
      severity: "CRITICAL",
      titleAr: "الفعالية تبدأ قريباً وما زالت مسودة!",
      titleEn: "Event Starting Soon in Draft Status",
      descriptionAr: "موعد الفعالية خلال أقل من 48 ساعة ولم يتم نشرها رسمياً.",
      descriptionEn: "Event is scheduled within 48 hours but remains in DRAFT status.",
      recommendationAr: "انشر الفعالية لتفعيل صلاحيات التحضير وروابط الحضور العامة.",
      recommendationEn: "Publish event to activate check-in terminals and public landing links.",
      targetTab: "settings",
    });
    recommendations.push({
      id: "rec_publish_event",
      priority: 1,
      category: "REGISTRATION",
      severity: "CRITICAL",
      titleAr: "نشر الفعالية رسمياً",
      titleEn: "Publish Event Immediately",
      actionAr: "افتح الإعدادات وانقر على نشر الفعالية لتفعيل بوابات التحضير",
      actionEn: "Open settings and click Publish Event to enable gate check-ins",
      targetTab: "settings",
    });
  }

  // Calculate Readiness Score (0-100)
  const criticalCount = risks.filter((r) => r.severity === "CRITICAL").length;
  const warningCount = risks.filter((r) => r.severity === "WARNING").length;
  const infoCount = risks.filter((r) => r.severity === "INFO").length;

  let score = 100 - (criticalCount * 25 + warningCount * 10 + infoCount * 3);
  score = Math.max(0, Math.min(100, score));

  let grade: "READY" | "NEEDS_ATTENTION" | "HIGH_RISK" = "READY";
  if (criticalCount >= 2 || score < 50) {
    grade = "HIGH_RISK";
  } else if (criticalCount === 1 || warningCount >= 2 || score < 80) {
    grade = "NEEDS_ATTENTION";
  }

  // Sort recommendations by priority ascending
  recommendations.sort((a, b) => a.priority - b.priority);

  return {
    eventId,
    organizationId,
    readinessScore: score,
    readinessGrade: grade,
    criticalRisksCount: criticalCount,
    warningRisksCount: warningCount,
    infoRisksCount: infoCount,
    totalRisksCount: risks.length,
    risks,
    recommendations,
    computedAt: new Date().toISOString(),
  };
}

// =========================================================================
// 3. MY EVENT ASSISTANT (GROUNDING ENGINE - ZERO HALLUCINATION)
// =========================================================================

export async function queryEventAssistant(
  eventId: string,
  query: string,
  options?: { organizationId?: string }
): Promise<AssistantResponse> {
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");
  const orgId = options?.organizationId || event.organizationId;
  await validateEventTenantAccess(eventId, orgId);

  const normalizedQuery = query.toLowerCase().trim();

  // Load actual event data across domains
  const [tasks, timeline, budget, vendors, seating] = await Promise.all([
    getEventTasks(eventId, orgId),
    getEventTimeline(eventId, orgId),
    getEventBudgetSummary(eventId, orgId),
    getEventVendors(eventId, orgId),
    getEventTables(eventId, orgId),
  ]);

  const now = new Date();

  // Intent classification based on Arabic and English keywords
  let intent: AssistantIntent = "GENERAL";

  if (
    normalizedQuery.includes("ميزاني") ||
    normalizedQuery.includes("مصروف") ||
    normalizedQuery.includes("تكلف") ||
    normalizedQuery.includes("فلوس") ||
    normalizedQuery.includes("ريال") ||
    normalizedQuery.includes("budget") ||
    normalizedQuery.includes("expense") ||
    normalizedQuery.includes("cost") ||
    normalizedQuery.includes("spend") ||
    normalizedQuery.includes("overrun")
  ) {
    intent = "BUDGET";
  } else if (
    normalizedQuery.includes("ضيف") ||
    normalizedQuery.includes("ضيوف") ||
    normalizedQuery.includes("حضور") ||
    normalizedQuery.includes("اعتذر") ||
    normalizedQuery.includes("معتذر") ||
    normalizedQuery.includes("guest") ||
    normalizedQuery.includes("rsvp") ||
    normalizedQuery.includes("attendee") ||
    normalizedQuery.includes("headcount")
  ) {
    intent = "GUESTS";
  } else if (
    normalizedQuery.includes("مهم") ||
    normalizedQuery.includes("مهام") ||
    normalizedQuery.includes("متأخر") ||
    normalizedQuery.includes("منجز") ||
    normalizedQuery.includes("task") ||
    normalizedQuery.includes("todo") ||
    normalizedQuery.includes("overdue") ||
    normalizedQuery.includes("deliverable")
  ) {
    intent = "TASKS";
  } else if (
    normalizedQuery.includes("مورد") ||
    normalizedQuery.includes("موردين") ||
    normalizedQuery.includes("ضياف") ||
    normalizedQuery.includes("تصوير") ||
    normalizedQuery.includes("صوتيات") ||
    normalizedQuery.includes("قاع") ||
    normalizedQuery.includes("عقد") ||
    normalizedQuery.includes("vendor") ||
    normalizedQuery.includes("caterer") ||
    normalizedQuery.includes("supplier") ||
    normalizedQuery.includes("contract")
  ) {
    intent = "VENDORS";
  } else if (
    normalizedQuery.includes("جدول") ||
    normalizedQuery.includes("برنامج") ||
    normalizedQuery.includes("فقر") ||
    normalizedQuery.includes("توقيت") ||
    normalizedQuery.includes("ساعة") ||
    normalizedQuery.includes("schedule") ||
    normalizedQuery.includes("timeline") ||
    normalizedQuery.includes("run of show") ||
    normalizedQuery.includes("agenda")
  ) {
    intent = "TIMELINE";
  } else if (
    normalizedQuery.includes("جاهز") ||
    normalizedQuery.includes("خطر") ||
    normalizedQuery.includes("مخاطر") ||
    normalizedQuery.includes("تقييم") ||
    normalizedQuery.includes("ready") ||
    normalizedQuery.includes("readiness") ||
    normalizedQuery.includes("risk") ||
    normalizedQuery.includes("health")
  ) {
    intent = "READINESS";
  }

  // Answer generation strictly grounded in retrieved relational rows
  let answerAr = "";
  let answerEn = "";
  let dataPoints: Record<string, any> = {};
  const groundedSources: string[] = [];

  switch (intent) {
    case "BUDGET": {
      groundedSources.push("EventBudgetPlan", "EventExpense");
      const varianceMinor = budget.totalPlannedMinor - budget.totalActualMinor;
      const expenseCount = budget.expenses?.length || 0;

      if (budget.totalPlannedMinor === 0 && budget.totalActualMinor === 0) {
        answerAr = "لم يتم تسجيل أي بنود للميزانية أو المصروفات لهذه المناسبة حتى الآن.";
        answerEn = "No budget items or expenses have been recorded for this event yet.";
        dataPoints = { totalPlannedSar: 0, totalActualSar: 0, recordedCount: 0 };
      } else {
        const plannedSar = (budget.totalPlannedMinor / 100).toLocaleString();
        const actualSar = (budget.totalActualMinor / 100).toLocaleString();
        const remainingSar = (budget.remainingMinor / 100).toLocaleString();
        const isOver = budget.totalActualMinor > budget.totalPlannedMinor;

        answerAr = `إجمالي الميزانية المخططة: ${plannedSar} ر.س | المصروفات الفعلية: ${actualSar} ر.س | ${
          isOver ? `تجاوز للميزانية بمقدار ${(Math.abs(varianceMinor) / 100).toLocaleString()} ر.س` : `المتبقي: ${remainingSar} ر.س`
        }. تم توثيق ${expenseCount} مصروف في سجل الفواتير.`;

        answerEn = `Total planned budget: ${plannedSar} SAR | Actual expenses: ${actualSar} SAR | ${
          isOver ? `Over budget by ${(Math.abs(varianceMinor) / 100).toLocaleString()} SAR` : `Remaining: ${remainingSar} SAR`
        }. ${expenseCount} expense entries recorded in ledger.`;

        dataPoints = {
          totalPlannedMinor: budget.totalPlannedMinor,
          totalActualMinor: budget.totalActualMinor,
          varianceMinor,
          isOverBudget: isOver,
          expenseCount,
        };
      }
      break;
    }

    case "GUESTS": {
      groundedSources.push("Guest", "EventTable", "TableSeatAssignment");
      const totalSeated = seating.totalSeated;
      const unassigned = seating.unassignedCount;
      const totalCapacity = seating.totalCapacity;
      const totalGuestsInEvent = totalSeated + unassigned;

      if (totalGuestsInEvent === 0) {
        answerAr = "لم تتم إضافة أي مدعوين أو تسجيلات حضور لهذه المناسبة حتى الآن.";
        answerEn = "No invited guests or registrations have been recorded for this event yet.";
        dataPoints = { totalGuests: 0, totalSeated: 0, unassigned: 0 };
      } else {
        answerAr = `إجمالي الضيوف المسجلين: ${totalGuestsInEvent} ضيف. منهم ${totalSeated} معينين على طاولات الجلوس و ${unassigned} بانتظار التوزيع. سعة القاعة الإجمالية الموزعة: ${totalCapacity} مقعد عبر ${seating.tables.length} طاولة.`;
        answerEn = `Total recorded guests: ${totalGuestsInEvent}. ${totalSeated} seated at tables and ${unassigned} awaiting table assignment. Total seating capacity: ${totalCapacity} across ${seating.tables.length} tables.`;
        dataPoints = {
          totalGuests: totalGuestsInEvent,
          totalSeated,
          unassigned,
          totalCapacity,
          tableCount: seating.tables.length,
        };
      }
      break;
    }

    case "TASKS": {
      groundedSources.push("EventTask");
      if (tasks.length === 0) {
        answerAr = "لم يتم إنشاء أي مهام تشغيلية لهذه المناسبة بعد.";
        answerEn = "No operational tasks have been created for this event yet.";
        dataPoints = { totalTasks: 0, completed: 0, overdue: 0 };
      } else {
        const completed = tasks.filter((t) => t.status === "COMPLETED").length;
        const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
        const overdue = tasks.filter((t) => t.status !== "COMPLETED" && t.dueDate && new Date(t.dueDate) < now).length;
        const completionRate = Math.round((completed / tasks.length) * 100);

        answerAr = `إجمالي المهام: ${tasks.length} مهمة. تم إنجاز ${completed} مهمة (${completionRate}%)، وجاري تنفيذ ${inProgress} مهمة. ${
          overdue > 0 ? `توجد ${overdue} مهمة متأخرة عن موعدها المحدد!` : "لا توجد أي مهام متأخرة."
        }`;

        answerEn = `Total tasks: ${tasks.length}. ${completed} completed (${completionRate}%), ${inProgress} in progress. ${
          overdue > 0 ? `${overdue} tasks are currently overdue!` : "Zero overdue tasks."
        }`;

        dataPoints = {
          totalTasks: tasks.length,
          completed,
          inProgress,
          overdue,
          completionRate,
        };
      }
      break;
    }

    case "VENDORS": {
      groundedSources.push("EventVendor");
      if (vendors.length === 0) {
        answerAr = "لم يتم تسجيل أي موردين أو مقدمي خدمات لهذه المناسبة حتى الآن.";
        answerEn = "No vendors or service providers have been registered for this event yet.";
        dataPoints = { totalVendors: 0, contracted: 0 };
      } else {
        const contracted = vendors.filter((v) => v.status === "CONFIRMED" || v.status === "DELIVERED").length;
        const totalAgreedMinor = vendors.reduce((sum, v) => sum + (v.agreedCostMinor || 0), 0);
        const agreedSar = (totalAgreedMinor / 100).toLocaleString();

        const vendorNames = vendors.map((v) => `${v.name} (${v.category}: ${v.status})`).join("، ");

        answerAr = `إجمالي الموردين: ${vendors.length} مورد. تم التعاقد مع ${contracted} موردين بإجمالي التزامات مالية ${agreedSar} ر.س. قائمة الموردين: ${vendorNames}.`;
        answerEn = `Total vendors: ${vendors.length}. ${contracted} contracted/confirmed with total financial commitments of ${agreedSar} SAR. Registered vendors: ${vendors.map((v) => `${v.name} (${v.category})`).join(", ")}.`;

        dataPoints = {
          totalVendors: vendors.length,
          contracted,
          totalAgreedMinor,
          vendors: vendors.map((v) => ({ name: v.name, category: v.category, status: v.status })),
        };
      }
      break;
    }

    case "TIMELINE": {
      groundedSources.push("EventTimelineItem");
      if (timeline.items.length === 0) {
        answerAr = "لم تتم إضافة أي فقرات في الجدول الزمني (Run of Show) حتى الآن.";
        answerEn = "No schedule items have been added to the Run of Show yet.";
        dataPoints = { itemCount: 0, conflictsCount: 0 };
      } else {
        const conflicts = detectTimelineConflicts(timeline.items);
        const keyMoments = timeline.items.filter((i) => i.isKeyMoment);
        const firstItem = timeline.items[0];
        const lastItem = timeline.items[timeline.items.length - 1];
        const startTimeStr = firstItem?.startTime || "00:00";
        const endTimeStr = lastItem?.endTime || "23:59";

        answerAr = `الجدول التشغيلي يحتوي على ${timeline.items.length} فقرة تبدأ من ${startTimeStr} وحتى ${endTimeStr}. توجد ${keyMoments.length} محطات رئيسية. ${
          conflicts.length > 0 ? `تنبيه: يوجد ${conflicts.length} تداخل زمني بحاجة للضبط!` : "الجدول خالٍ من أي تداخلات زمنية."
        }`;

        answerEn = `Run of show has ${timeline.items.length} items from ${startTimeStr} to ${endTimeStr}. ${keyMoments.length} key moments defined. ${
          conflicts.length > 0 ? `Alert: ${conflicts.length} schedule conflicts require resolution!` : "Zero schedule conflicts detected."
        }`;

        dataPoints = {
          itemCount: timeline.items.length,
          startTime: startTimeStr,
          endTime: endTimeStr,
          conflictsCount: conflicts.length,
        };
      }
      break;
    }

    case "READINESS": {
      groundedSources.push("EventRiskAssessment", "EventTask", "EventBudgetPlan", "EventTimelineItem");
      const assessment = await getEventRiskAssessment(eventId, orgId);

      const gradeAr =
        assessment.readinessGrade === "READY"
          ? "جاهزة وممتازة"
          : assessment.readinessGrade === "NEEDS_ATTENTION"
          ? "تحتاج اهتماماً ومتابعة"
          : "مخاطر عالية تتطلب تدخلاً فورياً";

      answerAr = `مستوى جاهزية الفعالية: ${assessment.readinessScore}% (${gradeAr}). تم رصد ${assessment.criticalRisksCount} مخاطر حرجة و ${assessment.warningRisksCount} تحذيرات. أهم توصية: ${
        assessment.recommendations[0]?.actionAr || "جميع الأمور التشغيلية تسير وفق الخطة."
      }`;

      answerEn = `Event readiness score: ${assessment.readinessScore}% (${assessment.readinessGrade}). ${assessment.criticalRisksCount} critical risks and ${assessment.warningRisksCount} warnings detected. Top recommendation: ${
        assessment.recommendations[0]?.actionEn || "All operational aspects are on track."
      }`;

      dataPoints = {
        readinessScore: assessment.readinessScore,
        readinessGrade: assessment.readinessGrade,
        criticalRisksCount: assessment.criticalRisksCount,
        warningRisksCount: assessment.warningRisksCount,
      };
      break;
    }

    case "GENERAL":
    default: {
      groundedSources.push("Event", "EventTask", "EventBudgetPlan", "EventTimelineItem", "EventTable");
      const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
      const totalBudgetSar = (budget.totalPlannedMinor / 100).toLocaleString();

      answerAr = `فعالية "${event.name}" بحالة ${event.status}. المهام: تم إنجاز ${completedTasks} من أصل ${tasks.length} مهمة. الميزانية التقديرية: ${totalBudgetSar} ر.س. فقرات الجدول: ${timeline.items.length} فقرة. الضيوف الموزعين: ${seating.totalSeated} ضيف.`;
      answerEn = `Event "${event.name}" is currently in ${event.status} status. Tasks: ${completedTasks} of ${tasks.length} completed. Planned budget: ${totalBudgetSar} SAR. Timeline: ${timeline.items.length} items. Seated guests: ${seating.totalSeated}.`;

      dataPoints = {
        eventName: event.name,
        status: event.status,
        tasksCount: tasks.length,
        completedTasks,
        timelineCount: timeline.items.length,
        seatedCount: seating.totalSeated,
      };
      break;
    }
  }

  return {
    query,
    detectedIntent: intent,
    answerAr,
    answerEn,
    dataPoints,
    groundedSources,
    timestamp: new Date().toISOString(),
  };
}

// =========================================================================
// 4. TEAM COORDINATOR & WORKLOAD
// =========================================================================

export async function getEventTeamWorkload(
  eventId: string,
  organizationId: string
): Promise<TeamWorkloadOverview> {
  await validateEventTenantAccess(eventId, organizationId);
  const tasks = await getEventTasks(eventId, organizationId);
  const now = new Date();

  const connected = await checkDatabaseConnection();
  let orgMembers: Array<{ user: { id: string; fullName: string; email: string }; role: string }> = [];

  if (connected && !isPhaseCTestMemoryMockEnabled()) {
    try {
      const dbMembers = await prisma.organizationMember.findMany({
        where: { organizationId },
        include: { user: true },
      });
      orgMembers = dbMembers.map((m) => ({
        user: { id: m.user.id, fullName: m.user.fullName, email: m.user.email },
        role: m.role,
      }));
    } catch {
      // Fallback to memory
    }
  }

  if (orgMembers.length === 0) {
    const memMembers = Array.from(memoryStore.organizationMembers.values()).filter(
      (m: any) => m.organizationId === organizationId
    );
    orgMembers = memMembers.map((m: any) => {
      const u = memoryStore.users.get(m.userId);
      return {
        user: {
          id: m.userId,
          fullName: u?.fullName || "عضو فريق",
          email: u?.email || "",
        },
        role: m.role,
      };
    });
  }

  // Workload aggregation
  const memberWorkloads: TeamMemberWorkload[] = [];
  let unassignedCount = 0;

  for (const member of orgMembers) {
    const memberTasks = tasks.filter(
      (t) =>
        t.assignedToName?.toLowerCase() === member.user.fullName.toLowerCase() ||
        t.assignedToEmail?.toLowerCase() === member.user.email.toLowerCase()
    );

    const completed = memberTasks.filter((t) => t.status === "COMPLETED").length;
    const inProgress = memberTasks.filter((t) => t.status === "IN_PROGRESS").length;
    const overdue = memberTasks.filter((t) => {
      if (t.status === "COMPLETED" || !t.dueDate) return false;
      return new Date(t.dueDate) < now;
    }).length;

    const completionRate = memberTasks.length > 0 ? Math.round((completed / memberTasks.length) * 100) : 0;

    memberWorkloads.push({
      userId: member.user.id,
      name: member.user.fullName,
      email: member.user.email,
      role: member.role,
      assignedTasksCount: memberTasks.length,
      completedTasksCount: completed,
      inProgressTasksCount: inProgress,
      overdueTasksCount: overdue,
      completionPercentage: completionRate,
    });
  }

  unassignedCount = tasks.filter((t) => !t.assignedToName && !t.assignedToEmail).length;
  const totalCompleted = tasks.filter((t) => t.status === "COMPLETED").length;
  const overallCompletionPercentage = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  return {
    eventId,
    totalTasks: tasks.length,
    completedTasks: totalCompleted,
    unassignedTasksCount: unassignedCount,
    overallCompletionPercentage,
    members: memberWorkloads,
  };
}

// =========================================================================
// 5. POST-EVENT OPERATIONS (SUMMARY, ATTENDEE FEEDBACK, MEMORY ALBUM)
// =========================================================================

export async function getPostEventSummary(
  eventId: string,
  organizationId: string
): Promise<PostEventSummary> {
  await validateEventTenantAccess(eventId, organizationId);
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const [tasks, budget, vendors, seating, feedbackSummary] = await Promise.all([
    getEventTasks(eventId, organizationId),
    getEventBudgetSummary(eventId, organizationId),
    getEventVendors(eventId, organizationId),
    getEventTables(eventId, organizationId),
    getEventFeedbackSummary(eventId, organizationId),
  ]);

  // Attendance metrics
  const expectedHeadcount = seating.totalSeated + seating.unassignedCount;

  // Count verified check-ins
  let checkedInHeadcount = 0;
  const connected = await checkDatabaseConnection();
  if (connected && !isPhaseCTestMemoryMockEnabled()) {
    try {
      checkedInHeadcount = await prisma.checkIn.count({
        where: { eventId, status: "VALID_CHECKED_IN", isReversed: false },
      });
    } catch {
      // fallback
    }
  }

  if (checkedInHeadcount === 0) {
    checkedInHeadcount = Array.from(memoryStore.checkIns.values()).filter(
      (c: any) => c.eventId === eventId && c.status === "VALID_CHECKED_IN" && !c.isReversed
    ).length;
  }

  const attendanceRatePercentage =
    expectedHeadcount > 0 ? Math.min(100, Math.round((checkedInHeadcount / expectedHeadcount) * 100)) : 0;
  const noShowCount = Math.max(0, expectedHeadcount - checkedInHeadcount);

  // Task execution score
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const taskCompletionRatePercentage =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // Vendors contracted/paid
  const contractedVendors = vendors.filter((v) => v.status === "CONFIRMED" || v.status === "DELIVERED").length;
  const varianceMinor = budget.totalPlannedMinor - budget.totalActualMinor;

  return {
    eventId,
    expectedHeadcount,
    checkedInHeadcount,
    attendanceRatePercentage,
    noShowCount,
    totalBudgetPlannedMinor: budget.totalPlannedMinor,
    totalBudgetActualMinor: budget.totalActualMinor,
    budgetVarianceMinor: varianceMinor,
    isBudgetOverrun: budget.totalActualMinor > budget.totalPlannedMinor,
    tasksTotal: tasks.length,
    tasksCompleted: completedTasks,
    taskCompletionRatePercentage,
    vendorsTotal: vendors.length,
    vendorsContractedOrPaid: contractedVendors,
    averageFeedbackRating: feedbackSummary.averageRating,
    feedbackResponsesCount: feedbackSummary.totalResponses,
  };
}

// -------------------------------------------------------------
// Attendee Feedback Services
// -------------------------------------------------------------

export async function submitEventFeedback(
  eventId: string,
  input: CreateFeedbackInput
): Promise<EventFeedbackItem> {
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const rating = Math.floor(Number(input.rating));
  if (isNaN(rating) || rating < 1 || rating > 5) {
    throw new Error("INVALID_RATING: Rating must be an integer between 1 and 5");
  }

  const feedbackId = `fb_${crypto.randomUUID()}`;
  const now = new Date();

  const item: EventFeedbackItem = {
    id: feedbackId,
    eventId,
    rating,
    category: input.category?.trim() || "GENERAL",
    comment: input.comment?.trim() || undefined,
    attendeeName: input.attendeeName?.trim() || undefined,
    createdAt: now.toISOString(),
  };

  memoryStore.eventFeedback.set(feedbackId, item);

  logAudit({
    eventId,
    organizationId: event.organizationId,
    action: "EVENT_FEEDBACK_SUBMITTED",
    entityType: "EVENT_FEEDBACK",
    entityId: feedbackId,
    metadata: { rating, category: item.category },
  });

  return item;
}

export async function getEventFeedbackSummary(
  eventId: string,
  organizationId: string
): Promise<EventFeedbackSummary> {
  await validateEventTenantAccess(eventId, organizationId);

  const items = Array.from(memoryStore.eventFeedback.values()).filter(
    (f: any) => f.eventId === eventId
  ) as EventFeedbackItem[];

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;

  for (const item of items) {
    const star = Math.min(5, Math.max(1, Math.floor(item.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[star] = (distribution[star] || 0) + 1;
    sum += star;
  }

  const totalResponses = items.length;
  const averageRating = totalResponses > 0 ? Number((sum / totalResponses).toFixed(1)) : null;

  return {
    eventId,
    averageRating,
    totalResponses,
    ratingDistribution: distribution,
    feedbackItems: items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  };
}

export interface PublicEventWishItem {
  id: string;
  attendeeName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

export async function getPublicEventWishes(eventId: string, limit = 25): Promise<PublicEventWishItem[]> {
  const items = Array.from(memoryStore.eventFeedback.values()).filter(
    (f: any) =>
      f.eventId === eventId &&
      typeof f.comment === "string" &&
      f.comment.trim().length > 0 &&
      (!f.category || f.category === "GUESTBOOK_WISH" || f.category === "GENERAL")
  ) as EventFeedbackItem[];

  return items
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, Math.max(1, limit))
    .map((f) => ({
      id: f.id,
      attendeeName: f.attendeeName?.trim() || "ضيف كريم",
      comment: f.comment!.trim(),
      rating: f.rating,
      createdAt: f.createdAt,
    }));
}

// -------------------------------------------------------------
// Post-Event Memory Album Services
// -------------------------------------------------------------

export async function getEventMemoryAlbum(
  eventId: string,
  organizationId: string
): Promise<EventAlbum> {
  await validateEventTenantAccess(eventId, organizationId);
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  let album = Array.from(memoryStore.eventAlbums.values()).find(
    (a: any) => a.eventId === eventId
  ) as EventAlbum | undefined;

  if (!album) {
    const albumId = `alb_${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    album = {
      id: albumId,
      eventId,
      organizationId,
      title: `ألبوم ذكريات ${event.name}`,
      description: `الألبوم الرقمي المعتمد لمناسبة ${event.name}`,
      isPublic: true,
      photos: [],
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.eventAlbums.set(albumId, album);
  }

  const photos = Array.from(memoryStore.eventAlbumPhotos.values()).filter(
    (p: any) => p.albumId === album!.id
  ) as EventAlbumPhoto[];

  return {
    ...album,
    photos: photos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  };
}

export async function addEventAlbumPhotos(
  eventId: string,
  organizationId: string,
  photosInput: CreateAlbumPhotoInput[]
): Promise<EventAlbumPhoto[]> {
  await validateEventTenantAccess(eventId, organizationId);
  const album = await getEventMemoryAlbum(eventId, organizationId);

  const createdPhotos: EventAlbumPhoto[] = [];
  const now = new Date();

  for (const photo of photosInput) {
    if (!photo.url || !photo.url.startsWith("http")) {
      throw new Error("INVALID_PHOTO_URL: Photo URL must be a valid HTTP/HTTPS web address");
    }

    const photoId = `pho_${crypto.randomUUID()}`;
    const newPhoto: EventAlbumPhoto = {
      id: photoId,
      albumId: album.id,
      url: photo.url.trim(),
      caption: photo.caption?.trim(),
      uploaderName: photo.uploaderName?.trim() || "المنظم",
      createdAt: now.toISOString(),
    };

    memoryStore.eventAlbumPhotos.set(photoId, newPhoto);
    createdPhotos.push(newPhoto);
  }

  logAudit({
    eventId,
    organizationId,
    action: "EVENT_ALBUM_PHOTOS_ADDED",
    entityType: "EVENT_ALBUM",
    entityId: album.id,
    metadata: { count: createdPhotos.length },
  });

  return createdPhotos;
}
