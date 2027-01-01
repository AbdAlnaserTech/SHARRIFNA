import { findWeddingThemeOrNull } from "./wedding-themes";

export type InvitationLanguage = "ar" | "en";

export interface InvitationAudioSettings {
  enabled: boolean;
  muted: boolean;
  track?: string | null;
}

export interface InvitationRsvpSettings {
  enabled: boolean;
  guestStatus?: string | null;
  companionsConfirmed?: number | null;
}

export interface InvitationSectionVisibility {
  hero?: boolean;
  countdown?: boolean;
  story?: boolean;
  message?: boolean;
  details?: boolean;
  calendar?: boolean;
  schedule?: boolean;
  hosts?: boolean;
  dressCode?: boolean;
  location?: boolean;
  gallery?: boolean;
  notes?: boolean;
  rsvp?: boolean;
  cta?: boolean;
  [key: string]: boolean | undefined;
}

/**
 * Unified data contract passed to every INVAILIX template showcase renderer
 * across the gallery preview, template customizer, studio preview, and live
 * guest pages (/e/[slug] and /e/[slug]/invitation/[token]).
 *
 * Unifying the data contract does NOT unify visual design: each template keeps
 * its own layout, palette, typography, opener, motion, countdown, RSVP, map,
 * gallery, and closing scene.
 */
export interface InvitationRenderData {
  templateId: string;
  templateSlug: string;
  templateVersion?: string | null;
  invitationId?: string | null;
  eventId?: string | null;
  eventSlug?: string | null;
  eventType: string;
  eventName: string;
  eventNameEn?: string | null;
  hostName: string;
  hostNameEn?: string | null;
  guestName?: string | null;
  brideName?: string | null;
  groomName?: string | null;
  birthdayName?: string | null;
  age?: string | null;
  ageLabelAr?: string | null;
  ageLabelEn?: string | null;
  eventDate: string;
  eventTime?: string | null;
  dateStrAr?: string | null;
  dateStrEn?: string | null;
  timeStrAr?: string | null;
  timeStrEn?: string | null;
  timezone: string;
  venue: string;
  venueEn?: string | null;
  city?: string | null;
  cityEn?: string | null;
  mapUrl?: string | null;
  welcomeMessage: string;
  welcomeMessageEn?: string | null;
  closingMessage?: string | null;
  closingMessageEn?: string | null;
  dressCodeAr?: string | null;
  dressCodeEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  coverImage?: string | null;
  galleryImages: string[];
  customPhoto?: string | null;
  customVideo?: string | null;
  audioSettings: InvitationAudioSettings;
  rsvpSettings: InvitationRsvpSettings;
  language: InvitationLanguage;
  sectionVisibility: InvitationSectionVisibility;
  accentColor?: string | null;
  fontFamilyCss?: string | null;
  isPreview: boolean;
}

export type OccasionFieldKey =
  | "groomName"
  | "brideName"
  | "families"
  | "hosts"
  | "birthdayName"
  | "age"
  | "babyName"
  | "babyGender"
  | "birthDate"
  | "babyWeight"
  | "babyLength"
  | "graduateName"
  | "university"
  | "major"
  | "degree"
  | "graduationYear"
  | "eventName"
  | "organizer"
  | "logo"
  | "speakers"
  | "schedule"
  | "eventDate"
  | "eventTime"
  | "timezone"
  | "venue"
  | "mapUrl"
  | "welcomeMessage"
  | "closingMessage"
  | "notes"
  | "customPhoto"
  | "customVideo"
  | "audioSettings"
  | "sectionVisibility";

/**
 * Returns only the editor fields relevant to the selected occasion type.
 */
export function getOccasionRelevantFields(eventType?: string | null): OccasionFieldKey[] {
  const upper = (eventType || "GENERAL_GALA").toUpperCase();
  const common: OccasionFieldKey[] = [
    "eventDate",
    "eventTime",
    "timezone",
    "venue",
    "mapUrl",
    "welcomeMessage",
    "closingMessage",
    "notes",
    "customPhoto",
    "customVideo",
    "audioSettings",
    "sectionVisibility",
  ];

  if (upper.includes("WEDDING") || upper.includes("ENGAGEMENT") || upper.includes("NIKAH")) {
    return ["groomName", "brideName", "families", "hosts", ...common];
  }
  if (upper.includes("BIRTHDAY")) {
    return ["birthdayName", "age", "hosts", ...common];
  }
  if (upper.includes("NEWBORN") || upper.includes("BABY")) {
    return ["babyName", "babyGender", "birthDate", "hosts", "babyWeight", "babyLength", ...common];
  }
  if (upper.includes("GRADUATION")) {
    return ["graduateName", "university", "major", "degree", "graduationYear", "hosts", ...common];
  }
  if (upper.includes("CONFERENCE") || upper.includes("CORPORATE") || upper.includes("BUSINESS")) {
    return ["eventName", "organizer", "logo", "speakers", "schedule", ...common];
  }
  return ["eventName", "hosts", ...common];
}

