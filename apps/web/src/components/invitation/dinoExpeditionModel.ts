export const DINO_PALETTE = {
  sandstone: "#D6B38A",
  rockBrown: "#654332",
  expeditionGreen: "#47543B",
  fossilIvory: "#F1E6CF",
  adventureOrange: "#D76A32",
  charcoal: "#242822",
  sandLight: "#E7CFAF",
  sandDark: "#B58D60",
  canvasOlive: "#5E6B4F",
} as const;

export const DINO_MEDIA = {
  gate: "/images/templates/dino-expedition/01-expedition-gate.webp",
  museum: "/images/templates/dino-expedition/02-dinosaur-museum.webp",
  excavation: "/images/templates/dino-expedition/03-excavation.webp",
  fossil: "/images/templates/dino-expedition/04-fossil.webp",
  fieldCamp: "/images/templates/dino-expedition/05-field-camp.webp",
  celebration: "/images/templates/dino-expedition/06-celebration.webp",
  discoveryKit: "/images/templates/dino-expedition/07-discovery-kit.webp",
  sunset: "/images/templates/dino-expedition/08-sunset.webp",
  video: "/images/templates/dino-expedition/intro.mp4",
} as const;

export type DinoMediaSlot = Exclude<keyof typeof DINO_MEDIA, "video">;

export type DinoStationKey =
  | "camp"
  | "leader"
  | "excavation"
  | "lab"
  | "details"
  | "location"
  | "rsvp"
  | "museum";

export interface DinoStationSpec {
  key: DinoStationKey;
  index: number;
  labelAr: string;
  labelEn: string;
}

export const EXPEDITION_STATIONS: ReadonlyArray<DinoStationSpec> = [
  { key: "camp", index: 1, labelAr: "معسكر المستكشفين", labelEn: "Base Camp" },
  { key: "leader", index: 2, labelAr: "قائد البعثة", labelEn: "Expedition Leader" },
  { key: "excavation", index: 3, labelAr: "منطقة التنقيب", labelEn: "Excavation Site" },
  { key: "lab", index: 4, labelAr: "مختبر تركيب الهياكل", labelEn: "Skeleton Lab" },
  { key: "details", index: 5, labelAr: "معلومات المناسبة", labelEn: "Mission Details" },
  { key: "location", index: 6, labelAr: "موقع المعسكر", labelEn: "Camp Location" },
  { key: "rsvp", index: 7, labelAr: "الانضمام إلى البعثة", labelEn: "Join Expedition" },
  { key: "museum", index: 8, labelAr: "متحف الاكتشافات", labelEn: "Discovery Museum" },
];

export type FossilPieceId =
  | "skull"
  | "neck"
  | "ribcage"
  | "forelimbs"
  | "hindlimbs"
  | "tail";

export type DinoDifficulty = "easy" | "medium" | "hard";

export interface FossilPieceSpec {
  id: FossilPieceId;
  nameAr: string;
  nameEn: string;
  factAr: string;
  factEn: string;
  pitX: number;
  pitY: number;
  pitW: number;
  pitH: number;
  targetX: number;
  targetY: number;
}

