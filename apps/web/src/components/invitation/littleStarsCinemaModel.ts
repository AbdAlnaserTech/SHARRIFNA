/**
 * Little Stars Cinema (anime-kids-balloons v2) — Pure Data Model,
 * Movie Poster Canvas Renderer, Perforated Ticket Renderer, and Seat Map Logic.
 *
 * Deterministic pure functions, no Unicode emojis, no fake QR codes.
 */

export const CINEMA_PALETTE = {
  red: "#A71930",
  charcoal: "#111116",
  popcorn: "#FFD166",
  silver: "#C9CDD4",
  ivory: "#FFF8EC",
} as const;

export type CinemaEventKind = "birthday" | "kg_graduation" | "kids_party";

export const CINEMA_EVENT_LABELS: Array<{
  key: CinemaEventKind;
  ar: string;
  en: string;
}> = [
  { key: "birthday", ar: "عيد ميلاد", en: "Birthday Premiere" },
  { key: "kg_graduation", ar: "تخرج روضة", en: "KG Graduation" },
  { key: "kids_party", ar: "حفل أطفال خاص", en: "Kids Special Party" },
];

export type PosterStyleKey = "adventure" | "comedy" | "premiere";

export const POSTER_STYLES: Array<{
  key: PosterStyleKey;
  ar: string;
  en: string;
  topBg: string;
  bottomBg: string;
  accent: string;
  genreAr: string;
  genreEn: string;
}> = [
  {
    key: "adventure",
    ar: "المغامرات",
    en: "Adventure",
    topBg: "#1A2942",
    bottomBg: "#0D111A",
    accent: "#FFD166",
    genreAr: "مغامرة عائلية",
    genreEn: "FAMILY ADVENTURE",
  },
  {
    key: "comedy",
    ar: "الكوميديا",
    en: "Comedy",
    topBg: "#4B1424",
    bottomBg: "#151118",
    accent: "#FFB703",
    genreAr: "كوميديا وضحكات",
    genreEn: "COMEDY SPECIAL",
  },
  {
    key: "premiere",
    ar: "العرض السينمائي الفاخر",
    en: "Luxury Premiere",
    topBg: "#24070D",
    bottomBg: "#0B0B0E",
    accent: "#FFD166",
    genreAr: "عرض أول حصري",
    genreEn: "VIP PREMIERE",
  },
];

export function sanitizeCinemaText(input: string, maxLen = 140): string {
  return String(input || "")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLen);
}

