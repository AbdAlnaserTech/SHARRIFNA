/**
 * Sweet Arrival — Cookie Decorating Studio Data Model & Canvas Renderer
 *
 * Strictly validated declarative JSON schema (NEVER accepts raw SVG or HTML).
 * Supports 6 cookie shapes, 6 icing colors, 6 safe topping kinds, preset
 * quick-send designs, 1080x1080 & 1080x1920 keepsake PNG export, and
 * Family Cookie Tray collage PNG export.
 */

export type CookieShapeId =
  | "heart"
  | "bootie"
  | "flower"
  | "circle"
  | "onesie"
  | "bottle";

export type IcingColorId =
  | "vanilla"
  | "pistachio"
  | "peach"
  | "butter"
  | "chocolate"
  | "blush";

export type ToppingKind =
  | "icing_swirl"
  | "sugar_pearl"
  | "dot"
  | "mini_flower"
  | "ring"
  | "initial";

export interface CookieTopping {
  id: string;
  kind: ToppingKind;
  /** Normalized position relative to cookie center (-0.42..0.42) */
  x: number;
  y: number;
  scale: number; // 0.6..1.8
  color: string;
  letter?: string;
}

export interface CookieDesign {
  shape: CookieShapeId;
  icing: IcingColorId;
  toppings: CookieTopping[];
}

export interface SavedCookieWish {
  id: string;
  senderName: string;
  message: string;
  design: CookieDesign;
  createdAt: string;
  favorite: boolean;
  /** Structured for future external bakery catalog/order integration */
  bakerySpecVersion: "1.0";
}

export const COOKIE_SHAPES: Array<{ id: CookieShapeId; ar: string; en: string }> = [
  { id: "heart", ar: "قلب", en: "Heart" },
  { id: "bootie", ar: "حذاء مولود", en: "Bootie" },
  { id: "flower", ar: "زهرة", en: "Flower" },
  { id: "circle", ar: "دائرة", en: "Circle" },
  { id: "onesie", ar: "ملابس مولود", en: "Onesie" },
  { id: "bottle", ar: "رضاعة", en: "Bottle" },
];

export const ICING_COLORS: Array<{ id: IcingColorId; hex: string; border: string; ar: string; en: string }> = [
  { id: "vanilla", hex: "#FFF4DE", border: "#DFCAA4", ar: "فانيلا", en: "Vanilla" },
  { id: "pistachio", hex: "#B9CCA6", border: "#8FA67A", ar: "فستقي", en: "Pistachio" },
  { id: "peach", hex: "#F4BD9E", border: "#DC926E", ar: "خوخي", en: "Peach" },
  { id: "butter", hex: "#F8E095", border: "#D7B458", ar: "أصفر زبدي", en: "Butter" },
  { id: "chocolate", hex: "#7C5842", border: "#553928", ar: "شوكولاتة", en: "Chocolate" },
  { id: "blush", hex: "#F3CFD3", border: "#D49DA4", ar: "وردي هادئ", en: "Soft Blush" },
];

export const TOPPING_COLORS = ["#FFF9EE", "#A6BB91", "#EEA783", "#F6D77B", "#684835", "#D7AF69"];

export const PRESET_COOKIES: Array<{ id: string; ar: string; en: string; design: CookieDesign }> = [
  {
    id: "garden-onesie",
    ar: "طقم بستان فستقي",
    en: "Pistachio Garden",
    design: {
      shape: "onesie",
      icing: "vanilla",
      toppings: [
        { id: "p1", kind: "mini_flower", x: -0.1, y: -0.08, scale: 1.0, color: "#EEA783" },
        { id: "p2", kind: "mini_flower", x: 0.12, y: -0.04, scale: 0.9, color: "#A6BB91" },
        { id: "p3", kind: "sugar_pearl", x: 0, y: 0.14, scale: 0.95, color: "#D7AF69" },
      ],
    },
  },
  {
    id: "butter-heart",
    ar: "قلب الزبدة واللؤلؤ",
    en: "Butter Pearl Heart",
    design: {
      shape: "heart",
      icing: "butter",
      toppings: [
        { id: "h1", kind: "ring", x: 0, y: -0.02, scale: 1.15, color: "#FFF9EE" },
        { id: "h2", kind: "sugar_pearl", x: -0.16, y: -0.12, scale: 0.85, color: "#D7AF69" },
        { id: "h3", kind: "sugar_pearl", x: 0.16, y: -0.12, scale: 0.85, color: "#D7AF69" },
      ],
    },
  },
  {
    id: "peach-flower",
    ar: "زهرة الخوخ الناعمة",
    en: "Peach Blossom",
    design: {
      shape: "flower",
      icing: "peach",
      toppings: [
        { id: "f1", kind: "sugar_pearl", x: 0, y: 0, scale: 1.35, color: "#FFF9EE" },
        { id: "f2", kind: "dot", x: -0.18, y: -0.05, scale: 0.9, color: "#F6D77B" },
        { id: "f3", kind: "dot", x: 0.18, y: 0.05, scale: 0.9, color: "#A6BB91" },
      ],
    },
  },
];

