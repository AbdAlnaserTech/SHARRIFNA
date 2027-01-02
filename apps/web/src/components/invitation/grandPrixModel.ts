/**
 * Grand Prix Birthday (anime-sea-captain v2) — Pure Data Model,
 * Custom Racing Garage Configuration, and Driver Card Canvas Renderer.
 *
 * Original racing artwork only — zero commercial car/team logos,
 * zero Unicode emojis, zero fabricated scores.
 */

export const GP_PALETTE = {
  orange: "#FF5900",
  carbon: "#101114",
  silver: "#BFC5CB",
  lime: "#C6FF00",
  white: "#F5F5F5",
} as const;

export interface GpCircuitStation {
  id: string;
  code: string;
  ar: string;
  en: string;
  targetId: string;
  progress: number; // 0..1
}

export const GP_CIRCUIT_STATIONS: GpCircuitStation[] = [
  { id: "grid", code: "S1", ar: "الترحيب", en: "Starting Grid", targetId: "gp-hero", progress: 0.05 },
  { id: "driver", code: "S2", ar: "صاحب المناسبة", en: "Driver Profile", targetId: "gp-driver", progress: 0.2 },
  { id: "garage", code: "S3", ar: "تصميم السيارة", en: "Garage", targetId: "gp-garage", progress: 0.35 },
  { id: "challenge", code: "S4", ar: "التحدي التفاعلي", en: "Race Challenge", targetId: "gp-challenge", progress: 0.5 },
  { id: "schedule", code: "S5", ar: "تفاصيل المناسبة", en: "Race Schedule", targetId: "gp-schedule", progress: 0.65 },
  { id: "pit", code: "S6", ar: "الموقع", en: "Pit Stop", targetId: "gp-location", progress: 0.78 },
  { id: "finish", code: "S7", ar: "تأكيد الحضور", en: "Finish Line", targetId: "gp-rsvp", progress: 0.9 },
  { id: "podium", code: "S8", ar: "الهدية التذكارية", en: "Podium", targetId: "gp-podium", progress: 1 },
];

export type GpWheelStyle = "aero" | "twin_spoke" | "turbo_disc";
export type GpStripePattern = "dual_stripe" | "chevron" | "checkered" | "solid";

export interface GpCarConfig {
  bodyColor: string;
  stripeColor: string;
  wheelStyle: GpWheelStyle;
  helmetColor: string;
  number: string;
  driverName: string;
  pattern: GpStripePattern;
}

export const DEFAULT_CAR_CONFIG: GpCarConfig = {
  bodyColor: "#FF5900",
  stripeColor: "#C6FF00",
  wheelStyle: "twin_spoke",
  helmetColor: "#101114",
  number: "07",
  driverName: "",
  pattern: "dual_stripe",
};

export const GP_COLOR_SWATCHES = [
  "#FF5900",
  "#C6FF00",
  "#F5F5F5",
  "#BFC5CB",
  "#101114",
  "#00B4D8",
  "#E63946",
];

export function sanitizeGpText(input: string, maxLen = 40): string {
  return String(input || "")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLen);
}

/** Deterministic evaluation of reaction result (false start vs valid ms) */
export function evaluateReactionMs(
  lightsAreOut: boolean,
  startTimestampMs: number | null,
  clickTimestampMs: number
): { status: "false_start" | "valid"; ms?: number } {
  if (!lightsAreOut || startTimestampMs === null) {
    return { status: "false_start" };
  }
  const elapsed = Math.max(1, Math.round(clickTimestampMs - startTimestampMs));
  return { status: "valid", ms: elapsed };
}

