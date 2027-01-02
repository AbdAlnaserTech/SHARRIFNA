/**
 * Star Studio (anime-soccer-striker v2) — Pure Data Model,
 * Album Cover Canvas Renderer (1080x1080 & 1080x1920 PNG),
 * and Real-Sample Voice Wave Art Circular Renderer.
 *
 * Pure deterministic code — zero fake waveforms, zero Unicode emojis.
 */

export const STUDIO_PALETTE = {
  purple: "#8547FF",
  cyan: "#30EAF2",
  pink: "#FF459D",
  midnight: "#0B0914",
  chrome: "#D9DBE7",
} as const;

export interface StarTrackSpec {
  id: string;
  num: string;
  ar: string;
  en: string;
  targetId: string;
}

export const STAR_TRACKS: StarTrackSpec[] = [
  { id: "star", num: "01", ar: "نجم الحفل", en: "The Star", targetId: "ss-track-01" },
  { id: "message", num: "02", ar: "رسالة الدعوة", en: "Invitation", targetId: "ss-track-02" },
  { id: "schedule", num: "03", ar: "موعد الاحتفال", en: "Showtime", targetId: "ss-track-03" },
  { id: "location", num: "04", ar: "موقع الاستوديو", en: "Studio Location", targetId: "ss-track-04" },
  { id: "wishes", num: "05", ar: "أرسل تهنئتك", en: "Voice Wave Wish", targetId: "ss-track-05" },
  { id: "rsvp", num: "06", ar: "تأكيد الحضور", en: "Guestlist RSVP", targetId: "ss-track-06" },
  { id: "keepsake", num: "07", ar: "الذكرى الخاصة", en: "Private Album", targetId: "ss-track-07" },
];

export type AlbumCoverStyleKey = "neon_studio" | "chrome_edition" | "minimal_vinyl";

export const ALBUM_COVER_STYLES: Array<{
  key: AlbumCoverStyleKey;
  ar: string;
  en: string;
  bgA: string;
  bgB: string;
  accent: string;
}> = [
  { key: "neon_studio", ar: "Neon Studio", en: "Neon Studio", bgA: "#1B0B3B", bgB: "#0B0914", accent: "#8547FF" },
  { key: "chrome_edition", ar: "Chrome Edition", en: "Chrome Edition", bgA: "#2E3142", bgB: "#0B0914", accent: "#D9DBE7" },
  { key: "minimal_vinyl", ar: "Minimal Vinyl", en: "Minimal Vinyl", bgA: "#12101B", bgB: "#07060C", accent: "#30EAF2" },
];

export function sanitizeStudioText(input: string, maxLen = 120): string {
  return String(input || "")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLen);
}

/** Deterministic circular peak normalization for real Web Audio RMS samples */
export function normalizeWaveSamples(rawSamples: number[], targetBuckets = 72): number[] {
  if (!Array.isArray(rawSamples) || rawSamples.length === 0) return [];
  const buckets: number[] = [];
  const step = rawSamples.length / targetBuckets;
  let maxVal = 0.01;
  for (let i = 0; i < targetBuckets; i++) {
    const start = Math.floor(i * step);
    const end = Math.max(start + 1, Math.floor((i + 1) * step));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end && j < rawSamples.length; j++) {
      const v = Number(rawSamples[j]) || 0;
      sum += Math.max(0, v);
      count++;
    }
    const avg = count > 0 ? sum / count : 0;
    if (avg > maxVal) maxVal = avg;
    buckets.push(avg);
  }
  return buckets.map((b) => Math.max(0.08, Math.min(1, b / maxVal)));
}

export interface AlbumCoverRenderInput {
  style: AlbumCoverStyleKey;
  format: "square" | "story"; // 1080x1080 or 1080x1920
  albumTitle: string;
  starName: string;
  ageLabel: string;
  hideAge: boolean;
  tagline: string;
  accentHex: string;
  showFrame: boolean;
  photoImg?: HTMLImageElement | null;
  cropZoom: number;
  cropX: number;
  cropY: number;
  isAr: boolean;
}

