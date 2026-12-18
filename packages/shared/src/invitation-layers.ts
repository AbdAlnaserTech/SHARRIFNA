import { z } from "zod";
import { PersonalizationTokens, applyPersonalizationTokens } from "./invitation-tokens";

// Supported typography families for Saudi & regional cultural elegance
export const SUPPORTED_TYPOGRAPHY_FONTS = [
  { id: "Tajawal", nameAr: "تجوّل (عصري راقٍ)", nameEn: "Tajawal (Modern Clean)", category: "sans-serif" },
  { id: "Cairo", nameAr: "القاهرة (هندسي بارز)", nameEn: "Cairo (Geometric Bold)", category: "sans-serif" },
  { id: "Amiri", nameAr: "الأميري (نسخي كلاسيكي)", nameEn: "Amiri (Classical Naskh)", category: "serif" },
  { id: "IBM Plex Sans Arabic", nameAr: "آي بي إم بلكس (مهني وتقني)", nameEn: "IBM Plex Sans (Corporate)", category: "sans-serif" },
  { id: "Almarai", nameAr: "المراعي (هادئ وواضح)", nameEn: "Almarai (Minimal Clean)", category: "sans-serif" },
  { id: "Playfair Display", nameAr: "بلايفير ديسبلاي (لاتيني فاخر)", nameEn: "Playfair Display (Latin Luxury)", category: "serif" },
  { id: "Inter", nameAr: "إنتر (لاتيني حديث)", nameEn: "Inter (Latin Sans)", category: "sans-serif" },
] as const;

export type SupportedFontFamily = (typeof SUPPORTED_TYPOGRAPHY_FONTS)[number]["id"];

export const TextAlignmentSchema = z.enum(["left", "center", "right", "justify"]);
export type TextAlignment = z.infer<typeof TextAlignmentSchema>;

export const TextDirectionSchema = z.enum(["rtl", "ltr", "auto"]);
export type TextDirection = z.infer<typeof TextDirectionSchema>;

export const BackgroundTypeSchema = z.enum(["COLOR", "GRADIENT", "IMAGE_URL", "TEMPLATE_ASSET"]);
export type BackgroundType = z.infer<typeof BackgroundTypeSchema>;

export const CanvasConfigSchema = z.object({
  width: z.number().int().positive().default(800),
  height: z.number().int().positive().default(1130),
  backgroundType: BackgroundTypeSchema.default("COLOR"),
  backgroundColor: z.string().default("#1B1B1B"),
  backgroundGradient: z.string().optional(),
  backgroundImageUrl: z.string().nullable().optional(),
  overlayOpacity: z.number().min(0).max(1).default(0.4),
});
export type CanvasConfig = z.infer<typeof CanvasConfigSchema>;

export const InvitationTextLayerSchema = z.object({
  id: z.string().min(1),
  type: z.literal("text").default("text"),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  content: z.string().default(""),

  // Relative coordinate positioning (percentages 0 - 100 within canvas)
  x: z.number().min(0).max(100).default(50), // center percentage
  y: z.number().min(0).max(100).default(50), // top percentage
  width: z.number().min(10).max(100).default(80), // bounding box percentage
  zIndex: z.number().int().min(1).default(1),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),

  // Typography Controls
  fontFamily: z.string().default("Tajawal"),
  fontSize: z.number().positive().default(24),
  fontWeight: z.enum(["normal", "medium", "600", "bold", "700"]).default("normal"),
  color: z.string().default("#FFFFFF"),
  textAlign: TextAlignmentSchema.default("center"),
  direction: TextDirectionSchema.default("rtl"),
  lineHeight: z.number().positive().default(1.5),
  letterSpacing: z.number().default(0),
  textShadow: z.string().optional(),
  opacity: z.number().min(0).max(1).default(1),

  // Personalization / Token Binding
  tokenKey: z.string().optional(),
});
export type InvitationTextLayer = z.infer<typeof InvitationTextLayerSchema>;

export const InvitationLayerDocumentSchema = z
  .object({
    version: z.literal("1.0").default("1.0"),
    canvas: CanvasConfigSchema,
    layers: z.array(InvitationTextLayerSchema),
    updatedAt: z.string().datetime().optional(),
    openerVariant: z.string().optional(),
    weddingDetails: z
      .object({
        groomName: z.string().optional(),
        brideName: z.string().optional(),
        hostsText: z.string().optional(),
        couplePhotoUrl: z.string().nullable().optional(),
        noKidsPolicy: z.boolean().optional(),
        customGuestNote: z.string().optional(),
        attireNote: z.string().optional(),
      })
      .optional(),
    coupleNames: z.string().optional(),
    meta: z.record(z.any()).optional(),
  })
  .passthrough();
export type InvitationLayerDocument = z.infer<typeof InvitationLayerDocumentSchema>;

/**
 * Creates default canonical text layers from event, brand, and invitation copy.
 * Guarantees crisp separation: background artwork/colors remain in canvasConfig,
 * while all text elements exist as independent, positioned, and styleable layers.
 */