/** Deterministic unique ticket reference bound to invitation scope + guest name */
export function buildCinemaTicketCode(scope: string, guestName: string): string {
  const raw = `${scope}|${guestName.trim().toLowerCase()}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const num = (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `LSC-${num}`;
}

export interface PosterRenderInput {
  style: PosterStyleKey;
  childName: string;
  movieTitle: string;
  ageLabel: string;
  tagline: string;
  genreLabel: string;
  accentHex: string;
  hostsName: string;
  dateLabel: string;
  photoImg?: HTMLImageElement | null;
  cropZoom: number; // 1.0 - 2.4
  cropOffsetX: number; // -100 to 100
  cropOffsetY: number; // -100 to 100
  isAr: boolean;
}

/** High-resolution 1080x1600 Movie Poster Canvas renderer */
export function renderMoviePosterCanvas(
  canvas: HTMLCanvasElement,
  input: PosterRenderInput
): void {
  const w = 1080;
  const h = 1600;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const spec = POSTER_STYLES.find((s) => s.key === input.style) || POSTER_STYLES[2]!;
  const safeAccent = /^#[0-9A-Fa-f]{6}$/.test(input.accentHex) ? input.accentHex : spec.accent;

  // Backdrop gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, spec.topBg);
  grad.addColorStop(1, spec.bottomBg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle theater spotlight beam
  const spot = ctx.createRadialGradient(w / 2, 120, 40, w / 2, 540, 680);
  spot.addColorStop(0, "rgba(255, 209, 102, 0.25)");
  spot.addColorStop(1, "rgba(255, 209, 102, 0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  // Outer silver-and-gold double frame
  ctx.strokeStyle = safeAccent;
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.strokeStyle = "rgba(201,205,212,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, w - 116, h - 116);

  // Photo window (works seamlessly even without an uploaded photo)
  const px = 110;
  const py = 200;
  const pw = w - 220;
  const ph = 780;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 24);
  ctx.clip();

  if (input.photoImg && input.photoImg.complete && input.photoImg.naturalWidth > 0) {
    const img = input.photoImg;
    const baseScale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
    const zoom = Math.max(1, Math.min(2.4, input.cropZoom || 1));
    const dw = img.naturalWidth * baseScale * zoom;
    const dh = img.naturalHeight * baseScale * zoom;
    const ox = ((input.cropOffsetX || 0) / 100) * Math.max(0, (dw - pw) * 0.5);
    const oy = ((input.cropOffsetY || 0) / 100) * Math.max(0, (dh - ph) * 0.5);
    ctx.drawImage(img, px + (pw - dw) / 2 + ox, py + (ph - dh) / 2 + oy, dw, dh);
  } else {
    // Elegant typographic cinema poster emblem when no personal photo is provided
    const pGrad = ctx.createLinearGradient(px, py, px, py + ph);
    pGrad.addColorStop(0, "#1D1B22");
    pGrad.addColorStop(1, "#A71930");
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, py, pw, ph);

    ctx.strokeStyle = safeAccent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, py + ph / 2, 170, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = safeAccent;
    ctx.beginPath();
    ctx.moveTo(w / 2, py + ph / 2 - 110);
    ctx.lineTo(w / 2 + 28, py + ph / 2 - 28);
    ctx.lineTo(w / 2 + 112, py + ph / 2 - 28);
    ctx.lineTo(w / 2 + 44, py + ph / 2 + 22);
    ctx.lineTo(w / 2 + 70, py + ph / 2 + 104);
    ctx.lineTo(w / 2, py + ph / 2 + 54);
    ctx.lineTo(w / 2 - 70, py + ph / 2 + 104);
    ctx.lineTo(w / 2 - 44, py + ph / 2 + 22);
    ctx.lineTo(w / 2 - 112, py + ph / 2 - 28);
    ctx.lineTo(w / 2 - 28, py + ph / 2 - 28);
    ctx.closePath();
    ctx.fill();
  }

  // Bottom vignette for title legibility
  const vig = ctx.createLinearGradient(0, py + ph - 220, 0, py + ph);
  vig.addColorStop(0, "rgba(17,17,22,0)");
  vig.addColorStop(1, "rgba(17,17,22,0.9)");
  ctx.fillStyle = vig;
  ctx.fillRect(px, py + ph - 220, pw, 220);
  ctx.restore();

  ctx.strokeStyle = safeAccent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 24);
  ctx.stroke();

  ctx.direction = input.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  // Top genre badge
  ctx.fillStyle = safeAccent;
  ctx.font = `700 28px "Tajawal", sans-serif`;
  ctx.fillText(sanitizeCinemaText(input.genreLabel || (input.isAr ? spec.genreAr : spec.genreEn), 36), w / 2, 134);

  // Starring label
  ctx.fillStyle = "#C9CDD4";
  ctx.font = `600 28px "Tajawal", sans-serif`;
  ctx.fillText(input.isAr ? "بطولة النجم" : "STARRING", w / 2, 1060);

  // Child name
  ctx.fillStyle = safeAccent;
  ctx.font = `700 68px "Amiri", "Tajawal", serif`;
  ctx.fillText(sanitizeCinemaText(input.childName || (input.isAr ? "بطل العرض" : "Our Little Star"), 40), w / 2, 1145);

  // Movie title
  ctx.fillStyle = "#FFF8EC";
  ctx.font = `800 54px "Amiri", "Tajawal", serif`;
  ctx.fillText(sanitizeCinemaText(input.movieTitle || (input.isAr ? "فيلم العمر" : "The Premiere"), 46), w / 2, 1235);

  // Age & Tagline
  ctx.fillStyle = "#FFD166";
  ctx.font = `700 32px "Tajawal", sans-serif`;
  ctx.fillText(
    [sanitizeCinemaText(input.ageLabel, 24), sanitizeCinemaText(input.tagline, 60)].filter(Boolean).join(" · "),
    w / 2,
    1308
  );

  // Billing block footer
  ctx.fillStyle = "rgba(201,205,212,0.85)";
  ctx.font = `600 24px "Tajawal", sans-serif`;
  ctx.fillText(
    sanitizeCinemaText(input.hostsName || (input.isAr ? "ليلة سينما الصغار" : "Little Stars Cinema"), 60),
    w / 2,
    1410
  );
  if (input.dateLabel) {
    ctx.fillStyle = safeAccent;
    ctx.font = `700 26px "Tajawal", sans-serif`;
    ctx.fillText(sanitizeCinemaText(input.dateLabel, 48), w / 2, 1465);
  }
}

/** Crisp 1200x520 PNG perforated ticket keepsake (ZERO fake QR codes) */
export function renderCinemaTicketCanvas(
  canvas: HTMLCanvasElement,
  params: {
    guestName: string;
    movieTitle: string;
    ticketCode: string;
    dateLabel: string;
    venueLabel: string;
    seatLabel?: string;
    verificationNote?: string;
    isAr: boolean;
  }
): void {
  const w = 1200;
  const h = 520;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#111116";
  ctx.fillRect(0, 0, w, h);

  // Ivory ticket body with side notches
  ctx.fillStyle = "#FFF8EC";
  ctx.beginPath();
  ctx.roundRect(40, 40, w - 80, h - 80, 26);
  ctx.fill();

  // Crimson accent inner border
  ctx.strokeStyle = "#A71930";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(62, 62, w - 124, h - 124, 18);
  ctx.stroke();

  // Perforated tear line
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "#A71930";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(855, 48);
  ctx.lineTo(855, h - 48);
  ctx.stroke();
  ctx.restore();

  // Cutout circles
  ctx.fillStyle = "#111116";
  [
    [855, 40],
    [855, h - 40],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx ?? 0, cy ?? 0, 24, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  // Main body
  ctx.fillStyle = "#A71930";
  ctx.font = `800 28px "Tajawal", sans-serif`;
  ctx.fillText(params.isAr ? "تذكرة العرض الأول" : "ADMIT ONE · PREMIERE", 455, 130);

  ctx.fillStyle = "#111116";
  ctx.font = `800 54px "Amiri", "Tajawal", serif`;
  ctx.fillText(sanitizeCinemaText(params.movieTitle, 44), 455, 220);

  ctx.fillStyle = "#A71930";
  ctx.font = `700 36px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr ? `الضيف: ${sanitizeCinemaText(params.guestName, 36)}` : `Guest: ${sanitizeCinemaText(params.guestName, 36)}`,
    455,
    295
  );

  ctx.fillStyle = "#3A3A44";
  ctx.font = `600 24px "Tajawal", sans-serif`;
  ctx.fillText(
    [params.dateLabel, params.venueLabel].filter(Boolean).join(" · ").slice(0, 62),
    455,
    365
  );

  if (params.seatLabel) {
    ctx.fillStyle = "#111116";
    ctx.font = `700 24px "Tajawal", sans-serif`;
    ctx.fillText(params.seatLabel, 455, 415);
  }

  // Stub section (right side)
  ctx.fillStyle = "#A71930";
  ctx.font = `800 24px "Tajawal", sans-serif`;
  ctx.fillText(params.isAr ? "رقم التذكرة" : "TICKET NO.", 1005, 190);
  ctx.fillStyle = "#111116";
  ctx.font = `800 34px "Courier New", monospace`;
  ctx.fillText(params.ticketCode, 1005, 255);
  ctx.fillStyle = "#6B6B76";
  ctx.font = `600 18px "Tajawal", sans-serif`;
  ctx.fillText(
    params.verificationNote || (params.isAr ? "للتحقق عند المدخل" : "Show at entrance"),
    1005,
    320
  );
}