/** High-resolution 1080x1350 Driver License Card PNG renderer (zero fake scores) */
export function renderDriverCardCanvas(
  canvas: HTMLCanvasElement,
  params: {
    car: GpCarConfig;
    raceTitle: string;
    dateLabel: string;
    reactionBestMs: number | null;
    miniRaceScore: number | null;
    isAr: boolean;
  }
): void {
  const w = 1080;
  const h = 1350;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Carbon backdrop
  ctx.fillStyle = "#101114";
  ctx.fillRect(0, 0, w, h);

  // Subtle diagonal speed stripes
  ctx.save();
  ctx.strokeStyle = "rgba(191, 197, 203, 0.08)";
  ctx.lineWidth = 28;
  for (let i = -h; i < w + h; i += 96) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - 360, h);
    ctx.stroke();
  }
  ctx.restore();

  // Outer orange & lime racing frame
  ctx.strokeStyle = "#FF5900";
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.strokeStyle = "#C6FF00";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(60, 60, w - 120, h - 120);

  // Top racing header stripe
  ctx.fillStyle = "#FF5900";
  ctx.fillRect(62, 62, w - 124, 128);
  ctx.fillStyle = "#101114";
  ctx.font = `800 34px "Tajawal", sans-serif`;
  ctx.textAlign = "center";
  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.fillText(
    params.isAr ? "رخصة سائق سباق الأبطال" : "GRAND PRIX DRIVER PASS",
    w / 2,
    138
  );

  // Stylized top-down race car matching user's custom colors
  const safeBody = /^#[0-9A-Fa-f]{6}$/.test(params.car.bodyColor) ? params.car.bodyColor : "#FF5900";
  const safeStripe = /^#[0-9A-Fa-f]{6}$/.test(params.car.stripeColor) ? params.car.stripeColor : "#C6FF00";
  const safeHelmet = /^#[0-9A-Fa-f]{6}$/.test(params.car.helmetColor) ? params.car.helmetColor : "#101114";

  ctx.save();
  ctx.translate(w / 2, 420);
  // Tires
  ctx.fillStyle = "#22242A";
  [
    [-130, -100, 44, 78],
    [86, -100, 44, 78],
    [-142, 58, 52, 92],
    [90, 58, 52, 92],
  ].forEach(([tx, ty, tw, th]) => {
    ctx.beginPath();
    ctx.roundRect(tx ?? 0, ty ?? 0, tw ?? 40, th ?? 80, 12);
    ctx.fill();
  });
  // Body chassis
  ctx.fillStyle = safeBody;
  ctx.strokeStyle = "#BFC5CB";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-84, -150, 168, 300, 56);
  ctx.fill();
  ctx.stroke();

  // Stripe motif
  ctx.fillStyle = safeStripe;
  if (params.car.pattern === "dual_stripe") {
    ctx.fillRect(-28, -144, 18, 288);
    ctx.fillRect(10, -144, 18, 288);
  } else if (params.car.pattern === "chevron") {
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.lineTo(64, -55);
    ctx.lineTo(64, -20);
    ctx.lineTo(0, -85);
    ctx.lineTo(-64, -20);
    ctx.lineTo(-64, -55);
    ctx.closePath();
    ctx.fill();
  } else if (params.car.pattern === "checkered") {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(-48 + c * 24, 65 + r * 22, 24, 22);
      }
    }
  }

  // Helmet cockpit
  ctx.fillStyle = safeHelmet;
  ctx.strokeStyle = "#F5F5F5";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -6, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front wing number
  ctx.fillStyle = "#101114";
  ctx.beginPath();
  ctx.roundRect(-124, -172, 248, 32, 8);
  ctx.fill();
  ctx.restore();

  // Driver Number & Name
  ctx.fillStyle = "#C6FF00";
  ctx.font = `900 124px "Courier New", monospace`;
  ctx.fillText(`#${sanitizeGpText(params.car.number || "07", 3)}`, w / 2, 740);

  ctx.fillStyle = "#F5F5F5";
  ctx.font = `800 54px "Tajawal", sans-serif`;
  ctx.fillText(
    sanitizeGpText(params.car.driverName || (params.isAr ? "متسابق سباق الأبطال" : "Grand Prix Driver"), 32),
    w / 2,
    820
  );

  // Real Challenge Scores (omitted cleanly if user hasn't played)
  ctx.fillStyle = "rgba(191,197,203,0.12)";
  ctx.beginPath();
  ctx.roundRect(120, 880, w - 240, 210, 24);
  ctx.fill();

  ctx.fillStyle = "#BFC5CB";
  ctx.font = `700 28px "Tajawal", sans-serif`;
  ctx.fillText(
    params.reactionBestMs !== null
      ? params.isAr
        ? `أفضل زمن استجابة: ${params.reactionBestMs} ms`
        : `Best Reaction: ${params.reactionBestMs} ms`
      : params.isAr
      ? "تحدي الاستجابة: لم يُلعب بعد"
      : "Reaction Challenge: Not played yet",
    w / 2,
    960
  );
  ctx.fillStyle = "#C6FF00";
  ctx.fillText(
    params.miniRaceScore !== null
      ? params.isAr
        ? `نتيجة السباق المصغّر: ${params.miniRaceScore} نجمة`
        : `Mini-Race Score: ${params.miniRaceScore} stars`
      : params.isAr
      ? "سباق الـ 12 ثانية: جاهز للانطلاق"
      : "12s Mini-Race: Ready to race",
    w / 2,
    1025
  );

  // Footer event info
  ctx.fillStyle = "#FF5900";
  ctx.font = `800 34px "Tajawal", sans-serif`;
  ctx.fillText(sanitizeGpText(params.raceTitle, 44), w / 2, 1175);
  if (params.dateLabel) {
    ctx.fillStyle = "#F5F5F5";
    ctx.font = `600 26px "Tajawal", sans-serif`;
    ctx.fillText(sanitizeGpText(params.dateLabel, 48), w / 2, 1228);
  }
}
