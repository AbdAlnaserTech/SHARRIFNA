export const ARTIST_PALETTE = {
  cobaltBlue: "#2455E6",
  sunYellow: "#FFD43B",
  coralPink: "#FF647C",
  pistachioGreen: "#A8D98D",
  creativeOrange: "#FF783D",
  canvasWhite: "#FAF8F2",
  galleryInk: "#1B2230",
  paperBorder: "#E5DFD2",
  mutedSlate: "#5A6270",
} as const;

export const ARTIST_BRUSH_COLORS: ReadonlyArray<{ hex: string; ar: string; en: string }> = [
  { hex: ARTIST_PALETTE.cobaltBlue, ar: "أزرق كوبالت", en: "Cobalt Blue" },
  { hex: ARTIST_PALETTE.sunYellow, ar: "أصفر الشمس", en: "Sun Yellow" },
  { hex: ARTIST_PALETTE.coralPink, ar: "وردي مرجاني", en: "Coral Pink" },
  { hex: ARTIST_PALETTE.pistachioGreen, ar: "أخضر فستقي", en: "Pistachio Green" },
  { hex: ARTIST_PALETTE.creativeOrange, ar: "برتقالي إبداعي", en: "Creative Orange" },
  { hex: ARTIST_PALETTE.galleryInk, ar: "حبر فحمي", en: "Charcoal Ink" },
];

export const ARTIST_MEDIA = {
  entrance: "/images/templates/little-artist-gallery/01-gallery-entrance.webp",
  workshop: "/images/templates/little-artist-gallery/02-workshop.webp",
  texture: "/images/templates/little-artist-gallery/03-paint-texture.webp",
  masterpiece: "/images/templates/little-artist-gallery/04-masterpiece.webp",
  materials: "/images/templates/little-artist-gallery/05-art-materials.webp",
  celebration: "/images/templates/little-artist-gallery/06-celebration.webp",
  artistKit: "/images/templates/little-artist-gallery/07-artist-kit.webp",
  exhibition: "/images/templates/little-artist-gallery/08-exhibition.webp",
  video: "/images/templates/little-artist-gallery/intro.mp4",
} as const;

export type ArtistMediaSlot = Exclude<keyof typeof ARTIST_MEDIA, "video">;

export type GalleryWallKey =
  | "artist"
  | "invite"
  | "studio"
  | "masterpiece"
  | "date"
  | "location";

export const GALLERY_WALLS: ReadonlyArray<{
  key: GalleryWallKey;
  wallNumber: string;
  labelAr: string;
  labelEn: string;
}> = [
  { key: "artist", wallNumber: "01", labelAr: "الفنان", labelEn: "Artist" },
  { key: "invite", wallNumber: "02", labelAr: "الدعوة", labelEn: "Invite" },
  { key: "studio", wallNumber: "03", labelAr: "مرسم الضيوف", labelEn: "Studio" },
  { key: "masterpiece", wallNumber: "04", labelAr: "اللوحة الجماعية", labelEn: "Masterpiece" },
  { key: "date", wallNumber: "05", labelAr: "الموعد", labelEn: "Schedule" },
  { key: "location", wallNumber: "06", labelAr: "الموقع والحضور", labelEn: "RSVP & Map" },
];

export type MasterpieceLayoutMode = "grid" | "heart" | "age" | "initial";
export type StencilKey = "none" | "star" | "flower" | "sun" | "butterfly" | "heart" | "house";
export type ArtworkStatus = "pending" | "approved" | "hidden";

export interface ArtistArtworkContribution {
  id: string;
  invitationScope: string;
  guestOwnerId: string;
  guestDisplayName: string;
  showAuthorName: boolean;
  message: string;
  dataUrl: string;
  status: ArtworkStatus;
  orderIndex: number;
  createdAt: string;
  consentGiven: true;
}

