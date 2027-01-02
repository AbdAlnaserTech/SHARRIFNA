/**
 * Eid Wonderland (anime-eid-lanterns v2) — Data Model, Digital Eidiya,
 * Greeting Card Canvas Renderer (1080x1920 & 1080x1080 PNG), and Mini-Game.
 *
 * Pure deterministic layout & canvas rendering, no Unicode emojis, no monetary transfers or fake balances.
 */

export const EID_PALETTE = {
  deepViolet: "#27174B",
  turquoise: "#14A8A2",
  orange: "#F58C42",
  lanternGold: "#F4C457",
  cream: "#FFF1D6",
  royalBlue: "#172B59",
  walnut: "#4A2E1B",
} as const;

export type EidUsageMode = "greeting_only" | "eid_party" | "eid_with_eidiya";

export type EidOccasionKind =
  | "eid_fitr"
  | "eid_adha"
  | "family_greeting"
  | "kids_eid"
  | "family_gathering"
  | "custom";

export const EID_OCCASION_LABELS: Array<{
  key: EidOccasionKind;
  ar: string;
  en: string;
}> = [
  { key: "eid_fitr", ar: "عيد الفطر السعيد", en: "Eid Al-Fitr" },
  { key: "eid_adha", ar: "عيد الأضحى المبارك", en: "Eid Al-Adha" },
  { key: "family_greeting", ar: "معايدة عائلية", en: "Family Greeting" },
  { key: "kids_eid", ar: "حفل أطفال العيد", en: "Kids Eid Party" },
  { key: "family_gathering", ar: "لقاء عائلي", en: "Family Gathering" },
  { key: "custom", ar: "مناسبة مخصصة", en: "Custom Occasion" },
];

export type EidStationId =
  | "lantern"
  | "majlis"
  | "sweets"
  | "gifts"
  | "family_house"
  | "square";

export interface EidNeighborhoodStation {
  id: EidStationId;
  labelAr: string;
  labelEn: string;
  subtitleAr: string;
  subtitleEn: string;
  xPct: number;
  yPct: number;
  color: string;
  targetSectionId: string;
}

export const NEIGHBORHOOD_STATIONS: EidNeighborhoodStation[] = [
  {
    id: "lantern",
    labelAr: "الفانوس",
    labelEn: "Lantern",
    subtitleAr: "افتتاح الحارة",
    subtitleEn: "Opening",
    xPct: 50,
    yPct: 19,
    color: EID_PALETTE.turquoise,
    targetSectionId: "ew-opening-replay",
  },
  {
    id: "majlis",
    labelAr: "المجلس",
    labelEn: "Majlis",
    subtitleAr: "تفاصيل المناسبة",
    subtitleEn: "Event Details",
    xPct: 28,
    yPct: 44,
    color: EID_PALETTE.lanternGold,
    targetSectionId: "ew-majlis",
  },
  {
    id: "sweets",
    labelAr: "متجر الحلويات",
    labelEn: "Sweets Shop",
    subtitleAr: "برنامج العيد",
    subtitleEn: "Program",
    xPct: 74,
    yPct: 47,
    color: EID_PALETTE.orange,
    targetSectionId: "ew-program",
  },
  {
    id: "gifts",
    labelAr: "ركن الهدايا",
    labelEn: "Gift Corner",
    subtitleAr: "العيدية الرقمية",
    subtitleEn: "Digital Eidiya",
    xPct: 26,
    yPct: 72,
    color: EID_PALETTE.turquoise,
    targetSectionId: "ew-eidiya",
  },
  {
    id: "family_house",
    labelAr: "بيت العائلة",
    labelEn: "Family House",
    subtitleAr: "الموقع وتأكيد الحضور",
    subtitleEn: "Map & RSVP",
    xPct: 72,
    yPct: 74,
    color: EID_PALETTE.lanternGold,
    targetSectionId: "ew-rsvp",
  },
  {
    id: "square",
    labelAr: "الساحة",
    labelEn: "Square",
    subtitleAr: "المشهد الختامي",
    subtitleEn: "Grand Finale",
    xPct: 50,
    yPct: 89,
    color: EID_PALETTE.orange,
    targetSectionId: "ew-finale",
  },
];

export type EidiyahSurpriseKind =
  | "greeting_card"
  | "written_note"
  | "family_photo"
  | "symbolic_voucher"
  | "family_challenge"
  | "voice_message";

