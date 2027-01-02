export const ORBIT_PALETTE = {
  deepSpace: "#050A12",
  orbitalNavy: "#123B72",
  electricCyan: "#00D9FF",
  astronautOrange: "#FF6B24",
  spacecraftWhite: "#EDF3F7",
  titanium: "#8798AA",
  panelDark: "#0B1628",
  panelBorder: "#1E3A5F",
} as const;

export const ORBIT_MEDIA = {
  airlock: "/images/templates/orbit-one-mission-control/01-airlock.webp",
  missionControl: "/images/templates/orbit-one-mission-control/02-mission-control.webp",
  helmet: "/images/templates/orbit-one-mission-control/03-helmet.webp",
  cockpit: "/images/templates/orbit-one-mission-control/04-cockpit.webp",
  rocket: "/images/templates/orbit-one-mission-control/05-rocket.webp",
  lounge: "/images/templates/orbit-one-mission-control/06-lounge.webp",
  astronautKit: "/images/templates/orbit-one-mission-control/07-astronaut-kit.webp",
  observatory: "/images/templates/orbit-one-mission-control/08-earth-observatory.webp",
  video: "/images/templates/orbit-one-mission-control/intro.mp4",
} as const;

export type OrbitMediaSlot = Exclude<keyof typeof ORBIT_MEDIA, "video">;

export type OrbitStationKey =
  | "commander"
  | "briefing"
  | "spacecraft"
  | "simulator"
  | "crew"
  | "launchTime"
  | "coordinates"
  | "join";

export interface OrbitStationSpec {
  key: OrbitStationKey;
  code: string;
  labelAr: string;
  labelEn: string;
  angleDeg: number;
  ringRadius: number;
}

export const ORBIT_STATIONS: ReadonlyArray<OrbitStationSpec> = [
  { key: "commander", code: "CMD", labelAr: "قائد المهمة", labelEn: "COMMANDER", angleDeg: 270, ringRadius: 68 },
  { key: "briefing", code: "BRF", labelAr: "تفاصيل الاحتفال", labelEn: "MISSION BRIEFING", angleDeg: 315, ringRadius: 88 },
  { key: "spacecraft", code: "SHP", labelAr: "تصميم المركبة", labelEn: "SPACECRAFT", angleDeg: 10, ringRadius: 68 },
  { key: "simulator", code: "SIM", labelAr: "محاكي الطيران", labelEn: "FLIGHT SIMULATOR", angleDeg: 55, ringRadius: 88 },
  { key: "crew", code: "CRW", labelAr: "فريق الرحلة", labelEn: "CREW", angleDeg: 105, ringRadius: 68 },
  { key: "launchTime", code: "T-0", labelAr: "موعد الإطلاق", labelEn: "LAUNCH TIME", angleDeg: 150, ringRadius: 88 },
  { key: "coordinates", code: "GEO", labelAr: "موقع المناسبة", labelEn: "COORDINATES", angleDeg: 195, ringRadius: 68 },
  { key: "join", code: "RSVP", labelAr: "تأكيد الحضور", labelEn: "JOIN MISSION", angleDeg: 232, ringRadius: 88 },
];

export type DestinationKey = "moon" | "mars" | "saturn";

export interface DestinationSpec {
  key: DestinationKey;
  nameAr: string;
  nameEn: string;
  distanceLabelAr: string;
  distanceLabelEn: string;
  factAr: string;
  factEn: string;
  color: string;
}

export const ORBIT_DESTINATIONS: ReadonlyArray<DestinationSpec> = [
  {
    key: "moon",
    nameAr: "القمر",
    nameEn: "The Moon",
    distanceLabelAr: "متوسط البعد: 384,400 كم",
    distanceLabelEn: "Avg distance: 384,400 km",
    factAr: "القمر هو الجرم الطبيعي الأقرب إلى الأرض، ويدور حولها في نحو 27.3 يوماً.",
    factEn: "Earth's only natural satellite completes one sidereal orbit approximately every 27.3 days.",
    color: "#CFD8E3",
  },
  {
    key: "mars",
    nameAr: "المريخ",
    nameEn: "Mars",
    distanceLabelAr: "أقرب مسافة: ~55 مليون كم",
    distanceLabelEn: "Closest approach: ~55M km",
    factAr: "يُعرف بالكوكب الأحمر بسبب أكسيد الحديد المنتشر على سطحه، ويستغرق يومه 24 ساعة و37 دقيقة.",
    factEn: "Iron oxide gives Mars its reddish color; a Martian day (sol) lasts about 24 hours 37 minutes.",
    color: "#E06B3A",
  },
  {
    key: "saturn",
    nameAr: "زحل",
    nameEn: "Saturn",
    distanceLabelAr: "متوسط البعد: 1.43 مليار كم",
    distanceLabelEn: "Avg distance: 1.43B km",
    factAr: "يتميز زحل بنظام حلقات واسعة مكونة أساساً من جسيمات الجليد والصخور.",
    factEn: "Saturn's iconic ring system is composed primarily of billions of water-ice and rock particles.",
    color: "#D9C28E",
  },
];