export interface ArtistGalleryState {
  submissionsOpen: boolean;
  layoutMode: MasterpieceLayoutMode;
  artworks: ArtistArtworkContribution[];
}

export const EMPTY_GALLERY_STATE: ArtistGalleryState = {
  submissionsOpen: true,
  layoutMode: "grid",
  artworks: [],
};

export function sanitizeArtistText(raw: string | null | undefined, maxLength = 80): string {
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

export function canGuestModifyArtwork(
  artwork: Pick<ArtistArtworkContribution, "invitationScope" | "guestOwnerId">,
  activeInvitationScope: string,
  activeGuestId: string,
): boolean {
  if (!activeInvitationScope || !activeGuestId) return false;
  return (
    artwork.invitationScope === activeInvitationScope &&
    artwork.guestOwnerId === activeGuestId
  );
}

export function filterApprovedArtworksForScope(
  artworks: ReadonlyArray<ArtistArtworkContribution>,
  invitationScope: string,
): ArtistArtworkContribution[] {
  return artworks
    .filter((item) => item.invitationScope === invitationScope && item.status === "approved")
    .sort((a, b) => a.orderIndex - b.orderIndex || a.createdAt.localeCompare(b.createdAt));
}

export function loadArtistGalleryState(invitationScope: string): ArtistGalleryState {
  if (typeof window === "undefined") return { ...EMPTY_GALLERY_STATE };
  try {
    const raw = window.localStorage.getItem(`invailix:little-artist:${invitationScope}`);
    if (!raw) return { ...EMPTY_GALLERY_STATE };
    const parsed = JSON.parse(raw) as Partial<ArtistGalleryState>;
    const artworks = Array.isArray(parsed.artworks)
      ? parsed.artworks.filter(
          (item): item is ArtistArtworkContribution =>
            Boolean(item && item.id && item.invitationScope === invitationScope && item.dataUrl),
        )
      : [];
    const layoutMode: MasterpieceLayoutMode =
      parsed.layoutMode === "heart" ||
      parsed.layoutMode === "age" ||
      parsed.layoutMode === "initial"
        ? parsed.layoutMode
        : "grid";
    return {
      submissionsOpen: parsed.submissionsOpen !== false,
      layoutMode,
      artworks,
    };
  } catch {
    return { ...EMPTY_GALLERY_STATE };
  }
}

export function saveArtistGalleryState(
  invitationScope: string,
  state: ArtistGalleryState,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `invailix:little-artist:${invitationScope}`,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function getOrCreateLocalGuestId(invitationScope: string): string {
  if (typeof window === "undefined") return "guest-ssr";
  const key = `invailix:little-artist-guest:${invitationScope}`;
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const generated = `guest-${Date.now().toString(36)}-${(
      (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function"
        ? crypto.getRandomValues(new Uint32Array(1))[0]
        : 104729) ?? 104729
    ).toString(36)}`;
    window.localStorage.setItem(key, generated);
    return generated;
  } catch {
    return `guest-${Date.now().toString(36)}`;
  }
}

export interface SlotCoord {
  xPct: number;
  yPct: number;
  sizePct: number;
}

export function computeMasterpieceSlotPositions(
  count: number,
  layout: MasterpieceLayoutMode,
): SlotCoord[] {
  if (count <= 0) return [];

  if (layout === "heart") {
    const coords: SlotCoord[] = [];
    const sizePct = count <= 6 ? 24 : count <= 12 ? 17 : 12;
    for (let i = 0; i < count; i += 1) {
      const t = (i / Math.max(1, count)) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      coords.push({
        xPct: 50 + hx * 2.25,
        yPct: 52 + hy * 2.25,
        sizePct,
      });
    }
    return coords;
  }

  if (layout === "age") {
    // Arranged along a bold diagonal ribbon silhouette framing the age centerpiece
    const cols = Math.max(2, Math.ceil(Math.sqrt(count)));
    const rows = Math.ceil(count / cols);
    const sizePct = Math.min(26, Math.max(11, 78 / Math.max(cols, rows)));
    return Array.from({ length: count }).map((_, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      return {
        xPct: 16 + ((c + 0.5) / cols) * 68,
        yPct: 24 + ((r + 0.5) / rows) * 64,
        sizePct,
      };
    });
  }

  if (layout === "initial") {
    // Two-column monogram gallery arrangement framing the artist initial
    const cols = Math.max(2, Math.ceil(Math.sqrt(count)));
    const rows = Math.ceil(count / cols);
    const sizePct = Math.min(25, Math.max(11, 76 / Math.max(cols, rows)));
    return Array.from({ length: count }).map((_, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      return {
        xPct: 14 + ((c + 0.5) / cols) * 72,
        yPct: 20 + ((r + 0.5) / rows) * 68,
        sizePct,
      };
    });
  }

  // Default balanced square art grid
  const cols = Math.max(1, Math.ceil(Math.sqrt(count)));
  const rows = Math.ceil(count / cols);
  const sizePct = Math.min(34, Math.max(11, 82 / Math.max(cols, rows)));
  return Array.from({ length: count }).map((_, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    return {
      xPct: 10 + ((c + 0.5) / cols) * 80,
      yPct: 12 + ((r + 0.5) / rows) * 76,
      sizePct,
    };
  });
}

/**
 * Extensible future physical merchandise schema.
 * Intentionally excludes prices, SKUs, carts, or fake checkout state.
 */
export interface FutureArtistKitItem {
  id: string;
  key:
    | "print-masterpiece"
    | "frame-masterpiece"
    | "art-mugs"
    | "artist-bag"
    | "sketchbooks"
    | "custom-favors";
  titleAr: string;
  titleEn: string;
  availability: "planned";
  customizableFields: readonly string[];
}

export const FUTURE_ARTIST_KIT_ITEMS: ReadonlyArray<FutureArtistKitItem> = [
  {
    id: "kit-print",
    key: "print-masterpiece",
    titleAr: "طباعة اللوحة الجماعية",
    titleEn: "Fine-Art Masterpiece Print",
    availability: "planned",
    customizableFields: ["exhibitionTitle", "layoutMode"],
  },
  {
    id: "kit-frame",
    key: "frame-masterpiece",
    titleAr: "تأطير اللوحة",
    titleEn: "Gallery Wood Framing",
    availability: "planned",
    customizableFields: ["frameTone", "dimensions"],
  },
  {
    id: "kit-mugs",
    key: "art-mugs",
    titleAr: "طباعة الرسومات على أكواب",
    titleEn: "Artwork Ceramic Mugs",
    availability: "planned",
    customizableFields: ["artworkId", "artistName"],
  },
  {
    id: "kit-bag",
    key: "artist-bag",
    titleAr: "حقيبة الفنان الصغير",
    titleEn: "Little Artist Tote Bag",
    availability: "planned",
    customizableFields: ["artistName", "accentColor"],
  },
  {
    id: "kit-sketchbooks",
    key: "sketchbooks",
    titleAr: "دفاتر رسم مخصصة",
    titleEn: "Custom Sketchbooks",
    availability: "planned",
    customizableFields: ["artistName", "eventDate"],
  },
  {
    id: "kit-favors",
    key: "custom-favors",
    titleAr: "توزيعات فنية باسم الطفل",
    titleEn: "Personalized Art Favors",
    availability: "planned",
    customizableFields: ["artistName", "exhibitionTitle"],
  },
];

export interface PaintJarCountdownSnapshot {
  valid: boolean;
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  daysLevel: number;
  hoursLevel: number;
  minutesLevel: number;
  secondsLevel: number;
}

export function formatPaintJarCountdown(
  targetIso: string | Date | null | undefined,
  nowMs: number,
): PaintJarCountdownSnapshot {
  if (!targetIso) {
    return {
      valid: false,
      expired: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysLevel: 0,
      hoursLevel: 0,
      minutesLevel: 0,
      secondsLevel: 0,
    };
  }
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return {
      valid: false,
      expired: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysLevel: 0,
      hoursLevel: 0,
      minutesLevel: 0,
      secondsLevel: 0,
    };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      valid: true,
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysLevel: 0.08,
      hoursLevel: 0.08,
      minutesLevel: 0.08,
      secondsLevel: 0.08,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    valid: true,
    expired: false,
    days,
    hours,
    minutes,
    seconds,
    daysLevel: Math.min(1, Math.max(0.12, days / 30)),
    hoursLevel: Math.min(1, Math.max(0.12, hours / 24)),
    minutesLevel: Math.min(1, Math.max(0.12, minutes / 60)),
    secondsLevel: Math.min(1, Math.max(0.12, seconds / 60)),
  };
}