export interface BuildInvitationRenderDataInput {
  event: {
    id?: string | null;
    slug?: string | null;
    name?: string | null;
    eventType?: string | null;
    startDateTime?: string | Date | null;
    venueName?: string | null;
    venueAddress?: string | null;
    city?: string | null;
    timezone?: string | null;
    mapUrl?: string | null;
    themeConfig?: Record<string, any> | null;
  };
  invitation?: {
    id?: string | null;
    headline?: string | null;
    subheadline?: string | null;
    body?: string | null;
    template?: {
      id?: string | null;
      slug?: string | null;
      nameAr?: string | null;
      nameEn?: string | null;
      category?: string | null;
      coverSvg?: string | null;
      heroVideoUrl?: string | null;
    } | null;
    layoutConfig?: Record<string, any> | null;
    styleConfig?: Record<string, any> | null;
    sectionConfig?: any;
  } | null;
  brand?: Record<string, any> | null;
  guest?: {
    name?: string | null;
    rsvpStatus?: string | null;
    companionsConfirmed?: number | null;
  } | null;
  previewTokens?: Record<string, any> | null;
  locale?: InvitationLanguage;
  /**
   * When false (published guest invitations), NEVER fall back to template sample
   * couple names, hosts, or sample venue names — always display the customer's
   * actual saved data.
   */
  isPreview?: boolean;
}

function normalizeIsoDate(raw?: string | Date | null): string {
  if (!raw) return "";
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? "" : raw.toISOString();
  }
  const str = String(raw).trim();
  if (!str) return "";
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? str : parsed.toISOString();
}

