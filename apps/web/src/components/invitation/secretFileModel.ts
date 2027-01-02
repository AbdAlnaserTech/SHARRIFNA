export const SECRET_PALETTE = {
  leatherBrown: "#593B2B",
  detectiveGreen: "#193D35",
  antiqueBrass: "#C59A58",
  parchment: "#EFE1C4",
  waxRed: "#AE3434",
  charcoal: "#191C1B",
  brassLight: "#E2C083",
  woodDark: "#362319",
} as const;

export const SECRET_MEDIA = {
  file: "/images/templates/secret-file-detective/01-secret-file.webp",
  office: "/images/templates/secret-file-detective/02-detective-office.webp",
  board: "/images/templates/secret-file-detective/03-evidence-board.webp",
  magnifier: "/images/templates/secret-file-detective/04-magnifying-glass.webp",
  closedSafe: "/images/templates/secret-file-detective/05-closed-safe.webp",
  celebration: "/images/templates/secret-file-detective/06-celebration.webp",
  kit: "/images/templates/secret-file-detective/07-detective-kit.webp",
  openSafe: "/images/templates/secret-file-detective/08-open-safe.webp",
  video: "/images/templates/secret-file-detective/intro.mp4",
} as const;

export type SecretMediaSlot = Exclude<keyof typeof SECRET_MEDIA, "video">;

export type DeskSectionKey =
  | "file"
  | "magnifier"
  | "lamp"
  | "board"
  | "safe"
  | "clock"
  | "map"
  | "notebook";

export const DESK_ITEMS: ReadonlyArray<{
  key: DeskSectionKey;
  labelAr: string;
  labelEn: string;
  roleAr: string;
  roleEn: string;
}> = [
  { key: "file", labelAr: "ملف التحقيق", labelEn: "Case File", roleAr: "معلومات المناسبة", roleEn: "Event details" },
  { key: "magnifier", labelAr: "العدسة المكبرة", labelEn: "Magnifier", roleAr: "الدليل الأول", roleEn: "Clue 01" },
  { key: "lamp", labelAr: "المصباح", labelEn: "Secret Light", roleAr: "الدليل الثاني", roleEn: "Clue 02" },
  { key: "board", labelAr: "لوحة الأدلة", labelEn: "Evidence Board", roleAr: "الدليل الثالث", roleEn: "Clue 03" },
  { key: "safe", labelAr: "الخزنة", labelEn: "The Safe", roleAr: "المفاجأة النهائية", roleEn: "Final gift" },
  { key: "clock", labelAr: "ساعة المكتب", labelEn: "Desk Clock", roleAr: "العد التنازلي", roleEn: "Countdown" },
  { key: "map", labelAr: "الخريطة", labelEn: "Case Map", roleAr: "موقع المناسبة", roleEn: "Venue map" },
  { key: "notebook", labelAr: "دفتر المحقق", labelEn: "RSVP Log", roleAr: "تأكيد الحضور", roleEn: "Join team" },
];

export type DetectiveDifficulty = "level1" | "level2" | "level3";

export interface ClueConnectionPair {
  keyId: string;
  lockId: string;
  shape: "circle" | "diamond" | "triangle" | "hex";
  color: string;
  keyLabelAr: string;
  keyLabelEn: string;
  lockLabelAr: string;
  lockLabelEn: string;
}

export interface CaseScenarioSpec {
  difficulty: DetectiveDifficulty;
  titleAr: string;
  titleEn: string;
  code: [number, number, number];
  clue1HintAr: string;
  clue1HintEn: string;
  clue2Count: number;
  clue2ShapeLabelAr: string;
  clue2ShapeLabelEn: string;
  clue3Pairs: ReadonlyArray<ClueConnectionPair>;
}

