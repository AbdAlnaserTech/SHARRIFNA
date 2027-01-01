/**
 * Najm Darna — Astronomy Projection & Keepsake Canvas Helpers
 *
 * Implements standard J2000 Meeus Local Sidereal Time (LST) and
 * Equatorial-to-Horizontal (Alt/Az) stereographic projection for
 * 38 bright navigation stars and 8 classical constellations with
 * zero external dependencies. Output is honestly labeled as an
 * approximate astronomical keepsake (typical accuracy ~0.5-1 deg).
 */

export interface SkyCityPreset {
  id: string;
  labelAr: string;
  labelEn: string;
  lat: number;
  lon: number;
  tzOffsetHours: number;
  timezone: string;
}

export const SKY_CITY_PRESETS: SkyCityPreset[] = [
  { id: "riyadh", labelAr: "الرياض", labelEn: "Riyadh", lat: 24.7136, lon: 46.6753, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "jeddah", labelAr: "جدة", labelEn: "Jeddah", lat: 21.4858, lon: 39.1925, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "dammam", labelAr: "الدمام / الخبر", labelEn: "Dammam / Khobar", lat: 26.4207, lon: 50.0888, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "makkah", labelAr: "مكة المكرمة", labelEn: "Makkah", lat: 21.3891, lon: 39.8579, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "madinah", labelAr: "المدينة المنورة", labelEn: "Madinah", lat: 24.5247, lon: 39.5692, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "abha", labelAr: "أبها", labelEn: "Abha", lat: 18.2164, lon: 42.5053, tzOffsetHours: 3, timezone: "Asia/Riyadh" },
  { id: "dubai", labelAr: "دبي", labelEn: "Dubai", lat: 25.2048, lon: 55.2708, tzOffsetHours: 4, timezone: "Asia/Dubai" },
  { id: "doha", labelAr: "الدوحة", labelEn: "Doha", lat: 25.2854, lon: 51.531, tzOffsetHours: 3, timezone: "Asia/Qatar" },
  { id: "kuwait", labelAr: "الكويت", labelEn: "Kuwait City", lat: 29.3759, lon: 47.9774, tzOffsetHours: 3, timezone: "Asia/Kuwait" },
  { id: "amman", labelAr: "عمّان", labelEn: "Amman", lat: 31.9454, lon: 35.9284, tzOffsetHours: 3, timezone: "Asia/Amman" },
  { id: "cairo", labelAr: "القاهرة", labelEn: "Cairo", lat: 30.0444, lon: 31.2357, tzOffsetHours: 2, timezone: "Africa/Cairo" },
  { id: "london", labelAr: "لندن", labelEn: "London", lat: 51.5072, lon: -0.1276, tzOffsetHours: 0, timezone: "Europe/London" },
];

export interface CatalogStar {
  id: string;
  nameEn: string;
  nameAr: string;
  raHours: number; // J2000 Right Ascension (hours)
  decDeg: number;  // J2000 Declination (degrees)
  mag: number;     // Visual magnitude
}