export type EidEnvelopeColor = "turquoise" | "orange" | "purple" | "cream" | "gold";

export interface EidiyahEnvelopeMeta {
  key: EidEnvelopeColor;
  labelAr: string;
  labelEn: string;
  fill: string;
  border: string;
  text: string;
}

export const EID_ENVELOPE_COLORS: EidiyahEnvelopeMeta[] = [
  { key: "turquoise", labelAr: "فيروزي", labelEn: "Turquoise", fill: "#14A8A2", border: "#F4C457", text: "#FFF1D6" },
  { key: "orange", labelAr: "برتقالي دافئ", labelEn: "Warm Orange", fill: "#F58C42", border: "#FFF1D6", text: "#27174B" },
  { key: "purple", labelAr: "بنفسجي ملكي", labelEn: "Royal Violet", fill: "#5B3B8C", border: "#F4C457", text: "#FFF1D6" },
  { key: "cream", labelAr: "عاجي مطرّز", labelEn: "Embossed Cream", fill: "#FFF1D6", border: "#C49A45", text: "#27174B" },
  { key: "gold", labelAr: "ذهبي الفانوس", labelEn: "Lantern Gold", fill: "#F4C457", border: "#5C3D12", text: "#27174B" },
];

export interface EidiyahSurprise {
  id: string;
  kind: EidiyahSurpriseKind;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  photoUrl?: string | null;
  audioNoteLabel?: string;
}

export interface EidiyahConfig {
  mode: "general" | "per_guest";
  generalSurprise: EidiyahSurprise;
  /** Keyed strictly by normalized guest identity token / name; never exposed to other guests */
  perGuestMap: Record<string, EidiyahSurprise>;
}

export const DEFAULT_EIDIYAH_CONFIG: EidiyahConfig = {
  mode: "general",
  generalSurprise: {
    id: "eidiyah_general",
    kind: "greeting_card",
    titleAr: "عيدية محبة وتذكار رقمي",
    titleEn: "A Keepsake Eid Greeting",
    bodyAr: "عيدكم مبارك وعساكم من عواده — هذه العيدية تذكار رقمي رمزي مليء بالدعاء والبهجة لكم ولأحبائكم.",
    bodyEn: "Eid Mubarak! This digital Eidiya is a symbolic keepsake filled with warm blessings for you and your family.",
  },
  perGuestMap: {},
};

export function normalizeGuestKey(guestName?: string | null): string {
  return (guestName || "guest").trim().toLowerCase().replace(/\s+/g, "_").slice(0, 64) || "guest";
}

/**
 * Strictly returns ONLY the active guest's assigned Eidiyah surprise.
 * Other guests' personalized surprises are never returned or leaked to the browser view.
 */
export function resolveActiveGuestEidiyah(
  config: EidiyahConfig,
  guestKey?: string | null
): EidiyahSurprise {
  if (config.mode === "per_guest" && guestKey) {
    const normalized = normalizeGuestKey(guestKey);
    const assigned = config.perGuestMap[normalized];
    if (assigned) return assigned;
  }
  return config.generalSurprise;
}

export function sanitizeEidText(input: string, maxLen = 180): string {
  return String(input || "")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLen);
}

export interface HiddenSweetSpot {
  id: string;
  labelAr: string;
  labelEn: string;
  xPct: number;
  yPct: number;
  color: string;
  shape: "candy" | "star" | "maamoul" | "crescent" | "diamond";
}

export const HIDDEN_SWEETS: HiddenSweetSpot[] = [
  { id: "sweet_gate", labelAr: "حلاوة البوابة", labelEn: "Gate Sweet", xPct: 16, yPct: 31, color: "#F58C42", shape: "candy" },
  { id: "sweet_roshan", labelAr: "نجمة الروشان", labelEn: "Roshan Star", xPct: 83, yPct: 24, color: "#F4C457", shape: "star" },
  { id: "sweet_majlis", labelAr: "معمول المجلس", labelEn: "Majlis Maamoul", xPct: 43, yPct: 58, color: "#FFF1D6", shape: "maamoul" },
  { id: "sweet_alley", labelAr: "هلال السكر", labelEn: "Sugar Crescent", xPct: 62, yPct: 63, color: "#14A8A2", shape: "crescent" },
  { id: "sweet_lantern", labelAr: "لؤلؤة الفانوس", labelEn: "Lantern Jewel", xPct: 36, yPct: 81, color: "#F4C457", shape: "diamond" },
];