function formatReadableDate(iso: string, locale: InvitationLanguage): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatReadableTime(iso: string, locale: InvitationLanguage): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(locale === "ar" ? "ar-SA" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function buildSectionVisibilityMap(sectionConfig: any): InvitationSectionVisibility {
  const result: InvitationSectionVisibility = {};
  if (Array.isArray(sectionConfig)) {
    for (const item of sectionConfig) {
      if (item && typeof item.key === "string") {
        result[item.key] = item.visible !== false;
      }
    }
  } else if (sectionConfig && typeof sectionConfig === "object") {
    for (const [k, v] of Object.entries(sectionConfig)) {
      if (typeof v === "boolean") result[k] = v;
    }
  }
  return result;
}

/**
 * Normalizes saved Event + Invitation + Brand + Guest records into a single
 * clean `InvitationRenderData` payload with zero leakage between customers.
 */
export function buildInvitationRenderData(
  input: BuildInvitationRenderDataInput
): InvitationRenderData {
  const locale: InvitationLanguage = input.locale === "en" ? "en" : "ar";
  const isPreview = Boolean(input.isPreview);
  const templateSlug = String(
    input.invitation?.template?.slug || input.event.themeConfig?.templateSlug || ""
  ).trim();
  const matchedTheme = templateSlug ? findWeddingThemeOrNull(templateSlug) : null;
  const layout = (input.invitation?.layoutConfig || {}) as Record<string, any>;
  const details = (layout.weddingDetails || layout.occasionDetails || {}) as Record<string, any>;
  const style = (input.invitation?.styleConfig || {}) as Record<string, any>;
  const tokens = (input.previewTokens || {}) as Record<string, any>;

  const groomName = String(details.groomName || tokens.groomName || "").trim() || null;
  const brideName = String(details.brideName || tokens.brideName || "").trim() || null;
  const birthdayName =
    String(details.birthdayName || details.honoreeName || tokens.birthdayName || "").trim() || null;
  const rawAge = String(details.age || details.honoreeAge || tokens.age || "").trim() || null;

  const coupleDisplay =
    groomName && brideName
      ? `${groomName} & ${brideName}`
      : groomName || brideName || birthdayName || "";

  const eventNameSaved = String(
    input.invitation?.headline || input.event.name || ""
  ).trim();

  const resolvedEventName =
    coupleDisplay ||
    eventNameSaved ||
    (isPreview
      ? locale === "ar"
        ? matchedTheme?.sampleCoupleAr || matchedTheme?.nameAr || ""
        : matchedTheme?.sampleCoupleEn || matchedTheme?.nameEn || ""
      : "");

  const eventDate = normalizeIsoDate(input.event.startDateTime);
  const hostName =
    String(details.hostsText || details.hostName || tokens.hostName || "").trim() ||
    (isPreview
      ? locale === "ar"
        ? matchedTheme?.sampleHostsAr || ""
        : matchedTheme?.sampleHostsEn || ""
      : "");

  const venue =
    String(input.event.venueName || input.event.venueAddress || tokens.venueName || "").trim() ||
    (isPreview
      ? locale === "ar"
        ? matchedTheme?.sampleVenueAr || ""
        : matchedTheme?.sampleVenueEn || ""
      : "");

  const city = String(input.event.city || details.city || "").trim() || null;

  const welcomeMessage =
    String(
      input.invitation?.body ||
        input.invitation?.subheadline ||
        details.welcomeMessage ||
        ""
    ).trim() ||
    (isPreview
      ? locale === "ar"
        ? matchedTheme?.poemAr || ""
        : matchedTheme?.poemEn || ""
      : "");

  const closingMessage = String(details.closingMessage || "").trim() || null;
  const notesAr = String(details.customGuestNote || details.notesAr || "").trim() || null;
  const dressCodeAr = String(details.attireNote || details.dressCodeAr || "").trim() || null;

  const customPhoto =
    (typeof details.couplePhotoUrl === "string" && details.couplePhotoUrl.trim()) ||
    (typeof layout.customPhotoUrl === "string" && layout.customPhotoUrl.trim()) ||
    (typeof tokens.couplePhotoUrl === "string" && tokens.couplePhotoUrl.trim()) ||
    (typeof input.brand?.backgroundImageUrl === "string" &&
      input.brand.backgroundImageUrl.trim()) ||
    null;

  const customVideo =
    (typeof details.customVideoUrl === "string" && details.customVideoUrl.trim()) ||
    (typeof layout.customVideoUrl === "string" && layout.customVideoUrl.trim()) ||
    null;

  const galleryImages: string[] = Array.isArray(layout.galleryImages)
    ? layout.galleryImages.filter((u: unknown): u is string => typeof u === "string" && u.trim().length > 0)
    : [];

  const accentColor =
    input.brand?.primaryColor ||
    input.brand?.brandColors?.primary ||
    input.event.themeConfig?.brandPrimaryColor ||
    input.event.themeConfig?.primaryColor ||
    style.brandPrimaryColor ||
    style.accentColor ||
    matchedTheme?.palette.primary ||
    null;

  const fontFamilyCss =
    typeof style.fontFamilyCss === "string" && style.fontFamilyCss.trim()
      ? style.fontFamilyCss.trim()
      : null;

  const mapUrl =
    (typeof input.event.mapUrl === "string" && input.event.mapUrl.trim()) ||
    (typeof details.mapUrl === "string" && details.mapUrl.trim()) ||
    (typeof layout.mapUrl === "string" && layout.mapUrl.trim()) ||
    null;

  const ageLabelAr = rawAge ? `${rawAge}` : null;
  const ageLabelEn = rawAge ? `${rawAge}` : null;

  const templateVersion =
    (typeof layout.templateVersion === "string" && layout.templateVersion.trim()) ||
    (typeof input.event.themeConfig?.templateVersion === "string" &&
      input.event.themeConfig.templateVersion.trim()) ||
    null;

  return {
    templateId: String(input.invitation?.template?.id || templateSlug || "default"),
    templateSlug,
    templateVersion,
    invitationId: input.invitation?.id || null,
    eventId: input.event.id || null,
    eventSlug: input.event.slug || null,
    eventType: String(
      input.event.eventType || input.invitation?.template?.category || matchedTheme?.category || "GENERAL_GALA"
    ),
    eventName: resolvedEventName,
    eventNameEn: eventNameSaved || resolvedEventName,
    hostName,
    hostNameEn: hostName,
    guestName: input.guest?.name || tokens.guestName || null,
    brideName,
    groomName,
    birthdayName,
    age: rawAge,
    ageLabelAr,
    ageLabelEn,
    eventDate,
    eventTime: formatReadableTime(eventDate, locale) || null,
    dateStrAr: formatReadableDate(eventDate, "ar") || null,
    dateStrEn: formatReadableDate(eventDate, "en") || null,
    timeStrAr: formatReadableTime(eventDate, "ar") || null,
    timeStrEn: formatReadableTime(eventDate, "en") || null,
    timezone: String(input.event.timezone || "Asia/Riyadh"),
    venue,
    venueEn: venue,
    city,
    cityEn: city,
    mapUrl,
    welcomeMessage,
    welcomeMessageEn: welcomeMessage,
    closingMessage,
    closingMessageEn: closingMessage,
    dressCodeAr,
    dressCodeEn: dressCodeAr,
    notesAr,
    notesEn: notesAr,
    coverImage:
      customPhoto ||
      input.invitation?.template?.coverSvg ||
      matchedTheme?.coverSvg ||
      null,
    galleryImages,
    customPhoto,
    customVideo,
    audioSettings: {
      enabled: layout.audioEnabled !== false,
      muted: Boolean(layout.audioMuted),
      track:
        typeof style.musicTrack === "string"
          ? style.musicTrack
          : matchedTheme?.defaultMusicTrack || null,
    },
    rsvpSettings: {
      enabled: true,
      guestStatus: input.guest?.rsvpStatus || null,
      companionsConfirmed: input.guest?.companionsConfirmed ?? null,
    },
    language: locale,
    sectionVisibility: buildSectionVisibilityMap(input.invitation?.sectionConfig),
    accentColor,
    fontFamilyCss,
    isPreview,
  };
}
