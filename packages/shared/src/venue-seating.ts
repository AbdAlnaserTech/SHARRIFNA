import { z } from "zod";

// ==========================================
// 1. ENUMS & CORE VALUE CONSTANTS
// ==========================================

export const venueLayoutTypeEnum = z.enum(["TABLES_ONLY", "NUMBERED_SEATS", "HYBRID"]);
export type VenueLayoutType = z.infer<typeof venueLayoutTypeEnum>;

export const stagePositionEnum = z.enum(["NORTH", "SOUTH", "EAST", "WEST", "CENTER"]);
export type StagePosition = z.infer<typeof stagePositionEnum>;

export const sectionCategoryEnum = z.enum([
  "ORCHESTRA",
  "BALCONY",
  "MEZZANINE",
  "BOX_TIER",
  "AUDITORIUM",
  "BANQUET_FLOOR",
  "VIP_LOUNGE",
  "GENERAL_ADMISSION",
]);
export type SectionCategory = z.infer<typeof sectionCategoryEnum>;

export const seatCategoryEnum = z.enum([
  "STANDARD",
  "VIP",
  "WHEELCHAIR_ACCESSIBLE",
  "COMPANION",
  "RESTRICTED_VIEW",
  "BLOCKED_PRODUCTION",
]);
export type SeatCategory = z.infer<typeof seatCategoryEnum>;

export const seatStatusEnum = z.enum(["AVAILABLE", "HELD", "BOOKED", "CHECKED_IN", "BLOCKED"]);
export type SeatStatus = z.infer<typeof seatStatusEnum>;

export const HOLD_DURATION_MINUTES = 10;
export const MAX_SEATS_PER_RESERVATION = 10;

// Arabic & English Human Labels
export const SECTION_CATEGORY_LABELS: Record<SectionCategory, { ar: string; en: string }> = {
  ORCHESTRA: { ar: "المقصورة الرئيسية (Orchestra)", en: "Orchestra" },
  BALCONY: { ar: "الشرفة العلوية (Balcony)", en: "Balcony" },
  MEZZANINE: { ar: "طابق الميزانين (Mezzanine)", en: "Mezzanine" },
  BOX_TIER: { ar: "كبائن خاصة (Box Tier)", en: "Box Tier" },
  AUDITORIUM: { ar: "المدرج الرئيسي (Auditorium)", en: "Auditorium" },
  BANQUET_FLOOR: { ar: "صالة الطاولات (Banquet Floor)", en: "Banquet Floor" },
  VIP_LOUNGE: { ar: "صالة كبار الشخصيات (VIP Lounge)", en: "VIP Lounge" },
  GENERAL_ADMISSION: { ar: "منطقة الدخول العام (General Admission)", en: "General Admission" },
};

export const SEAT_CATEGORY_LABELS: Record<SeatCategory, { ar: string; en: string }> = {
  STANDARD: { ar: "مقعد قياسي", en: "Standard" },
  VIP: { ar: "كبار الشخصيات VIP", en: "VIP" },
  WHEELCHAIR_ACCESSIBLE: { ar: "مقعد ميسر (ذوي الإعاقة)", en: "Wheelchair Accessible" },
  COMPANION: { ar: "مرافق ذوي الإعاقة", en: "Companion" },
  RESTRICTED_VIEW: { ar: "رؤية جانبية / مقيدة", en: "Restricted View" },
  BLOCKED_PRODUCTION: { ar: "محجوب للإنتاج والتحكم", en: "Production Blocked" },
};

export const SEAT_STATUS_LABELS: Record<SeatStatus, { ar: string; en: string }> = {
  AVAILABLE: { ar: "متاح", en: "Available" },
  HELD: { ar: "معلق مؤقتاً", en: "Held" },
  BOOKED: { ar: "محجوز", en: "Booked" },
  CHECKED_IN: { ar: "تم الحضور", en: "Checked In" },
  BLOCKED: { ar: "غير متاح", en: "Blocked" },
};

// ==========================================
// 2. DOMAIN INTERFACES & SCHEMAS
// ==========================================