export interface CollectiveRsvpRecord {
  guestKey: string;
  status: "CONFIRMED" | "DECLINED";
  updatedAt: string;
}

export interface CollectiveProgressSnapshot {
  uniqueConfirmed: number;
  targetCount: number;
  percent: number;
  stage: 0 | 25 | 50 | 75 | 100;
  stageLabelAr: string;
  stageLabelEn: string;
  unlocked: boolean;
}

export function computeCollectiveProgress(
  records: ReadonlyArray<CollectiveRsvpRecord>,
  targetCount: number,
  manualLaunchOverride = false,
): CollectiveProgressSnapshot {
  const safeTarget = Math.max(1, Math.floor(targetCount || 1));
  const latestByGuest = new Map<string, "CONFIRMED" | "DECLINED">();

  // Deduplicate strictly by normalized guest key; latest status wins
  const sorted = [...records].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  for (const rec of sorted) {
    const key = rec.guestKey.trim().toLowerCase();
    if (!key) continue;
    latestByGuest.set(key, rec.status);
  }

  let uniqueConfirmed = 0;
  for (const status of latestByGuest.values()) {
    if (status === "CONFIRMED") uniqueConfirmed += 1;
  }

  const rawPercent = Math.min(100, Math.round((uniqueConfirmed / safeTarget) * 100));
  const stage: 0 | 25 | 50 | 75 | 100 =
    rawPercent >= 100
      ? 100
      : rawPercent >= 75
        ? 75
        : rawPercent >= 50
          ? 50
          : rawPercent >= 25
            ? 25
            : 0;

  const labels: Record<0 | 25 | 50 | 75 | 100, { ar: string; en: string }> = {
    0: { ar: "في انتظار انضمام الطاقم", en: "Awaiting crew confirmations" },
    25: { ar: "تشغيل أنظمة المركبة", en: "Spacecraft systems powered" },
    50: { ar: "إضاءة مركز القيادة", en: "Mission control illuminated" },
    75: { ar: "الاستعداد للإطلاق", en: "Launch readiness active" },
    100: { ar: "فتح تجربة الإطلاق الجماعي", en: "Collective launch unlocked" },
  };

  return {
    uniqueConfirmed,
    targetCount: safeTarget,
    percent: rawPercent,
    stage,
    stageLabelAr: labels[stage].ar,
    stageLabelEn: labels[stage].en,
    unlocked: rawPercent >= 100 || manualLaunchOverride,
  };
}

export function scoreDockingAttempt(params: {
  ringOffsetsPx: ReadonlyArray<number>;
  elapsedSeconds: number;
  maxDurationSeconds: number;
  calmMode: boolean;
}): {
  alignedCount: number;
  accuracyPercent: number;
  speedBonus: number;
  totalPoints: number;
  success: boolean;
} {
  const tolerance = 18;
  let alignedCount = 0;
  let errorSum = 0;
  for (const offset of params.ringOffsetsPx) {
    const absErr = Math.abs(offset);
    errorSum += Math.min(100, absErr);
    if (absErr <= tolerance) alignedCount += 1;
  }
  const avgErr = params.ringOffsetsPx.length > 0 ? errorSum / params.ringOffsetsPx.length : 100;
  const accuracyPercent = Math.round(Math.max(0, 100 - avgErr));
  const success = alignedCount === params.ringOffsetsPx.length && params.ringOffsetsPx.length > 0;
  const speedBonus =
    !params.calmMode && success
      ? Math.round(
          Math.max(0, (params.maxDurationSeconds - params.elapsedSeconds) / Math.max(1, params.maxDurationSeconds)) * 50,
        )
      : 0;
  return {
    alignedCount,
    accuracyPercent,
    speedBonus,
    totalPoints: accuracyPercent + speedBonus,
    success,
  };
}