export type EidCardDesignKey = "lanterns" | "roshan" | "crescent" | "bunting";

export const EID_CARD_DESIGNS: Array<{
  key: EidCardDesignKey;
  ar: string;
  en: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
}> = [
  { key: "lanterns", ar: "فوانيس الحارة", en: "Alley Lanterns", bgTop: "#172B59", bgBottom: "#27174B", accent: "#14A8A2" },
  { key: "roshan", ar: "الرواشين الحجازية", en: "Hejazi Roshan", bgTop: "#3B241A", bgBottom: "#1E1428", accent: "#F4C457" },
  { key: "crescent", ar: "هلال العيد", en: "Eid Crescent", bgTop: "#101E42", bgBottom: "#241345", accent: "#F4C457" },
  { key: "bunting", ar: "زينة العيد الملونة", en: "Festive Bunting", bgTop: "#115055", bgBottom: "#27174B", accent: "#F58C42" },
];

export interface EidGreetingCardInput {
  design: EidCardDesignKey;
  format: "story" | "square"; // 1080x1920 or 1080x1080
  accentHex: string;
  senderName: string;
  recipientName: string;
  greetingText: string;
  showGuideMotif: boolean;
  showOrnaments: boolean;
  isBonusGameCard?: boolean;
  isAr: boolean;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0]!;
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i]!;
    }
  }
  lines.push(current);
  return lines;
}

function drawHangingLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = "#F4C457";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y);
  ctx.stroke();

  // Glow halo
  const grad = ctx.createRadialGradient(x, y + size * 0.6, size * 0.1, x, y + size * 0.6, size * 1.4);
  grad.addColorStop(0, "rgba(244, 196, 87, 0.55)");
  grad.addColorStop(1, "rgba(244, 196, 87, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y + size * 0.6, size * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Lantern dome & body
  ctx.fillStyle = "#F4C457";
  ctx.beginPath();
  ctx.arc(x, y + size * 0.18, size * 0.28, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = "#F4C457";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - size * 0.28, y + size * 0.18, size * 0.56, size * 0.72, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFF1D6";
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.arc(x, y + size * 0.54, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders a crisp high-resolution PNG greeting card (1080x1920 or 1080x1080).
 * Never embeds private invitation URLs, tokens, or sensitive guest data.
 */
export function renderEidGreetingCardCanvas(
  canvas: HTMLCanvasElement,
  input: EidGreetingCardInput
): void {
  const width = 1080;
  const height = input.format === "story" ? 1920 : 1080;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const spec = EID_CARD_DESIGNS.find((d) => d.key === input.design) || EID_CARD_DESIGNS[0]!;
  const safeAccent = /^#[0-9A-Fa-f]{6}$/.test(input.accentHex) ? input.accentHex : spec.accent;

  // Gradient night sky
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, spec.bgTop);
  bg.addColorStop(1, spec.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle Hejazi geometric border
  if (input.showOrnaments) {
    ctx.strokeStyle = "#F4C457";
    ctx.lineWidth = 5;
    ctx.strokeRect(42, 42, width - 84, height - 84);
    ctx.strokeStyle = safeAccent;
    ctx.lineWidth = 2;
    ctx.strokeRect(62, 62, width - 124, height - 124);

    // Deterministic stars
    ctx.fillStyle = "rgba(255, 241, 214, 0.72)";
    for (let i = 0; i < 24; i++) {
      const sx = 95 + ((i * 193) % (width - 190));
      const sy = 110 + ((i * 127) % Math.floor(height * 0.42));
      const sr = (i % 3) + 2;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Design-specific top motif
  if (input.design === "lanterns") {
    drawHangingLantern(ctx, 210, 150, 74, "#14A8A2");
    drawHangingLantern(ctx, 540, 110, 92, safeAccent);
    drawHangingLantern(ctx, 870, 165, 72, "#F58C42");
  } else if (input.design === "crescent") {
    ctx.save();
    ctx.fillStyle = "#F4C457";
    ctx.beginPath();
    ctx.arc(540, input.format === "story" ? 310 : 210, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.bgTop;
    ctx.beginPath();
    ctx.arc(582, input.format === "story" ? 286 : 186, 98, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (input.design === "bunting") {
    const flagColors = ["#14A8A2", "#F58C42", "#F4C457", "#FFF1D6", "#7E57C2"];
    ctx.strokeStyle = "#F4C457";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(62, 160);
    ctx.quadraticCurveTo(540, 290, 1018, 160);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const fx = 62 + t * 956;
      const fy = (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 290 + t * t * 160;
      ctx.fillStyle = flagColors[i % flagColors.length]!;
      ctx.beginPath();
      ctx.moveTo(fx - 34, fy);
      ctx.lineTo(fx + 34, fy);
      ctx.lineTo(fx, fy + 82);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Hejazi Roshan lattice arch header
    ctx.save();
    ctx.strokeStyle = "#F4C457";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(540, input.format === "story" ? 380 : 260, 190, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = safeAccent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(540, input.format === "story" ? 380 : 260, 160, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Optional stylized character medallion (clean vector, zero Distortion)
  const centerCardY = input.format === "story" ? 960 : 590;
  ctx.fillStyle = "rgba(255, 241, 214, 0.96)";
  ctx.strokeStyle = "#F4C457";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(110, centerCardY - 290, width - 220, 580, 42);
  ctx.fill();
  ctx.stroke();

  if (input.showGuideMotif) {
    ctx.save();
    ctx.fillStyle = safeAccent;
    ctx.beginPath();
    ctx.arc(540, centerCardY - 290, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#F4C457";
    ctx.lineWidth = 4;
    ctx.stroke();
    // Minimal lantern emblem inside badge
    ctx.fillStyle = "#FFF1D6";
    ctx.beginPath();
    ctx.roundRect(524, centerCardY - 310, 32, 42, 8);
    ctx.fill();
    ctx.restore();
  }

  ctx.direction = input.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  // Header badge text
  ctx.fillStyle = "#27174B";
  ctx.font = `700 32px "Tajawal", sans-serif`;
  ctx.fillText(
    input.isBonusGameCard
      ? input.isAr
        ? "مكافأة مغامرة حلاوة العيد"
        : "Eid Sweet Hunt Reward"
      : input.isAr
      ? "عيدكم مبارك"
      : "Eid Mubarak",
    540,
    centerCardY - 175
  );

  // Recipient name
  const safeRecipient = sanitizeEidText(input.recipientName || (input.isAr ? "أحبتنا الكرام" : "Dear Loved Ones"), 50);
  ctx.fillStyle = safeAccent;
  ctx.font = `700 54px "Amiri", "Tajawal", serif`;
  ctx.fillText(
    input.isAr ? `إلى ${safeRecipient}` : `To ${safeRecipient}`,
    540,
    centerCardY - 95
  );

  // Greeting body wrapped cleanly
  const safeBody = sanitizeEidText(
    input.greetingText ||
      (input.isAr
        ? "تقبل الله منا ومنكم صالح الأعمال، وكل عام وأنتم بخير وسعادة."
        : "Wishing you peace, joy, and warm family moments this Eid."),
    180
  );
  ctx.fillStyle = "#27174B";
  ctx.font = `600 36px "Tajawal", sans-serif`;
  const lines = wrapLines(ctx, safeBody, width - 320).slice(0, 4);
  lines.forEach((line, idx) => {
    ctx.fillText(line, 540, centerCardY - 10 + idx * 54);
  });

  // Sender signature
  const safeSender = sanitizeEidText(input.senderName || (input.isAr ? "من القلب" : "With Love"), 50);
  ctx.fillStyle = "#4A2E1B";
  ctx.font = `700 34px "Amiri", "Tajawal", serif`;
  ctx.fillText(
    input.isAr ? `مع أطيب التحيات · ${safeSender}` : `With warm wishes · ${safeSender}`,
    540,
    centerCardY + 235
  );

  // Footer keepsake note (NO private URLs or tokens)
  ctx.fillStyle = "rgba(255, 241, 214, 0.78)";
  ctx.font = `600 24px "Tajawal", sans-serif`;
  ctx.fillText(
    input.isAr ? "فرحة العيد · تذكار رقمي" : "Eid Wonderland · Digital Keepsake",
    540,
    height - 92
  );
}