export interface VenueSeatItem {
  id: string;
  sectionId: string;
  eventId: string;
  organizationId: string;
  rowLabel: string;
  seatIndex: number;
  seatNumber: string;
  category: SeatCategory;
  status: SeatStatus;
  renderX: number;
  renderY: number;
  priceMinorOverride?: number | null;
  holdExpiresAt?: string | null;
  holderIdentifier?: string | null;
  ticketId?: string | null;
  guestId?: string | null;
  registrationId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VenueSectionItem {
  id: string;
  venueMapId: string;
  eventId: string;
  organizationId: string;
  nameAr: string;
  nameEn: string;
  category: SectionCategory;
  colorCode: string;
  gateId?: string | null;
  gateName?: string | null;
  ticketTypeId?: string | null;
  ticketTypeName?: string | null;
  capacity: number;
  sortOrder: number;
  renderX: number;
  renderY: number;
  rotation: number;
  curveAngle: number;
  seats?: VenueSeatItem[];
  createdAt: string;
  updatedAt: string;
}

export interface VenueMapDetails {
  id: string;
  eventId: string;
  organizationId: string;
  name: string;
  layoutType: VenueLayoutType;
  stagePosition: StagePosition;
  stageLabelAr: string;
  stageLabelEn: string;
  canvasWidth: number;
  canvasHeight: number;
  canvasConfig?: Record<string, any> | null;
  sections: VenueSectionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface VenueMapStats {
  totalCapacity: number;
  availableCount: number;
  heldCount: number;
  bookedCount: number;
  checkedInCount: number;
  blockedCount: number;
  vipCount: number;
  accessibleCount: number;
}

export interface VenueMapOverview {
  venueMap: VenueMapDetails;
  stats: VenueMapStats;
}

// ==========================================
// 3. EFFECTIVE AVAILABILITY HELPER (ISS-02)
// ==========================================

/**
 * ISS-02 Resolution:
 * A seat is effectively available if:
 * 1. Its status is explicitly AVAILABLE, OR
 * 2. Its status is HELD, but holdExpiresAt is in the past (expired hold TTL).
 */
export function isSeatEffectivelyAvailable(seat: {
  status: SeatStatus | string;
  holdExpiresAt?: Date | string | null;
}): boolean {
  if (seat.status === "AVAILABLE") return true;
  if (seat.status === "HELD" && seat.holdExpiresAt) {
    const expires = typeof seat.holdExpiresAt === "string" ? new Date(seat.holdExpiresAt) : seat.holdExpiresAt;
    return expires.getTime() <= Date.now();
  }
  return false;
}

/**
 * Resolves the public view status of a seat, masking expired holds back to AVAILABLE.
 */
export function resolveEffectiveSeatStatus(seat: {
  status: SeatStatus | string;
  holdExpiresAt?: Date | string | null;
}): SeatStatus {
  if (seat.status === "HELD" && seat.holdExpiresAt) {
    const expires = typeof seat.holdExpiresAt === "string" ? new Date(seat.holdExpiresAt) : seat.holdExpiresAt;
    if (expires.getTime() <= Date.now()) {
      return "AVAILABLE";
    }
  }
  return seat.status as SeatStatus;
}

// ==========================================
// 4. INPUT VALIDATION SCHEMAS
// ==========================================

export const upsertVenueMapSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100).default("مخطط القاعة الرئيسي"),
  layoutType: venueLayoutTypeEnum.default("NUMBERED_SEATS"),
  stagePosition: stagePositionEnum.default("NORTH"),
  stageLabelAr: z.string().trim().max(100).default("خشبة المسرح / شاشة العرض"),
  stageLabelEn: z.string().trim().max(100).default("Stage / Screen"),
  canvasWidth: z.number().int().min(400).max(4000).default(1200),
  canvasHeight: z.number().int().min(300).max(4000).default(800),
  canvasConfig: z.record(z.any()).optional().nullable(),
});
export type UpsertVenueMapInput = z.infer<typeof upsertVenueMapSchema>;

