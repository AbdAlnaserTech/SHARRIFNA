import { z } from "zod";

export const SHARED_ACTIVITY_MODULE_KEYS = [
  "LITTLE_ARTIST_ARTWORK",
  "ORBIT_LAUNCH_CHECKIN",
  "LITTLE_SAFARI_FAMILY_NODE",
  "LITTLE_SAFARI_JOIN_REQ",
  "CINEMA_SEAT_RESERVATION",
  "STAR_STUDIO_VOICE_WISH",
  "SECRET_FILE_COMPLETION",
  "BABY_BOUTIQUE_GIFT_RES",
  "COOKIE_WISH",
  "NAJM_WISH_STAR",
  "EID_GREETING",
  "GRAND_PRIX_SCORE",
] as const;

export type SharedActivityModuleKey = (typeof SHARED_ACTIVITY_MODULE_KEYS)[number];

export const ACTIVITY_STATUSES = [
  "PENDING",
  "APPROVED",
  "HIDDEN",
  "CANCELLED",
] as const;

export type ActivityStatusValue = (typeof ACTIVITY_STATUSES)[number];

/**
 * Modules that require host approval before becoming publicly visible to other guests.
 */
export const MODERATED_ACTIVITY_MODULES = new Set<SharedActivityModuleKey>([
  "LITTLE_ARTIST_ARTWORK",
  "LITTLE_SAFARI_JOIN_REQ",
  "STAR_STUDIO_VOICE_WISH",
]);

/**
 * Modules that enforce an atomic unique slot key per invitation (e.g., seat number,
 * gift item ID, or one-per-guest launch check-in) to prevent double booking across devices.
 */
export const SLOT_LOCKED_ACTIVITY_MODULES = new Set<SharedActivityModuleKey>([
  "CINEMA_SEAT_RESERVATION",
  "BABY_BOUTIQUE_GIFT_RES",
  "ORBIT_LAUNCH_CHECKIN",
  "SECRET_FILE_COMPLETION",
]);

export const MAX_ACTIVITY_PAYLOAD_BYTES = 64 * 1024; // 64 KB hard limit per item

const SAFE_MEDIA_DATA_URL_PREFIXES = [
  "data:image/png;base64,",
  "data:image/webp;base64,",
  "data:image/jpeg;base64,",
  "data:audio/webm;base64,",
  "data:audio/mp4;base64,",
  "data:audio/mpeg;base64,",
];

export function isSafeActivityMediaUrl(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const val = raw.trim();
  if (!val) return false;
  if (val.length > MAX_ACTIVITY_PAYLOAD_BYTES) return false;
  if (val.startsWith("/")) return !val.startsWith("//");
  if (val.startsWith("https://")) return true;
  const lower = val.toLowerCase();
  return SAFE_MEDIA_DATA_URL_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

function containsUnsafeScriptMarkup(value: unknown): boolean {
  if (typeof value === "string") {
    return /<\s*script|javascript:|onerror\s*=|onload\s*=/i.test(value);
  }
  if (Array.isArray(value)) {
    return value.some(containsUnsafeScriptMarkup);
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(containsUnsafeScriptMarkup);
  }
  return false;
}

export function getDefaultStatusForModule(
  moduleKey: SharedActivityModuleKey
): ActivityStatusValue {
  return MODERATED_ACTIVITY_MODULES.has(moduleKey) ? "PENDING" : "APPROVED";
}

export const createInvitationActivitySchema = z
  .object({
    moduleKey: z.enum(SHARED_ACTIVITY_MODULE_KEYS),
    uniqueSlotKey: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(/^[A-Za-z0-9:_-]+$/, "Invalid slot key characters")
      .optional(),
    authorName: z.string().trim().min(1).max(80).optional(),
    payload: z.record(z.string(), z.unknown()).default({}),
  })
  .superRefine((data, ctx) => {
    const serialized = JSON.stringify(data.payload);
    if (serialized.length > MAX_ACTIVITY_PAYLOAD_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload"],
        message: "Activity payload exceeds the 64 KB safety limit",
      });
    }
    if (containsUnsafeScriptMarkup(data.payload)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["payload"],
        message: "Activity payload contains forbidden script markup",
      });
    }
    const mediaUrl = data.payload.mediaUrl ?? data.payload.imageDataUrl ?? data.payload.audioUrl;
    if (mediaUrl !== undefined && mediaUrl !== null && mediaUrl !== "") {
      if (!isSafeActivityMediaUrl(mediaUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["payload", "mediaUrl"],
          message: "Unsupported or unsafe media URL format",
        });
      }
    }
    if (
      (data.moduleKey === "CINEMA_SEAT_RESERVATION" || data.moduleKey === "BABY_BOUTIQUE_GIFT_RES") &&
      !data.uniqueSlotKey
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["uniqueSlotKey"],
        message: "uniqueSlotKey is required for atomic seat and gift reservations",
      });
    }
  });

export type CreateInvitationActivityInput = z.infer<typeof createInvitationActivitySchema>;

export const updateActivityStatusSchema = z.object({
  activityId: z.string().trim().min(1).max(120),
  status: z.enum(ACTIVITY_STATUSES),
});

export type UpdateActivityStatusInput = z.infer<typeof updateActivityStatusSchema>;

export const invitationActivityQuerySchema = z.object({
  moduleKey: z.enum(SHARED_ACTIVITY_MODULE_KEYS).optional(),
  status: z.enum(ACTIVITY_STATUSES).optional(),
});

export interface OrbitCollectiveSummary {
  confirmedRsvps: number;
  orbitCheckins: number;
  launchTarget: number;
  progressPercent: number;
  unlocked: boolean;
}

export function computeOrbitCollectiveSummary(
  confirmedRsvps: number,
  orbitCheckins: number,
  launchTarget = 5
): OrbitCollectiveSummary {
  const safeTarget = Math.max(1, Math.floor(launchTarget));
  const combined = Math.max(confirmedRsvps, orbitCheckins);
  const progressPercent = Math.min(100, Math.round((combined / safeTarget) * 100));
  return {
    confirmedRsvps: Math.max(0, confirmedRsvps),
    orbitCheckins: Math.max(0, orbitCheckins),
    launchTarget: safeTarget,
    progressPercent,
    unlocked: combined >= safeTarget,
  };
}