export function createDefaultLayerDocument(params: {
  event?: { name?: string; startDateTime?: string | Date; venueName?: string };
  brand?: { primaryColor?: string; accentColor?: string; backgroundColor?: string; backgroundImageUrl?: string | null };
  invitation?: { headline?: string; subheadline?: string; body?: string };
}): InvitationLayerDocument {
  const primaryColor = params.brand?.primaryColor || "#BC9368";
  const accentColor = params.brand?.accentColor || "#D5B490";
  const textColor = "#FFFFFF";

  const headline = params.invitation?.headline || (params.event?.name ? `دعوة لحضور ${params.event.name}` : "دعوة كريمة لحضور مناسبتنا");
  const subheadline = params.invitation?.subheadline || "يسعدنا ويشرفنا حضوركم ومشاركتنا بهجة اللقاء";
  const body = params.invitation?.body || "أهلاً وسهلاً بكم في هذا الحفل المبارك الذي يزدان بتشريفكم.";
  const venue = params.event?.venueName || "القاعة الكبرى للمؤتمرات والاحتفالات";
  const dateStr = params.event?.startDateTime
    ? new Date(params.event.startDateTime).toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : "يوم الخميس، الموافق 15 ذو القعدة 1447هـ";

  const defaultLayers: InvitationTextLayer[] = [
    {
      id: "layer_emblem",
      type: "text",
      nameAr: "البسملة والافتتاحية",
      nameEn: "Bismillah / Opening",
      content: "بسم الله الرحمن الرحيم",
      x: 50,
      y: 12,
      width: 70,
      zIndex: 1,
      visible: true,
      locked: false,
      fontFamily: "Amiri",
      fontSize: 20,
      fontWeight: "normal",
      color: accentColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.4,
      letterSpacing: 0,
      opacity: 0.9,
    },
    {
      id: "layer_headline",
      type: "text",
      nameAr: "العنوان الرئيسي",
      nameEn: "Main Headline",
      content: headline,
      x: 50,
      y: 22,
      width: 85,
      zIndex: 2,
      visible: true,
      locked: false,
      fontFamily: "Tajawal",
      fontSize: 32,
      fontWeight: "bold",
      color: textColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.3,
      letterSpacing: 0,
      textShadow: "0 2px 8px rgba(0,0,0,0.4)",
      tokenKey: "eventName",
      opacity: 1,
    },
    {
      id: "layer_subheadline",
      type: "text",
      nameAr: "العنوان الترحيبي الفرعي",
      nameEn: "Subheadline",
      content: subheadline,
      x: 50,
      y: 33,
      width: 80,
      zIndex: 3,
      visible: true,
      locked: false,
      fontFamily: "Tajawal",
      fontSize: 18,
      fontWeight: "normal",
      color: primaryColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.5,
      letterSpacing: 0,
      opacity: 1,
    },
    {
      id: "layer_body",
      type: "text",
      nameAr: "نص الدعوة التفصيلي",
      nameEn: "Invitation Body",
      content: body,
      x: 50,
      y: 46,
      width: 80,
      zIndex: 4,
      visible: true,
      locked: false,
      fontFamily: "IBM Plex Sans Arabic",
      fontSize: 16,
      fontWeight: "normal",
      color: "#E5E5E5",
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.7,
      letterSpacing: 0,
      opacity: 0.95,
    },
    {
      id: "layer_date",
      type: "text",
      nameAr: "تاريخ وموعد المناسبة",
      nameEn: "Date & Time",
      content: dateStr,
      x: 50,
      y: 63,
      width: 80,
      zIndex: 5,
      visible: true,
      locked: false,
      fontFamily: "Tajawal",
      fontSize: 18,
      fontWeight: "600",
      color: accentColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.4,
      letterSpacing: 0,
      tokenKey: "date",
      opacity: 1,
    },
    {
      id: "layer_venue",
      type: "text",
      nameAr: "موقع وقاعة الفعالية",
      nameEn: "Venue Location",
      content: venue,
      x: 50,
      y: 72,
      width: 80,
      zIndex: 6,
      visible: true,
      locked: false,
      fontFamily: "Tajawal",
      fontSize: 16,
      fontWeight: "normal",
      color: textColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.4,
      letterSpacing: 0,
      tokenKey: "venue",
      opacity: 0.9,
    },
    {
      id: "layer_rsvp_note",
      type: "text",
      nameAr: "تأكيد الحضور والاستجابة",
      nameEn: "RSVP Prompt Note",
      content: "يرجى تأكيد الحضور عبر الرابط أدناه",
      x: 50,
      y: 84,
      width: 75,
      zIndex: 7,
      visible: true,
      locked: false,
      fontFamily: "Cairo",
      fontSize: 14,
      fontWeight: "medium",
      color: primaryColor,
      textAlign: "center",
      direction: "rtl",
      lineHeight: 1.4,
      letterSpacing: 0,
      opacity: 0.85,
    },
  ];

  return {
    version: "1.0",
    canvas: {
      width: 800,
      height: 1130,
      backgroundType: params.brand?.backgroundImageUrl ? "IMAGE_URL" : "COLOR",
      backgroundColor: params.brand?.backgroundColor || "#1B1B1B",
      backgroundImageUrl: params.brand?.backgroundImageUrl || null,
      overlayOpacity: 0.45,
    },
    layers: defaultLayers,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Normalizes, migrates, and repairs any raw layoutConfig or saved document.
 * Safely handles:
 * - Missing or undefined data (returns fresh canonical default)
 * - Legacy format without layers (migrates text safely)
 * - Corrupted, out-of-bounds, or partial layer arrays
 * - Ensures all layer IDs, zIndexes, and numeric boundaries are valid
 */
export function normalizeLayerDocument(
  raw: any,
  fallbackContext?: {
    event?: any;
    brand?: any;
    invitation?: any;
  }
): InvitationLayerDocument {
  const defaults = createDefaultLayerDocument({
    event: fallbackContext?.event,
    brand: fallbackContext?.brand,
    invitation: fallbackContext?.invitation,
  });

  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  const sanitizeCanvas = (rawCanvas: any): CanvasConfig => {
    const parsed = CanvasConfigSchema.safeParse(rawCanvas);
    if (parsed.success) return parsed.data;

    return {
      width: typeof rawCanvas?.width === "number" && rawCanvas.width > 0 ? Math.round(rawCanvas.width) : defaults.canvas.width,
      height: typeof rawCanvas?.height === "number" && rawCanvas.height > 0 ? Math.round(rawCanvas.height) : defaults.canvas.height,
      backgroundType: ["COLOR", "GRADIENT", "IMAGE_URL", "TEMPLATE_ASSET"].includes(rawCanvas?.backgroundType)
        ? rawCanvas.backgroundType
        : defaults.canvas.backgroundType,
      backgroundColor: typeof rawCanvas?.backgroundColor === "string" && rawCanvas.backgroundColor.startsWith("#")
        ? rawCanvas.backgroundColor
        : defaults.canvas.backgroundColor,
      backgroundGradient: typeof rawCanvas?.backgroundGradient === "string" ? rawCanvas.backgroundGradient : undefined,
      backgroundImageUrl: typeof rawCanvas?.backgroundImageUrl === "string" ? rawCanvas.backgroundImageUrl : null,
      overlayOpacity:
        typeof rawCanvas?.overlayOpacity === "number" && !isNaN(rawCanvas.overlayOpacity)
          ? Math.max(0, Math.min(1, rawCanvas.overlayOpacity))
          : defaults.canvas.overlayOpacity,
    };
  };

  // If raw has no layers property or layers is not an array, create default layers
  // while preserving any existing canvas background configuration
  if (!Array.isArray(raw.layers) || raw.layers.length === 0) {
    return {
      version: "1.0",
      canvas: sanitizeCanvas(raw.canvas),
      layers: defaults.layers,
      updatedAt: new Date().toISOString(),
      ...(raw.openerVariant ? { openerVariant: raw.openerVariant } : {}),
      ...(raw.weddingDetails ? { weddingDetails: raw.weddingDetails } : {}),
      ...(raw.coupleNames ? { coupleNames: raw.coupleNames } : {}),
      ...(raw.meta ? { meta: raw.meta } : {}),
    };
  }

  // Validate and sanitize canvas
  const canvas = sanitizeCanvas(raw.canvas);

  // Sanitize and normalize layers
  const normalizedLayers: InvitationTextLayer[] = [];
  const existingIds = new Set<string>();

  for (let i = 0; i < raw.layers.length; i++) {
    const l = raw.layers[i];
    if (!l || typeof l !== "object") continue;

    let id = typeof l.id === "string" && l.id.trim().length > 0 ? l.id.trim() : `layer_${i + 1}`;
    if (existingIds.has(id)) {
      id = `${id}_${i + 1}`;
    }
    existingIds.add(id);

    const x = typeof l.x === "number" && !isNaN(l.x) ? Math.min(100, Math.max(0, l.x)) : 50;
    const y = typeof l.y === "number" && !isNaN(l.y) ? Math.min(100, Math.max(0, l.y)) : 50;
    const width = typeof l.width === "number" && !isNaN(l.width) ? Math.min(100, Math.max(10, l.width)) : 80;
    const zIndex = typeof l.zIndex === "number" && !isNaN(l.zIndex) ? Math.max(1, Math.round(l.zIndex)) : i + 1;
    const fontSize = typeof l.fontSize === "number" && !isNaN(l.fontSize) ? Math.max(8, Math.min(120, l.fontSize)) : 20;
    const opacity = typeof l.opacity === "number" && !isNaN(l.opacity) ? Math.max(0, Math.min(1, l.opacity)) : 1;
    const lineHeight = typeof l.lineHeight === "number" && !isNaN(l.lineHeight) ? Math.max(1, Math.min(3, l.lineHeight)) : 1.5;
    const letterSpacing = typeof l.letterSpacing === "number" && !isNaN(l.letterSpacing) ? l.letterSpacing : 0;

    normalizedLayers.push({
      id,
      type: "text",
      nameAr: typeof l.nameAr === "string" && l.nameAr.trim().length > 0 ? l.nameAr.trim() : `طبقة ${i + 1}`,
      nameEn: typeof l.nameEn === "string" && l.nameEn.trim().length > 0 ? l.nameEn.trim() : `Layer ${i + 1}`,
      content: typeof l.content === "string" ? l.content : "",
      x,
      y,
      width,
      zIndex,
      visible: typeof l.visible === "boolean" ? l.visible : true,
      locked: typeof l.locked === "boolean" ? l.locked : false,
      fontFamily: typeof l.fontFamily === "string" && l.fontFamily.trim().length > 0 ? l.fontFamily.trim() : "Tajawal",
      fontSize,
      fontWeight: ["normal", "medium", "600", "bold", "700"].includes(l.fontWeight) ? l.fontWeight : "normal",
      color: typeof l.color === "string" && l.color.trim().length > 0 ? l.color.trim() : "#FFFFFF",
      textAlign: ["left", "center", "right", "justify"].includes(l.textAlign) ? l.textAlign : "center",
      direction: ["rtl", "ltr", "auto"].includes(l.direction) ? l.direction : "rtl",
      lineHeight,
      letterSpacing,
      textShadow: typeof l.textShadow === "string" ? l.textShadow : undefined,
      opacity,
      tokenKey: typeof l.tokenKey === "string" ? l.tokenKey : undefined,
    });
  }

  // If all layers were invalid, use defaults
  if (normalizedLayers.length === 0) {
    normalizedLayers.push(...defaults.layers);
  }

  return {
    version: "1.0",
    canvas,
    layers: normalizedLayers,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
    ...(raw.openerVariant ? { openerVariant: raw.openerVariant } : {}),
    ...(raw.weddingDetails ? { weddingDetails: raw.weddingDetails } : {}),
    ...(raw.coupleNames ? { coupleNames: raw.coupleNames } : {}),
    ...(raw.meta ? { meta: raw.meta } : {}),
  };
}

/**
 * Updates canvas background artwork WITHOUT modifying or repositioning any text layers.
 * Strict independence guarantee.
 */
export function updateCanvasBackground(
  doc: InvitationLayerDocument,
  canvasUpdate: Partial<CanvasConfig>
): InvitationLayerDocument {
  return {
    ...doc,
    canvas: {
      ...doc.canvas,
      ...canvasUpdate,
    },
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Adds a new text layer to the document, positioning it on top of existing layers.
 */
export function addTextLayer(
  doc: InvitationLayerDocument,
  layer: Partial<InvitationTextLayer>
): InvitationLayerDocument {
  const maxZIndex = doc.layers.reduce((max, l) => Math.max(max, l.zIndex), 0);
  const newId = layer.id || `layer_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  const newLayer: InvitationTextLayer = {
    id: newId,
    type: "text",
    nameAr: layer.nameAr || "نص مخصص جديد",
    nameEn: layer.nameEn || "New Custom Text",
    content: layer.content || "أدخل النص هنا",
    x: layer.x ?? 50,
    y: layer.y ?? 50,
    width: layer.width ?? 80,
    zIndex: maxZIndex + 1,
    visible: layer.visible ?? true,
    locked: layer.locked ?? false,
    fontFamily: layer.fontFamily || "Tajawal",
    fontSize: layer.fontSize || 20,
    fontWeight: layer.fontWeight || "normal",
    color: layer.color || "#FFFFFF",
    textAlign: layer.textAlign || "center",
    direction: layer.direction || "rtl",
    lineHeight: layer.lineHeight || 1.5,
    letterSpacing: layer.letterSpacing || 0,
    opacity: layer.opacity ?? 1,
    textShadow: layer.textShadow,
    tokenKey: layer.tokenKey,
  };

  return {
    ...doc,
    layers: [...doc.layers, newLayer],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Updates attributes of a specific layer by ID.
 */
export function updateTextLayer(
  doc: InvitationLayerDocument,
  layerId: string,
  updates: Partial<InvitationTextLayer>
): InvitationLayerDocument {
  return {
    ...doc,
    layers: doc.layers.map((l) => (l.id === layerId ? { ...l, ...updates } : l)),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Deletes a layer by ID.
 */
export function deleteTextLayer(
  doc: InvitationLayerDocument,
  layerId: string
): InvitationLayerDocument {
  return {
    ...doc,
    layers: doc.layers.filter((l) => l.id !== layerId),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Toggles visibility of a layer by ID.
 */
export function toggleLayerVisibility(
  doc: InvitationLayerDocument,
  layerId: string
): InvitationLayerDocument {
  return {
    ...doc,
    layers: doc.layers.map((l) => (l.id === layerId ? { ...l, visible: !l.visible } : l)),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Reorders layer stack by swapping zIndex.
 */
export function reorderLayers(
  doc: InvitationLayerDocument,
  layerId: string,
  direction: "up" | "down" | "top" | "bottom"
): InvitationLayerDocument {
  const sorted = [...doc.layers].sort((a, b) => a.zIndex - b.zIndex);
  const currentIndex = sorted.findIndex((l) => l.id === layerId);
  if (currentIndex === -1) return doc;

  const currentLayer = sorted[currentIndex];
  if (!currentLayer) return doc;

  if (direction === "up" && currentIndex < sorted.length - 1) {
    const nextLayer = sorted[currentIndex + 1];
    if (nextLayer) {
      const tempZ = currentLayer.zIndex;
      currentLayer.zIndex = nextLayer.zIndex;
      nextLayer.zIndex = tempZ;
    }
  } else if (direction === "down" && currentIndex > 0) {
    const prevLayer = sorted[currentIndex - 1];
    if (prevLayer) {
      const tempZ = currentLayer.zIndex;
      currentLayer.zIndex = prevLayer.zIndex;
      prevLayer.zIndex = tempZ;
    }
  } else if (direction === "top") {
    const maxLayer = sorted[sorted.length - 1];
    if (maxLayer) {
      currentLayer.zIndex = maxLayer.zIndex + 1;
    }
  } else if (direction === "bottom") {
    const minLayer = sorted[0];
    if (minLayer) {
      currentLayer.zIndex = Math.max(1, minLayer.zIndex - 1);
    }
  }

  return {
    ...doc,
    layers: sorted,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Escapes text for XML/SVG text content according to XML 1.0 specification.
 * Replaces &, <, >, ", ', and removes invalid XML characters (e.g. control chars).
 */
export function xmlEscape(input: unknown): string {
  if (input === null || input === undefined) return "";
  const str = String(input);
  // Strip invalid XML 1.0 control characters (preserve 0x09 tab, 0x0A LF, 0x0D CR)
  const clean = str.replace(/[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "");
  return clean
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Escapes string values for XML attribute inclusion.
 */
export function xmlAttrEscape(input: unknown): string {
  return xmlEscape(input);
}

/**
 * Validates and sanitizes colors for SVG attributes.
 * Only allows valid hex (#RGB, #RGBA, #RRGGBB, #RRGGBBAA), rgb/rgba, hsl/hsla, or safe CSS keywords.
 * Any unverified value or injection attempt is rejected and replaced by fallback.
 */
export function sanitizeSvgColor(color: unknown, fallback: string = "#FFFFFF"): string {
  if (typeof color !== "string") return fallback;
  const trimmed = color.trim();
  // Safe hex pattern
  if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  // Safe rgb/rgba/hsl/hsla pattern
  if (/^(?:rgb|rgba|hsl|hsla)\(\s*[\d.%\s,+-]+\s*\)$/i.test(trimmed)) {
    return trimmed;
  }
  // Safe CSS color keywords
  const safeKeywords = ["transparent", "currentcolor", "black", "white", "gold", "silver"];
  if (safeKeywords.includes(trimmed.toLowerCase())) {
    return trimmed.toLowerCase();
  }
  return fallback;
}

/**
 * Validates and sanitizes background image URLs for SVG rendering.
 * Strictly permits only:
 *  - http:// or https:// with valid URL parsing
 *  - data:image/(png|jpeg|jpg|webp|svg+xml);base64,...
 * Disallows javascript:, data:text/html, vbscript:, file:, control characters, or quotes.
 * Returns the sanitized XML-attribute escaped URL, or null if invalid or unsafe.
 */
export function sanitizeSvgImageUrl(url: unknown): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Disallow control characters or newlines
  if (/[\x00-\x1F\x7F]/.test(trimmed)) return null;

  // Data URI check: strictly safe image MIME types with base64 encoding
  if (trimmed.startsWith("data:")) {
    const dataUriPattern = /^data:image\/(?:png|jpeg|jpg|webp|svg\+xml)(?:;charset=utf-8)?;base64,[A-Za-z0-9+/=]+$/i;
    if (dataUriPattern.test(trimmed)) {
      return xmlAttrEscape(trimmed);
    }
    return null;
  }

  // HTTP/HTTPS URL check
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return xmlAttrEscape(parsed.toString());
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Sanitizes font family names for SVG typography.
 * Strips dangerous characters and quotes, leaving only alphanumeric and spaces/hyphens.
 */
export function sanitizeSvgFontFamily(font: unknown): string {
  if (typeof font !== "string") return "sans-serif";
  const cleaned = font.replace(/[^a-zA-Z0-9 \-_]/g, "").trim();
  return cleaned || "sans-serif";
}

/**
 * Sanitizes numeric parameters for SVG dimensions, coordinates, and opacities.
 */
export function sanitizeSvgNumber(num: unknown, fallback: number, min?: number, max?: number): number {
  const n = typeof num === "number" ? num : parseFloat(String(num));
  if (!Number.isFinite(n)) return fallback;
  let clamped = n;
  if (min !== undefined && clamped < min) clamped = min;
  if (max !== undefined && clamped > max) clamped = max;
  return clamped;
}

/**
 * Replaces personalization tokens in text content safely.
 * Uses function replacers to prevent regex special characters ($1, $&, $$) from being evaluated.
 */
export function resolveLayerText(
  content: string,
  tokens?: PersonalizationTokens,
  locale: "ar" | "en" = "ar"
): string {
  if (!content) return "";
  if (!tokens) return content;
  return applyPersonalizationTokens(content, tokens, locale);
}

/**
 * Generates an SVG representation of the invitation document.
 * Tested, deterministic vector export suitable for high-res rendering or client download.
 * Completely hardened against XML injection, invalid URL protocols, and malformed parameters.
 */
export function generateInvitationSvg(
  doc: InvitationLayerDocument,
  options?: {
    previewTokens?: PersonalizationTokens;
    locale?: "ar" | "en";
  }
): string {
  const { canvas, layers } = doc;
  const width = sanitizeSvgNumber(canvas.width, 800, 100, 4000);
  const height = sanitizeSvgNumber(canvas.height, 1130, 100, 6000);
  const locale = options?.locale || "ar";

  const safeBgColor = sanitizeSvgColor(canvas.backgroundColor, "#1B1B1B");

  const visibleSortedLayers = [...layers]
    .filter((l) => l.visible)
    .sort((a, b) => a.zIndex - b.zIndex);

  let bgElement = `<rect width="${width}" height="${height}" fill="${safeBgColor}"/>`;

  if (canvas.backgroundType === "IMAGE_URL" && canvas.backgroundImageUrl) {
    const safeImgUrl = sanitizeSvgImageUrl(canvas.backgroundImageUrl);
    if (safeImgUrl) {
      const overlayOpacity = sanitizeSvgNumber(canvas.overlayOpacity, 0.4, 0, 1);
      bgElement += `
      <image href="${safeImgUrl}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>
      <rect width="${width}" height="${height}" fill="black" fill-opacity="${overlayOpacity}"/>
    `;
    }
  } else if (canvas.backgroundGradient) {
    bgElement = `
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#252322" />
          <stop offset="100%" stop-color="${safeBgColor}" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>
    `;
  }

  const textNodes = visibleSortedLayers
    .map((l) => {
      const resolved = resolveLayerText(l.content, options?.previewTokens, locale);
      const safeX = sanitizeSvgNumber(l.x, 50, 0, 100);
      const safeY = sanitizeSvgNumber(l.y, 50, 0, 100);
      const pixelX = (safeX / 100) * width;
      const pixelY = (safeY / 100) * height;

      let textAnchor = "middle";
      if (l.textAlign === "left") textAnchor = "start";
      if (l.textAlign === "right") textAnchor = "end";

      const dir = l.direction === "ltr" ? "ltr" : l.direction === "rtl" ? "rtl" : "auto";
      const weight = l.fontWeight === "bold" ? "700" : l.fontWeight === "600" ? "600" : l.fontWeight === "medium" ? "500" : "400";
      const safeFont = sanitizeSvgFontFamily(l.fontFamily);
      const safeFontSize = sanitizeSvgNumber(l.fontSize, 16, 6, 200);
      const safeFill = sanitizeSvgColor(l.color, "#FFFFFF");
      const safeOpacity = sanitizeSvgNumber(l.opacity, 1, 0, 1);
      const safeId = xmlAttrEscape(l.id || `layer_${Math.random().toString(36).substring(2, 6)}`);

      // XML escape text content with multi-line tspan support
      const lines = resolved.split(/\r?\n/);
      let contentMarkup = "";
      if (lines.length > 1) {
        const lineHeightPx = safeFontSize * (l.lineHeight || 1.4);
        contentMarkup = lines
          .map((line, idx) => {
            const dy = idx === 0 ? "0" : `${lineHeightPx.toFixed(1)}px`;
            return `<tspan x="${pixelX}" dy="${dy}">${xmlEscape(line)}</tspan>`;
          })
          .join("");
      } else {
        contentMarkup = xmlEscape(resolved);
      }

      return `
    <text
      id="${safeId}"
      x="${pixelX}"
      y="${pixelY}"
      text-anchor="${textAnchor}"
      font-family="${safeFont}, sans-serif"
      font-size="${safeFontSize}px"
      font-weight="${weight}"
      fill="${safeFill}"
      fill-opacity="${safeOpacity}"
      direction="${dir}"
      unicode-bidi="isolate"
      xml:space="preserve"
    >${contentMarkup}</text>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background-color: ${safeBgColor}">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&amp;family=Cairo:wght@400;600;700&amp;family=IBM+Plex+Sans+Arabic:wght@400;600&amp;family=Tajawal:wght@400;500;700&amp;family=Playfair+Display:wght@400;700&amp;family=Inter:wght@400;600&amp;display=swap');
    text { user-select: none; }
  </style>
  ${bgElement}
  ${textNodes}
</svg>`;
}

/**
 * Deterministic Mock AI Artwork Generator
 * Provides local vector artwork simulation without external API calls or credit consumption.
 */
export type MockArtworkStyle =
  | "ARABESQUE_GOLD"
  | "ROYAL_MINIMAL"
  | "DARK_MARBLE"
  | "EMERALD_FLORAL"
  | "GEOMETRIC_LATTICE";

export interface MockArtworkResult {
  id: string;
  nameAr: string;
  nameEn: string;
  style: MockArtworkStyle;
  prompt: string;
  svgDataUri: string;
  isSimulated: true;
  creditCost: 0;
  generatedAt: string;
  descriptionAr: string;
}

const STYLE_METADATA: Record<MockArtworkStyle, { ar: string; en: string; desc: string }> = {
  ARABESQUE_GOLD: {
    ar: "الزخارف العربية والذهب الملكي",
    en: "Arabesque Gold Geometry",
    desc: "نمط هندسي إسلامي ذو 8 أركان مع لمسات ذهبية دقيقة وخلفية داكنة فخمة",
  },
  ROYAL_MINIMAL: {
    ar: "الأسلوب الملكي المصغر",
    en: "Royal Minimalist Crest",
    desc: "إطار ذهبي مزدوج مع شارة ملكية ماسية متوازنة وتدرجات فحمية عميقة",
  },
  DARK_MARBLE: {
    ar: "الرخام الداكن والعروق الذهبية",
    en: "Dark Slate & Gold Veining",
    desc: "محاكاة رخامية أنيقة مع تموجات ذهبية متصلة عاكسة للضوء",
  },
  EMERALD_FLORAL: {
    ar: "الزمرد الملكي والنقوش النباتية",
    en: "Royal Emerald Velvet & Florals",
    desc: "عمق زمردي ملكي مع زخارف نباتية ذهبية ناعمة في الأركان",
  },
  GEOMETRIC_LATTICE: {
    ar: "المشربية الهندسية النحاسية",
    en: "Mashrabiya Brass Lattice",
    desc: "شبكة مشربية تقليدية بتوزيع متوازن يمنح النصوص وضوحاً كاملاً",
  },
};

/**
 * Produces a high-fidelity, deterministic vector artwork SVG base64 data URI
 * based on selected aesthetic preset and descriptive prompt.
 */
export function generateLocalMockArtwork(
  prompt: string,
  style: MockArtworkStyle = "ARABESQUE_GOLD"
): MockArtworkResult {
  const meta = STYLE_METADATA[style] || STYLE_METADATA.ARABESQUE_GOLD;
  const cleanPrompt = prompt ? prompt.trim() : meta.ar;

  let innerSvg = "";

  switch (style) {
    case "ARABESQUE_GOLD":
      innerSvg = `
        <defs>
          <radialGradient id="luxGrad" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stop-color="#241E18" />
            <stop offset="60%" stop-color="#141210" />
            <stop offset="100%" stop-color="#0A0908" />
          </radialGradient>
          <linearGradient id="goldBeam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#D5B490" />
            <stop offset="50%" stop-color="#BC9368" />
            <stop offset="100%" stop-color="#8F6B43" />
          </linearGradient>
        </defs>
        <rect width="800" height="1130" fill="url(#luxGrad)" />
        <!-- Corner Arabesque Brackets -->
        <g stroke="url(#goldBeam)" stroke-width="1.5" fill="none" opacity="0.6">
          <path d="M 40 120 L 40 40 L 120 40 M 55 105 L 55 55 L 105 55" />
          <circle cx="40" cy="40" r="3" fill="#D5B490" />
          <path d="M 760 120 L 760 40 L 680 40 M 745 105 L 745 55 L 695 55" />
          <circle cx="760" cy="40" r="3" fill="#D5B490" />
          <path d="M 40 1010 L 40 1090 L 120 1090 M 55 1025 L 55 1075 L 105 1075" />
          <circle cx="40" cy="1090" r="3" fill="#D5B490" />
          <path d="M 760 1010 L 760 1090 L 680 1090 M 745 1025 L 745 1075 L 695 1075" />
          <circle cx="760" cy="1090" r="3" fill="#D5B490" />
        </g>
        <!-- Center Geometric Octagram Star Rosette -->
        <g transform="translate(400, 520)" stroke="#BC9368" stroke-width="1.2" fill="none" opacity="0.22">
          <circle r="180" />
          <circle r="220" stroke-dasharray="4,6" />
          <polygon points="0,-180 127,-127 180,0 127,127 0,180 -127,127 -180,0 -127,-127" />
          <polygon points="0,-180 127,127 -180,0 127,-127 0,180 -127,-127 180,0 -127,127" stroke-width="0.75" />
          <circle r="60" stroke="#D5B490" stroke-width="1.5" />
          <circle r="12" fill="#BC9368" />
        </g>
        <line x1="250" y1="950" x2="550" y2="950" stroke="#BC9368" stroke-width="1" opacity="0.3" stroke-dasharray="8,4" />
      `;
      break;

    case "ROYAL_MINIMAL":
      innerSvg = `
        <defs>
          <linearGradient id="bgSlate" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#181716" />
            <stop offset="100%" stop-color="#0E0D0D" />
          </linearGradient>
        </defs>
        <rect width="800" height="1130" fill="url(#bgSlate)" />
        <!-- Double Border Frame -->
        <rect x="30" y="30" width="740" height="1070" fill="none" stroke="#BC9368" stroke-width="1.5" opacity="0.7" />
        <rect x="42" y="42" width="716" height="1046" fill="none" stroke="#D5B490" stroke-width="0.8" opacity="0.35" />
        <!-- Minimal Diamond Crest at Top -->
        <g transform="translate(400, 95)" stroke="#D5B490" fill="none" stroke-width="1.5">
          <polygon points="0,-20 20,0 0,20 -20,0" />
          <circle cx="0" cy="0" r="4" fill="#BC9368" />
        </g>
        <!-- Elegant Horizontal Flourish -->
        <line x1="180" y1="95" x2="360" y2="95" stroke="#BC9368" stroke-width="0.8" opacity="0.4" />
        <line x1="440" y1="95" x2="620" y2="95" stroke="#BC9368" stroke-width="0.8" opacity="0.4" />
        <!-- Footer Accent -->
        <g transform="translate(400, 1030)" stroke="#BC9368" fill="none" stroke-width="1" opacity="0.5">
          <line x1="-100" y1="0" x2="100" y2="0" />
          <circle cx="0" cy="0" r="3" fill="#D5B490" />
        </g>
      `;
      break;

    case "DARK_MARBLE":
      innerSvg = `
        <defs>
          <linearGradient id="marbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#141312" />
            <stop offset="50%" stop-color="#1B1A19" />
            <stop offset="100%" stop-color="#0D0C0B" />
          </linearGradient>
        </defs>
        <rect width="800" height="1130" fill="url(#marbleGrad)" />
        <!-- Organic Gold Veins -->
        <g fill="none" opacity="0.32">
          <path d="M 0 180 Q 240 260 380 140 T 800 220" stroke="#C5A070" stroke-width="2.5" />
          <path d="M 30 190 Q 230 280 390 150 T 780 230" stroke="#9B784E" stroke-width="1" opacity="0.6" />
          <path d="M 800 600 Q 560 680 400 850 T 0 980" stroke="#C5A070" stroke-width="3" />
          <path d="M 760 620 Q 540 700 420 860 T 40 1000" stroke="#D5B490" stroke-width="1.2" opacity="0.5" />
          <path d="M 120 0 Q 200 320 280 600 T 340 1130" stroke="#8F6B43" stroke-width="1" opacity="0.4" />
        </g>
        <rect x="25" y="25" width="750" height="1080" fill="none" stroke="#BC9368" stroke-width="1" opacity="0.4" />
      `;
      break;

    case "EMERALD_FLORAL":
      innerSvg = `
        <defs>
          <radialGradient id="emGrad" cx="50%" cy="40%" r="80%">
            <stop offset="0%" stop-color="#0E231B" />
            <stop offset="70%" stop-color="#07130F" />
            <stop offset="100%" stop-color="#030806" />
          </radialGradient>
        </defs>
        <rect width="800" height="1130" fill="url(#emGrad)" />
        <!-- Emerald Arched Frame -->
        <path d="M 60 1060 L 60 250 A 340 340 0 0 1 740 250 L 740 1060 Z" fill="none" stroke="#BC9368" stroke-width="1.5" opacity="0.5" />
        <!-- Floral Palmette Motif in Corners -->
        <g stroke="#D4B37F" stroke-width="1.2" fill="none" opacity="0.45">
          <path d="M 80 80 Q 140 90 160 140 Q 110 160 80 80 Z" />
          <path d="M 720 80 Q 660 90 640 140 Q 690 160 720 80 Z" />
          <path d="M 80 1040 Q 140 1030 160 980 Q 110 960 80 1040 Z" />
          <path d="M 720 1040 Q 660 1030 640 980 Q 690 960 720 1040 Z" />
        </g>
      `;
      break;

    case "GEOMETRIC_LATTICE":
    default:
      innerSvg = `
        <defs>
          <linearGradient id="latGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#14161B" />
            <stop offset="100%" stop-color="#0A0B0E" />
          </linearGradient>
          <pattern id="mashPattern" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 60 30 L 30 60 L 0 30 Z" fill="none" stroke="#BC9368" stroke-width="0.7" opacity="0.22" />
            <circle cx="30" cy="30" r="3" fill="#BC9368" opacity="0.3" />
          </pattern>
        </defs>
        <rect width="800" height="1130" fill="url(#latGrad)" />
        <rect width="800" height="1130" fill="url(#mashPattern)" />
        <!-- Vignette Mask to keep center clear for text readability -->
        <radialGradient id="fadeMask" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14161B" stop-opacity="0.85" />
          <stop offset="70%" stop-color="#14161B" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#14161B" stop-opacity="0" />
        </radialGradient>
        <rect width="800" height="1130" fill="url(#fadeMask)" />
        <rect x="35" y="35" width="730" height="1060" fill="none" stroke="#BC9368" stroke-width="1.2" opacity="0.5" />
      `;
      break;
  }

  const fullSvgMarkup = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1130" width="800" height="1130">
  ${innerSvg}
</svg>`;

  const base64Svg =
    typeof Buffer !== "undefined"
      ? Buffer.from(fullSvgMarkup, "utf-8").toString("base64")
      : typeof btoa !== "undefined"
      ? btoa(unescape(encodeURIComponent(fullSvgMarkup)))
      : "";

  const svgDataUri = `data:image/svg+xml;base64,${base64Svg}`;

  return {
    id: `mock_art_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    nameAr: meta.ar,
    nameEn: meta.en,
    style,
    prompt: cleanPrompt,
    svgDataUri,
    isSimulated: true,
    creditCost: 0,
    generatedAt: new Date().toISOString(),
    descriptionAr: `${meta.desc} (تم التوليد بنظام المحاكاة المحلي الآمن دون استهلاك رصيد).`,
  };
}

// ==========================================
// EXPORT FORMAT CAPABILITIES & GOVERNANCE
// ==========================================

export const EXPORT_FORMATS = ["SVG", "PNG", "JPEG", "PDF", "MP4"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface ExportCapability {
  format: ExportFormat;
  labelAr: string;
  labelEn: string;
  extension: string;
  mimeType: string;
  isAvailable: boolean;
  status: "AVAILABLE" | "UNAVAILABLE_BLOCKED";
  ownerDecisionRef?: "Decision B" | "Decision D";
  reasonAr: string;
  reasonEn: string;
  technicalPrerequisites?: string[];
}

export const EXPORT_CAPABILITIES: Record<ExportFormat, ExportCapability> = {
  SVG: {
    format: "SVG",
    labelAr: "متجه عالي الدقة (SVG)",
    labelEn: "Vector SVG (High Resolution)",
    extension: "svg",
    mimeType: "image/svg+xml",
    isAvailable: true,
    status: "AVAILABLE",
    reasonAr: "منفذ ومفعل بنجاح بدقة متناهية ودون أي اعتماديات خارجية.",
    reasonEn: "Fully implemented and verified without external runtime dependencies.",
  },
  PNG: {
    format: "PNG",
    labelAr: "صورة نقطية فائقة الوضوح (PNG)",
    labelEn: "High-Res Raster Image (PNG)",
    extension: "png",
    mimeType: "image/png",
    isAvailable: true,
    status: "AVAILABLE",
    reasonAr: "متاح ومفعل عبر محرك التصيير النقطي (HTML5 Canvas) عالي الدقة دون أي أعباء تشغيلية خادمة بموجب القرار B1.",
    reasonEn: "Available and rendered via high-resolution client-side HTML5 Canvas without server infrastructure cost per Decision B1.",
  },
  JPEG: {
    format: "JPEG",
    labelAr: "صورة مضغوطة للمشاركة (JPEG)",
    labelEn: "Compressed Sharing Image (JPEG)",
    extension: "jpg",
    mimeType: "image/jpeg",
    isAvailable: true,
    status: "AVAILABLE",
    reasonAr: "متاح ومفعل بصيغة مضغوطة عالية الجودة للمشاركة السريعة عبر تطبيقات المحادثة بموجب القرار B1.",
    reasonEn: "Available and rendered via high-quality compressed JPEG for instant social sharing per Decision B1.",
  },
  PDF: {
    format: "PDF",
    labelAr: "مستند طباعة عالي الدقة (PDF)",
    labelEn: "Print-Ready Document (PDF)",
    extension: "pdf",
    mimeType: "application/pdf",
    isAvailable: true,
    status: "AVAILABLE",
    reasonAr: "متاح ومفعل كمستند طباعة عالي الدقة بقياس متطابق مع التصميم (800x1130) بنظام PDF 1.4 القياسي المباشر.",
    reasonEn: "Available and packaged as a print-ready PDF document matching exact invitation aspect ratio (800x1130) via zero-dependency client-side PDF 1.4 generator.",
  },
  MP4: {
    format: "MP4",
    labelAr: "فيديو متحرك (MP4)",
    labelEn: "Motion Video (MP4)",
    extension: "mp4",
    mimeType: "video/mp4",
    isAvailable: false,
    status: "UNAVAILABLE_BLOCKED",
    ownerDecisionRef: "Decision D",
    reasonAr: "محجوز حالياً ومدرج كـ [BLOCKED / OWNER DECISION REQUIRED]. يتطلب خط إنتاج فيديو Remotion أو FFmpeg بموجب القرار D1/D2 لضمان توافق تشغيل ملفات MP4 عبر كافة الأجهزة.",
    reasonEn: "Held as [BLOCKED / OWNER DECISION REQUIRED]. Requires Remotion/FFmpeg video rendering pipeline per Decision D1/D2 to guarantee genuine playable MP4 across all platforms.",
    technicalPrerequisites: ["Dedicated Remotion Lambda service or serverless FFmpeg container", "Owner authorization to deploy video rendering infrastructure"],
  },
};

/**
 * Packages a raw JPEG byte buffer (or ArrayBuffer/Uint8Array) into a standard,
 * ISO 32000-1 compliant single-page PDF 1.4 document.
 * Zero external dependencies. Preserves exact page dimensions and aspect ratio.
 */
export function buildPdfFromJpeg(
  jpegBytes: Uint8Array | ArrayBuffer,
  width: number = 800,
  height: number = 1130
): Uint8Array {
  const encoder = new TextEncoder();
  const rawBytes = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(jpegBytes);

  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  function addText(str: string) {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    totalLength += bytes.length;
  }

  function addBytes(bytes: Uint8Array) {
    chunks.push(bytes);
    totalLength += bytes.length;
  }

  addText("%PDF-1.4\n");
  const offsets: number[] = [];

  // Obj 1: Catalog
  offsets.push(totalLength);
  addText("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // Obj 2: Pages
  offsets.push(totalLength);
  addText("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  // Obj 3: Page
  offsets.push(totalLength);
  addText(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

  // Obj 4: Image XObject
  offsets.push(totalLength);
  addText(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${rawBytes.length} >>\nstream\n`);
  addBytes(rawBytes);
  addText("\nendstream\nendobj\n");

  // Obj 5: Contents
  offsets.push(totalLength);
  const streamContent = `q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ\n`;
  addText(`5 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}endstream\nendobj\n`);

  // xref table
  const startXref = totalLength;
  addText("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 0; i < offsets.length; i++) {
    addText(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  }
  addText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`);

  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const c of chunks) {
    result.set(c, pos);
    pos += c.length;
  }
  return result;
}

export function validateExportRequest(format: string): {
  allowed: boolean;
  format: ExportFormat;
  capability: ExportCapability;
  error?: string;
} {
  const normalized = (format || "").trim().toUpperCase() as ExportFormat;
  const capability = EXPORT_CAPABILITIES[normalized];
  if (!capability) {
    return {
      allowed: false,
      format: "SVG",
      capability: EXPORT_CAPABILITIES.SVG,
      error: `UNKNOWN_EXPORT_FORMAT: Format '${format}' is not recognized. Supported format keys: ${EXPORT_FORMATS.join(", ")}`,
    };
  }

  if (!capability.isAvailable) {
    return {
      allowed: false,
      format: normalized,
      capability,
      error: `UNSUPPORTED_EXPORT_FORMAT: Format '${normalized}' is currently unavailable. Status: ${capability.status} (${capability.ownerDecisionRef || "Decision Required"}). ${capability.reasonEn}`,
    };
  }

  return {
    allowed: true,
    format: normalized,
    capability,
  };
}

// ==========================================
// STUDIO PLAN CAPABILITIES (WITHOUT BILLING ACTIVATION)
// ==========================================

export interface StudioPlanCapabilities {
  canUsePremiumTemplates: boolean;
  canUseCustomBranding: boolean;
  canUseCustomFonts: boolean;
  aiCreditsBalance: number;
}

function extractBooleanEntitlement(val: any, fallback: boolean = true): boolean {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "boolean") return val;
  if (typeof val === "object" && typeof val.value === "boolean") return val.value;
  if (typeof val === "number") return val > 0;
  return Boolean(val);
}

export function getStudioPlanCapabilities(
  planEntitlements?: Record<string, any>,
  aiCredits: number = 0
): StudioPlanCapabilities {
  return {
    canUsePremiumTemplates: extractBooleanEntitlement(planEntitlements?.PREMIUM_TEMPLATES, true),
    canUseCustomBranding: extractBooleanEntitlement(planEntitlements?.CUSTOM_BRANDING, true),
    canUseCustomFonts: true, // Universal typography tajawal, amiri, cairo, etc.
    aiCreditsBalance: aiCredits,
  };
}