export const BRIGHT_STARS: CatalogStar[] = [
  // Ursa Minor (Little Dipper)
  { id: "polaris", nameEn: "Polaris", nameAr: "الجُدَي", raHours: 2.5303, decDeg: 89.2641, mag: 1.98 },
  { id: "kochab", nameEn: "Kochab", nameAr: "الكوكب", raHours: 14.8451, decDeg: 74.1555, mag: 2.08 },
  { id: "pherkad", nameEn: "Pherkad", nameAr: "الفرقد", raHours: 15.3455, decDeg: 71.834, mag: 3.05 },
  { id: "yildun", nameEn: "Yildun", nameAr: "يلدون", raHours: 17.5369, decDeg: 86.5865, mag: 4.35 },
  // Ursa Major (Big Dipper)
  { id: "dubhe", nameEn: "Dubhe", nameAr: "الدبة", raHours: 11.0621, decDeg: 61.751, mag: 1.79 },
  { id: "merak", nameEn: "Merak", nameAr: "المراق", raHours: 11.0307, decDeg: 56.3824, mag: 2.37 },
  { id: "phecda", nameEn: "Phecda", nameAr: "الفخذة", raHours: 11.8972, decDeg: 53.6948, mag: 2.44 },
  { id: "megrez", nameEn: "Megrez", nameAr: "المغرز", raHours: 12.257, decDeg: 57.0326, mag: 3.31 },
  { id: "alioth", nameEn: "Alioth", nameAr: "الألية", raHours: 12.9005, decDeg: 55.9598, mag: 1.77 },
  { id: "mizar", nameEn: "Mizar", nameAr: "المئزر", raHours: 13.3987, decDeg: 54.9254, mag: 2.23 },
  { id: "alkaid", nameEn: "Alkaid", nameAr: "القائد", raHours: 13.7923, decDeg: 49.3133, mag: 1.86 },
  // Cassiopeia
  { id: "caph", nameEn: "Caph", nameAr: "الكف الخضيب", raHours: 0.1529, decDeg: 59.1498, mag: 2.27 },
  { id: "schedar", nameEn: "Schedar", nameAr: "الصدر", raHours: 0.6751, decDeg: 56.5373, mag: 2.24 },
  { id: "gamma_cas", nameEn: "Tsih", nameAr: "غاما ذات الكرسي", raHours: 0.9451, decDeg: 60.7167, mag: 2.47 },
  { id: "ruchbah", nameEn: "Ruchbah", nameAr: "الركبة", raHours: 1.4303, decDeg: 60.2353, mag: 2.68 },
  { id: "segin", nameEn: "Segin", nameAr: "سجين", raHours: 1.9066, decDeg: 63.6701, mag: 3.37 },
  // Orion
  { id: "betelgeuse", nameEn: "Betelgeuse", nameAr: "منكب الجوزاء", raHours: 5.9195, decDeg: 7.4071, mag: 0.5 },
  { id: "bellatrix", nameEn: "Bellatrix", nameAr: "المرزم", raHours: 5.4189, decDeg: 6.3497, mag: 1.64 },
  { id: "alnitak", nameEn: "Alnitak", nameAr: "النطاق", raHours: 5.6793, decDeg: -1.9426, mag: 1.77 },
  { id: "alnilam", nameEn: "Alnilam", nameAr: "النظام", raHours: 5.6036, decDeg: -1.2019, mag: 1.69 },
  { id: "mintaka", nameEn: "Mintaka", nameAr: "المنطقة", raHours: 5.5334, decDeg: -0.2991, mag: 2.23 },
  { id: "saiph", nameEn: "Saiph", nameAr: "سيف الجبار", raHours: 5.7959, decDeg: -9.6696, mag: 2.09 },
  { id: "rigel", nameEn: "Rigel", nameAr: "رِجل الجبار", raHours: 5.2423, decDeg: -8.2016, mag: 0.13 },
  // Summer Triangle (Lyra, Cygnus, Aquila)
  { id: "vega", nameEn: "Vega", nameAr: "النسر الواقع", raHours: 18.6156, decDeg: 38.7837, mag: 0.03 },
  { id: "deneb", nameEn: "Deneb", nameAr: "ذنب الدجاجة", raHours: 20.6905, decDeg: 45.2803, mag: 1.25 },
  { id: "sadr", nameEn: "Sadr", nameAr: "الصدر", raHours: 20.3705, decDeg: 40.2567, mag: 2.23 },
  { id: "albireo", nameEn: "Albireo", nameAr: "منقار الدجاجة", raHours: 19.512, decDeg: 27.9597, mag: 3.08 },
  { id: "altair", nameEn: "Altair", nameAr: "النسر الطائر", raHours: 19.8464, decDeg: 8.8683, mag: 0.76 },
  // Bright standalone & Southern sky
  { id: "sirius", nameEn: "Sirius", nameAr: "الشعرى اليمانية", raHours: 6.7525, decDeg: -16.7161, mag: -1.46 },
  { id: "canopus", nameEn: "Canopus", nameAr: "سُهيل", raHours: 6.3992, decDeg: -52.6957, mag: -0.74 },
  { id: "procyon", nameEn: "Procyon", nameAr: "الشعرى الشامية", raHours: 7.655, decDeg: 5.225, mag: 0.34 },
  { id: "capella", nameEn: "Capella", nameAr: "العيوق", raHours: 5.2782, decDeg: 45.998, mag: 0.08 },
  { id: "aldebaran", nameEn: "Aldebaran", nameAr: "الدبران", raHours: 4.5987, decDeg: 16.5093, mag: 0.86 },
  { id: "arcturus", nameEn: "Arcturus", nameAr: "السماك الرامح", raHours: 14.261, decDeg: 19.1824, mag: -0.05 },
  { id: "spica", nameEn: "Spica", nameAr: "السماك الأعزل", raHours: 13.4199, decDeg: -11.1613, mag: 0.97 },
  { id: "antares", nameEn: "Antares", nameAr: "قلب العقرب", raHours: 16.4901, decDeg: -26.432, mag: 0.96 },
  { id: "regulus", nameEn: "Regulus", nameAr: "قلب الأسد", raHours: 10.1395, decDeg: 11.9672, mag: 1.35 },
  { id: "fomalhaut", nameEn: "Fomalhaut", nameAr: "فم الحوت", raHours: 22.9608, decDeg: -29.6222, mag: 1.16 },
];