/** High-resolution Album Cover PNG renderer (1080x1080 or 1080x1920) */
export function renderAlbumCoverCanvas(
  canvas: HTMLCanvasElement,
  input: AlbumCoverRenderInput
): void {
  const w = 1080;
  const h = input.format === "story" ? 1920 : 1080;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const spec = ALBUM_COVER_STYLES.find((s) => s.key === input.style) || ALBUM_COVER_STYLES[0]!;
  const safeAccent = /^#[0-9A-Fa-f]{6}$/.test(input.accentHex) ? input.accentHex : spec.accent;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, spec.bgA);
  bg.addColorStop(1, spec.bgB);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient neon glow
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.36, 560);
  glow.addColorStop(0, `${safeAccent}55`);
  glow.addColorStop(1, "rgba(11,9,20,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (input.showFrame) {
    ctx.strokeStyle = safeAccent;
    ctx.lineWidth = 5;
    ctx.strokeRect(44, 44, w - 88, h - 88);
    ctx.strokeStyle = "rgba(217,219,231,0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(62, 62, w - 124, h - 124);
  }

  // Photo or Vinyl centerpiece
  const centerY = input.format === "story" ? 720 : 420;
  const radius = input.format === "story" ? 310 : 250;

  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, centerY, radius, 0, Math.PI * 2);
  ctx.clip();

  if (input.photoImg && input.photoImg.complete && input.photoImg.naturalWidth > 0) {
    const img = input.photoImg;
    const base = Math.max((radius * 2) / img.naturalWidth, (radius * 2) / img.naturalHeight);
    const z = Math.max(1, Math.min(2.4, input.cropZoom || 1));
    const dw = img.naturalWidth * base * z;
    const dh = img.naturalHeight * base * z;
    const ox = ((input.cropX || 0) / 100) * Math.max(0, (dw - radius * 2) * 0.5);
    const oy = ((input.cropY || 0) / 100) * Math.max(0, (dh - radius * 2) * 0.5);
    ctx.drawImage(img, w / 2 - dw / 2 + ox, centerY - dh / 2 + oy, dw, dh);
  } else {
    // Sleek vinyl grooves disc when no photo uploaded
    const disc = ctx.createRadialGradient(w / 2, centerY, 20, w / 2, centerY, radius);
    disc.addColorStop(0, "#1C1829");
    disc.addColorStop(0.32, safeAccent);
    disc.addColorStop(0.65, "#151221");
    disc.addColorStop(1, "#0B0914");
    ctx.fillStyle = disc;
    ctx.fillRect(w / 2 - radius, centerY - radius, radius * 2, radius * 2);

    ctx.strokeStyle = "rgba(217,219,231,0.22)";
    ctx.lineWidth = 2;
    for (let r = 90; r < radius; r += 26) {
      ctx.beginPath();
      ctx.arc(w / 2, centerY, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#D9DBE7";
    ctx.beginPath();
    ctx.arc(w / 2, centerY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0B0914";
    ctx.beginPath();
    ctx.arc(w / 2, centerY, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = safeAccent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w / 2, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.direction = input.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  const textBaseY = input.format === "story" ? 1240 : 790;
  ctx.fillStyle = safeAccent;
  ctx.font = `700 30px "Tajawal", sans-serif`;
  ctx.fillText(sanitizeStudioText(input.albumTitle || "STAR STUDIO", 40), w / 2, textBaseY);

  ctx.fillStyle = "#D9DBE7";
  ctx.font = `800 66px "Tajawal", sans-serif`;
  ctx.fillText(
    sanitizeStudioText(input.starName || (input.isAr ? "نجم الحفل" : "The Star"), 36),
    w / 2,
    textBaseY + 86
  );

  if (!input.hideAge && input.ageLabel) {
    ctx.fillStyle = "#30EAF2";
    ctx.font = `700 32px "Tajawal", sans-serif`;
    ctx.fillText(sanitizeStudioText(input.ageLabel, 24), w / 2, textBaseY + 146);
  }

  ctx.fillStyle = "rgba(217,219,231,0.8)";
  ctx.font = `600 28px "Tajawal", sans-serif`;
  ctx.fillText(
    sanitizeStudioText(input.tagline || (input.isAr ? "ليلة استوديو النجوم" : "Star Studio Night"), 60),
    w / 2,
    textBaseY + (input.hideAge ? 148 : 204)
  );
}

/**
 * Renders REAL circular Voice Wave Art around a vinyl centerpiece (1080x1080 PNG).
 * Requires genuine normalized samples captured from Web Audio API — never fabricates waves.
 */
export function renderVoiceWaveArtCanvas(
  canvas: HTMLCanvasElement,
  params: {
    samples: number[]; // Normalized 0..1 from real mic recording
    senderName: string;
    waveColor: string;
    style: "radial" | "bars";
    isAr: boolean;
  }
): void {
  const size = 1080;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#0B0914";
  ctx.fillRect(0, 0, size, size);

  const safeColor = /^#[0-9A-Fa-f]{6}$/.test(params.waveColor) ? params.waveColor : "#8547FF";
  const cx = size / 2;
  const cy = size / 2 - 40;
  const innerR = 160;
  const maxBar = 210;

  // Center vinyl disc
  ctx.fillStyle = "#171326";
  ctx.strokeStyle = "#D9DBE7";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const normalized = params.samples;
  if (normalized.length > 0) {
    ctx.strokeStyle = safeColor;
    ctx.fillStyle = safeColor;
    if (params.style === "radial") {
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      normalized.forEach((amp, i) => {
        const angle = (i / normalized.length) * Math.PI * 2 - Math.PI / 2;
        const r1 = innerR + 18;
        const r2 = r1 + Math.max(12, amp * maxBar);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.stroke();
      });
    } else {
      const startX = 110;
      const barW = (size - 220) / normalized.length;
      normalized.forEach((amp, i) => {
        const bh = Math.max(14, amp * 340);
        ctx.fillRect(startX + i * barW + 2, cy - bh / 2, Math.max(3, barW - 4), bh);
      });
    }
  }

  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = "#D9DBE7";
  ctx.font = `700 36px "Tajawal", sans-serif`;
  ctx.fillText(
    sanitizeStudioText(params.senderName || (params.isAr ? "تهنئة صوتية حقيقية" : "Voice Wave Art"), 36),
    cx,
    920
  );
  ctx.fillStyle = safeColor;
  ctx.font = `600 24px "Tajawal", sans-serif`;
  ctx.fillText(
    params.isAr ? "موجة صوتية مسجلة · استوديو النجوم" : "Real Voice Waveform · Star Studio",
    cx,
    975
  );
}