export const FOSSIL_PIECES: ReadonlyArray<FossilPieceSpec> = [
  {
    id: "skull",
    nameAr: "الجمجمة",
    nameEn: "Skull",
    factAr: "تميّزت جمجمة الصربوديات بوزن خفيف نسبياً وفتحات واسعة تساعد على توازن الرقبة الطويلة.",
    factEn: "Sauropod skulls were relatively lightweight with wide openings to balance their long necks.",
    pitX: 12,
    pitY: 16,
    pitW: 24,
    pitH: 26,
    targetX: 92,
    targetY: 54,
  },
  {
    id: "neck",
    nameAr: "الرقبة",
    nameEn: "Neck",
    factAr: "تتكون الرقبة من فقرات مجوّفة ومرتبطة بأربطة قوية أتاحت الوصول إلى أوراق الأشجار العالية.",
    factEn: "Hollow cervical vertebrae linked by strong ligaments allowed sauropods to reach high foliage.",
    pitX: 40,
    pitY: 12,
    pitW: 24,
    pitH: 28,
    targetX: 148,
    targetY: 112,
  },
  {
    id: "ribcage",
    nameAr: "القفص الصدري",
    nameEn: "Ribcage",
    factAr: "يحمي القفص الصدري الأعضاء الداخلية الضخمة ويمنح جسم الديناصور بنيته القوية والمتوازنة.",
    factEn: "The broad ribcage protected vital organs and anchored the powerful posture of the animal.",
    pitX: 68,
    pitY: 18,
    pitW: 24,
    pitH: 28,
    targetX: 256,
    targetY: 142,
  },
  {
    id: "forelimbs",
    nameAr: "الأطراف الأمامية",
    nameEn: "Forelimbs",
    factAr: "تشبه عظام الأطراف الأمامية الأعمدة السميكة لتوزيع الوزن الهائل بالتساوي على الأرض.",
    factEn: "Column-like forelimbs distributed immense body weight evenly across soft ground.",
    pitX: 14,
    pitY: 58,
    pitW: 24,
    pitH: 28,
    targetX: 212,
    targetY: 222,
  },
  {
    id: "hindlimbs",
    nameAr: "الأطراف الخلفية",
    nameEn: "Hindlimbs",
    factAr: "تعمل الأطراف الخلفية بالتكامل مع الحوض لحمل ثقل الجسم ودفع الخطوات الثابتة.",
    factEn: "Sturdy hindlimbs joined to a broad pelvis supported rear weight and steady locomotion.",
    pitX: 42,
    pitY: 60,
    pitW: 24,
    pitH: 28,
    targetX: 300,
    targetY: 220,
  },
  {
    id: "tail",
    nameAr: "الذيل",
    nameEn: "Tail",
    factAr: "يعمل الذيل الطويل كثقل موازن للرقبة أثناء الحركة والمشي عبر السهول القديمة.",
    factEn: "The long tail acted as a counterweight to the extended neck while walking.",
    pitX: 70,
    pitY: 58,
    pitW: 22,
    pitH: 26,
    targetX: 394,
    targetY: 158,
  },
];

export const EDUCATIONAL_DISCLAIMER_AR =
  "ملاحظة علمية: هذا الرسم التوضيحي يمثل هيكلاً تعليمياً عاماً لديناصور نباتي طويل العنق (صربودي)، ولا يُنسب إلى اكتشاف أحفوري سعودي محدد بدون مصدر علمي موثق.";

export const EDUCATIONAL_DISCLAIMER_EN =
  "Scientific note: This diagram is a general educational reconstruction of a long-necked herbivorous sauropod and is not attributed to a specific Saudi fossil find without peer-reviewed citation.";

export function getRevealThreshold(difficulty: DinoDifficulty): number {
  if (difficulty === "easy") return 0.35;
  if (difficulty === "hard") return 0.62;
  return 0.48;
}

export function getSnapTolerance(difficulty: DinoDifficulty): number {
  if (difficulty === "easy") return 64;
  if (difficulty === "hard") return 34;
  return 48;
}

export function computeRevealFraction(clearedCells: number, totalCells: number): number {
  if (totalCells <= 0) return 0;
  return Math.min(1, Math.max(0, clearedCells / totalCells));
}

export function isFossilReadyToCollect(
  revealFraction: number,
  difficulty: DinoDifficulty,
): boolean {
  return revealFraction >= getRevealThreshold(difficulty);
}

export function isWithinSnapTolerance(
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  difficulty: DinoDifficulty,
): boolean {
  const dx = x - targetX;
  const dy = y - targetY;
  return Math.hypot(dx, dy) <= getSnapTolerance(difficulty);
}

/**
 * Extensible placeholder schema for future expedition physical merchandise.
 * Intentionally excludes prices, SKUs, carts, or fake checkout state.
 */
export interface FutureDinoKitItem {
  id: string;
  key:
    | "excavation-box"
    | "explorer-hat"
    | "magnifier"
    | "brush"
    | "paleontologist-card"
    | "dino-models"
    | "custom-favors";
  titleAr: string;
  titleEn: string;
  availability: "planned";
  customizableFields: readonly string[];
}