export const createVenueSectionSchema = z.object({
  nameAr: z.string().trim().min(1, "Arabic name is required").max(100),
  nameEn: z.string().trim().min(1, "English name is required").max(100),
  category: sectionCategoryEnum.default("ORCHESTRA"),
  colorCode: z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Invalid hex color code")
    .default("#BC9368"),
  gateId: z.string().trim().uuid("Invalid Gate ID").optional().nullable(),
  ticketTypeId: z.string().trim().uuid("Invalid TicketType ID").optional().nullable(),
  sortOrder: z.number().int().default(0),
  renderX: z.number().default(0),
  renderY: z.number().default(0),
  rotation: z.number().default(0),
  curveAngle: z.number().default(0),
});
export type CreateVenueSectionInput = z.infer<typeof createVenueSectionSchema>;

export const updateVenueSectionSchema = createVenueSectionSchema.partial();
export type UpdateVenueSectionInput = z.infer<typeof updateVenueSectionSchema>;

export const batchGenerateSeatsSchema = z.object({
  sectionId: z.string().trim().min(1, "Section ID is required"),
  rows: z.array(
    z.object({
      rowLabel: z.string().trim().min(1).max(10),
      seatCount: z.number().int().min(1).max(100),
      category: seatCategoryEnum.default("STANDARD"),
      startSeatIndex: z.number().int().min(1).default(1),
      priceMinorOverride: z.number().int().min(0).optional().nullable(),
      accessibleSeatIndices: z.array(z.number().int().min(1)).optional().default([]),
      companionSeatIndices: z.array(z.number().int().min(1)).optional().default([]),
    })
  ).min(1, "At least one row specification is required"),
});
export type BatchGenerateSeatsInput = z.infer<typeof batchGenerateSeatsSchema>;

export const createVenueSeatSchema = z.object({
  sectionId: z.string().trim().min(1, "Section ID is required"),
  rowLabel: z.string().trim().min(1, "Row label is required").max(10),
  seatIndex: z.number().int().min(1, "Seat index must be at least 1"),
  seatNumber: z.string().trim().min(1, "Seat number is required").max(20),
  category: seatCategoryEnum.default("STANDARD"),
  status: seatStatusEnum.default("AVAILABLE"),
  renderX: z.number().default(0),
  renderY: z.number().default(0),
  priceMinorOverride: z.number().int().min(0).optional().nullable(),
});
export type CreateVenueSeatInput = z.infer<typeof createVenueSeatSchema>;

export const updateVenueSeatSchema = createVenueSeatSchema.partial();
export type UpdateVenueSeatInput = z.infer<typeof updateVenueSeatSchema>;

// Concurrency Hold Request Schema (ISS-01)
export const holdSeatsSchema = z.object({
  seatIds: z
    .array(z.string().trim().min(1))
    .min(1, "At least one seat must be selected")
    .max(MAX_SEATS_PER_RESERVATION, `Maximum ${MAX_SEATS_PER_RESERVATION} seats per reservation`),
  holderIdentifier: z.string().trim().min(1, "Holder identifier or session is required"),
  ttlMinutes: z.number().int().min(1).max(30).default(HOLD_DURATION_MINUTES),
});
export type HoldSeatsInput = z.infer<typeof holdSeatsSchema>;

export const releaseSeatsHoldSchema = z.object({
  seatIds: z.array(z.string().trim().min(1)).min(1, "Seat IDs are required"),
  holdToken: z.string().trim().min(1, "Hold token is required"),
});
export type ReleaseSeatsHoldInput = z.infer<typeof releaseSeatsHoldSchema>;

export const confirmSeatBookingSchema = z.object({
  seatIds: z.array(z.string().trim().min(1)).min(1, "Seat IDs are required"),
  holdToken: z.string().trim().min(1, "Hold token is required"),
  ticketId: z.string().trim().optional().nullable(),
  guestId: z.string().trim().optional().nullable(),
  registrationId: z.string().trim().optional().nullable(),
});
export type ConfirmSeatBookingInput = z.infer<typeof confirmSeatBookingSchema>;

// Gate Check-in Seat Details
export interface GateSeatAdmissionInfo {
  sectionNameAr: string;
  sectionNameEn: string;
  rowLabel: string;
  seatNumber: string;
  seatCategory: SeatCategory;
  assignedGateName?: string | null;
  assignedGateId?: string | null;
  isGateMatched: boolean;
}