/* ============================================================================
 * Interactive Cinema Seating Model (prevents duplicate reservation per session)
 * ========================================================================== */

export interface CinemaSeat {
  id: string; // e.g., A1
  row: string;
  col: number;
  side: "left" | "right";
  reservedBy?: string | null;
}

export function createCinemaSeatGrid(rowsCount: number, seatsPerSide: number): CinemaSeat[] {
  const safeRows = Math.max(2, Math.min(8, rowsCount));
  const safeCols = Math.max(2, Math.min(5, seatsPerSide));
  const rowLetters = "ABCDEFGH";
  const seats: CinemaSeat[] = [];
  for (let r = 0; r < safeRows; r++) {
    const row = rowLetters[r] || `R${r + 1}`;
    for (let c = 1; c <= safeCols * 2; c++) {
      seats.push({
        id: `${row}${c}`,
        row,
        col: c,
        side: c <= safeCols ? "left" : "right",
        reservedBy: null,
      });
    }
  }
  return seats;
}

export function tryReserveCinemaSeat(
  seats: CinemaSeat[],
  seatId: string,
  guestKey: string
): { ok: boolean; reason?: "not_found" | "already_taken"; nextSeats: CinemaSeat[] } {
  const cleanGuest = sanitizeCinemaText(guestKey, 48);
  if (!cleanGuest) return { ok: false, reason: "not_found", nextSeats: seats };
  const target = seats.find((s) => s.id === seatId);
  if (!target) return { ok: false, reason: "not_found", nextSeats: seats };
  if (target.reservedBy && target.reservedBy !== cleanGuest) {
    return { ok: false, reason: "already_taken", nextSeats: seats };
  }
  const nextSeats = seats.map((s) => {
    // Release guest's previous seat so each guest holds 1 seat cleanly
    if (s.reservedBy === cleanGuest && s.id !== seatId) {
      return { ...s, reservedBy: null };
    }
    if (s.id === seatId) {
      return { ...s, reservedBy: cleanGuest };
    }
    return s;
  });
  return { ok: true, nextSeats };
}