export const FUTURE_DINO_KIT_ITEMS: ReadonlyArray<FutureDinoKitItem> = [
  {
    id: "kit-excavation-box",
    key: "excavation-box",
    titleAr: "صندوق التنقيب",
    titleEn: "Excavation Fossil Box",
    availability: "planned",
    customizableFields: ["leaderName", "expeditionName"],
  },
  {
    id: "kit-explorer-hat",
    key: "explorer-hat",
    titleAr: "قبعة المستكشف",
    titleEn: "Explorer Field Hat",
    availability: "planned",
    customizableFields: ["leaderName", "accentColor"],
  },
  {
    id: "kit-magnifier",
    key: "magnifier",
    titleAr: "عدسة مكبرة",
    titleEn: "Brass Magnifying Glass",
    availability: "planned",
    customizableFields: ["expeditionName"],
  },
  {
    id: "kit-brush",
    key: "brush",
    titleAr: "فرشاة التنقيب",
    titleEn: "Wooden Excavation Brush",
    availability: "planned",
    customizableFields: ["leaderName"],
  },
  {
    id: "kit-card",
    key: "paleontologist-card",
    titleAr: "بطاقة عالم الأحافير",
    titleEn: "Printed Paleontologist Card",
    availability: "planned",
    customizableFields: ["guestName", "expeditionName", "discoveredCount"],
  },
  {
    id: "kit-models",
    key: "dino-models",
    titleAr: "مجسمات ديناصورات تعليمية",
    titleEn: "Educational Dinosaur Figures",
    availability: "planned",
    customizableFields: ["expeditionName"],
  },
  {
    id: "kit-favors",
    key: "custom-favors",
    titleAr: "توزيعات مخصصة باسم الطفل",
    titleEn: "Custom Name Party Favors",
    availability: "planned",
    customizableFields: ["leaderName", "eventDate"],
  },
];

export interface DinoProgressState {
  collectedIds: FossilPieceId[];
  placedIds: FossilPieceId[];
  museumName: string;
}

export const EMPTY_DINO_PROGRESS: DinoProgressState = {
  collectedIds: [],
  placedIds: [],
  museumName: "",
};

const VALID_PIECE_SET = new Set<string>(FOSSIL_PIECES.map((piece) => piece.id));

export function loadDinoProgress(storageKey: string): DinoProgressState {
  if (typeof window === "undefined") return { ...EMPTY_DINO_PROGRESS };
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { ...EMPTY_DINO_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<DinoProgressState>;
    const collectedIds = Array.isArray(parsed.collectedIds)
      ? parsed.collectedIds.filter((id): id is FossilPieceId => VALID_PIECE_SET.has(id))
      : [];
    const placedIds = Array.isArray(parsed.placedIds)
      ? parsed.placedIds.filter((id): id is FossilPieceId => VALID_PIECE_SET.has(id))
      : [];
    return {
      collectedIds: Array.from(new Set(collectedIds)),
      placedIds: Array.from(new Set(placedIds)),
      museumName: sanitizeDinoText(parsed.museumName, 48),
    };
  } catch {
    return { ...EMPTY_DINO_PROGRESS };
  }
}