export const CASE_SCENARIOS: Record<DetectiveDifficulty, CaseScenarioSpec> = {
  level1: {
    difficulty: "level1",
    titleAr: "المستوى 1 · الأشكال والألوان",
    titleEn: "Level 1 · Shapes & Colors",
    code: [2, 5, 3],
    clue1HintAr: "ابحث داخل العدسة عن رقم الدائرة الذهبية",
    clue1HintEn: "Sweep the magnifier over the golden circle",
    clue2Count: 5,
    clue2ShapeLabelAr: "نجوم مضيئة",
    clue2ShapeLabelEn: "glowing stars",
    clue3Pairs: [
      { keyId: "k1", lockId: "l1", shape: "circle", color: "#AE3434", keyLabelAr: "مفتاح أحمر", keyLabelEn: "Red key", lockLabelAr: "قفل دائري", lockLabelEn: "Round lock" },
      { keyId: "k2", lockId: "l2", shape: "diamond", color: "#C59A58", keyLabelAr: "مفتاح ذهبي", keyLabelEn: "Gold key", lockLabelAr: "قفل ماسي", lockLabelEn: "Diamond lock" },
      { keyId: "k3", lockId: "l3", shape: "triangle", color: "#193D35", keyLabelAr: "مفتاح أخضر", keyLabelEn: "Green key", lockLabelAr: "قفل مثلث", lockLabelEn: "Triangle lock" },
    ],
  },
  level2: {
    difficulty: "level2",
    titleAr: "المستوى 2 · الملاحظة والربط",
    titleEn: "Level 2 · Observation & Linking",
    code: [4, 7, 3],
    clue1HintAr: "مرّر العدسة فوق الختم الشمعي لكشف الرقم الأول",
    clue1HintEn: "Move the lens over the wax mark to reveal digit 1",
    clue2Count: 7,
    clue2ShapeLabelAr: "نجوم مخفية",
    clue2ShapeLabelEn: "hidden stars",
    clue3Pairs: [
      { keyId: "k1", lockId: "l1", shape: "circle", color: "#C59A58", keyLabelAr: "مفتاح دائري", keyLabelEn: "Circle key", lockLabelAr: "خزنة دائرية", lockLabelEn: "Circle vault" },
      { keyId: "k2", lockId: "l2", shape: "diamond", color: "#AE3434", keyLabelAr: "مفتاح ماسي", keyLabelEn: "Diamond key", lockLabelAr: "خزنة ماسية", lockLabelEn: "Diamond vault" },
      { keyId: "k3", lockId: "l3", shape: "triangle", color: "#193D35", keyLabelAr: "مفتاح مثلث", keyLabelEn: "Triangle key", lockLabelAr: "خزنة مثلثة", lockLabelEn: "Triangle vault" },
    ],
  },
  level3: {
    difficulty: "level3",
    titleAr: "المستوى 3 · تسلسل الرموز",
    titleEn: "Level 3 · Logic Sequence",
    code: [6, 8, 4],
    clue1HintAr: "افحص الزاوية السفلية للوثيقة لكشف الرقم الأول",
    clue1HintEn: "Inspect the lower parchment corner for digit 1",
    clue2Count: 8,
    clue2ShapeLabelAr: "علامات مضيئة",
    clue2ShapeLabelEn: "lit symbols",
    clue3Pairs: [
      { keyId: "k1", lockId: "l1", shape: "circle", color: "#C59A58", keyLabelAr: "رمز I", keyLabelEn: "Key I", lockLabelAr: "قفل دائري", lockLabelEn: "Circle lock" },
      { keyId: "k2", lockId: "l2", shape: "diamond", color: "#AE3434", keyLabelAr: "رمز II", keyLabelEn: "Key II", lockLabelAr: "قفل ماسي", lockLabelEn: "Diamond lock" },
      { keyId: "k3", lockId: "l3", shape: "triangle", color: "#193D35", keyLabelAr: "رمز III", keyLabelEn: "Key III", lockLabelAr: "قفل مثلث", lockLabelEn: "Triangle lock" },
      { keyId: "k4", lockId: "l4", shape: "hex", color: "#593B2B", keyLabelAr: "رمز IV", keyLabelEn: "Key IV", lockLabelAr: "قفل سداسي", lockLabelEn: "Hex lock" },
    ],
  },
};

export function verifySafeCode(
  scenario: CaseScenarioSpec,
  entered: readonly [number, number, number],
): boolean {
  return (
    entered[0] === scenario.code[0] &&
    entered[1] === scenario.code[1] &&
    entered[2] === scenario.code[2]
  );
}

export function areConnectionsComplete(
  scenario: CaseScenarioSpec,
  matches: Record<string, string>,
): boolean {
  return scenario.clue3Pairs.every((pair) => matches[pair.keyId] === pair.lockId);
}

export const FUTURE_DETECTIVE_KIT_ITEMS: ReadonlyArray<{
  id: string;
  titleAr: string;
  titleEn: string;
  availability: "planned";
  customizableFields: readonly string[];
}> = [
  { id: "kit-bag", titleAr: "حقيبة المحقق الصغير", titleEn: "Junior Detective Bag", availability: "planned", customizableFields: ["honoreeName", "caseTitle"] },
  { id: "kit-lens", titleAr: "عدسة مكبرة", titleEn: "Brass Magnifying Glass", availability: "planned", customizableFields: ["caseTitle"] },
  { id: "kit-notebook", titleAr: "دفتر التحقيق", titleEn: "Leather Case Notebook", availability: "planned", customizableFields: ["honoreeName", "eventDate"] },
  { id: "kit-cards", titleAr: "بطاقات ألغاز مطبوعة", titleEn: "Printed Clue Cards", availability: "planned", customizableFields: ["difficulty"] },
  { id: "kit-badge", titleAr: "شارة المحقق", titleEn: "Detective Brass Badge", availability: "planned", customizableFields: ["guestName"] },
  { id: "kit-box", titleAr: "صندوق هدايا غامض", titleEn: "Mystery Gift Box", availability: "planned", customizableFields: ["honoreeName"] },
  { id: "kit-board", titleAr: "لعبة تحقيق عائلية مطبوعة", titleEn: "Family Mystery Board Game", availability: "planned", customizableFields: ["honoreeName", "caseTitle"] },
];