export const CONSTELLATION_LINES: Array<[string, string]> = [
  // Ursa Minor
  ["polaris", "yildun"],
  ["yildun", "kochab"],
  ["kochab", "pherkad"],
  // Ursa Major
  ["dubhe", "merak"],
  ["merak", "phecda"],
  ["phecda", "megrez"],
  ["megrez", "dubhe"],
  ["megrez", "alioth"],
  ["alioth", "mizar"],
  ["mizar", "alkaid"],
  // Cassiopeia
  ["caph", "schedar"],
  ["schedar", "gamma_cas"],
  ["gamma_cas", "ruchbah"],
  ["ruchbah", "segin"],
  // Orion
  ["betelgeuse", "bellatrix"],
  ["betelgeuse", "alnitak"],
  ["bellatrix", "mintaka"],
  ["alnitak", "alnilam"],
  ["alnilam", "mintaka"],
  ["alnitak", "saiph"],
  ["mintaka", "rigel"],
  ["saiph", "rigel"],
  // Cygnus cross
  ["deneb", "sadr"],
  ["sadr", "albireo"],
  // Summer Triangle subtle arc
  ["vega", "deneb"],
  ["deneb", "altair"],
  ["altair", "vega"],
];

export interface ProjectedStar {
  star: CatalogStar;
  altDeg: number;
  azDeg: number;
  /** Normalized polar coordinate on unit disc (-1..1, +y up = North) */
  x: number;
  y: number;
  visible: boolean;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/** Convert calendar UTC date/time to Julian Date (Meeus Ch. 7) */
export function toJulianDateUtc(utcDate: Date): number {
  let y = utcDate.getUTCFullYear();
  let m = utcDate.getUTCMonth() + 1;
  const d =
    utcDate.getUTCDate() +
    (utcDate.getUTCHours() +
      utcDate.getUTCMinutes() / 60 +
      utcDate.getUTCSeconds() / 3600) /
      24;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    b -
    1524.5
  );
}

/** Greenwich Mean Sidereal Time in degrees (0..360) */
export function computeGmstDeg(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  let gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * t * t -
    (t * t * t) / 38710000.0;
  gmst = ((gmst % 360) + 360) % 360;
  return gmst;
}