/** Strict allow-list validation — strips invalid values & rejects raw HTML/SVG */
export function sanitizeCookieDesign(input: CookieDesign): CookieDesign {
  const validShape = COOKIE_SHAPES.some((s) => s.id === input.shape) ? input.shape : "circle";
  const validIcing = ICING_COLORS.some((c) => c.id === input.icing) ? input.icing : "vanilla";
  const allowedKinds: ToppingKind[] = [
    "icing_swirl",
    "sugar_pearl",
    "dot",
    "mini_flower",
    "ring",
    "initial",
  ];
  const hexRe = /^#[0-9a-fA-F]{6}$/;
  const safeToppings = (input.toppings || []).slice(0, 24).map((t, idx) => ({
    id: String(t.id || `t-${idx}`).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32),
    kind: allowedKinds.includes(t.kind) ? t.kind : "sugar_pearl",
    x: Number.isFinite(t.x) ? Math.max(-0.42, Math.min(0.42, t.x)) : 0,
    y: Number.isFinite(t.y) ? Math.max(-0.42, Math.min(0.42, t.y)) : 0,
    scale: Number.isFinite(t.scale) ? Math.max(0.6, Math.min(1.8, t.scale)) : 1,
    color: hexRe.test(t.color) ? t.color : "#FFF9EE",
    letter: t.letter ? String(t.letter).replace(/[<>]/g, "").slice(0, 2) : undefined,
  }));
  return { shape: validShape, icing: validIcing, toppings: safeToppings };
}

function traceCookieShape(
  ctx: CanvasRenderingContext2D,
  shape: CookieShapeId,
  cx: number,
  cy: number,
  r: number
) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  } else if (shape === "heart") {
    ctx.moveTo(cx, cy + r * 0.82);
    ctx.bezierCurveTo(cx - r * 1.15, cy + r * 0.12, cx - r * 0.95, cy - r * 0.88, cx, cy - r * 0.32);
    ctx.bezierCurveTo(cx + r * 0.95, cy - r * 0.88, cx + r * 1.15, cy + r * 0.12, cx, cy + r * 0.82);
  } else if (shape === "flower") {
    const petals = 8;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const rr = r * (0.68 + Math.cos(a * petals) * 0.22);
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  } else if (shape === "onesie") {
    ctx.moveTo(cx - r * 0.34, cy - r * 0.72);
    ctx.lineTo(cx - r * 0.84, cy - r * 0.44);
    ctx.lineTo(cx - r * 0.64, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.46, cy - r * 0.18);
    ctx.lineTo(cx - r * 0.46, cy + r * 0.46);
    ctx.quadraticCurveTo(cx - r * 0.22, cy + r * 0.86, cx, cy + r * 0.86);
    ctx.quadraticCurveTo(cx + r * 0.22, cy + r * 0.86, cx + r * 0.46, cy + r * 0.46);
    ctx.lineTo(cx + r * 0.46, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.64, cy - r * 0.08);
    ctx.lineTo(cx + r * 0.84, cy - r * 0.44);
    ctx.lineTo(cx + r * 0.34, cy - r * 0.72);
    ctx.quadraticCurveTo(cx, cy - r * 0.48, cx - r * 0.34, cy - r * 0.72);
  } else if (shape === "bootie") {
    ctx.moveTo(cx - r * 0.62, cy + r * 0.56);
    ctx.lineTo(cx + r * 0.64, cy + r * 0.56);
    ctx.quadraticCurveTo(cx + r * 0.88, cy + r * 0.46, cx + r * 0.72, cy + r * 0.1);
    ctx.quadraticCurveTo(cx + r * 0.36, cy - r * 0.08, cx + r * 0.14, cy - r * 0.56);
    ctx.lineTo(cx - r * 0.56, cy - r * 0.56);
    ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.05, cx - r * 0.62, cy + r * 0.56);
  } else {
    // bottle
    ctx.moveTo(cx - r * 0.14, cy - r * 0.86);
    ctx.quadraticCurveTo(cx, cy - r * 1.02, cx + r * 0.14, cy - r * 0.86);
    ctx.lineTo(cx + r * 0.18, cy - r * 0.56);
    ctx.lineTo(cx + r * 0.36, cy - r * 0.48);
    ctx.lineTo(cx + r * 0.36, cy - r * 0.28);
    ctx.lineTo(cx + r * 0.44, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.44, cy + r * 0.74);
    ctx.quadraticCurveTo(cx + r * 0.44, cy + r * 0.88, cx + r * 0.28, cy + r * 0.88);
    ctx.lineTo(cx - r * 0.28, cy + r * 0.88);
    ctx.quadraticCurveTo(cx - r * 0.44, cy + r * 0.88, cx - r * 0.44, cy + r * 0.74);
    ctx.lineTo(cx - r * 0.44, cy - r * 0.18);
    ctx.lineTo(cx - r * 0.36, cy - r * 0.28);
    ctx.lineTo(cx - r * 0.36, cy - r * 0.48);
    ctx.lineTo(cx - r * 0.18, cy - r * 0.56);
  }
  ctx.closePath();
}