export type MasterpieceExportFormat = "square3000" | "poster3000x4000" | "story1080x1920";

export async function renderMasterpieceExportDataUrl(params: {
  format: MasterpieceExportFormat;
  artworks: ReadonlyArray<ArtistArtworkContribution>;
  layout: MasterpieceLayoutMode;
  exhibitionTitle: string;
  artistName: string;
  artistAge?: string;
  hideAge?: boolean;
  locale: "ar" | "en";
}): Promise<string | null> {
  if (typeof document === "undefined") return null;
  const dims =
    params.format === "poster3000x4000"
      ? { width: 3000, height: 4000 }
      : params.format === "story1080x1920"
        ? { width: 1080, height: 1920 }
        : { width: 3000, height: 3000 };

  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isAr = params.locale === "ar";
  ctx.fillStyle = ARTIST_PALETTE.canvasWhite;
  ctx.fillRect(0, 0, dims.width, dims.height);

  // Subtle architectural gallery border
  const margin = Math.round(dims.width * 0.04);
  ctx.strokeStyle = ARTIST_PALETTE.cobaltBlue;
  ctx.lineWidth = Math.max(6, Math.round(dims.width * 0.004));
  ctx.strokeRect(margin, margin, dims.width - margin * 2, dims.height - margin * 2);

  // Color accent header dots
  const colors = [
    ARTIST_PALETTE.cobaltBlue,
    ARTIST_PALETTE.sunYellow,
    ARTIST_PALETTE.coralPink,
    ARTIST_PALETTE.pistachioGreen,
    ARTIST_PALETTE.creativeOrange,
  ];
  const dotR = Math.round(dims.width * 0.012);
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(dims.width / 2 + (i - 2) * (dotR * 3.2), margin * 2.2, dotR, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = "center";
  ctx.fillStyle = ARTIST_PALETTE.galleryInk;
  ctx.font = `800 ${Math.round(dims.width * 0.042)}px sans-serif`;
  ctx.fillText(
    sanitizeArtistText(params.exhibitionTitle, 48) ||
      (isAr ? "معرض الفنان الصغير" : "The Little Artist Gallery"),
    dims.width / 2,
    margin * 3.7,
  );

  ctx.fillStyle = ARTIST_PALETTE.mutedSlate;
  ctx.font = `700 ${Math.round(dims.width * 0.025)}px sans-serif`;
  const subText =
    !params.hideAge && params.artistAge
      ? isAr
        ? `${params.artistName} · ${params.artistAge} سنوات`
        : `${params.artistName} · Age ${params.artistAge}`
      : params.artistName;
  ctx.fillText(sanitizeArtistText(subText, 48), dims.width / 2, margin * 4.5);

  const areaTop = Math.round(dims.height * 0.22);
  const areaHeight = Math.round(dims.height * 0.68);
  const areaLeft = margin * 2;
  const areaWidth = dims.width - margin * 4;

  // Watermark label for age/initial formations
  if (params.layout === "age" && params.artistAge) {
    ctx.fillStyle = "rgba(36, 85, 230, 0.08)";
    ctx.font = `900 ${Math.round(areaWidth * 0.52)}px sans-serif`;
    ctx.fillText(params.artistAge, dims.width / 2, areaTop + areaHeight * 0.62);
  } else if (params.layout === "initial" && params.artistName) {
    ctx.fillStyle = "rgba(255, 100, 124, 0.09)";
    ctx.font = `900 ${Math.round(areaWidth * 0.52)}px sans-serif`;
    ctx.fillText(params.artistName.slice(0, 1), dims.width / 2, areaTop + areaHeight * 0.62);
  }

  const slots = computeMasterpieceSlotPositions(params.artworks.length, params.layout);
  for (let i = 0; i < params.artworks.length; i += 1) {
    const art = params.artworks[i];
    const slot = slots[i];
    if (!art || !slot) continue;
    const size = Math.round((slot.sizePct / 100) * Math.min(areaWidth, areaHeight));
    const cx = areaLeft + (slot.xPct / 100) * areaWidth;
    const cy = areaTop + (slot.yPct / 100) * areaHeight;

    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(27,34,48,0.16)";
    ctx.shadowBlur = Math.round(size * 0.08);
    ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = ARTIST_PALETTE.paperBorder;
    ctx.lineWidth = Math.max(2, Math.round(size * 0.025));
    ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);

    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const pad = Math.round(size * 0.07);
        ctx.drawImage(img, cx - size / 2 + pad, cy - size / 2 + pad, size - pad * 2, size - pad * 2);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = art.dataUrl;
    });

    if (art.showAuthorName && art.guestDisplayName) {
      ctx.fillStyle = ARTIST_PALETTE.mutedSlate;
      ctx.font = `600 ${Math.max(14, Math.round(size * 0.08))}px sans-serif`;
      ctx.fillText(sanitizeArtistText(art.guestDisplayName, 24), cx, cy + size / 2 + Math.round(size * 0.1));
    }
  }

  ctx.fillStyle = ARTIST_PALETTE.mutedSlate;
  ctx.font = `600 ${Math.round(dims.width * 0.018)}px sans-serif`;
  ctx.fillText(
    isAr
      ? `اللوحة الجماعية · ${params.artworks.length} مساهمة معتمدة`
      : `Collaborative Masterpiece · ${params.artworks.length} approved artworks`,
    dims.width / 2,
    dims.height - margin * 1.4,
  );

  return canvas.toDataURL("image/png");
}

