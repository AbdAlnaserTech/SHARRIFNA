/**
 * Balloon Adventure — Personal Favors Printable Designer Helper
 *
 * Pure zero-dependency Canvas 2D renderer + standards-compliant single-page
 * PDF 1.4 exporter (exact millimeter MediaBox) for 5 printable newborn favor
 * templates with bleed/crop marks, Arabic text auto-fitting, and clean
 * separation from product preview mockups.
 *
 * Structured via `FavorProductSpec` so a future backend product catalog and
 * print supplier can attach SKUs/pricing without altering designer geometry.
 */

export type FavorTemplateId =
  | "chocolate-box"
  | "thank-you-card"
  | "round-sticker"
  | "gift-bag-tag"
  | "perfume-label";

export interface FavorProductSpec {
  id: FavorTemplateId;
  skuPlaceholder: string;
  titleAr: string;
  titleEn: string;
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  isRound?: boolean;
  hasPunchHole?: boolean;
  descriptionAr: string;
  descriptionEn: string;
}

export const FAVOR_PRODUCTS: FavorProductSpec[] = [
  {
    id: "chocolate-box",
    skuPlaceholder: "INV-ND-CHOC-120X60",
    titleAr: "ملصق علبة شوكولاتة",
    titleEn: "Chocolate Box Label",
    widthMm: 120,
    heightMm: 60,
    bleedMm: 3,
    descriptionAr: "ملصق عريض مناسب لعلب الشوكولاتة الكتانية والهدايا المستطيلة.",
    descriptionEn: "Wide label tailored for rectangular linen chocolate favor boxes.",
  },
  {
    id: "thank-you-card",
    skuPlaceholder: "INV-ND-CARD-100X70",
    titleAr: "بطاقة شكر",
    titleEn: "Thank-You Card",
    widthMm: 100,
    heightMm: 70,
    bleedMm: 3,
    descriptionAr: "بطاقة شكر قابلة للوضع على حامل رخامي أو بجانب التوزيعة.",
    descriptionEn: "Elegant flat thank-you card for tabletop stands or favors.",
  },
  {
    id: "round-sticker",
    skuPlaceholder: "INV-ND-STCK-50MM",
    titleAr: "ملصق دائري",
    titleEn: "Round Seal Sticker",
    widthMm: 50,
    heightMm: 50,
    bleedMm: 3,
    isRound: true,
    descriptionAr: "ملصق دائري أنيق لإغلاق المغلفات أو تزيين القطع الأكريليكية.",
    descriptionEn: "Circular seal sticker for envelopes, jars, or acrylic keepsakes.",
  },
  {
    id: "gift-bag-tag",
    skuPlaceholder: "INV-ND-TAG-55X90",
    titleAr: "بطاقة كيس هدية",
    titleEn: "Gift Bag Hang Tag",
    widthMm: 55,
    heightMm: 90,
    bleedMm: 3,
    hasPunchHole: true,
    descriptionAr: "بطاقة عمودية مثقوبة لربطها بخيط كتان طبيعي على أكياس الهدايا.",
    descriptionEn: "Vertical hang tag with twine hole marker for kraft gift bags.",
  },
  {
    id: "perfume-label",
    skuPlaceholder: "INV-ND-PERF-45X65",
    titleAr: "ملصق علبة عطر",
    titleEn: "Perfume Bottle Label",
    widthMm: 45,
    heightMm: 65,
    bleedMm: 3,
    descriptionAr: "ملصق عمودي ناعم مخصص لزجاجات العطر الصغيرة وتوزيعات المسك.",
    descriptionEn: "Vertical label sized for miniature perfume or musk favor bottles.",
  },
];

export interface FavorDesignConfig {
  productId: FavorTemplateId;
  babyName: string;
  thankYouText: string;
  fontStyle: "serif" | "sans";
  bgColor: string;
  inkColor: string;
  accentColor: string;
  showBalloon: boolean;
  showTeddy: boolean;
  showOrnament: boolean;
  showCropMarks: boolean;
  scalePct: number; // 80..120 print scale preference
  isAr: boolean;
}

