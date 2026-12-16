import { z } from "zod";

/**
 * SHARRIFNA (شَرِّفنا) — Official Sector Profile Engine
 * Phase 1: Sector Profile Engine & Dynamic Module Adaptation
 *
 * Adheres strictly to the 7 Stakeholder-Approved Target Sectors:
 * 1. Individuals & Private Celebrations (الأفراد والمناسبات الخاصة)
 * 2. Corporate Events (فعاليات الشركات والمؤسسات)
 * 3. Conferences & Exhibitions (المؤتمرات والمعارض)
 * 4. Tourism & Hospitality Events (الفعاليات السياحية والضيافة - no hotel/flight booking)
 * 5. Entertainment & Festivals (المهرجانات والترفيه)
 * 6. Cinema-Related Events (فعاليات قطاع السينما - premieres/screenings, not retail movie tickets)
 * 7. Theatre & Performing Arts (المسرح والفنون الأدائية - productions/cultural shows)
 */

export const SECTOR_PROFILE_IDS = [
  "PRIVATE_SOCIAL",
  "CORPORATE",
  "CONFERENCES_EXPOS",
  "TOURISM_HOSPITALITY",
  "FESTIVALS_ENTERTAINMENT",
  "CINEMA_EVENTS",
  "THEATRE_PERFORMING_ARTS",
] as const;

export type SectorProfileId = (typeof SECTOR_PROFILE_IDS)[number];

export const WORKSPACE_MODULE_IDS = [
  "overview",
  "intelligence",
  "guests",
  "invitation",
  "tickets",
  "schedule",
  "tasks",
  "budget",
  "vendors",
  "seating",
  "communications",
  "checkin",
  "reports",
  "settings",
] as const;

export type WorkspaceModuleId = (typeof WORKSPACE_MODULE_IDS)[number];

export type AccessModelType =
  | "PRIVATE_INVITATION"
  | "FREE_REGISTRATION"
  | "PAID_TICKETS"
  | "MIXED";

export interface SectorFeatureMatrix {
  supportsVipGuests: boolean;
  supportsPaidTickets: boolean;
  supportsFreeRegistration: boolean;
  supportsSeatingPlan: boolean;
  supportsCinematicStudio: boolean;
  supportsRunOfShow: boolean;
  supportsMultiGateFastTrack: boolean;
  supportsVendorManagement: boolean;
  supportsBudgetLedger: boolean;
  scopeNoticeAr?: string;
  scopeNoticeEn?: string;
}

export interface SectorProfile {
  id: SectorProfileId;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  badgeEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  supportedEventTypes: string[];
  defaultEventType: string;
  defaultAccessModel: AccessModelType;
  supportedAccessModels: AccessModelType[];
  primaryModules: WorkspaceModuleId[];
  optionalModules: WorkspaceModuleId[];
  features: SectorFeatureMatrix;
}