export function saveDinoProgress(storageKey: string, state: DinoProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        collectedIds: Array.from(new Set(state.collectedIds)),
        placedIds: Array.from(new Set(state.placedIds)),
        museumName: sanitizeDinoText(state.museumName, 48),
      }),
    );
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function sanitizeDinoText(raw: string | null | undefined, maxLength = 80): string {
  if (!raw) return "";
  return String(raw)
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface FieldCountdownSnapshot {
  valid: boolean;
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function formatFieldCountdown(
  targetIso: string | Date | null | undefined,
  nowMs: number,
): FieldCountdownSnapshot {
  if (!targetIso) {
    return { valid: false, expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return { valid: false, expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { valid: true, expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    valid: true,
    expired: false,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export interface ExplorerCardPayload {
  guestName?: string;
  expeditionName: string;
  leaderName: string;
  discoveredCount: number;
  skeletonComplete: boolean;
  dateLabel: string;
  locale: "ar" | "en";
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderExplorerCardCanvasPng(payload: ExplorerCardPayload): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isAr = payload.locale === "ar";
  const safeExpedition =
    sanitizeDinoText(payload.expeditionName, 54) ||
    (isAr ? "بعثة الديناصورات" : "Dino Expedition");
  const safeLeader = sanitizeDinoText(payload.leaderName, 40) || (isAr ? "قائد البعثة" : "Leader");
  const safeGuest =
    sanitizeDinoText(payload.guestName, 44) ||
    (isAr ? "مستكشف ضيف" : "Guest Explorer");

  // Textured ivory card backdrop
  ctx.fillStyle = DINO_PALETTE.fossilIvory;
  ctx.fillRect(0, 0, 1200, 760);

  // Subtle topographic contours
  ctx.strokeStyle = "rgba(101, 67, 50, 0.08)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(220 + i * 24, 180 + i * 16, 180 + i * 55, 90 + i * 32, -0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer charcoal & green border
  ctx.strokeStyle = DINO_PALETTE.expeditionGreen;
  ctx.lineWidth = 10;
  drawRoundRect(ctx, 32, 32, 1136, 696, 26);
  ctx.stroke();

  ctx.strokeStyle = DINO_PALETTE.rockBrown;
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 50, 50, 1100, 660, 20);
  ctx.stroke();

  // Top header ribbon
  ctx.fillStyle = DINO_PALETTE.expeditionGreen;
  drawRoundRect(ctx, 84, 84, 1032, 86, 14);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = DINO_PALETTE.fossilIvory;
  ctx.font = "800 32px sans-serif";
  ctx.fillText(
    isAr ? "بطاقة عالم الأحافير المعتمد" : "OFFICIAL PALEONTOLOGIST CARD",
    600,
    139,
  );

  // Fields
  ctx.fillStyle = DINO_PALETTE.rockBrown;
  ctx.font = "700 26px sans-serif";
  ctx.fillText(safeExpedition, 600, 224);

  ctx.fillStyle = DINO_PALETTE.charcoal;
  ctx.font = "800 50px sans-serif";
  ctx.fillText(safeGuest, 600, 302);

  ctx.strokeStyle = DINO_PALETTE.sandDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(280, 326);
  ctx.lineTo(920, 326);
  ctx.stroke();

  // Stats boxes
  ctx.fillStyle = "#FFFFFF";
  drawRoundRect(ctx, 110, 372, 460, 140, 16);
  ctx.fill();
  ctx.strokeStyle = DINO_PALETTE.sandDark;
  ctx.stroke();

  ctx.fillStyle = DINO_PALETTE.adventureOrange;
  ctx.font = "900 44px sans-serif";
  ctx.fillText(`${payload.discoveredCount} / ${FOSSIL_PIECES.length}`, 340, 438);
  ctx.fillStyle = DINO_PALETTE.rockBrown;
  ctx.font = "700 22px sans-serif";
  ctx.fillText(isAr ? "الأحافير المكتشفة فعلياً" : "Fossils Excavated", 340, 482);

  ctx.fillStyle = "#FFFFFF";
  drawRoundRect(ctx, 630, 372, 460, 140, 16);
  ctx.fill();
  ctx.strokeStyle = DINO_PALETTE.sandDark;
  ctx.stroke();

  ctx.fillStyle = payload.skeletonComplete ? DINO_PALETTE.expeditionGreen : DINO_PALETTE.sandDark;
  ctx.font = "800 28px sans-serif";
  ctx.fillText(
    payload.skeletonComplete
      ? isAr
        ? "الهيكل مكتمل"
        : "Skeleton Complete"
      : isAr
        ? "قيد التجميع"
        : "In Progress",
    860,
    438,
  );
  ctx.fillStyle = DINO_PALETTE.rockBrown;
  ctx.font = "700 22px sans-serif";
  ctx.fillText(
    isAr ? `قائد البعثة: ${safeLeader}` : `Leader: ${safeLeader}`,
    860,
    482,
  );

  // Completed sauropod silhouette badge ONLY when skeleton is actually complete
  if (payload.skeletonComplete) {
    ctx.strokeStyle = DINO_PALETTE.expeditionGreen;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(490, 610);
    ctx.quadraticCurveTo(540, 560, 580, 582);
    ctx.quadraticCurveTo(630, 595, 680, 540);
    ctx.lineTo(705, 535);
    ctx.stroke();
    ctx.fillStyle = DINO_PALETTE.expeditionGreen;
    ctx.font = "700 18px sans-serif";
    ctx.fillText(isAr ? "تم توثيق الهيكل في المختبر" : "Skeleton verified in lab", 600, 646);
  }

  // Stamp seal
  ctx.fillStyle = DINO_PALETTE.adventureOrange;
  ctx.beginPath();
  ctx.arc(1020, 615, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = DINO_PALETTE.fossilIvory;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1020, 615, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 19px sans-serif";
  ctx.fillText(isAr ? "ختم البعثة" : "VERIFIED", 1020, 612);
  ctx.font = "700 15px sans-serif";
  ctx.fillText("EXPEDITION", 1020, 636);

  // Date footer
  ctx.textAlign = "left";
  ctx.fillStyle = DINO_PALETTE.rockBrown;
  ctx.font = "700 22px sans-serif";
  ctx.fillText(sanitizeDinoText(payload.dateLabel, 48), 110, 642);

  return canvas.toDataURL("image/png");
}