const MM_TO_PT = 72 / 25.4;

/** Draw a refined minimalist sage/caramel hot-air balloon vector mark on Canvas */
function drawCanvasBalloon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  accent: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.42;

  // Envelope body
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.24;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.14, r * 0.88, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1.2, size * 0.025);
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.14, r * 0.88, r * 1.05, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Stripes
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.2, size * 0.03);
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.14, r * 0.42, r * 1.02, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Ropes
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, size * 0.018);
  ctx.beginPath();
  ctx.moveTo(-r * 0.28, r * 0.78);
  ctx.lineTo(-r * 0.2, r * 1.18);
  ctx.moveTo(r * 0.28, r * 0.78);
  ctx.lineTo(r * 0.2, r * 1.18);
  ctx.stroke();

  // Wicker basket
  ctx.fillStyle = accent;
  ctx.fillRect(-r * 0.24, r * 1.16, r * 0.48, r * 0.34);
  ctx.strokeStyle = ink;
  ctx.strokeRect(-r * 0.24, r * 1.16, r * 0.48, r * 0.34);

  ctx.restore();
}

/** Draw a minimal minimalist teddy emblem on Canvas */
function drawCanvasTeddy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  accent: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.26;
  ctx.fillStyle = accent;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, size * 0.025);

  // Ears
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.arc(side * r * 0.78, -r * 0.78, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Head
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = "#FAF4E9";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.25, r * 0.42, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & nose
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.14, r * 0.1, 0, Math.PI * 2);
  ctx.arc(r * 0.32, -r * 0.14, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.14, r * 0.15, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Auto-shrink font size so long Arabic names never clip outside safe print area */
function fitTextFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: string,
  desiredPx: number,
  maxWidth: number
): number {
  let size = desiredPx;
  const minSize = Math.max(12, desiredPx * 0.42);
  while (size > minSize) {
    ctx.font = `${weight} ${Math.round(size)}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return Math.round(size);
}

/** Render a crisp printable artwork canvas (with optional 3mm bleed & crop marks) */
export function renderFavorArtworkCanvas(
  canvas: HTMLCanvasElement,
  config: FavorDesignConfig,
  pxPerMm = 10
): { totalWidthMm: number; totalHeightMm: number; spec: FavorProductSpec } {
  const spec =
    FAVOR_PRODUCTS.find((p) => p.id === config.productId) ?? FAVOR_PRODUCTS[0]!;
  const scaleFactor = Math.max(0.8, Math.min(1.2, config.scalePct / 100));
  const trimW = spec.widthMm * scaleFactor;
  const trimH = spec.heightMm * scaleFactor;
  const bleed = config.showCropMarks ? spec.bleedMm : 0;
  const totalWidthMm = trimW + bleed * 2;
  const totalHeightMm = trimH + bleed * 2;

  canvas.width = Math.max(300, Math.round(totalWidthMm * pxPerMm));
  canvas.height = Math.max(300, Math.round(totalHeightMm * pxPerMm));

  const ctx = canvas.getContext("2d");
  if (!ctx) return { totalWidthMm, totalHeightMm, spec };

  const bx = bleed * pxPerMm;
  const by = bleed * pxPerMm;
  const tw = trimW * pxPerMm;
  const th = trimH * pxPerMm;
  const cx = bx + tw / 2;
  const cy = by + th / 2;
  const minSide = Math.min(tw, th);

  // Full bleed background
  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle linen texture lines
  ctx.save();
  ctx.strokeStyle = "rgba(89,61,45,0.035)";
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += Math.max(6, Math.round(pxPerMm * 0.9))) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();

  // Safe inner border / ornament
  ctx.save();
  if (spec.isRound) {
    if (config.showOrnament) {
      ctx.strokeStyle = config.accentColor;
      ctx.lineWidth = Math.max(1.5, minSide * 0.008);
      ctx.beginPath();
      ctx.arc(cx, cy, minSide * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([minSide * 0.014, minSide * 0.014]);
      ctx.beginPath();
      ctx.arc(cx, cy, minSide * 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (config.showOrnament) {
    const pad = minSide * 0.075;
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = Math.max(1.5, minSide * 0.008);
    ctx.strokeRect(bx + pad, by + pad, tw - pad * 2, th - pad * 2);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, minSide * 0.004);
    ctx.strokeRect(bx + pad * 1.45, by + pad * 1.45, tw - pad * 2.9, th - pad * 2.9);
  }
  ctx.restore();

  // Optional twine hole marker for hang tags
  if (spec.hasPunchHole) {
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = Math.max(1.5, minSide * 0.006);
    ctx.beginPath();
    ctx.arc(cx, by + th * 0.11, minSide * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Graphic Emblems (Balloon / Teddy)
  const isVertical = th > tw * 1.15;
  const isWide = tw > th * 1.5;

  if (config.showBalloon) {
    if (isWide) {
      drawCanvasBalloon(ctx, bx + tw * 0.19, cy, th * 0.44, config.accentColor, config.inkColor);
    } else if (isVertical) {
      drawCanvasBalloon(ctx, cx, by + th * (spec.hasPunchHole ? 0.32 : 0.28), minSide * 0.36, config.accentColor, config.inkColor);
    } else {
      drawCanvasBalloon(ctx, cx, by + th * 0.28, minSide * 0.3, config.accentColor, config.inkColor);
    }
  }

  if (config.showTeddy) {
    if (isWide) {
      drawCanvasTeddy(ctx, bx + tw * 0.82, cy, th * 0.42, config.accentColor, config.inkColor);
    } else if (config.showBalloon) {
      drawCanvasTeddy(ctx, cx + minSide * 0.27, by + th * (isVertical ? 0.36 : 0.31), minSide * 0.22, config.accentColor, config.inkColor);
    } else {
      drawCanvasTeddy(ctx, cx, by + th * 0.3, minSide * 0.32, config.accentColor, config.inkColor);
    }
  }

  // Typography
  const fontFamily =
    config.fontStyle === "serif"
      ? '"Amiri", "Tajawal", Georgia, serif'
      : '"Tajawal", "Segoe UI", sans-serif';
  ctx.direction = config.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const textCenterX = isWide && config.showBalloon && !config.showTeddy ? bx + tw * 0.6 : cx;
  const maxTextWidth = isWide ? tw * 0.48 : spec.isRound ? tw * 0.68 : tw * 0.78;

  const babyLabel = config.babyName.trim() || (config.isAr ? "راكان" : "Rakan");
  const thankLabel =
    config.thankYouText.trim() ||
    (config.isAr ? "شكراً لمشاركتنا فرحتنا" : "Thank you for celebrating with us");

  const nameY = isVertical
    ? by + th * (config.showBalloon || config.showTeddy ? 0.6 : 0.46)
    : isWide
      ? cy - th * 0.1
      : by + th * (config.showBalloon || config.showTeddy ? 0.56 : 0.45);

  const subY = nameY + Math.max(minSide * 0.14, 24);

  const nameSize = fitTextFontSize(
    ctx,
    babyLabel,
    fontFamily,
    "700",
    minSide * (isWide ? 0.24 : 0.175),
    maxTextWidth
  );
  ctx.fillStyle = config.inkColor;
  ctx.font = `700 ${nameSize}px ${fontFamily}`;
  ctx.fillText(babyLabel, textCenterX, nameY);

  // Wrapped thank-you text (max 2 lines so nothing clips)
  const thankSize = Math.max(11, Math.round(minSide * (isWide ? 0.08 : 0.062)));
  ctx.fillStyle = config.accentColor;
  ctx.font = `600 ${thankSize}px "Tajawal", "Segoe UI", sans-serif`;
  const words = thankLabel.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > maxTextWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, textCenterX, subY + idx * (thankSize * 1.4));
  });

  // Subtle dimension micro-footer outside trim inside bleed area OR bottom crop edge
  if (config.showCropMarks) {
    ctx.save();
    ctx.strokeStyle = "#3B2F26";
    ctx.lineWidth = Math.max(1, pxPerMm * 0.12);
    const markLen = bleed * pxPerMm * 0.72;
    const x1 = bx;
    const x2 = bx + tw;
    const y1 = by;
    const y2 = by + th;

    // 4 corner crop marks
    ctx.beginPath();
    ctx.moveTo(x1 - markLen, y1); ctx.lineTo(x1 - 2, y1);
    ctx.moveTo(x1, y1 - markLen); ctx.lineTo(x1, y1 - 2);
    ctx.moveTo(x2 + 2, y1); ctx.lineTo(x2 + markLen, y1);
    ctx.moveTo(x2, y1 - markLen); ctx.lineTo(x2, y1 - 2);
    ctx.moveTo(x1 - markLen, y2); ctx.lineTo(x1 - 2, y2);
    ctx.moveTo(x1, y2 + 2); ctx.lineTo(x1, y2 + markLen);
    ctx.moveTo(x2 + 2, y2); ctx.lineTo(x2 + markLen, y2);
    ctx.moveTo(x2, y2 + 2); ctx.lineTo(x2, y2 + markLen);
    ctx.stroke();

    if (spec.isRound) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(89,61,45,0.45)";
      ctx.beginPath();
      ctx.arc(cx, cy, minSide * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { totalWidthMm, totalHeightMm, spec };
}

/**
 * Build a valid single-page PDF 1.4 binary Blob embedding a JPEG image
 * at the exact requested physical millimeter dimensions (MediaBox in points).
 */
export function buildSinglePagePdfFromCanvas(
  canvas: HTMLCanvasElement,
  widthMm: number,
  heightMm: number
): Blob {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
  const base64 = dataUrl.split(",")[1] || "";
  const binStr = atob(base64);
  const jpegBytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    jpegBytes[i] = binStr.charCodeAt(i);
  }

  const wPt = (widthMm * MM_TO_PT).toFixed(2);
  const hPt = (heightMm * MM_TO_PT).toFixed(2);
  const enc = new TextEncoder();

  const header = enc.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const obj1 = enc.encode("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  const obj2 = enc.encode("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  const obj3 = enc.encode(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${wPt} ${hPt}] /Contents 5 0 R >>\nendobj\n`
  );
  const obj4Head = enc.encode(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  const obj4Tail = enc.encode("\nendstream\nendobj\n");
  const contentStream = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
  const obj5 = enc.encode(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const parts: Uint8Array[] = [header];
  const offsets: number[] = [0];
  let cursor = header.length;

  const pushPart = (arr: Uint8Array) => {
    parts.push(arr);
    cursor += arr.length;
  };

  offsets.push(cursor);
  pushPart(obj1);
  offsets.push(cursor);
  pushPart(obj2);
  offsets.push(cursor);
  pushPart(obj3);
  offsets.push(cursor);
  pushPart(obj4Head);
  pushPart(jpegBytes);
  pushPart(obj4Tail);
  offsets.push(cursor);
  pushPart(obj5);

  const xrefStart = cursor;
  const xrefLines = ["xref", "0 6", "0000000000 65535 f "];
  for (let i = 1; i <= 5; i++) {
    xrefLines.push(`${String(offsets[i] ?? 0).padStart(10, "0")} 00000 n `);
  }
  const trailer = enc.encode(
    `${xrefLines.join("\n")}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );
  parts.push(trailer);

  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