export const SECTOR_PROFILES: Record<SectorProfileId, SectorProfile> = {
  PRIVATE_SOCIAL: {
    id: "PRIVATE_SOCIAL",
    nameAr: "الأفراد والمناسبات الخاصة",
    nameEn: "Private & Social Celebrations",
    badgeAr: "أفراد وعائلات",
    badgeEn: "Private & Family",
    descriptionAr: "حفلات الزفاف والخطوبة، بشارات المواليد، والاحتفالات العائلية والخاصة مع إدارة VIP للمرافقين والطاولات واستوديو دعوات فاخر",
    descriptionEn: "Weddings, engagements, newborn receptions, and private family celebrations with tokenized VIP RSVP, seating, and luxury invitations.",
    icon: "Heart",
    supportedEventTypes: [
      "WEDDING",
      "ENGAGEMENT",
      "BIRTHDAY",
      "GRADUATION",
      "PRIVATE",
      "NEWBORN",
    ],
    defaultEventType: "WEDDING",
    defaultAccessModel: "PRIVATE_INVITATION",
    supportedAccessModels: ["PRIVATE_INVITATION", "FREE_REGISTRATION"],
    primaryModules: [
      "overview",
      "intelligence",
      "guests",
      "invitation",
      "schedule",
      "seating",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["budget", "vendors", "tasks", "tickets"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: false,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: true,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
    },
  },

  CORPORATE: {
    id: "CORPORATE",
    nameAr: "فعاليات الشركات والمؤسسات",
    nameEn: "Corporate & Enterprise Events",
    badgeAr: "شركات ومؤسسات",
    badgeEn: "Corporate & B2B",
    descriptionAr: "إطلاق المنتجات، ملتقيات الأعمال، ورش العمل واجتماعات الشركات السنوية مع بوابات تسجيل الحضور وإدارة المهام والجدول التشغيلي",
    descriptionEn: "Product launches, corporate townhalls, workshops, and business gatherings with instant registration gates and operational milestones.",
    icon: "Building2",
    supportedEventTypes: ["CORPORATE", "PRODUCT_LAUNCH", "WORKSHOP"],
    defaultEventType: "CORPORATE",
    defaultAccessModel: "FREE_REGISTRATION",
    supportedAccessModels: ["FREE_REGISTRATION", "PRIVATE_INVITATION", "MIXED"],
    primaryModules: [
      "overview",
      "intelligence",
      "guests",
      "schedule",
      "tasks",
      "budget",
      "vendors",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["invitation", "seating", "tickets"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: false,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
    },
  },

  CONFERENCES_EXPOS: {
    id: "CONFERENCES_EXPOS",
    nameAr: "المؤتمرات والمعارض",
    nameEn: "Conferences & Exhibitions",
    badgeAr: "مؤتمرات ومعارض",
    badgeEn: "Conferences & Expos",
    descriptionAr: "المؤتمرات والمنتديات الدولية والمعارض التجارية مع إدارة فئات التذاكر وبطاقات الدخول وشارات الزوار وتفويج البوابات المتعددة",
    descriptionEn: "International conferences, forums, and commercial expos with multi-tier ticketing, badge credentialing, and multi-gate scanning.",
    icon: "Award",
    supportedEventTypes: ["CONFERENCE", "EXHIBITION"],
    defaultEventType: "CONFERENCE",
    defaultAccessModel: "MIXED",
    supportedAccessModels: [
      "FREE_REGISTRATION",
      "PAID_TICKETS",
      "MIXED",
      "PRIVATE_INVITATION",
    ],
    primaryModules: [
      "overview",
      "intelligence",
      "tickets",
      "guests",
      "schedule",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["tasks", "budget", "vendors", "seating", "invitation"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: false,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
    },
  },

  TOURISM_HOSPITALITY: {
    id: "TOURISM_HOSPITALITY",
    nameAr: "الفعاليات السياحية والضيافة",
    nameEn: "Tourism & Hospitality Events",
    badgeAr: "سياحة وضيافة",
    badgeEn: "Tourism & Hospitality",
    descriptionAr: "فعاليات الضيافة والمنتجعات، المعارض السياحية الترويجية وتجارب الزوار الثقافية مع تأكيد الحضور وضبط السعة (إدارة فعاليات وحضور فقط)",
    descriptionEn: "Hospitality showcases, resort galas, and tourism experiences with attendee verification and capacity management (event & guest management only).",
    icon: "Palmtree",
    supportedEventTypes: ["TOURISM", "HOSPITALITY"],
    defaultEventType: "TOURISM",
    defaultAccessModel: "FREE_REGISTRATION",
    supportedAccessModels: [
      "FREE_REGISTRATION",
      "PRIVATE_INVITATION",
      "PAID_TICKETS",
      "MIXED",
    ],
    primaryModules: [
      "overview",
      "intelligence",
      "guests",
      "schedule",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["invitation", "tickets", "budget", "vendors", "tasks", "seating"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: true,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
      scopeNoticeAr: "منظومة إنفايليكس لإدارة تنظيم الفعاليات وتأكيد حضور الزوار ولا تشمل حجز غرف الفنادق أو تذاكر الطيران.",
      scopeNoticeEn: "INVAILIX manages event guest admissions and invitations; it does not handle hotel room or flight bookings.",
    },
  },

  FESTIVALS_ENTERTAINMENT: {
    id: "FESTIVALS_ENTERTAINMENT",
    nameAr: "المهرجانات والترفيه",
    nameEn: "Entertainment & Festivals",
    badgeAr: "مهرجانات وترفيه",
    badgeEn: "Festivals & Live Shows",
    descriptionAr: "المهرجانات الثقافية والترفيهية والكرنفالات والاحتفالات الجماهيرية مع بوابات التذاكر والتفويج عالي الكثافة ومنع التكرار اللحظي",
    descriptionEn: "Cultural festivals, entertainment events, and public celebrations with high-throughput ticket scanning and instant duplicate prevention.",
    icon: "Sparkles",
    supportedEventTypes: ["FESTIVAL", "ENTERTAINMENT"],
    defaultEventType: "FESTIVAL",
    defaultAccessModel: "PAID_TICKETS",
    supportedAccessModels: ["PAID_TICKETS", "FREE_REGISTRATION", "MIXED"],
    primaryModules: [
      "overview",
      "intelligence",
      "tickets",
      "schedule",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["guests", "tasks", "budget", "vendors", "invitation", "seating"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: false,
      supportsCinematicStudio: false,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
    },
  },

  CINEMA_EVENTS: {
    id: "CINEMA_EVENTS",
    nameAr: "فعاليات قطاع السينما",
    nameEn: "Cinema & Screening Events",
    badgeAr: "عروض وسينما",
    badgeEn: "Cinema & Premieres",
    descriptionAr: "العروض الأولى للأفلام، السجادة الحمراء، العروض الخاصة للصحافة والموزعين والفعاليات السينمائية مع مقاعد محددة وتنسيق VIP",
    descriptionEn: "Film premieres, red carpet galas, press and distributor screenings with assigned VIP seating and badge passes.",
    icon: "Film",
    supportedEventTypes: ["CINEMA"],
    defaultEventType: "CINEMA",
    defaultAccessModel: "PRIVATE_INVITATION",
    supportedAccessModels: [
      "PRIVATE_INVITATION",
      "FREE_REGISTRATION",
      "PAID_TICKETS",
      "MIXED",
    ],
    primaryModules: [
      "overview",
      "intelligence",
      "guests",
      "invitation",
      "seating",
      "schedule",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["tickets", "budget", "vendors", "tasks"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: true,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
      scopeNoticeAr: "مخصص للعروض الأولى والخاصة وفعاليات صناعة السينما، وليس منفذاً لبيع تذاكر دور السينما اليومية للجمهور.",
      scopeNoticeEn: "Tailored for premieres, screenings, and film industry galas, not daily consumer cinema box-office ticketing.",
    },
  },

  THEATRE_PERFORMING_ARTS: {
    id: "THEATRE_PERFORMING_ARTS",
    nameAr: "المسرح والفنون الأدائية",
    nameEn: "Theatre & Performing Arts",
    badgeAr: "مسرح وفنون",
    badgeEn: "Theatre & Arts",
    descriptionAr: "العروض المسرحية، الأمسيات الموسيقية، الفنون الأدائية والتراثية مع توزيع الصفوف والمقاعد وبوابات الدخول المنظمة",
    descriptionEn: "Theatrical plays, concerts, and performing arts productions with seat allocation and tiered admission credentials.",
    icon: "Clapperboard",
    supportedEventTypes: ["THEATRE", "PERFORMING_ARTS"],
    defaultEventType: "THEATRE",
    defaultAccessModel: "PAID_TICKETS",
    supportedAccessModels: [
      "PAID_TICKETS",
      "FREE_REGISTRATION",
      "MIXED",
      "PRIVATE_INVITATION",
    ],
    primaryModules: [
      "overview",
      "intelligence",
      "tickets",
      "seating",
      "schedule",
      "communications",
      "checkin",
      "reports",
      "settings",
    ],
    optionalModules: ["guests", "invitation", "budget", "vendors", "tasks"],
    features: {
      supportsVipGuests: true,
      supportsPaidTickets: true,
      supportsFreeRegistration: true,
      supportsSeatingPlan: true,
      supportsCinematicStudio: false,
      supportsRunOfShow: true,
      supportsMultiGateFastTrack: true,
      supportsVendorManagement: true,
      supportsBudgetLedger: true,
      scopeNoticeAr: "مخصص للمسارح والعروض الثقافية والفنية الحية المستقلة.",
      scopeNoticeEn: "Designed for live theatrical, musical, and cultural performing arts productions.",
    },
  },
};

/**
 * Maps any EventType (standard, legacy, or custom) to its canonical SectorProfileId
 */
export const EVENT_TYPE_TO_SECTOR: Record<string, SectorProfileId> = {
  // Private & Social
  WEDDING: "PRIVATE_SOCIAL",
  ENGAGEMENT: "PRIVATE_SOCIAL",
  BIRTHDAY: "PRIVATE_SOCIAL",
  GRADUATION: "PRIVATE_SOCIAL",
  PRIVATE: "PRIVATE_SOCIAL",
  NEWBORN: "PRIVATE_SOCIAL",

  // Corporate
  CORPORATE: "CORPORATE",
  PRODUCT_LAUNCH: "CORPORATE",
  WORKSHOP: "CORPORATE",

  // Conferences & Expos
  CONFERENCE: "CONFERENCES_EXPOS",
  EXHIBITION: "CONFERENCES_EXPOS",

  // Tourism & Hospitality
  TOURISM: "TOURISM_HOSPITALITY",
  HOSPITALITY: "TOURISM_HOSPITALITY",

  // Festivals & Entertainment
  FESTIVAL: "FESTIVALS_ENTERTAINMENT",
  ENTERTAINMENT: "FESTIVALS_ENTERTAINMENT",

  // Cinema
  CINEMA: "CINEMA_EVENTS",

  // Theatre & Performing Arts
  THEATRE: "THEATRE_PERFORMING_ARTS",
  PERFORMING_ARTS: "THEATRE_PERFORMING_ARTS",

  // Fallback
  OTHER: "CORPORATE",
};

/**
 * Returns the canonical SectorProfile for a given EventType string
 */
export function getSectorProfileByEventType(eventType: string): SectorProfile {
  const normalized = (eventType || "").toUpperCase();
  const sectorId = EVENT_TYPE_TO_SECTOR[normalized] || "CORPORATE";
  return SECTOR_PROFILES[sectorId];
}

/**
 * Returns all 7 canonical SectorProfiles
 */
export function getAllSectorProfiles(): SectorProfile[] {
  return SECTOR_PROFILE_IDS.map((id) => SECTOR_PROFILES[id]);
}

/**
 * Resolves active and optional modules for an event based on its EventType
 * and optional custom enabled modules. Guarantees non-destructive behavior:
 * all modules remain accessible, but primary modules are prioritized in the UI.
 */
export function getModulesForEventType(
  eventType: string,
  userCustomEnabledModules?: string[]
): {
  primaryModules: WorkspaceModuleId[];
  optionalModules: WorkspaceModuleId[];
  activeModules: WorkspaceModuleId[];
  allModules: WorkspaceModuleId[];
} {
  const profile = getSectorProfileByEventType(eventType);
  const primarySet = new Set<WorkspaceModuleId>(profile.primaryModules);
  const optionalSet = new Set<WorkspaceModuleId>(profile.optionalModules);

  const activeModules = [...profile.primaryModules];

  // If user explicitly enabled optional modules, include them in activeModules
  if (Array.isArray(userCustomEnabledModules)) {
    for (const mod of userCustomEnabledModules) {
      if (
        WORKSPACE_MODULE_IDS.includes(mod as WorkspaceModuleId) &&
        !primarySet.has(mod as WorkspaceModuleId)
      ) {
        activeModules.push(mod as WorkspaceModuleId);
      }
    }
  }

  const remainingOptional = profile.optionalModules.filter(
    (m) => !activeModules.includes(m)
  );

  return {
    primaryModules: profile.primaryModules,
    optionalModules: remainingOptional,
    activeModules,
    allModules: [...WORKSPACE_MODULE_IDS],
  };
}

/**
 * Validates sector-specific business invariants
 */
export function validateEventSectorInvariants(
  eventType: string,
  accessModel: string,
  config?: {
    ticketingEnabled?: boolean;
    guestModeEnabled?: boolean;
    registrationEnabled?: boolean;
  }
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const profile = getSectorProfileByEventType(eventType);

  if (!profile.supportedAccessModels.includes(accessModel as AccessModelType)) {
    errors.push(
      `Access model '${accessModel}' is not recommended for sector '${profile.nameEn}' (Recommended: ${profile.supportedAccessModels.join(", ")})`
    );
  }

  if (config) {
    if (config.ticketingEnabled && !profile.features.supportsPaidTickets) {
      errors.push(
        `Sector '${profile.nameEn}' does not support paid ticketing mode.`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Non-destructive Sector Profile Switching:
 * Allows organizers to switch an event's type/profile without losing any data.
 * All existing database records (guests, tickets, seating, budget, tasks) remain intact.
 */
export function switchEventSectorProfile(
  currentEvent: {
    id: string;
    eventType: string;
    accessModel: string;
    name?: string;
  },
  targetEventType: string
): {
  updatedEventType: string;
  recommendedAccessModel: AccessModelType;
  retainedDataNotice: string;
  newSectorProfile: SectorProfile;
} {
  const newProfile = getSectorProfileByEventType(targetEventType);
  const currentProfile = getSectorProfileByEventType(currentEvent.eventType);

  // Preserve existing accessModel if supported, else switch to target default
  const recommendedAccessModel = newProfile.supportedAccessModels.includes(
    currentEvent.accessModel as AccessModelType
  )
    ? (currentEvent.accessModel as AccessModelType)
    : newProfile.defaultAccessModel;

  const retainedDataNotice = `تم تحديث قطاع المناسبة إلى [${newProfile.nameAr}]. جميع بيانات الضيوف، المقاعد، الميزانية، والمهام السابقة محفوظة بالكامل وغير قابلة للحذف.`;

  return {
    updatedEventType: targetEventType.toUpperCase(),
    recommendedAccessModel,
    retainedDataNotice,
    newSectorProfile: newProfile,
  };
}