/** Project bright star catalog into horizontal sky disc for a given local date/time + city */
export function projectBirthSky(params: {
  dateIso: string; // YYYY-MM-DD
  timeHm: string;  // HH:MM
  lat: number;
  lon: number;
  tzOffsetHours: number;
}): {
  jd: number;
  lstDeg: number;
  stars: ProjectedStar[];
  visibleCount: number;
  moonIllumination: number;
} {
  const [yRaw, mRaw, dRaw] = (params.dateIso || "2027-01-01").split("-").map(Number);
  const [hhRaw, mmRaw] = (params.timeHm || "21:30").split(":").map(Number);
  const y = typeof yRaw === "number" && Number.isFinite(yRaw) ? yRaw : 2027;
  const m = typeof mRaw === "number" && Number.isFinite(mRaw) ? mRaw : 1;
  const d = typeof dRaw === "number" && Number.isFinite(dRaw) ? dRaw : 1;
  const hh = typeof hhRaw === "number" && Number.isFinite(hhRaw) ? hhRaw : 21;
  const mm = typeof mmRaw === "number" && Number.isFinite(mmRaw) ? mmRaw : 30;

  const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0) - params.tzOffsetHours * 3600_000;
  const jd = toJulianDateUtc(new Date(utcMs));
  const gmstDeg = computeGmstDeg(jd);
  const lstDeg = ((gmstDeg + params.lon) % 360 + 360) % 360;

  const latRad = params.lat * DEG_TO_RAD;
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);

  const stars: ProjectedStar[] = BRIGHT_STARS.map((star) => {
    const raDeg = star.raHours * 15;
    const decRad = star.decDeg * DEG_TO_RAD;
    const haRad = (((lstDeg - raDeg) % 360) + 360) % 360 * DEG_TO_RAD;

    const sinAlt = sinLat * Math.sin(decRad) + cosLat * Math.cos(decRad) * Math.cos(haRad);
    const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const altDeg = altRad * RAD_TO_DEG;

    const cosAlt = Math.max(1e-6, Math.cos(altRad));
    const cosAz = (Math.sin(decRad) - sinLat * sinAlt) / (cosLat * cosAlt);
    let azDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * RAD_TO_DEG;
    if (Math.sin(haRad) > 0) {
      azDeg = 360 - azDeg;
    }

    // Stereographic-like radial mapping: zenith at 0, horizon (0 deg) at 1
    const r = (90 - Math.max(0, altDeg)) / 90;
    const azRad = azDeg * DEG_TO_RAD;
    // Standard sky chart orientation: North up, East to the left (looking up at sky)
    const x = -Math.sin(azRad) * r;
    const y = Math.cos(azRad) * r;

    return {
      star,
      altDeg,
      azDeg,
      x,
      y,
      visible: altDeg >= 0,
    };
  });

  // Approximate lunar illumination (synodic month 29.53058867 days from known new moon JD 2451550.1)
  const lunation = (((jd - 2451550.1) / 29.53058867) % 1 + 1) % 1;
  const moonIllumination = Math.round(((1 - Math.cos(lunation * Math.PI * 2)) / 2) * 100);

  return {
    jd,
    lstDeg,
    stars,
    visibleCount: stars.filter((s) => s.visible).length,
    moonIllumination,
  };
}