/** Paint a cookie + toppings cleanly onto a Canvas region */
export function drawCookieDesign(
  ctx: CanvasRenderingContext2D,
  design: CookieDesign,
  cx: number,
  cy: number,
  radius: number
): void {
  const safe = sanitizeCookieDesign(design);
  const icingMeta = ICING_COLORS.find((c) => c.id === safe.icing) ?? ICING_COLORS[0]!;

  // Baked biscuit edge + soft drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(104,72,53,0.22)";
  ctx.shadowBlur = radius * 0.14;
  ctx.shadowOffsetY = radius * 0.06;
  ctx.fillStyle = "#D9B684";
  traceCookieShape(ctx, safe.shape, cx, cy, radius * 1.07);
  ctx.fill();
  ctx.restore();

  // Royal icing fill
  ctx.save();
  ctx.fillStyle = icingMeta.hex;
  ctx.strokeStyle = icingMeta.border;
  ctx.lineWidth = Math.max(2, radius * 0.032);
  traceCookieShape(ctx, safe.shape, cx, cy, radius * 0.96);
  ctx.fill();
  ctx.stroke();

  // Gloss highlight inside icing
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(cx - radius * 0.24, cy - radius * 0.26, radius * 0.28, radius * 0.14, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Render declarative toppings
  safe.toppings.forEach((t) => {
    const tx = cx + t.x * radius * 2;
    const ty = cy + t.y * radius * 2;
    const ts = radius * 0.11 * t.scale;

    ctx.save();
    if (t.kind === "sugar_pearl") {
      const g = ctx.createRadialGradient(tx - ts * 0.25, ty - ts * 0.25, ts * 0.05, tx, ty, ts * 0.72);
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(0.55, t.color);
      g.addColorStop(1, "rgba(104,72,53,0.45)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tx, ty, ts * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === "dot") {
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.arc(tx, ty, ts * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === "mini_flower") {
      ctx.fillStyle = t.color;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(a) * ts * 0.52, ty + Math.sin(a) * ts * 0.52, ts * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#F6D77B";
      ctx.beginPath();
      ctx.arc(tx, ty, ts * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === "ring") {
      ctx.strokeStyle = t.color;
      ctx.lineWidth = Math.max(2, ts * 0.28);
      ctx.beginPath();
      ctx.arc(tx, ty, ts * 1.45, 0, Math.PI * 2);
      ctx.stroke();
    } else if (t.kind === "icing_swirl") {
      ctx.strokeStyle = t.color;
      ctx.lineWidth = Math.max(2, ts * 0.28);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx - ts * 1.4, ty);
      ctx.quadraticCurveTo(tx - ts * 0.7, ty - ts * 0.8, tx, ty);
      ctx.quadraticCurveTo(tx + ts * 0.7, ty + ts * 0.8, tx + ts * 1.4, ty);
      ctx.stroke();
    } else if (t.kind === "initial") {
      ctx.fillStyle = t.color;
      ctx.font = `700 ${Math.round(ts * 2.2)}px "Amiri", "Tajawal", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.letter || "ن", tx, ty);
    }
    ctx.restore();
  });
}

/** Export single keepsake card PNG (1080x1080 or 1080x1920) */
export function renderCookieKeepsakeCard(
  canvas: HTMLCanvasElement,
  params: {
    design: CookieDesign;
    senderName: string;
    babyName?: string;
    message: string;
    dateLabel?: string;
    isAr: boolean;
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const isStory = h > w * 1.25;
  const cx = w / 2;

  ctx.fillStyle = "#FCFAF4";
  ctx.fillRect(0, 0, w, h);

  // Outer sage border
  const pad = w * 0.055;
  ctx.strokeStyle = "#A6BB91";
  ctx.lineWidth = Math.max(3, w * 0.004);
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  ctx.fillStyle = "#684835";
  ctx.font = `600 ${Math.round(w * 0.028)}px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr ? "مخبز السعادة · تذكار كوكيز رقمي" : "SWEET ARRIVAL · DIGITAL COOKIE KEEPSAKE",
    cx,
    h * (isStory ? 0.14 : 0.125)
  );

  // Cookie centerpiece
  drawCookieDesign(ctx, params.design, cx, h * (isStory ? 0.4 : 0.42), w * (isStory ? 0.25 : 0.22));

  ctx.fillStyle = "#684835";
  ctx.font = `700 ${Math.round(w * 0.058)}px "Amiri", "Tajawal", serif`;
  ctx.fillText(
    params.babyName
      ? params.isAr ? `إلى ${params.babyName}` : `For ${params.babyName}`
      : params.isAr ? "أجمل التهاني" : "Warmest Wishes",
    cx,
    h * (isStory ? 0.67 : 0.72)
  );

  ctx.fillStyle = "#7D5B46";
  ctx.font = `500 ${Math.round(w * 0.03)}px "Tajawal", sans-serif`;
  ctx.fillText(
    params.message.slice(0, 80),
    cx,
    h * (isStory ? 0.74 : 0.79)
  );

  ctx.fillStyle = "#8EA37B";
  ctx.font = `700 ${Math.round(w * 0.026)}px "Tajawal", sans-serif`;
  ctx.fillText(
    `${params.isAr ? "من" : "From"}: ${params.senderName}${params.dateLabel ? ` · ${params.dateLabel}` : ""}`,
    cx,
    h * (isStory ? 0.81 : 0.855)
  );

  ctx.fillStyle = "rgba(104,72,53,0.55)";
  ctx.font = `400 ${Math.round(w * 0.018)}px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr
      ? "تذكار رقمي داخل منصة INVAILIX — ليس طلب تصنيع أو شحن"
      : "Digital keepsake on INVAILIX — not a physical bakery order",
    cx,
    h * 0.915
  );
}

/** Export Family Cookie Tray Collage PNG (1080x1080) */
export function renderCookieTrayCollage(
  canvas: HTMLCanvasElement,
  params: { babyName: string; wishes: SavedCookieWish[]; isAr: boolean }
): void {
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#FFF4DE";
  ctx.fillRect(0, 0, 1080, 1080);

  // Baking tray inset
  ctx.fillStyle = "#FCFAF4";
  ctx.strokeStyle = "#A6BB91";
  ctx.lineWidth = 6;
  ctx.fillRect(60, 150, 960, 810);
  ctx.strokeRect(60, 150, 960, 810);

  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = "#684835";
  ctx.font = `700 46px "Amiri", "Tajawal", serif`;
  ctx.fillText(
    params.isAr ? `صينية سعادة ${params.babyName}` : `${params.babyName}'s Cookie Tray`,
    540,
    98
  );

  const items = params.wishes.slice(0, 9);
  const cols = 3;
  items.forEach((w, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = 220 + col * 320;
    const cy = 290 + row * 255;
    drawCookieDesign(ctx, w.design, cx, cy, 82);
    ctx.fillStyle = "#684835";
    ctx.font = `600 20px "Tajawal", sans-serif`;
    ctx.fillText(w.senderName.slice(0, 16), cx, cy + 112);
  });

  ctx.fillStyle = "rgba(104,72,53,0.62)";
  ctx.font = `500 20px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr ? "مخبز السعادة · INVAILIX" : "Sweet Arrival · INVAILIX",
    540,
    1022
  );
}