/**
 * Wraps a JPEG binary stream inside a standards-compliant PDF 1.4 document blob
 * so hosts can print the collaborative masterpiece directly without external libraries.
 */
export function buildSimplePdfFromJpegDataUrl(
  jpegDataUrl: string,
  pageWidthPt = 595,
  pageHeightPt = 595,
  imageWidthPx = 1200,
  imageHeightPx = 1200,
): Blob {
  const base64 = jpegDataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const imgBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    imgBytes[i] = binary.charCodeAt(i);
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let cursor = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    cursor += bytes.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    cursor += b.length;
  };

  pushStr("%PDF-1.4\n");
  offsets.push(cursor);
  pushStr("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n");
  offsets.push(cursor);
  pushStr("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n");
  offsets.push(cursor);
  pushStr(
    `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >> endobj\n`,
  );
  offsets.push(cursor);
  pushStr(
    `4 0 obj << /Type /XObject /Subtype /Image /Width ${imageWidthPx} /Height ${imageHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >> stream\n`,
  );
  pushBytes(imgBytes);
  pushStr("\nendstream endobj\n");
  const content = `q ${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm /Im0 Do Q`;
  offsets.push(cursor);
  pushStr(`5 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj\n`);

  const xrefPos = cursor;
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const off of offsets) {
    pushStr(`${String(off).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(
    `trailer << /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`,
  );
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}