/** Deterministic PRNG helper (zero Math.random) */
export function seededUnit(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Draw a sharp star polygon path onto a Canvas 2D context */
export function traceStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  shape: "five" | "eight" | "sparkle" | "crescent"
): void {
  ctx.beginPath();
  if (shape === "crescent") {
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }
  const points = shape === "eight" ? 8 : shape === "sparkle" ? 4 : 5;
  const innerRatio = shape === "sparkle" ? 0.24 : shape === "eight" ? 0.45 : 0.42;
  const innerR = outerR * innerRatio;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Render the approximate Birth Sky Map onto any Canvas (preview or 1080x1080 PNG export) */
export function drawBirthSkyMapCanvas(
  canvas: HTMLCanvasElement,
  params: {
    babyName: string;
    dateIso: string;
    timeHm: string;
    city: SkyCityPreset;
    isAr: boolean;
    showLabels: boolean;
    showConstellations: boolean;
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const cx = size / 2;
  const cy = size * 0.445;
  const discR = size * 0.345;

  // Deep Midnight Navy poster background
  const bg = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.8);
  bg.addColorStop(0, "#183357");
  bg.addColorStop(0.55, "#10243E");
  bg.addColorStop(1, "#081221");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle double brushed-silver border
  ctx.strokeStyle = "rgba(191,202,216,0.38)";
  ctx.lineWidth = Math.max(1.5, size * 0.0022);
  ctx.strokeRect(size * 0.036, size * 0.036, size * 0.928, size * 0.928);
  ctx.strokeStyle = "rgba(215,187,135,0.28)";
  ctx.lineWidth = Math.max(1, size * 0.0012);
  ctx.strokeRect(size * 0.048, size * 0.048, size * 0.904, size * 0.904);

  // Outer sky disc halo
  const halo = ctx.createRadialGradient(cx, cy, discR * 0.82, cx, cy, discR * 1.14);
  halo.addColorStop(0, "rgba(185,217,239,0.16)");
  halo.addColorStop(1, "rgba(185,217,239,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, discR * 1.14, 0, Math.PI * 2);
  ctx.fill();

  // Clip sky chart disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, discR, 0, Math.PI * 2);
  ctx.fillStyle = "#09172B";
  ctx.fill();
  ctx.clip();

  // Altitude concentric rings (30°, 60°)
  ctx.strokeStyle = "rgba(185,217,239,0.16)";
  ctx.lineWidth = Math.max(1, size * 0.001);
  [1 / 3, 2 / 3].forEach((frac) => {
    ctx.beginPath();
    ctx.arc(cx, cy, discR * frac, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Crosshair meridians
  ctx.beginPath();
  ctx.moveTo(cx - discR, cy);
  ctx.lineTo(cx + discR, cy);
  ctx.moveTo(cx, cy - discR);
  ctx.lineTo(cx, cy + discR);
  ctx.stroke();

  // Fine deterministic background star dust
  for (let i = 0; i < 160; i++) {
    const angle = seededUnit(i + 1) * Math.PI * 2;
    const rad = Math.sqrt(seededUnit(i + 201)) * discR * 0.99;
    const alpha = 0.16 + seededUnit(i + 401) * 0.42;
    const sr = size * (0.0008 + seededUnit(i + 601) * 0.0012);
    ctx.fillStyle = `rgba(248,247,242,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Real J2000 projection
  const sky = projectBirthSky({
    dateIso: params.dateIso,
    timeHm: params.timeHm,
    lat: params.city.lat,
    lon: params.city.lon,
    tzOffsetHours: params.city.tzOffsetHours,
  });

  const starMap = new Map<string, ProjectedStar>();
  sky.stars.forEach((p) => starMap.set(p.star.id, p));

  if (params.showConstellations) {
    ctx.strokeStyle = "rgba(185,217,239,0.45)";
    ctx.lineWidth = Math.max(1, size * 0.0014);
    CONSTELLATION_LINES.forEach(([aId, bId]) => {
      const a = starMap.get(aId);
      const b = starMap.get(bId);
      if (!a || !b || !a.visible || !b.visible) return;
      ctx.beginPath();
      ctx.moveTo(cx + a.x * discR, cy - a.y * discR);
      ctx.lineTo(cx + b.x * discR, cy - b.y * discR);
      ctx.stroke();
    });
  }

  sky.stars.forEach((p) => {
    if (!p.visible) return;
    const sx = cx + p.x * discR;
    const sy = cy - p.y * discR;
    const r = Math.max(size * 0.0022, size * (0.0072 - p.star.mag * 0.0014));
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.4);
    glow.addColorStop(0, "rgba(248,247,242,0.95)");
    glow.addColorStop(0.35, p.star.mag < 1 ? "rgba(215,187,135,0.52)" : "rgba(185,217,239,0.38)");
    glow.addColorStop(1, "rgba(185,217,239,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.star.mag < 1 ? "#FFF6DF" : "#F8F7F2";
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    if (params.showLabels && p.star.mag <= 1.35) {
      ctx.fillStyle = "rgba(241,230,212,0.88)";
      ctx.font = `500 ${Math.round(size * 0.0145)}px "Tajawal", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(params.isAr ? p.star.nameAr : p.star.nameEn, sx, sy - r * 2.1);
    }
  });
  ctx.restore();

  // Disc silver rim
  ctx.strokeStyle = "#BFCAD8";
  ctx.lineWidth = Math.max(2, size * 0.0026);
  ctx.beginPath();
  ctx.arc(cx, cy, discR, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal letters
  ctx.fillStyle = "#D7BB87";
  ctx.font = `700 ${Math.round(size * 0.02)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(params.isAr ? "ش" : "N", cx, cy - discR - size * 0.026);
  ctx.fillText(params.isAr ? "ج" : "S", cx, cy + discR + size * 0.026);
  ctx.fillText(params.isAr ? "ق" : "E", cx - discR - size * 0.028, cy);
  ctx.fillText(params.isAr ? "غ" : "W", cx + discR + size * 0.028, cy);

  // Typography footer
  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = "#B9D9EF";
  ctx.font = `600 ${Math.round(size * 0.018)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.fillText(
    params.isAr ? "خريطة سماء الميلاد · نجم دارنا" : "BIRTH SKY CHART · NAJM DARNA",
    cx,
    size * 0.845
  );

  ctx.fillStyle = "#F8F7F2";
  ctx.font = `700 ${Math.round(size * 0.044)}px "Amiri", "Tajawal", Georgia, serif`;
  ctx.fillText(params.babyName || (params.isAr ? "اسم المولود" : "Baby Name"), cx, size * 0.892);

  ctx.fillStyle = "#D7BB87";
  ctx.font = `500 ${Math.round(size * 0.019)}px "Tajawal", "Segoe UI", sans-serif`;
  const cityLabel = params.isAr ? params.city.labelAr : params.city.labelEn;
  ctx.fillText(
    `${cityLabel} · ${params.dateIso} · ${params.timeHm} (${params.isAr ? "إضاءة القمر" : "Moon"} ${sky.moonIllumination}%)`,
    cx,
    size * 0.927
  );

  ctx.fillStyle = "rgba(191,202,216,0.68)";
  ctx.font = `400 ${Math.round(size * 0.0125)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.fillText(
    params.isAr
      ? "محسوبة فلكياً تقريبياً من إحداثيات المدينة (J2000) — تذكار فني غير رسمي"
      : "Approximate J2000 city-level astronomical chart — keepsake art only",
    cx,
    size * 0.953
  );
}

/** Render the Baby Star Card Designer onto a Canvas (1080x1080 or 1080x1920 PNG) */
export function drawBabyStarCardCanvas(
  canvas: HTMLCanvasElement,
  params: {
    babyName: string;
    dedication: string;
    dateLabel: string;
    starColor: string;
    starShape: "five" | "eight" | "sparkle" | "crescent";
    frameStyle: "double" | "orbital" | "minimal";
    backgroundTheme: "midnight" | "slate" | "ivory";
    isAr: boolean;
    optionalPhoto?: HTMLImageElement | null;
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const isStory = h > w * 1.25;
  const cx = w / 2;
  const isLight = params.backgroundTheme === "ivory";

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (params.backgroundTheme === "midnight") {
    grad.addColorStop(0, "#0A182D");
    grad.addColorStop(0.55, "#10243E");
    grad.addColorStop(1, "#091322");
  } else if (params.backgroundTheme === "slate") {
    grad.addColorStop(0, "#1C324E");
    grad.addColorStop(0.55, "#264366");
    grad.addColorStop(1, "#122136");
  } else {
    grad.addColorStop(0, "#F8F7F2");
    grad.addColorStop(0.6, "#F1E6D4");
    grad.addColorStop(1, "#E9DEC8");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient stardust
  for (let i = 0; i < 85; i++) {
    const px = seededUnit(i + 11) * w;
    const py = seededUnit(i + 99) * h;
    const r = Math.max(1, w * (0.0009 + seededUnit(i + 188) * 0.0018));
    ctx.fillStyle = isLight
      ? `rgba(16,36,62,${(0.08 + seededUnit(i + 250) * 0.16).toFixed(2)})`
      : `rgba(248,247,242,${(0.14 + seededUnit(i + 250) * 0.42).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Border frame
  const pad = w * 0.055;
  ctx.strokeStyle = isLight ? "rgba(16,36,62,0.34)" : "rgba(215,187,135,0.52)";
  ctx.lineWidth = Math.max(2, w * 0.0028);
  if (params.frameStyle === "double") {
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.strokeStyle = isLight ? "rgba(16,36,62,0.18)" : "rgba(191,202,216,0.35)";
    ctx.lineWidth = Math.max(1, w * 0.0015);
    ctx.strokeRect(pad + w * 0.018, pad + w * 0.018, w - (pad + w * 0.018) * 2, h - (pad + w * 0.018) * 2);
  } else if (params.frameStyle === "orbital") {
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.beginPath();
    ctx.ellipse(cx, h * (isStory ? 0.36 : 0.39), w * 0.34, w * 0.14, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = isLight ? "rgba(16,36,62,0.2)" : "rgba(185,217,239,0.28)";
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, pad + w * 0.02);
    ctx.lineTo(cx + w * 0.22, pad + w * 0.02);
    ctx.moveTo(cx - w * 0.22, h - pad - w * 0.02);
    ctx.lineTo(cx + w * 0.22, h - pad - w * 0.02);
    ctx.stroke();
  }

  // Hero Star / Photo centerpiece
  const starY = h * (isStory ? 0.36 : 0.38);
  const starR = w * (isStory ? 0.16 : 0.145);

  const starGlow = ctx.createRadialGradient(cx, starY, starR * 0.15, cx, starY, starR * 1.9);
  starGlow.addColorStop(0, params.starColor + "99");
  starGlow.addColorStop(0.55, params.starColor + "2E");
  starGlow.addColorStop(1, params.starColor + "00");
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(cx, starY, starR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  if (params.optionalPhoto) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, starY, starR * 0.92, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const img = params.optionalPhoto;
    const scale = Math.max((starR * 1.84) / img.width, (starR * 1.84) / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, starY - dh / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = params.starColor;
    ctx.lineWidth = w * 0.005;
    ctx.beginPath();
    ctx.arc(cx, starY, starR * 0.95, 0, Math.PI * 2);
    ctx.stroke();
  } else if (params.starShape === "crescent") {
    ctx.save();
    ctx.fillStyle = params.starColor;
    ctx.beginPath();
    ctx.arc(cx, starY, starR * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = params.backgroundTheme === "ivory" ? "#F3EBDC" : params.backgroundTheme === "slate" ? "#203959" : "#0E2038";
    ctx.beginPath();
    ctx.arc(cx + starR * 0.28, starY - starR * 0.14, starR * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = params.starColor;
    traceStarPath(ctx, cx + starR * 0.34, starY - starR * 0.16, starR * 0.24, "five");
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = params.starColor;
    traceStarPath(ctx, cx, starY, starR, params.starShape);
    ctx.fill();
    ctx.strokeStyle = isLight ? "rgba(16,36,62,0.28)" : "rgba(248,247,242,0.75)";
    ctx.lineWidth = w * 0.0024;
    ctx.stroke();
  }

  // Texts
  ctx.direction = params.isAr ? "rtl" : "ltr";
  ctx.textAlign = "center";

  ctx.fillStyle = isLight ? "#4B6280" : "#B9D9EF";
  ctx.font = `600 ${Math.round(w * 0.025)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.fillText(
    params.isAr ? "بطاقة نجمة المولود · نجم دارنا" : "BABY STAR KEEPSAKE · NAJM DARNA",
    cx,
    h * (isStory ? 0.155 : 0.14)
  );

  ctx.fillStyle = isLight ? "#10243E" : "#F8F7F2";
  ctx.font = `700 ${Math.round(w * (isStory ? 0.088 : 0.072))}px "Amiri", "Tajawal", Georgia, serif`;
  ctx.fillText(
    params.babyName || (params.isAr ? "اسم المولود" : "Baby Name"),
    cx,
    h * (isStory ? 0.62 : 0.655)
  );

  ctx.fillStyle = isLight ? "#7A633C" : "#D7BB87";
  ctx.font = `500 ${Math.round(w * 0.028)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.fillText(params.dateLabel || "", cx, h * (isStory ? 0.685 : 0.728));

  // Wrapped dedication text
  const maxTextW = w * 0.76;
  ctx.fillStyle = isLight ? "#2A3E57" : "rgba(241,230,212,0.9)";
  ctx.font = `400 ${Math.round(w * 0.032)}px "Tajawal", "Segoe UI", sans-serif`;
  const words = (params.dedication || "").split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxTextW && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, cx, h * (isStory ? 0.755 : 0.798) + idx * (w * 0.045));
  });

  // Honest symbolic keepsake note
  ctx.fillStyle = isLight ? "rgba(16,36,62,0.52)" : "rgba(191,202,216,0.6)";
  ctx.font = `400 ${Math.round(w * 0.0175)}px "Tajawal", "Segoe UI", sans-serif`;
  ctx.fillText(
    params.isAr
      ? "تذكار رقمي رمزي داخل منصة INVAILIX — ليس تسجيلاً فلكياً رسمياً"
      : "Symbolic digital keepsake on INVAILIX — not an official astronomical registry",
    cx,
    h * 0.922
  );
}