export type PatchShape = "circle" | "shield" | "hexagon";
export type PatchVehicle = "shuttle" | "capsule" | "station";

export interface MissionPatchConfig {
  shape: PatchShape;
  rimColor: string;
  planet: DestinationKey;
  vehicle: PatchVehicle;
  stars: number;
  crewName: string;
  missionName: string;
}

export const FUTURE_ORBIT_KIT_ITEMS: ReadonlyArray<{
  id: string;
  titleAr: string;
  titleEn: string;
  availability: "planned";
  customizableFields: readonly string[];
}> = [
  { id: "kit-helmet", titleAr: "خوذة مستكشف", titleEn: "Explorer Helmet", availability: "planned", customizableFields: ["commanderName", "missionName"] },
  { id: "kit-bag", titleAr: "حقيبة رائد فضاء", titleEn: "Astronaut Gear Bag", availability: "planned", customizableFields: ["commanderName", "accentColor"] },
  { id: "kit-patch", titleAr: "شارة مطرزة باسم الطفل", titleEn: "Embroidered Mission Patch", availability: "planned", customizableFields: ["patchConfig"] },
  { id: "kit-card", titleAr: "بطاقة رائد فضاء مطبوعة", titleEn: "Printed Crew ID Card", availability: "planned", customizableFields: ["guestName", "missionName"] },
  { id: "kit-model", titleAr: "مجسم مركبة", titleEn: "Orbital Vehicle Model", availability: "planned", customizableFields: ["missionName"] },
  { id: "kit-box", titleAr: "بوكس هدايا المهمة الفضائية", titleEn: "Orbit Mission Gift Box", availability: "planned", customizableFields: ["commanderName", "eventDate"] },
];

export function sanitizeOrbitText(raw: string | null | undefined, maxLength = 80): string {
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

export function formatTMinusCountdown(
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

export function renderMissionPatchPng(config: MissionPatchConfig): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Transparent background preserved
  ctx.clearRect(0, 0, 800, 800);

  ctx.save();
  ctx.beginPath();
  if (config.shape === "hexagon") {
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = 400 + Math.cos(a) * 330;
      const py = 400 + Math.sin(a) * 330;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (config.shape === "shield") {
    ctx.moveTo(120, 120);
    ctx.lineTo(680, 120);
    ctx.lineTo(680, 410);
    ctx.quadraticCurveTo(660, 620, 400, 740);
    ctx.quadraticCurveTo(140, 620, 120, 410);
    ctx.closePath();
  } else {
    ctx.arc(400, 400, 330, 0, Math.PI * 2);
  }
  ctx.fillStyle = ORBIT_PALETTE.orbitalNavy;
  ctx.fill();
  ctx.lineWidth = 24;
  ctx.strokeStyle = config.rimColor;
  ctx.stroke();

  // Embroidered stitch ring
  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(237,243,247,0.65)";
  ctx.stroke();
  ctx.setLineDash([]);

  // Planet
  const planetSpec = ORBIT_DESTINATIONS.find((d) => d.key === config.planet) ?? ORBIT_DESTINATIONS[0]!;
  ctx.fillStyle = planetSpec.color;
  ctx.beginPath();
  ctx.arc(400, 350, 96, 0, Math.PI * 2);
  ctx.fill();
  if (config.planet === "saturn") {
    ctx.strokeStyle = ORBIT_PALETTE.spacecraftWhite;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(400, 350, 155, 34, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stars
  ctx.fillStyle = ORBIT_PALETTE.spacecraftWhite;
  for (let i = 0; i < Math.min(5, Math.max(0, config.stars)); i += 1) {
    const sx = 240 + i * 80;
    const sy = 210 + (i % 2 === 0 ? 0 : -18);
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mission text
  ctx.textAlign = "center";
  ctx.fillStyle = ORBIT_PALETTE.spacecraftWhite;
  ctx.font = "900 42px sans-serif";
  ctx.fillText(sanitizeOrbitText(config.missionName, 22) || "ORBIT ONE", 400, 520);
  if (config.crewName) {
    ctx.fillStyle = ORBIT_PALETTE.electricCyan;
    ctx.font = "700 30px sans-serif";
    ctx.fillText(sanitizeOrbitText(config.crewName, 22), 400, 578);
  }
  ctx.restore();
  return canvas.toDataURL("image/png");
}