export interface DetectiveProgress {
  clue1Found: boolean;
  clue2Found: boolean;
  clue3Found: boolean;
  safeSolved: boolean;
  hintsUsed: number;
}

export const EMPTY_DETECTIVE_PROGRESS: DetectiveProgress = {
  clue1Found: false,
  clue2Found: false,
  clue3Found: false,
  safeSolved: false,
  hintsUsed: 0,
};

export function countFoundClues(progress: DetectiveProgress): number {
  return (progress.clue1Found ? 1 : 0) + (progress.clue2Found ? 1 : 0) + (progress.clue3Found ? 1 : 0);
}

export function sanitizeSecretText(raw: string | null | undefined, maxLength = 80): string {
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

export function formatDetectiveCountdown(
  targetIso: string | Date | null | undefined,
  nowMs: number,
): { valid: boolean; expired: boolean; days: number; hours: number; minutes: number; seconds: number } {
  if (!targetIso) return { valid: false, expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) return { valid: false, expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = targetMs - nowMs;
  if (diff <= 0) return { valid: true, expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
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

export function renderDetectiveCardCanvasPng(params: {
  guestName?: string;
  caseTitle: string;
  cluesFound: number;
  hintsUsed: number;
  solved: boolean;
  dateLabel: string;
  locale: "ar" | "en";
}): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isAr = params.locale === "ar";
  ctx.fillStyle = SECRET_PALETTE.parchment;
  ctx.fillRect(0, 0, 1200, 760);

  ctx.strokeStyle = SECRET_PALETTE.detectiveGreen;
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, 1144, 704);
  ctx.strokeStyle = SECRET_PALETTE.antiqueBrass;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 1104, 664);

  // Decorative swirl seal (stylized ink graphic only — zero biometric data)
  ctx.strokeStyle = "rgba(89,59,43,0.16)";
  ctx.lineWidth = 3;
  for (let r = 18; r <= 78; r += 12) {
    ctx.beginPath();
    ctx.ellipse(210, 560, r * 0.72, r, -0.15, 0, Math.PI * 1.85);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = SECRET_PALETTE.detectiveGreen;
  ctx.font = "800 30px sans-serif";
  ctx.fillText(isAr ? "ملف المحقق الرسمي" : "OFFICIAL DETECTIVE FILE", 600, 130);

  ctx.fillStyle = SECRET_PALETTE.leatherBrown;
  ctx.font = "700 26px sans-serif";
  ctx.fillText(sanitizeSecretText(params.caseTitle, 52) || "SECRET FILE", 600, 186);

  ctx.fillStyle = SECRET_PALETTE.charcoal;
  ctx.font = "900 50px sans-serif";
  ctx.fillText(
    sanitizeSecretText(params.guestName, 44) || (isAr ? "المحقق الضيف" : "Guest Detective"),
    600,
    290,
  );

  ctx.font = "700 26px sans-serif";
  ctx.fillStyle = SECRET_PALETTE.leatherBrown;
  ctx.fillText(
    isAr
      ? `الأدلة المكتشفة: ${params.cluesFound}/3 · التلميحات: ${params.hintsUsed}`
      : `Clues Found: ${params.cluesFound}/3 · Hints Used: ${params.hintsUsed}`,
    600,
    390,
  );

  ctx.fillStyle = params.solved ? SECRET_PALETTE.waxRed : SECRET_PALETTE.antiqueBrass;
  ctx.beginPath();
  ctx.arc(980, 560, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SECRET_PALETTE.parchment;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(980, 560, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 22px sans-serif";
  ctx.fillText(params.solved ? (isAr ? "قضية مغلقة" : "CASE CLOSED") : isAr ? "قيد التحقيق" : "ACTIVE", 980, 566);

  ctx.textAlign = "left";
  ctx.fillStyle = SECRET_PALETTE.leatherBrown;
  ctx.font = "700 22px sans-serif";
  ctx.fillText(sanitizeSecretText(params.dateLabel, 48), 320, 620);

  return canvas.toDataURL("image/png");
}
