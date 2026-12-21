import type { ParticleMood } from "@sharrifna/shared";

export type CinemaThemeId =
  | "PRINCESS_PALACE"
  | "HAND_IN_HAND"
  | "ROYAL_FIREWORKS"
  | "GARDEN_ARCH"
  | "ZAFAF_GOLDEN_ARCH"
  | "PACEWALK_3D_UNSEAL"
  | "DREAM_LIGHT_RAYS"
  | "CRIMSON_OPERA"
  | "BLUSH_OLIVE"
  | "PLUM_HYDRANGEA"
  | "PEARL_SWAN"
  | "BLUSH_GATEFOLD"
  | "BAROQUE_AMBER"
  | "ANIME_STORY_ART"
  | "CUSTOM_PHOTO";

export type SoundtrackMood =
  | "ROMANTIC_HARP"
  | "ROYAL_ZAFFA"
  | "JOYFUL_CHIMES"
  | "OUD_MAQAM"
  | "DREAM_STRINGS";

export interface CinemaThemeMeta {
  id: CinemaThemeId;
  labelAr: string;
  labelEn: string;
  badgeAr: string;
  badgeEn: string;
  accentHex: string;
}

export interface SoundtrackMoodMeta {
  id: SoundtrackMood;
  labelAr: string;
  labelEn: string;
}

export const CINEMA_THEMES_META: CinemaThemeMeta[] = [
  {
    id: "CRIMSON_OPERA",
    labelAr: "ريلز ستائر الأوبرا القرمزية",
    labelEn: "Crimson Opera Reel",
    badgeAr: "ستائر + ثريا",
    badgeEn: "Opera Velvet",
    accentHex: "#DFC07A",
  },
  {
    id: "BLUSH_OLIVE",
    labelAr: "ريلز حرير الزيتون والورد",
    labelEn: "Blush Olive Silk Reel",
    badgeAr: "شريط زيتوني",
    badgeEn: "Olive Bow",
    accentHex: "#C8A86B",
  },
  {
    id: "PLUM_HYDRANGEA",
    labelAr: "ريلز حرير البرقوق والأرطاسيا",
    labelEn: "Plum Hydrangea Reel",
    badgeAr: "حرير برقوقي",
    badgeEn: "Plum Silk",
    accentHex: "#DDA5BE",
  },
  {
    id: "PEARL_SWAN",
    labelAr: "ريلز واحة اللؤلؤ والبجع",
    labelEn: "Pearl Swan Reel",
    badgeAr: "ختم ريشة لؤلؤي",
    badgeEn: "Pearl Seal",
    accentHex: "#D8C6AB",
  },
  {
    id: "BLUSH_GATEFOLD",
    labelAr: "ريلز أبواب الفيلا الوردية 3D",
    labelEn: "Blush Gatefold 3D Reel",
    badgeAr: "أبواب 3D",
    badgeEn: "3D Gatefold",
    accentHex: "#F3C6C2",
  },
  {
    id: "BAROQUE_AMBER",
    labelAr: "ريلز المتحف الباروكي الذهبي",
    labelEn: "Baroque Amber Reel",
    badgeAr: "إطار باروكي",
    badgeEn: "Baroque Gold",
    accentHex: "#D1A95A",
  },
  {
    id: "ZAFAF_GOLDEN_ARCH",
    labelAr: "بوابة زفاف الذهبية",
    labelEn: "Zafaf Golden Arch",
    badgeAr: "محراب ذهبي",
    badgeEn: "Foil Arch",
    accentHex: "#D4AF37",
  },
  {
    id: "PACEWALK_3D_UNSEAL",
    labelAr: "مظروف ٣D ملكي",
    labelEn: "3D Card Unseal",
    badgeAr: "فتح ثلاثي الأبعاد",
    badgeEn: "3D Tilt",
    accentHex: "#E4C590",
  },
  {
    id: "DREAM_LIGHT_RAYS",
    labelAr: "أشعة الحلم والورود",
    labelEn: "Dream Light Rays",
    badgeAr: "أشعة ضوئية",
    badgeEn: "Light Rays",
    accentHex: "#FDE68A",
  },
  {
    id: "PRINCESS_PALACE",
    labelAr: "عالم الأميرات",
    labelEn: "Princess Palace",
    badgeAr: "إطار لؤلؤي",
    badgeEn: "Pearl Frame",
    accentHex: "#BC9368",
  },
  {
    id: "HAND_IN_HAND",
    labelAr: "يداً بيد الحريري",
    labelEn: "Silk Tulle",
    badgeAr: "ستائر حرير",
    badgeEn: "Silk Reveal",
    accentHex: "#D5B490",
  },
  {
    id: "ROYAL_FIREWORKS",
    labelAr: "ألعاب نارية ملكية",
    labelEn: "Royal Fireworks",
    badgeAr: "احتفالي",
    badgeEn: "Gala Sparks",
    accentHex: "#FBBF24",
  },
  {
    id: "GARDEN_ARCH",
    labelAr: "قوس القاعة المضاء",
    labelEn: "Sunlit Arch",
    badgeAr: "قاعة مضيئة",
    badgeEn: "Grand Hall",
    accentHex: "#D8AE7F",
  },
  {
    id: "ANIME_STORY_ART",
    labelAr: "عالم الأنمي القصصي",
    labelEn: "Anime Story World",
    badgeAr: "رسوم أصلية",
    badgeEn: "Anime Art",
    accentHex: "#F59E0B",
  },
];

export function isCoutureReelTheme(cinemaTheme: CinemaThemeId): boolean {
  return (
    cinemaTheme === "CRIMSON_OPERA" ||
    cinemaTheme === "BLUSH_OLIVE" ||
    cinemaTheme === "PLUM_HYDRANGEA" ||
    cinemaTheme === "PEARL_SWAN" ||
    cinemaTheme === "BLUSH_GATEFOLD" ||
    cinemaTheme === "BAROQUE_AMBER"
  );
}

export const SOUNDTRACK_MOODS_META: SoundtrackMoodMeta[] = [
  { id: "ROMANTIC_HARP", labelAr: "هارب رومانسي", labelEn: "Romantic Harp" },
  { id: "ROYAL_ZAFFA", labelAr: "لحن زفة ملكي", labelEn: "Royal Zaffa" },
  { id: "OUD_MAQAM", labelAr: "تقاسيم عود شرقي", labelEn: "Oud Maqam" },
  { id: "DREAM_STRINGS", labelAr: "أوتار الحلم", labelEn: "Dream Strings" },
  { id: "JOYFUL_CHIMES", labelAr: "أجراس الفرح", labelEn: "Festive Chimes" },
];

export interface ReelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  rotation: number;
  vRot: number;
  phase: number;
}

export interface CinemaSceneScript {
  blessingText: string;
  hostsText: string;
  title: string;
  subtitle: string;
  verse: string;
  dateStr: string;
  timeStr: string;
  venue: string;
  closingText: string;
  etiquetteText: string;
}

export interface RenderCinemaFrameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  aspect: "9:16" | "1:1" | "16:9";
  elapsedMs: number;
  loopDurationMs: number;
  reelStyle: "storyboard" | "classic";
  cinemaTheme: CinemaThemeId;
  particleMood: ParticleMood;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  locale: "ar" | "en";
  script: CinemaSceneScript;
  particles: ReelParticle[];
  backdropImg: HTMLImageElement | null;
  phoneMockupMode?: boolean;
}

export const CINEMA_THEME_BACKDROPS: Record<CinemaThemeId, string | null> = {
  PRINCESS_PALACE: "/images/cinema/princess_palace_arch.jpg",
  HAND_IN_HAND: "/images/cinema/hand_in_hand_silk.jpg",
  ROYAL_FIREWORKS: "/images/cinema/royal_gala_fireworks.jpg",
  GARDEN_ARCH: "/hero/luxury_venue_bg.jpg",
  ZAFAF_GOLDEN_ARCH: "/images/cinema/princess_palace_arch.jpg",
  PACEWALK_3D_UNSEAL: "/images/cinema/hand_in_hand_silk.jpg",
  DREAM_LIGHT_RAYS: "/hero/luxury_venue_bg.jpg",
  CRIMSON_OPERA: "/images/themes/theme_crimson_opera.webp",
  BLUSH_OLIVE: "/images/themes/theme_floral_olive_blush.webp",
  PLUM_HYDRANGEA: "/images/themes/theme_floral_hydrangea.webp",
  PEARL_SWAN: "/images/themes/theme_swan_sanctuary.webp",
  BLUSH_GATEFOLD: "/images/themes/theme_couple_garden.webp",
  BAROQUE_AMBER: "/images/themes/theme_couple_palace.webp",
  ANIME_STORY_ART: "/images/anime/anime_soccer_striker.jpg",
  CUSTOM_PHOTO: null,
};

export const CINEMA_THEME_BACKDROPS_WEBP: Record<CinemaThemeId, string | null> = {
  PRINCESS_PALACE: "/images/cinema/princess_palace_arch.webp",
  HAND_IN_HAND: "/images/cinema/hand_in_hand_silk.webp",
  ROYAL_FIREWORKS: "/images/cinema/royal_gala_fireworks.webp",
  GARDEN_ARCH: "/hero/luxury_venue_bg.jpg",
  ZAFAF_GOLDEN_ARCH: "/images/cinema/princess_palace_arch.webp",
  PACEWALK_3D_UNSEAL: "/images/cinema/hand_in_hand_silk.webp",
  DREAM_LIGHT_RAYS: "/hero/luxury_venue_bg.jpg",
  CRIMSON_OPERA: "/images/themes/theme_crimson_opera.webp",
  BLUSH_OLIVE: "/images/themes/theme_floral_olive_blush.webp",
  PLUM_HYDRANGEA: "/images/themes/theme_floral_hydrangea.webp",
  PEARL_SWAN: "/images/themes/theme_swan_sanctuary.webp",
  BLUSH_GATEFOLD: "/images/themes/theme_couple_garden.webp",
  BAROQUE_AMBER: "/images/themes/theme_couple_palace.webp",
  ANIME_STORY_ART: "/images/anime/anime_soccer_striker.jpg",
  CUSTOM_PHOTO: null,
};

export function resolveCinemaBackdrop(themeId: CinemaThemeId): string | null {
  return CINEMA_THEME_BACKDROPS_WEBP[themeId] || CINEMA_THEME_BACKDROPS[themeId] || null;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Computes smooth eased camera pan & zoom trajectory per cinema preset.
 */
export function computeCameraTransform(
  t: number,
  cinemaTheme: CinemaThemeId
): { zoom: number; panX: number; panY: number } {
  const eased = easeInOutSine(t);
  const breath = Math.sin(t * Math.PI);

  switch (cinemaTheme) {
    case "ZAFAF_GOLDEN_ARCH":
      return {
        zoom: 1.03 + eased * 0.11,
        panX: Math.sin(t * Math.PI * 2) * 8,
        panY: -4 + eased * 8,
      };
    case "PACEWALK_3D_UNSEAL":
      return {
        zoom: 1.02 + breath * 0.09,
        panX: Math.sin(t * Math.PI * 2) * 10,
        panY: Math.cos(t * Math.PI * 1.5) * 5,
      };
    case "DREAM_LIGHT_RAYS":
      return {
        zoom: 1.04 + eased * 0.1,
        panX: Math.sin(t * Math.PI * 1.5) * 12,
        panY: 5 - eased * 10,
      };
    default:
      return {
        zoom: 1.02 + easeInOutSine(Math.sin(t * Math.PI)) * 0.11,
        panX: Math.sin(t * Math.PI * 2) * 10,
        panY: Math.cos(t * Math.PI * 2) * 4,
      };
  }
}

/**
 * Computes subtle 3D breath-tilt parallax & foil sweep coordinate for the central card.
 */
export function computeCardMotion(
  t: number,
  elapsedMs: number,
  cinemaTheme: CinemaThemeId
): { scale: number; translateY: number; skewX: number; foilProgress: number } {
  const breath = Math.sin(t * Math.PI * 2);
  const is3D = cinemaTheme === "PACEWALK_3D_UNSEAL";
  return {
    scale: is3D ? 0.985 + 0.02 * (0.5 + 0.5 * breath) : 0.992 + 0.012 * (0.5 + 0.5 * breath),
    translateY: is3D ? Math.sin(elapsedMs * 0.0018) * 3.5 : Math.sin(elapsedMs * 0.0014) * 2,
    skewX: is3D ? Math.sin(t * Math.PI * 4) * 0.018 : Math.sin(t * Math.PI * 2) * 0.005,
    foilProgress: ((t * 1.45) % 1.45) - 0.22,
  };
}

/**
 * Maps occasion/opener/copywriting traits to an inspired default Cinema Preset & Soundtrack.
 */
export function resolveDefaultCinemaPreset(params: {
  openerVariant?: string;
  particleMood?: ParticleMood;
  worldSlug?: string;
  copyStyle?: string;
}): { cinemaTheme: CinemaThemeId; soundtrackMood: SoundtrackMood } {
  const { openerVariant, particleMood, worldSlug, copyStyle } = params;

  let cinemaTheme: CinemaThemeId = "PRINCESS_PALACE";
  let soundtrackMood: SoundtrackMood = "ROMANTIC_HARP";

  if (openerVariant === "PALACE_DOORS") {
    cinemaTheme = "ZAFAF_GOLDEN_ARCH";
    soundtrackMood = "ROYAL_ZAFFA";
  } else if (openerVariant === "SILK_CURTAINS" || openerVariant === "BOTANICAL_BLOOM") {
    cinemaTheme = "DREAM_LIGHT_RAYS";
    soundtrackMood = "DREAM_STRINGS";
  } else if (
    openerVariant === "SILK_RIBBON" ||
    openerVariant === "ROYAL_ENVELOPE" ||
    openerVariant === "FLORAL_ENVELOPE" ||
    openerVariant === "VELVET_POCKET" ||
    openerVariant === "GOLD_SCRATCH"
  ) {
    cinemaTheme = "PACEWALK_3D_UNSEAL";
    soundtrackMood = "ROMANTIC_HARP";
  } else if (particleMood === "FIREWORKS_SPARKS" || particleMood === "GOLD_CONFETTI") {
    cinemaTheme = "ROYAL_FIREWORKS";
    soundtrackMood = "JOYFUL_CHIMES";
  } else if (particleMood === "ROSE_PETALS") {
    cinemaTheme = "DREAM_LIGHT_RAYS";
    soundtrackMood = "DREAM_STRINGS";
  } else if (particleMood === "FLOATING_BALLOONS" || worldSlug === "kids" || worldSlug === "birthdays") {
    cinemaTheme = "ROYAL_FIREWORKS";
    soundtrackMood = "JOYFUL_CHIMES";
  }

  if (copyStyle === "POETIC_GULF") {
    soundtrackMood = "OUD_MAQAM";
    if (!openerVariant) cinemaTheme = "ZAFAF_GOLDEN_ARCH";
  } else if (copyStyle === "CLASSIC_ROYAL") {
    soundtrackMood = "ROYAL_ZAFFA";
    if (!openerVariant) cinemaTheme = "ZAFAF_GOLDEN_ARCH";
  } else if (copyStyle === "MODERN_CHIC") {
    soundtrackMood = "DREAM_STRINGS";
    if (!openerVariant) cinemaTheme = "PACEWALK_3D_UNSEAL";
  } else if (copyStyle === "PRINCESS_FAIRY" && !openerVariant) {
    cinemaTheme = "DREAM_LIGHT_RAYS";
    soundtrackMood = "ROMANTIC_HARP";
  }

  if (worldSlug === "graduations" || worldSlug === "birthdays" || worldSlug === "kids") {
    soundtrackMood = "JOYFUL_CHIMES";
  }

  return { cinemaTheme, soundtrackMood };
}

export function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const paragraphs = text.trim().split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!word) continue;
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.slice(0, maxLines);
}

export function getMoodColors(mood: ParticleMood, accentColor: string): string[] {
  switch (mood) {
    case "ROSE_PETALS":
      return [accentColor, "#FB7185", "#FDA4AF", "#FDE68A", "#FFFFFF"];
    case "GOLD_CONFETTI":
      return [accentColor, "#FBBF24", "#34D399", "#FDE68A", "#FFFFFF"];
    case "FIREWORKS_SPARKS":
      return [accentColor, "#C084FC", "#F472B6", "#38BDF8", "#FBBF24"];
    case "FLOATING_BALLOONS":
      return ["#38BDF8", "#F472B6", "#FBBF24", "#A78BFA", "#34D399"];
    case "GOLD_DUST":
    default:
      return [accentColor, "#D8AE7F", "#FDE68A", "#FFF7ED", "#BC9368"];
  }
}

export interface FestiveAudioOptions {
  audioCtx?: AudioContext;
  destination?: MediaStreamAudioDestinationNode;
  previewOnSpeakers?: boolean;
}

export function createFestiveAudioTrack(
  mood: SoundtrackMood = "ROMANTIC_HARP",
  durationSec = 14,
  options?: FestiveAudioOptions
): {
  stream: MediaStream | null;
  stop: () => void;
} {
  try {
    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;

    const audioCtx = options?.audioCtx ?? (AudioCtx ? new AudioCtx() : undefined);
    if (!audioCtx) return { stream: null, stop: () => {} };

    const dest = options?.destination ?? audioCtx.createMediaStreamDestination();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.11;
    masterGain.connect(dest);
    if (options?.previewOnSpeakers) {
      masterGain.connect(audioCtx.destination);
    }

    // Rich chord progressions per soundtrack mood
    const progressions: Record<SoundtrackMood, number[][]> = {
      ROMANTIC_HARP: [
        [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
        [174.61, 220.0, 261.63, 329.63, 440.0], // Fmaj7
        [261.63, 329.63, 392.0, 493.88, 523.25], // Cmaj7
        [196.0, 246.94, 293.66, 392.0, 440.0], // G6
      ],
      ROYAL_ZAFFA: [
        [196.0, 246.94, 293.66, 392.0, 587.33],
        [220.0, 277.18, 329.63, 440.0, 659.25],
        [246.94, 293.66, 369.99, 493.88, 587.33],
        [196.0, 246.94, 293.66, 392.0, 783.99],
      ],
      JOYFUL_CHIMES: [
        [261.63, 329.63, 392.0, 523.25, 659.25],
        [293.66, 369.99, 440.0, 587.33, 739.99],
        [329.63, 415.3, 493.88, 659.25, 783.99],
        [261.63, 392.0, 523.25, 659.25, 783.99],
      ],
      OUD_MAQAM: [
        // Hijaz on D: D4, Eb4, F#4, G4, A4, Bb4, D5
        [293.66, 311.13, 369.99, 440.0, 587.33],
        [311.13, 369.99, 392.0, 466.16, 587.33],
        [293.66, 369.99, 440.0, 493.88, 622.25],
        [293.66, 311.13, 369.99, 440.0, 587.33],
      ],
      DREAM_STRINGS: [
        [220.0, 329.63, 440.0, 493.88, 659.25],
        [196.0, 293.66, 392.0, 493.88, 587.33],
        [174.61, 261.63, 349.23, 440.0, 523.25],
        [164.81, 246.94, 329.63, 392.0, 493.88],
      ],
    };

    const chords = progressions[mood] ?? progressions.ROMANTIC_HARP;
    const now = audioCtx.currentTime;
    const barLen = mood === "DREAM_STRINGS" ? 2.2 : mood === "OUD_MAQAM" ? 1.75 : 1.85;
    const numBars = Math.ceil(durationSec / barLen) + 1;
    const isPercussive = mood === "ROYAL_ZAFFA" || mood === "OUD_MAQAM";

    for (let bar = 0; bar < numBars; bar++) {
      const notes = chords[bar % chords.length] ?? [];
      const barStart = now + bar * barLen;
      const rootFreq = notes[0];

      // Warm sustained velvet bass pad on bar root
      if (rootFreq) {
        const padOsc = audioCtx.createOscillator();
        const padGain = audioCtx.createGain();
        padOsc.type = mood === "DREAM_STRINGS" ? "triangle" : "sine";
        padOsc.frequency.setValueAtTime(rootFreq * 0.5, barStart);
        padGain.gain.setValueAtTime(0.0001, barStart);
        padGain.gain.linearRampToValueAtTime(mood === "DREAM_STRINGS" ? 0.34 : 0.28, barStart + 0.4);
        padGain.gain.exponentialRampToValueAtTime(0.0001, barStart + barLen);
        padOsc.connect(padGain);
        padGain.connect(masterGain);
        padOsc.start(barStart);
        padOsc.stop(barStart + barLen + 0.05);
      }

      // Subtle low frame-drum / duff pulse on downbeats for Zaffa & Oud Maqam
      if (isPercussive && barStart - now < durationSec) {
        const drumOsc = audioCtx.createOscillator();
        const drumGain = audioCtx.createGain();
        drumOsc.type = "sine";
        drumOsc.frequency.setValueAtTime(98, barStart);
        drumOsc.frequency.exponentialRampToValueAtTime(56, barStart + 0.16);
        drumGain.gain.setValueAtTime(0.0001, barStart);
        drumGain.gain.linearRampToValueAtTime(0.32, barStart + 0.015);
        drumGain.gain.exponentialRampToValueAtTime(0.0001, barStart + 0.24);
        drumOsc.connect(drumGain);
        drumGain.connect(masterGain);
        drumOsc.start(barStart);
        drumOsc.stop(barStart + 0.26);
      }

      // Delicate ascending harp, oud pluck, or string shimmer notes
      notes.forEach((freq, idx) => {
        const stepOffset = mood === "DREAM_STRINGS" ? idx * 0.26 : mood === "OUD_MAQAM" ? idx * 0.17 : idx * 0.2;
        const startAt = barStart + stepOffset;
        if (startAt - now > durationSec + 0.5) return;

        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type =
          mood === "OUD_MAQAM"
            ? "triangle"
            : mood === "DREAM_STRINGS"
            ? "sine"
            : idx % 2 === 0
            ? "triangle"
            : "sine";
        osc.frequency.setValueAtTime(freq, startAt);

        const attack = mood === "DREAM_STRINGS" ? 0.22 : mood === "OUD_MAQAM" ? 0.025 : 0.05;
        const decay = mood === "DREAM_STRINGS" ? 1.9 : mood === "OUD_MAQAM" ? 1.2 : 1.55;
        noteGain.gain.setValueAtTime(0.0001, startAt);
        noteGain.gain.exponentialRampToValueAtTime(mood === "OUD_MAQAM" ? 0.34 : 0.38, startAt + attack);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + decay);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(startAt);
        osc.stop(startAt + decay + 0.05);
      });
    }

    // Soft harmonic octave bell chimes on Act transitions (Act 1 -> Act 2 -> Act 3)
    const actCueTimes = [0.06, durationSec * 0.22, durationSec * 0.54];
    const baseChord = chords[0] ?? [440, 523.25, 659.25];
    const bellFreq = (baseChord[baseChord.length - 1] ?? 523.25) * 1.5;
    for (const cueOffset of actCueTimes) {
      if (cueOffset >= durationSec) continue;
      const cueAt = now + cueOffset;
      const bellOsc = audioCtx.createOscillator();
      const bellGain = audioCtx.createGain();
      bellOsc.type = "sine";
      bellOsc.frequency.setValueAtTime(bellFreq, cueAt);
      bellGain.gain.setValueAtTime(0.0001, cueAt);
      bellGain.gain.exponentialRampToValueAtTime(0.18, cueAt + 0.03);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, cueAt + 1.1);
      bellOsc.connect(bellGain);
      bellGain.connect(masterGain);
      bellOsc.start(cueAt);
      bellOsc.stop(cueAt + 1.15);
    }

    return {
      stream: dest.stream,
      stop: () => {
        try {
          if (audioCtx.state !== "closed") {
            void audioCtx.close();
          }
        } catch {}
      },
    };
  } catch {
    return { stream: null, stop: () => {} };
  }
}

function drawCalendarGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 9, 20, 18, 3);
  ctx.moveTo(x - 10, y - 3);
  ctx.lineTo(x + 10, y - 3);
  ctx.moveTo(x - 5, y - 12);
  ctx.lineTo(x - 5, y - 7);
  ctx.moveTo(x + 5, y - 12);
  ctx.lineTo(x + 5, y - 7);
  ctx.stroke();
  ctx.restore();
}

function drawClockGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(x, y, 9.5, 0, Math.PI * 2);
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 4, y + 2);
  ctx.stroke();
  ctx.restore();
}

function drawPinGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(x, y - 2, 6.5, Math.PI, 0, false);
  ctx.quadraticCurveTo(x + 6.5, y + 4, x, y + 10);
  ctx.quadraticCurveTo(x - 6.5, y + 4, x - 6.5, y - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 2, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawRosetteMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.ellipse(radius * 0.45, 0, radius * 0.42, radius * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = "#FFF7E6";
  ctx.fill();
  ctx.restore();
}

function drawFloralCornerFlourish(
  ctx: CanvasRenderingContext2D,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  accentColor: string,
  t: number
) {
  const glow = 0.55 + 0.35 * Math.sin(t * Math.PI * 4);
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.strokeStyle = "#FDE68A";
  ctx.fillStyle = `${accentColor}44`;
  ctx.lineWidth = 1.3;

  const corners: Array<{ x: number; y: number; sx: number; sy: number }> = [
    { x: cardX + 20, y: cardY + 20, sx: 1, sy: 1 },
    { x: cardX + cardW - 20, y: cardY + 20, sx: -1, sy: 1 },
    { x: cardX + 20, y: cardY + cardH - 20, sx: 1, sy: -1 },
    { x: cardX + cardW - 20, y: cardY + cardH - 20, sx: -1, sy: -1 },
  ];

  for (const c of corners) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx, c.sy);
    for (let p = 0; p < 3; p++) {
      ctx.save();
      ctx.rotate(p * 0.42 - 0.1);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(16, -8, 28, 4);
      ctx.quadraticCurveTo(14, 12, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFDF9";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawPearlGoldFrame(
  ctx: CanvasRenderingContext2D,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  accentColor: string,
  t: number
) {
  ctx.save();
  // Translucent dark velvet glass backdrop so architectural background glows smoothly behind
  ctx.fillStyle = "rgba(11, 9, 8, 0.68)";
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 26);
  ctx.fill();

  // Animated specular metallic foil light shimmer sweeping diagonally across frame border
  const shimmerPos = ((t * 1.4) % 1.4) - 0.2;
  const frameGrad = ctx.createLinearGradient(
    cardX,
    cardY + cardH * shimmerPos,
    cardX + cardW,
    cardY + cardH * (shimmerPos + 0.35)
  );
  frameGrad.addColorStop(0, `${accentColor}77`);
  frameGrad.addColorStop(0.36, `${accentColor}CC`);
  frameGrad.addColorStop(0.5, "#FFFDF5");
  frameGrad.addColorStop(0.64, `${accentColor}CC`);
  frameGrad.addColorStop(1, `${accentColor}99`);

  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.roundRect(cardX + 7, cardY + 7, cardW - 14, cardH - 14, 22);
  ctx.stroke();

  ctx.strokeStyle = `${accentColor}55`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 17);
  ctx.stroke();

  // Ornate Pearl Beads at Cardinal & Corner Nodes
  const pearls = [
    [cardX + cardW / 2, cardY + 7],
    [cardX + cardW / 2, cardY + cardH - 7],
    [cardX + 7, cardY + cardH / 2],
    [cardX + cardW - 7, cardY + cardH / 2],
  ];
  for (const [px, py] of pearls) {
    if (px === undefined || py === undefined) continue;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFDF9";
    ctx.shadowBlur = 12;
    ctx.shadowColor = accentColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px - 9, py, 2.8, 0, Math.PI * 2);
    ctx.arc(px + 9, py, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawGoldenArchFrame(
  ctx: CanvasRenderingContext2D,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  accentColor: string,
  t: number
) {
  ctx.save();
  const apexX = cardX + cardW / 2;
  const peakY = cardY + 8;
  const shoulderY = cardY + Math.min(cardH * 0.16, 108);
  const bottomR = 22;

  const traceArch = (inset: number) => {
    const lx = cardX + inset;
    const rx = cardX + cardW - inset;
    const ty = peakY + inset;
    const sy = shoulderY + inset * 0.6;
    const by = cardY + cardH - inset;
    const r = Math.max(8, bottomR - inset * 0.4);

    ctx.beginPath();
    ctx.moveTo(lx + r, by);
    ctx.quadraticCurveTo(lx, by, lx, by - r);
    ctx.lineTo(lx, sy);
    // Pointed Islamic Mihrab ogee arch curves
    ctx.bezierCurveTo(lx, sy - (sy - ty) * 0.58, apexX - cardW * 0.16, ty + 18, apexX, ty);
    ctx.bezierCurveTo(apexX + cardW * 0.16, ty + 18, rx, sy - (sy - ty) * 0.58, rx, sy);
    ctx.lineTo(rx, by - r);
    ctx.quadraticCurveTo(rx, by, rx - r, by);
    ctx.closePath();
  };

  // Velvet obsidian interior with warm Najdi amber crown glow
  traceArch(0);
  ctx.fillStyle = "rgba(15, 10, 6, 0.74)";
  ctx.fill();

  const innerGlow = ctx.createRadialGradient(apexX, peakY + 46, 8, apexX, peakY + 80, cardW * 0.55);
  innerGlow.addColorStop(0, "rgba(212, 175, 55, 0.18)");
  innerGlow.addColorStop(1, "rgba(15, 10, 6, 0)");
  ctx.fillStyle = innerGlow;
  ctx.fill();

  // Sweeping metallic gold foil stroke
  const shimmer = ((t * 1.35) % 1.4) - 0.2;
  const goldFoil = ctx.createLinearGradient(
    cardX,
    cardY + cardH * shimmer,
    cardX + cardW,
    cardY + cardH * (shimmer + 0.32)
  );
  goldFoil.addColorStop(0, "#8C6436");
  goldFoil.addColorStop(0.35, "#D4AF37");
  goldFoil.addColorStop(0.5, "#FFF7E6");
  goldFoil.addColorStop(0.65, "#D4AF37");
  goldFoil.addColorStop(1, accentColor || "#8C6436");

  traceArch(6);
  ctx.strokeStyle = goldFoil;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Inner filigree hairline arch
  traceArch(13);
  ctx.strokeStyle = "rgba(253, 230, 138, 0.45)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Crown finial jewel & bottom corner rosette medallions
  ctx.beginPath();
  ctx.arc(apexX, peakY + 6, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = "#FFF7E6";
  ctx.shadowBlur = 14;
  ctx.shadowColor = "#D4AF37";
  ctx.fill();
  ctx.shadowBlur = 0;

  drawRosetteMedallion(ctx, cardX + 24, cardY + cardH - 24, 11, "rgba(253, 230, 138, 0.72)");
  drawRosetteMedallion(ctx, cardX + cardW - 24, cardY + cardH - 24, 11, "rgba(253, 230, 138, 0.72)");
  ctx.restore();
}

export function drawDreamLightRays(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string,
  t: number,
  elapsedMs: number
) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // 4 diagonal volumetric light shafts sweeping softly across the scene
  for (let i = 0; i < 4; i++) {
    const drift = Math.sin(t * Math.PI * 2 + i * 1.45) * width * 0.08;
    const beamX = width * (0.14 + i * 0.24) + drift;
    const beamW = width * (0.16 + (i % 2) * 0.06);
    const beamAlpha = 0.065 + 0.045 * (0.5 + 0.5 * Math.sin(t * Math.PI * 4 + i));

    const rayGrad = ctx.createLinearGradient(beamX, 0, beamX + width * 0.22, height * 0.92);
    rayGrad.addColorStop(0, `rgba(253, 230, 138, ${(beamAlpha * 1.25).toFixed(3)})`);
    rayGrad.addColorStop(0.55, `rgba(255, 247, 230, ${beamAlpha.toFixed(3)})`);
    rayGrad.addColorStop(1, "rgba(253, 230, 138, 0)");

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(beamX - beamW * 0.3, -20);
    ctx.lineTo(beamX + beamW * 0.5, -20);
    ctx.lineTo(beamX + width * 0.28 + beamW, height + 20);
    ctx.lineTo(beamX + width * 0.14 - beamW * 0.2, height + 20);
    ctx.closePath();
    ctx.fill();
  }

  // Deterministic luminous bokeh orbs with warm halation
  for (let i = 0; i < 8; i++) {
    const seedX = (i * 0.6180339) % 1;
    const seedY = ((i + 3) * 0.381966) % 1;
    const bx = width * (0.12 + seedX * 0.76) + Math.sin(elapsedMs * 0.0008 + i) * 18;
    const by = height * (0.12 + seedY * 0.74) + Math.cos(elapsedMs * 0.0007 + i * 1.3) * 14;
    const radius = 26 + (i % 3) * 16;
    const orbAlpha = 0.08 + 0.06 * Math.sin(t * Math.PI * 4 + i);

    const orbGrad = ctx.createRadialGradient(bx, by, 2, bx, by, radius);
    orbGrad.addColorStop(0, `rgba(255, 248, 225, ${(orbAlpha * 1.4).toFixed(3)})`);
    orbGrad.addColorStop(0.5, `${accentColor}22`);
    orbGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(bx, by, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPacewalkEnvelopeUnseal(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  accentColor: string,
  t: number,
  phase: "back" | "front"
) {
  if (t >= 0.24) return;
  const flapProg = easeOutCubic(clamp01(t / 0.15));
  const envFade = t < 0.16 ? 1 : Math.max(0, 1 - (t - 0.16) / 0.08);
  if (envFade <= 0.01) return;

  const envX = cardX - 6;
  const envW = cardW + 12;
  const envTop = cardY + cardH * 0.28;
  const envH = cardH * 0.72;
  const flapTipOffset = envH * 0.34 * (1 - flapProg * 2);

  ctx.save();
  ctx.globalAlpha = envFade * 0.94;

  if (phase === "back") {
    // Velvet envelope pocket interior behind emerging card
    const pocketGrad = ctx.createLinearGradient(envX, envTop, envX + envW, envTop + envH);
    pocketGrad.addColorStop(0, "#261B14");
    pocketGrad.addColorStop(0.5, "#19120D");
    pocketGrad.addColorStop(1, "#120D09");
    ctx.fillStyle = pocketGrad;
    ctx.strokeStyle = `${accentColor}88`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(envX, envTop, envW, envH, 22);
    ctx.fill();
    ctx.stroke();

    // Unfolding upper triangular flap with foreshortening
    ctx.beginPath();
    ctx.moveTo(envX + 4, envTop + 4);
    ctx.lineTo(envX + envW - 4, envTop + 4);
    ctx.lineTo(width / 2, envTop + flapTipOffset);
    ctx.closePath();
    ctx.fillStyle = flapProg > 0.5 ? "rgba(42, 31, 22, 0.85)" : "rgba(33, 24, 17, 0.96)";
    ctx.fill();
    ctx.strokeStyle = "#FDE68A88";
    ctx.lineWidth = 1.3;
    ctx.stroke();
  } else {
    // Lower V-pocket front lip that smoothly drops/dissolves as card rises
    const lipTop = envTop + envH * 0.42;
    ctx.beginPath();
    ctx.moveTo(envX, lipTop);
    ctx.lineTo(width / 2, lipTop + envH * 0.18);
    ctx.lineTo(envX + envW, lipTop);
    ctx.lineTo(envX + envW, envTop + envH);
    ctx.lineTo(envX, envTop + envH);
    ctx.closePath();

    const lipGrad = ctx.createLinearGradient(envX, lipTop, envX, envTop + envH);
    lipGrad.addColorStop(0, "rgba(38, 28, 20, 0.92)");
    lipGrad.addColorStop(1, "rgba(18, 13, 9, 0.96)");
    ctx.fillStyle = lipGrad;
    ctx.fill();
    ctx.strokeStyle = `${accentColor}99`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Sculpted gold wax seal medallion breaking cleanly as flap opens
    const sealAlpha = Math.max(0, 1 - flapProg * 1.15);
    if (sealAlpha > 0.03) {
      const sealY = envTop + flapTipOffset;
      ctx.save();
      ctx.globalAlpha = envFade * sealAlpha;
      const sealGrad = ctx.createRadialGradient(width / 2 - 4, sealY - 4, 2, width / 2, sealY, 22);
      sealGrad.addColorStop(0, "#FFF3D1");
      sealGrad.addColorStop(0.45, "#D4AF37");
      sealGrad.addColorStop(1, "#7B562D");
      ctx.beginPath();
      ctx.arc(width / 2, sealY, 20, 0, Math.PI * 2);
      ctx.fillStyle = sealGrad;
      ctx.shadowBlur = 16;
      ctx.shadowColor = "#D4AF37";
      ctx.fill();
      ctx.strokeStyle = "#FFF7E6AA";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawCalligraphicFlourish(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  maxHalfWidth: number,
  progress: number,
  accentColor: string
) {
  const p = easeOutCubic(clamp01(progress));
  if (p <= 0.02) return;
  const halfW = maxHalfWidth * p;

  ctx.save();
  ctx.globalAlpha = p;
  const grad = ctx.createLinearGradient(centerX - halfW, y, centerX + halfW, y);
  grad.addColorStop(0, "transparent");
  grad.addColorStop(0.25, accentColor);
  grad.addColorStop(0.5, "#FFFDF5");
  grad.addColorStop(0.75, accentColor);
  grad.addColorStop(1, "transparent");

  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(centerX - halfW, y);
  ctx.lineTo(centerX + halfW, y);
  ctx.stroke();

  // Central diamond ornament
  ctx.fillStyle = "#FDE68A";
  ctx.beginPath();
  ctx.moveTo(centerX, y - 4.5);
  ctx.lineTo(centerX + 4.5, y);
  ctx.lineTo(centerX, y + 4.5);
  ctx.lineTo(centerX - 4.5, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSheerSilkCurtains(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  openProgress: number,
  accentColor: string
) {
  const easedOpen = easeInOutCubic(clamp01(openProgress));
  const curtainW = width * 0.56 * Math.max(0.06, 1 - easedOpen * 0.92);
  ctx.save();

  // Left draped silk curtain
  const leftGrad = ctx.createLinearGradient(0, 0, curtainW, 0);
  leftGrad.addColorStop(0, "rgba(248, 241, 232, 0.92)");
  leftGrad.addColorStop(0.65, "rgba(229, 214, 194, 0.85)");
  leftGrad.addColorStop(1, "rgba(188, 147, 104, 0.15)");
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(curtainW, 0);
  ctx.quadraticCurveTo(curtainW * 0.82, height * 0.45, curtainW * 0.96, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Right draped silk curtain
  const rightX = width - curtainW;
  const rightGrad = ctx.createLinearGradient(width, 0, rightX, 0);
  rightGrad.addColorStop(0, "rgba(248, 241, 232, 0.92)");
  rightGrad.addColorStop(0.65, "rgba(229, 214, 194, 0.85)");
  rightGrad.addColorStop(1, "rgba(188, 147, 104, 0.15)");
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(rightX, 0);
  ctx.quadraticCurveTo(rightX + curtainW * 0.18, height * 0.45, rightX + curtainW * 0.04, height);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Delicate pearl ribbon tie shimmer while parting
  if (easedOpen < 0.78) {
    ctx.strokeStyle = `${accentColor}AA`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(curtainW * 0.94, height * 0.42);
    ctx.lineTo(curtainW * 0.94, height * 0.56);
    ctx.stroke();
  }
  ctx.restore();
}

function fillAndStrokeRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke: string | CanvasGradient,
  lineWidth = 1.5
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function draw3DSatinBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleFactor: number,
  ribbonLight: string,
  ribbonMid: string,
  ribbonDark: string,
  trimGold: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleFactor, scaleFactor);

  const tailGrad = ctx.createLinearGradient(0, 0, 0, 96);
  tailGrad.addColorStop(0, ribbonMid);
  tailGrad.addColorStop(1, ribbonDark);
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.quadraticCurveTo(-24, 48, -32, 92);
  ctx.lineTo(-15, 84);
  ctx.lineTo(-10, 96);
  ctx.quadraticCurveTo(-6, 52, 0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.quadraticCurveTo(24, 48, 32, 92);
  ctx.lineTo(15, 84);
  ctx.lineTo(10, 96);
  ctx.quadraticCurveTo(6, 52, 0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const leftLoop = ctx.createLinearGradient(-64, -22, -6, 16);
  leftLoop.addColorStop(0, ribbonLight);
  leftLoop.addColorStop(0.55, ribbonMid);
  leftLoop.addColorStop(1, ribbonDark);
  ctx.fillStyle = leftLoop;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.bezierCurveTo(-28, -34, -68, -24, -62, 6);
  ctx.bezierCurveTo(-58, 26, -24, 20, -4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const rightLoop = ctx.createLinearGradient(64, -22, 6, 16);
  rightLoop.addColorStop(0, ribbonLight);
  rightLoop.addColorStop(0.55, ribbonMid);
  rightLoop.addColorStop(1, ribbonDark);
  ctx.fillStyle = rightLoop;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.bezierCurveTo(28, -34, 68, -24, 62, 6);
  ctx.bezierCurveTo(58, 26, 24, 20, 4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const knotGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 14);
  knotGrad.addColorStop(0, ribbonLight);
  knotGrad.addColorStop(0.7, ribbonMid);
  knotGrad.addColorStop(1, ribbonDark);
  fillAndStrokeRoundedBox(ctx, -11, -11, 22, 22, 7, knotGrad, trimGold, 1.2);
  ctx.restore();
}

const COUTURE_REEL_SWATCHES: Record<CinemaThemeId, string[]> = {
  CRIMSON_OPERA: ["#5C0710", "#9A1B2B", "#DFC07A", "#E8C9B5", "#FAF3EA"],
  BLUSH_OLIVE: ["#E7B9B2", "#C98B84", "#8F9B6E", "#4A512A", "#2A3017"],
  PLUM_HYDRANGEA: ["#3B1024", "#6E2B4B", "#C88DA6", "#BFD4E3", "#FAF2F6"],
  PEARL_SWAN: ["#FAF7F2", "#DFD2BE", "#9E8B70", "#4A5246", "#1F241D"],
  BLUSH_GATEFOLD: ["#F3C6C2", "#F7D9B9", "#D7C9E6", "#B7D4E8", "#C8D9B8"],
  BAROQUE_AMBER: ["#F7F1E8", "#DFCFB8", "#C9A25B", "#6A4B32", "#2B1C12"],
  PRINCESS_PALACE: ["#BC9368", "#F4E8DB", "#252322", "#8C6436", "#FAF6EE"],
  HAND_IN_HAND: ["#D5B490", "#FAF6EE", "#8C6436", "#3B2E22", "#1B1510"],
  ROYAL_FIREWORKS: ["#FBBF24", "#FDE68A", "#BC9368", "#1E293B", "#0F172A"],
  GARDEN_ARCH: ["#D8AE7F", "#A3B18A", "#FAF6EE", "#588157", "#344E41"],
  ZAFAF_GOLDEN_ARCH: ["#D4AF37", "#F5DFB0", "#2A1F14", "#8C6436", "#140E09"],
  PACEWALK_3D_UNSEAL: ["#E4C590", "#FAF3E6", "#BC9368", "#3B2E22", "#19120D"],
  DREAM_LIGHT_RAYS: ["#FDE68A", "#FAF6EE", "#D8AE7F", "#7C5A34", "#271F18"],
  ANIME_STORY_ART: ["#F59E0B", "#38BDF8", "#F472B6", "#A78BFA", "#34D399"],
  CUSTOM_PHOTO: ["#BC9368", "#F4E8DB", "#8C6436", "#252322", "#0C0A0A"],
};

function renderCouturePhoneScrollReel(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  aspect: "9:16" | "1:1" | "16:9";
  t: number;
  elapsedMs: number;
  cinemaTheme: CinemaThemeId;
  locale: "ar" | "en";
  script: CinemaSceneScript;
  backdropImg: HTMLImageElement | null;
  phoneMockupMode: boolean;
}) {
  const {
    ctx,
    width,
    height,
    aspect,
    t,
    elapsedMs,
    cinemaTheme,
    locale,
    script,
    backdropImg,
    phoneMockupMode,
  } = params;

  const isAr = locale === "ar";
  const serifFont = isAr
    ? "'Amiri', 'Tajawal', 'Cairo', Georgia, serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const sansFont = isAr ? "'Tajawal', 'Cairo', 'Segoe UI', sans-serif" : "'Inter', 'Segoe UI', sans-serif";

  let sx = 0;
  let sy = 0;
  let sw = width;
  let sh = height;
  let screenRadius = 0;

  if (phoneMockupMode) {
    if (aspect === "9:16") {
      sw = Math.round(width * 0.77);
      sh = Math.round(height * 0.835);
    } else if (aspect === "1:1") {
      sh = Math.round(height * 0.88);
      sw = Math.round(sh * 0.49);
    } else {
      sh = Math.round(height * 0.9);
      sw = Math.round(sh * 0.5);
    }
    sx = Math.round((width - sw) / 2);
    sy = Math.round((height - sh) / 2 + Math.sin(t * Math.PI * 2) * 3.5);
    screenRadius = Math.round(sw * 0.105);

    ctx.save();
    ctx.shadowBlur = 38;
    ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
    const bezelGrad = ctx.createLinearGradient(sx - 12, sy - 12, sx + sw + 12, sy + sh + 12);
    bezelGrad.addColorStop(0, "#524C46");
    bezelGrad.addColorStop(0.35, "#23201E");
    bezelGrad.addColorStop(0.7, "#3D3833");
    bezelGrad.addColorStop(1, "#171513");
    fillAndStrokeRoundedBox(
      ctx,
      sx - 10,
      sy - 10,
      sw + 20,
      sh + 20,
      screenRadius + 9,
      bezelGrad,
      "rgba(245, 223, 176, 0.48)",
      1.8
    );
    ctx.shadowBlur = 0;

    fillAndStrokeRoundedBox(
      ctx,
      sx - 4,
      sy - 4,
      sw + 8,
      sh + 8,
      screenRadius + 3,
      "#0A0909",
      "rgba(255,255,255,0.12)",
      1
    );
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, screenRadius);
  if (typeof ctx.clip === "function") {
    ctx.clip();
  }

  const isLightPage = cinemaTheme === "PEARL_SWAN" || cinemaTheme === "BLUSH_GATEFOLD";
  const pageBgTop =
    cinemaTheme === "CRIMSON_OPERA"
      ? "#3B0309"
      : cinemaTheme === "BLUSH_OLIVE"
      ? "#333A1C"
      : cinemaTheme === "PLUM_HYDRANGEA"
      ? "#2A091B"
      : cinemaTheme === "BAROQUE_AMBER"
      ? "#25170E"
      : cinemaTheme === "BLUSH_GATEFOLD"
      ? "#FDF4EF"
      : "#FAF8F4";
  const pageBgBottom =
    cinemaTheme === "CRIMSON_OPERA"
      ? "#180103"
      : cinemaTheme === "BLUSH_OLIVE"
      ? "#232812"
      : cinemaTheme === "PLUM_HYDRANGEA"
      ? "#13030B"
      : cinemaTheme === "BAROQUE_AMBER"
      ? "#130B06"
      : cinemaTheme === "BLUSH_GATEFOLD"
      ? "#F8E4DC"
      : "#F3EFE8";

  const pageGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  pageGrad.addColorStop(0, pageBgTop);
  pageGrad.addColorStop(1, pageBgBottom);
  ctx.fillStyle = pageGrad;
  ctx.fillRect(sx, sy, sw, sh);

  const scrollRaw = clamp01((t - 0.25) / 0.71);
  const scrollY = easeInOutSine(scrollRaw) * (sh * 1.92);
  const cx = sx + sw / 2;
  const primaryText = isLightPage ? "#2A211C" : "#FFF9F2";
  const mutedText = isLightPage ? "#6E5B4F" : "#E5D6C5";
  const goldTone =
    cinemaTheme === "CRIMSON_OPERA"
      ? "#DFC07A"
      : cinemaTheme === "BLUSH_OLIVE"
      ? "#EABFB8"
      : cinemaTheme === "PLUM_HYDRANGEA"
      ? "#DDA5BE"
      : cinemaTheme === "BAROQUE_AMBER"
      ? "#D1A95A"
      : "#B89566";

  if (cinemaTheme === "CRIMSON_OPERA") {
    const pleatW = sw / 10;
    for (let i = 0; i < 10; i++) {
      const px = sx + i * pleatW;
      const pg = ctx.createLinearGradient(px, 0, px + pleatW, 0);
      pg.addColorStop(0, "rgba(25, 1, 4, 0.36)");
      pg.addColorStop(0.5, "rgba(135, 12, 26, 0.28)");
      pg.addColorStop(1, "rgba(25, 1, 4, 0.36)");
      ctx.fillStyle = pg;
      ctx.fillRect(px, sy, pleatW + 0.5, sh);
    }
    const bulbGlow = 0.68 + 0.32 * Math.sin(elapsedMs * 0.006);
    ctx.save();
    ctx.fillStyle = `rgba(253, 230, 138, ${bulbGlow.toFixed(2)})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#FDE68A";
    for (let by = sy + 44; by < sy + sh - 20; by += 26) {
      ctx.beginPath();
      ctx.arc(sx + 11, by, 2.3, 0, Math.PI * 2);
      ctx.arc(sx + sw - 11, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (cinemaTheme === "PLUM_HYDRANGEA") {
    for (let wIdx = 0; wIdx < 5; wIdx++) {
      const wy = sy + ((wIdx * sh * 0.28 - (scrollY * 0.35) % (sh * 0.28)) + sh) % sh;
      const wg = ctx.createLinearGradient(sx, wy - 40, sx + sw, wy + 50);
      wg.addColorStop(0, "rgba(110, 43, 75, 0)");
      wg.addColorStop(0.5, "rgba(138, 56, 95, 0.24)");
      wg.addColorStop(1, "rgba(110, 43, 75, 0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(sx, wy);
      ctx.quadraticCurveTo(cx, wy - 34, sx + sw, wy + 12);
      ctx.lineTo(sx + sw, wy + 68);
      ctx.quadraticCurveTo(cx, wy + 34, sx, wy + 56);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(0, -scrollY);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dirCtx = ctx as CanvasRenderingContext2D & { direction?: CanvasDirection };
  if ("direction" in ctx) {
    dirCtx.direction = isAr ? "rtl" : "ltr";
  }

  // --- SECTION 1: HERO STAGE ---
  const heroH = sh * 0.9;
  if (cinemaTheme === "PEARL_SWAN" || cinemaTheme === "BLUSH_GATEFOLD") {
    const imgH = sh * 0.72;
    if (backdropImg && backdropImg.complete && backdropImg.naturalWidth > 0) {
      const sc = Math.max(sw / backdropImg.width, imgH / backdropImg.height);
      const dw = backdropImg.width * sc;
      const dh = backdropImg.height * sc;
      ctx.drawImage(backdropImg, sx + (sw - dw) / 2, sy + (imgH - dh) / 2, dw, dh);
    } else {
      const fallbackHero = ctx.createLinearGradient(sx, sy, sx, sy + imgH);
      fallbackHero.addColorStop(0, cinemaTheme === "PEARL_SWAN" ? "#2E3227" : "#9EC3E6");
      fallbackHero.addColorStop(1, cinemaTheme === "PEARL_SWAN" ? "#171A13" : "#FCEBE4");
      ctx.fillStyle = fallbackHero;
      ctx.fillRect(sx, sy, sw, imgH);
    }
    const heroFade = ctx.createLinearGradient(sx, sy + imgH * 0.55, sx, sy + imgH);
    heroFade.addColorStop(0, "rgba(0,0,0,0)");
    heroFade.addColorStop(1, pageBgTop);
    ctx.fillStyle = heroFade;
    ctx.fillRect(sx, sy + imgH * 0.55, sw, imgH * 0.46);

    if (cinemaTheme === "PEARL_SWAN") {
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.82)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx, sy + sh * 0.23, sw * 0.14, sh * 0.085, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, sy + sh * 0.23, sw * 0.115, sh * 0.07, 0, 0, Math.PI * 2);
      ctx.stroke();

      const glide = easeOutCubic(clamp01((t - 0.16) / 0.22));
      const gap = (1 - glide) * sw * 0.18 + 11;
      const swanY = sy + sh * 0.43;
      for (const dir of [-1, 1] as const) {
        ctx.save();
        ctx.translate(cx + dir * gap, swanY);
        ctx.scale(dir, 1);
        ctx.fillStyle = "rgba(255, 253, 249, 0.94)";
        ctx.beginPath();
        ctx.ellipse(14, 8, 16, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FFFDF9";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(4, 4);
        ctx.bezierCurveTo(6, -14, -8, -20, -10, -8);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.fillStyle = cinemaTheme === "PEARL_SWAN" ? "#FFFFFF" : "#3E2A24";
    ctx.font = `700 ${Math.round(sw * 0.085)}px ${serifFont}`;
    const heroNames = wrapCanvasText(ctx, script.title || "فيصل & يارا", sw - 44, 2);
    heroNames.forEach((ln, idx) => {
      ctx.fillText(ln, cx, sy + sh * 0.54 + idx * 34);
    });
    ctx.fillStyle = cinemaTheme === "PEARL_SWAN" ? "#F5DFB0" : "#6E4D44";
    ctx.font = `600 ${Math.round(sw * 0.036)}px ${sansFont}`;
    ctx.fillText(script.dateStr, cx, sy + sh * 0.65);
  } else if (cinemaTheme === "BLUSH_OLIVE") {
    const archGrad = ctx.createLinearGradient(sx, sy, sx, sy + heroH * 0.85);
    archGrad.addColorStop(0, "#F5D7D1");
    archGrad.addColorStop(0.75, "#E8BBB3");
    archGrad.addColorStop(1, "#333A1C");
    ctx.fillStyle = archGrad;
    ctx.fillRect(sx, sy, sw, heroH * 0.86);

    fillAndStrokeRoundedBox(
      ctx,
      sx + 24,
      sy + 44,
      sw - 48,
      heroH * 0.64,
      (sw - 48) / 2,
      "rgba(250, 224, 218, 0.92)",
      "rgba(74, 81, 42, 0.35)",
      1.3
    );

    ctx.fillStyle = "#2E331B";
    ctx.font = `700 ${Math.round(sw * 0.032)}px ${sansFont}`;
    ctx.fillText(isAr ? "يسعدنا دعوتكم لحضور حفلنا" : "WEDDING INVITATION", cx, sy + sh * 0.22);

    ctx.font = `700 ${Math.round(sw * 0.088)}px ${serifFont}`;
    const names = wrapCanvasText(ctx, script.title || "راكان & جود", sw - 76, 2);
    names.forEach((ln, i) => {
      ctx.fillText(ln, cx, sy + sh * 0.35 + i * 36);
    });

    ctx.font = `600 ${Math.round(sw * 0.035)}px ${sansFont}`;
    ctx.fillStyle = "#4A512A";
    ctx.fillText(script.dateStr, cx, sy + sh * 0.49);

    ctx.fillStyle = "#333A1C";
    ctx.beginPath();
    ctx.moveTo(sx, sy + heroH * 0.72);
    ctx.bezierCurveTo(sx + sw * 0.32, sy + heroH * 0.62, sx + sw * 0.68, sy + heroH * 0.88, sx + sw, sy + heroH * 0.74);
    ctx.lineTo(sx + sw, sy + heroH);
    ctx.lineTo(sx, sy + heroH);
    ctx.closePath();
    ctx.fill();
  } else if (cinemaTheme === "BAROQUE_AMBER") {
    const ovalCx = cx;
    const ovalCy = sy + sh * 0.31;
    const ovalRx = sw * 0.29;
    const ovalRy = sh * 0.19;

    if (backdropImg && backdropImg.complete && backdropImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ovalCx, ovalCy, ovalRx - 6, ovalRy - 6, 0, 0, Math.PI * 2);
      if (typeof ctx.clip === "function") ctx.clip();
      const sc = Math.max((ovalRx * 2) / backdropImg.width, (ovalRy * 2) / backdropImg.height);
      ctx.drawImage(
        backdropImg,
        ovalCx - (backdropImg.width * sc) / 2,
        ovalCy - (backdropImg.height * sc) / 2,
        backdropImg.width * sc,
        backdropImg.height * sc
      );
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = "#D1A95A";
    ctx.lineWidth = 5;
    ctx.shadowBlur = 16;
    ctx.shadowColor = "rgba(209, 169, 90, 0.55)";
    ctx.beginPath();
    ctx.ellipse(ovalCx, ovalCy, ovalRx, ovalRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#F5DFB0";
    ctx.beginPath();
    ctx.ellipse(ovalCx, ovalCy, ovalRx + 6, ovalRy + 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#FFF8EE";
    ctx.font = `700 ${Math.round(sw * 0.085)}px ${serifFont}`;
    const names = wrapCanvasText(ctx, script.title || "وليد & تالا", sw - 48, 2);
    names.forEach((ln, i) => {
      ctx.fillText(ln, cx, sy + sh * 0.6 + i * 34);
    });
    ctx.fillStyle = "#D1A95A";
    ctx.font = `600 ${Math.round(sw * 0.035)}px ${sansFont}`;
    ctx.fillText(script.dateStr, cx, sy + sh * 0.71);
  } else {
    if (cinemaTheme === "CRIMSON_OPERA") {
      ctx.save();
      ctx.strokeStyle = "#DFC07A";
      ctx.lineWidth = 1.8;
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#FDE68A";
      const chY = sy + 44;
      ctx.beginPath();
      ctx.moveTo(cx, sy);
      ctx.lineTo(cx, chY + 14);
      ctx.moveTo(cx - 56, chY + 26);
      ctx.quadraticCurveTo(cx, chY + 52, cx + 56, chY + 26);
      ctx.moveTo(cx - 36, chY + 18);
      ctx.quadraticCurveTo(cx, chY + 38, cx + 36, chY + 18);
      ctx.stroke();
      for (const off of [-54, -34, -16, 0, 16, 34, 54]) {
        ctx.fillStyle = "#FFF7D6";
        ctx.beginPath();
        ctx.arc(cx + off, chY + 22, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (cinemaTheme === "PLUM_HYDRANGEA") {
      const petals = [
        { x: cx - 54, y: sy + sh * 0.66, r: 24, c: "#DDA5BE" },
        { x: cx - 22, y: sy + sh * 0.63, r: 28, c: "#ECC4D6" },
        { x: cx + 22, y: sy + sh * 0.65, r: 26, c: "#C7DCEB" },
        { x: cx + 56, y: sy + sh * 0.68, r: 22, c: "#B8849E" },
      ];
      for (const fl of petals) {
        ctx.fillStyle = fl.c;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = goldTone;
    ctx.font = `700 ${Math.round(sw * 0.032)}px ${sansFont}`;
    ctx.fillText(isAr ? "يسعدنا تشريفكم في ليلة العمر" : "TOGETHER WITH OUR FAMILIES", cx, sy + sh * 0.3);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(sw * 0.092)}px ${serifFont}`;
    const names = wrapCanvasText(ctx, script.title || "سلطان & ريم", sw - 52, 2);
    names.forEach((ln, i) => {
      ctx.fillText(ln, cx, sy + sh * 0.42 + i * 38);
    });

    drawCalligraphicFlourish(ctx, cx, sy + sh * 0.51, sw * 0.24, 1, goldTone);

    ctx.fillStyle = "#F5DFB0";
    ctx.font = `600 ${Math.round(sw * 0.035)}px ${sansFont}`;
    ctx.fillText(script.dateStr, cx, sy + sh * 0.56);
  }

  ctx.fillStyle = mutedText;
  ctx.font = `600 ${Math.round(sw * 0.028)}px ${sansFont}`;
  ctx.fillText(isAr ? "مرّروا للأسفل" : "SCROLL DOWN", cx, sy + sh * 0.81);

  // --- SECTION 2: WELCOME & SIGNATURE DATE / VENUE PLAQUE ---
  const sec2Y = sy + sh * 0.94;
  const cardPad = 20;
  const cardW = sw - cardPad * 2;
  const plaqueBg =
    cinemaTheme === "BLUSH_OLIVE"
      ? "#EABFB8"
      : cinemaTheme === "PLUM_HYDRANGEA"
      ? "#F7EEF2"
      : cinemaTheme === "CRIMSON_OPERA"
      ? "rgba(52, 3, 9, 0.92)"
      : cinemaTheme === "BAROQUE_AMBER"
      ? "rgba(42, 26, 16, 0.92)"
      : "#FFFFFF";
  const plaqueText =
    cinemaTheme === "BLUSH_OLIVE"
      ? "#2E331B"
      : cinemaTheme === "PLUM_HYDRANGEA"
      ? "#2B091B"
      : cinemaTheme === "CRIMSON_OPERA" || cinemaTheme === "BAROQUE_AMBER"
      ? "#FFF8F0"
      : "#2B211B";
  const plaqueRadius =
    cinemaTheme === "BLUSH_OLIVE" || cinemaTheme === "PLUM_HYDRANGEA" ? Math.round(cardW * 0.42) : 22;

  fillAndStrokeRoundedBox(ctx, sx + cardPad, sec2Y, cardW, sh * 0.48, plaqueRadius, plaqueBg, goldTone, 1.6);

  ctx.fillStyle = plaqueText;
  ctx.font = `700 ${Math.round(sw * 0.048)}px ${serifFont}`;
  ctx.fillText(isAr ? "بكل الحب نستقبلكم" : "Dear Family & Friends", cx, sec2Y + sh * 0.075);

  ctx.font = `500 ${Math.round(sw * 0.032)}px ${sansFont}`;
  const hostLines = wrapCanvasText(ctx, script.hostsText || script.blessingText, cardW - 36, 2);
  hostLines.forEach((ln, idx) => {
    ctx.fillText(ln, cx, sec2Y + sh * 0.145 + idx * 20);
  });

  ctx.fillStyle =
    cinemaTheme === "CRIMSON_OPERA" || cinemaTheme === "BAROQUE_AMBER" ? "#F5DFB0" : plaqueText;
  ctx.font = `700 ${Math.round(sw * 0.062)}px ${serifFont}`;
  ctx.fillText(script.dateStr, cx, sec2Y + sh * 0.27);

  ctx.font = `700 ${Math.round(sw * 0.037)}px ${sansFont}`;
  const venLines = wrapCanvasText(ctx, script.venue, cardW - 34, 2);
  venLines.forEach((ln, idx) => {
    ctx.fillText(ln, cx, sec2Y + sh * 0.35 + idx * 20);
  });

  fillAndStrokeRoundedBox(
    ctx,
    cx - sw * 0.24,
    sec2Y + sh * 0.405,
    sw * 0.48,
    28,
    14,
    cinemaTheme === "BLUSH_OLIVE" ? "#333A1C" : goldTone,
    goldTone,
    1
  );
  ctx.fillStyle = cinemaTheme === "BLUSH_OLIVE" ? "#FAF5EE" : "#140E0A";
  ctx.font = `700 ${Math.round(sw * 0.03)}px ${sansFont}`;
  ctx.fillText(isAr ? "موقع القاعة على الخريطة" : "Open Venue Map", cx, sec2Y + sh * 0.405 + 14);

  // --- SECTION 3: EVENING PROGRAM TIMELINE ("جدول الأمسية") ---
  const sec3Y = sy + sh * 1.5;
  ctx.fillStyle = primaryText;
  ctx.font = `700 ${Math.round(sw * 0.056)}px ${serifFont}`;
  ctx.fillText(isAr ? "جدول الأمسية" : "Evening Timeline", cx, sec3Y + 18);

  const timelineRows = [
    { time: "19:30", ar: "استقبال الضيوف والترحيب", en: "Welcome Reception" },
    { time: script.timeStr || "20:30", ar: "مراسم الزفة والاحتفال", en: "Grand Entrance" },
    { time: "22:00", ar: "مأدبة العشاء الفاخرة", en: "Gala Dinner" },
  ];

  timelineRows.forEach((row, idx) => {
    const ry = sec3Y + 62 + idx * (sh * 0.095);
    fillAndStrokeRoundedBox(
      ctx,
      sx + cardPad,
      ry - 20,
      cardW,
      44,
      14,
      isLightPage ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.07)",
      `${goldTone}77`,
      1.1
    );
    ctx.fillStyle = goldTone;
    ctx.font = `700 ${Math.round(sw * 0.038)}px ${sansFont}`;
    ctx.fillText(row.time, isAr ? sx + cardPad + 42 : sx + sw - cardPad - 42, ry + 2);

    ctx.fillStyle = primaryText;
    ctx.font = `600 ${Math.round(sw * 0.034)}px ${sansFont}`;
    ctx.fillText(isAr ? row.ar : row.en, cx + (isAr ? 18 : -18), ry + 2);
  });

  if (cinemaTheme === "CRIMSON_OPERA") {
    const stY = sec3Y + sh * 0.38;
    ctx.save();
    ctx.fillStyle = "#8F0D1D";
    ctx.beginPath();
    ctx.moveTo(cx - 28, stY - 12);
    ctx.lineTo(cx + 28, stY - 12);
    ctx.lineTo(cx + 46, stY + 22);
    ctx.lineTo(cx - 46, stY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#DFC07A";
    ctx.lineWidth = 2;
    for (const pxOff of [-68, -36, 36, 68]) {
      ctx.beginPath();
      ctx.moveTo(cx + pxOff, stY - 14);
      ctx.lineTo(cx + pxOff, stY + 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- SECTION 4: DRESS CODE PALETTE & ETIQUETTE ---
  const sec4Y = sy + sh * 2.02;
  ctx.fillStyle = primaryText;
  ctx.font = `700 ${Math.round(sw * 0.054)}px ${serifFont}`;
  ctx.fillText(isAr ? "لوحة ألوان الحفل" : "Dress Code", cx, sec4Y + 16);

  ctx.fillStyle = mutedText;
  ctx.font = `500 ${Math.round(sw * 0.03)}px ${sansFont}`;
  ctx.fillText(
    isAr ? "نسعد بتنسيق إطلالتكم مع ألوان أمسيتنا" : "We love seeing you in our evening palette",
    cx,
    sec4Y + 44
  );

  const swatches = COUTURE_REEL_SWATCHES[cinemaTheme] || COUTURE_REEL_SWATCHES.CRIMSON_OPERA;
  const swCount = swatches.length;
  const swGap = sw * 0.13;
  const startSwX = cx - ((swCount - 1) * swGap) / 2;
  swatches.forEach((hex, idx) => {
    const scx = startSwX + idx * swGap;
    const scy = sec4Y + 92;
    if (cinemaTheme === "BLUSH_OLIVE") {
      fillAndStrokeRoundedBox(ctx, scx - 13, scy - 22, 26, 44, 13, hex, "#FFFFFF", 1.6);
    } else if (cinemaTheme === "PLUM_HYDRANGEA" || cinemaTheme === "BAROQUE_AMBER") {
      fillAndStrokeRoundedBox(ctx, scx - 15, scy - 18, 30, 36, 8, hex, goldTone, 1.4);
    } else {
      ctx.save();
      ctx.fillStyle = hex;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(scx, scy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });

  if (script.etiquetteText) {
    fillAndStrokeRoundedBox(
      ctx,
      sx + cardPad + 8,
      sec4Y + 136,
      cardW - 16,
      32,
      16,
      isLightPage ? "rgba(184, 149, 102, 0.14)" : "rgba(255, 255, 255, 0.08)",
      `${goldTone}88`,
      1
    );
    ctx.fillStyle = isLightPage ? "#4E3831" : "#FDE68A";
    ctx.font = `600 ${Math.round(sw * 0.029)}px ${sansFont}`;
    ctx.fillText(script.etiquetteText, cx, sec4Y + 152);
  }

  // --- SECTION 5: INTERACTIVE GUEST RSVP FINALE ---
  const sec5Y = sy + sh * 2.38;
  fillAndStrokeRoundedBox(ctx, sx + cardPad, sec5Y, cardW, sh * 0.42, 24, plaqueBg, goldTone, 1.6);

  ctx.fillStyle = plaqueText;
  ctx.font = `700 ${Math.round(sw * 0.052)}px ${serifFont}`;
  ctx.fillText(isAr ? "تأكيد الحضور (RSVP)" : "Guest RSVP", cx, sec5Y + 34);

  fillAndStrokeRoundedBox(
    ctx,
    sx + cardPad + 16,
    sec5Y + 62,
    cardW - 32,
    36,
    10,
    "rgba(0,0,0,0.06)",
    `${goldTone}77`,
    1
  );
  ctx.fillStyle = plaqueText;
  ctx.font = `600 ${Math.round(sw * 0.031)}px ${sansFont}`;
  ctx.fillText(isAr ? "ضيفنا الكريم وعائلته" : "Honored Guest", cx, sec5Y + 80);

  const checked = t > 0.83;
  fillAndStrokeRoundedBox(
    ctx,
    sx + cardPad + 16,
    sec5Y + 110,
    cardW - 32,
    38,
    10,
    checked ? "rgba(16, 185, 129, 0.18)" : "rgba(0,0,0,0.04)",
    checked ? "#10B981" : `${goldTone}66`,
    1.4
  );
  ctx.fillStyle = checked ? "#10B981" : plaqueText;
  ctx.font = `700 ${Math.round(sw * 0.032)}px ${sansFont}`;
  ctx.fillText(
    checked
      ? isAr
        ? "✓ أؤكد الحضور بكل سرور"
        : "✓ Joyfully Attending"
      : isAr
      ? "○ أؤكد الحضور بكل سرور"
      : "○ Joyfully Attending",
    cx,
    sec5Y + 129
  );

  fillAndStrokeRoundedBox(
    ctx,
    sx + cardPad + 24,
    sec5Y + 164,
    cardW - 48,
    40,
    14,
    checked ? "#059669" : goldTone,
    goldTone,
    1
  );
  ctx.fillStyle = checked ? "#FFFFFF" : "#140E0A";
  ctx.font = `700 ${Math.round(sw * 0.033)}px ${sansFont}`;
  ctx.fillText(
    checked
      ? isAr
        ? "تم إصدار بطاقة الدخول QR"
        : "VIP Pass Issued"
      : isAr
      ? "إرسال تأكيد الحضور"
      : "Confirm Attendance",
    cx,
    sec5Y + 184
  );

  ctx.fillStyle = plaqueText;
  ctx.font = `600 ${Math.round(sw * 0.028)}px ${serifFont}`;
  ctx.fillText(script.closingText, cx, sec5Y + sh * 0.37);

  ctx.restore();

  if (cinemaTheme === "BLUSH_GATEFOLD") {
    for (let p = 0; p < 10; p++) {
      const px = sx + (((p * 0.137 + t * 0.4) % 1) * sw);
      const py = sy + (((p * 0.21 + t * 1.6) % 1) * sh);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p + t * 6);
      ctx.fillStyle = p % 2 === 0 ? "rgba(243, 168, 178, 0.72)" : "rgba(252, 224, 216, 0.8)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // --- ACT 1 OVERLAY: TACTILE 3D ENVELOPE / CURTAINS / DOORS + TAP RIPPLE ---
  if (t < 0.27) {
    const openProg = easeInOutCubic(clamp01((t - 0.09) / 0.16));
    const coverAlpha = clamp01(1 - (t - 0.22) / 0.05);
    const sealCenterY = sy + sh * 0.5;

    ctx.save();
    ctx.globalAlpha = coverAlpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (cinemaTheme === "CRIMSON_OPERA") {
      const halfW = sw * 0.52 * (1 - openProg * 0.96);
      for (const side of [0, 1] as const) {
        const startX = side === 0 ? sx : sx + sw - halfW;
        const pleatCount = 6;
        const pw = halfW / pleatCount;
        for (let i = 0; i < pleatCount; i++) {
          const px = startX + i * pw;
          const pg = ctx.createLinearGradient(px, 0, px + pw, 0);
          pg.addColorStop(0, "#2B0206");
          pg.addColorStop(0.5, "#8A0D1C");
          pg.addColorStop(1, "#3A0308");
          ctx.fillStyle = pg;
          ctx.fillRect(px, sy, pw + 0.6, sh);
        }
      }
      ctx.fillStyle = "#46030A";
      ctx.strokeStyle = "#DFC07A";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + sw, sy);
      ctx.lineTo(sx + sw, sy + sh * 0.09);
      ctx.quadraticCurveTo(sx + sw * 0.75, sy + sh * 0.16, cx, sy + sh * 0.1);
      ctx.quadraticCurveTo(sx + sw * 0.25, sy + sh * 0.16, sx, sy + sh * 0.09);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const bowFade = clamp01(1 - openProg * 1.75);
      if (bowFade > 0.02) {
        ctx.save();
        ctx.globalAlpha = coverAlpha * bowFade;
        const dropY = openProg * 36;
        const beltGrad = ctx.createLinearGradient(0, sealCenterY - 16 + dropY, 0, sealCenterY + 16 + dropY);
        beltGrad.addColorStop(0, "#A81425");
        beltGrad.addColorStop(0.5, "#6E0713");
        beltGrad.addColorStop(1, "#3E0209");
        ctx.fillStyle = beltGrad;
        ctx.fillRect(sx, sealCenterY - 15 + dropY, sw, 30);
        draw3DSatinBow(ctx, cx, sealCenterY + dropY, 0.95, "#C91C30", "#820A18", "#42030A", "#DFC07A");
        ctx.fillStyle = "#F5DFB0";
        ctx.font = `700 ${Math.round(sw * 0.033)}px ${sansFont}`;
        ctx.fillText(isAr ? "اضغطوا على الشريطة" : "TAP THE RIBBON", cx, sealCenterY - 56);
        ctx.restore();
      }
    } else if (cinemaTheme === "BLUSH_OLIVE") {
      const lift = openProg * sh * 0.58;
      ctx.fillStyle = "#ECC2BA";
      ctx.fillRect(sx, sy + lift * 0.55, sw, sh);
      ctx.fillStyle = "#F4CFC8";
      ctx.strokeStyle = "#C8A86B";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - lift);
      ctx.lineTo(sx + sw, sy - lift);
      ctx.lineTo(sx + sw, sy + sh * 0.36 - lift);
      ctx.quadraticCurveTo(sx + sw * 0.72, sy + sh * 0.48 - lift, cx, sy + sh * 0.54 - lift);
      ctx.quadraticCurveTo(sx + sw * 0.28, sy + sh * 0.48 - lift, sx, sy + sh * 0.36 - lift);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const bowFade = clamp01(1 - openProg * 1.7);
      if (bowFade > 0.02) {
        ctx.save();
        ctx.globalAlpha = coverAlpha * bowFade;
        const dropY = openProg * 42;
        ctx.fillStyle = "#4A512A";
        ctx.fillRect(sx, sealCenterY - 14 + dropY, sw, 28);
        draw3DSatinBow(ctx, cx, sealCenterY + dropY, 0.92, "#6E7843", "#4A512A", "#2C3118", "#C8A86B");
        ctx.fillStyle = "#2E331B";
        ctx.font = `700 ${Math.round(sw * 0.032)}px ${sansFont}`;
        ctx.fillText(isAr ? "اضغطوا على الشريطة" : "TAP THE BOW", cx, sealCenterY + 114);
        ctx.restore();
      }
    } else if (cinemaTheme === "BLUSH_GATEFOLD") {
      const halfW = sw * 0.505 * (1 - openProg * 0.96);
      fillAndStrokeRoundedBox(ctx, sx, sy, halfW, sh, 0, "#FDF3EE", "#C9A463", 1.8);
      fillAndStrokeRoundedBox(ctx, sx + sw - halfW, sy, halfW, sh, 0, "#FDF3EE", "#C9A463", 1.8);
      for (const bx of [sx + halfW * 0.5, sx + sw - halfW * 0.5]) {
        for (const by of [sy + sh * 0.3, sy + sh * 0.68]) {
          ctx.fillStyle = "#E9A8A8";
          ctx.beginPath();
          ctx.arc(bx, by, Math.min(18, halfW * 0.25), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#C8D9B8";
          ctx.beginPath();
          ctx.arc(bx - 8, by + 10, Math.min(10, halfW * 0.14), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const bowFade = clamp01(1 - openProg * 1.75);
      if (bowFade > 0.02) {
        ctx.save();
        ctx.globalAlpha = coverAlpha * bowFade;
        const dropY = openProg * 36;
        ctx.fillStyle = "#F3C6C2";
        ctx.fillRect(sx, sealCenterY - 14 + dropY, sw, 28);
        draw3DSatinBow(ctx, cx, sealCenterY + dropY, 0.95, "#FFF7F4", "#F3C6C2", "#D99B96", "#C9A463");
        ctx.fillStyle = "#5E453E";
        ctx.font = `700 ${Math.round(sw * 0.031)}px ${sansFont}`;
        ctx.fillText(isAr ? "اضغطوا على الشريطة" : "TAP THE BOW", cx, sealCenterY - 54);
        ctx.restore();
      }
    } else {
      const slide = openProg * sw * 0.58;
      const lift = openProg * sh * 0.58;
      const envMain =
        cinemaTheme === "PLUM_HYDRANGEA"
          ? "#3B1024"
          : cinemaTheme === "BAROQUE_AMBER"
          ? "#2B1C12"
          : "#F6F1E9";
      const envSide =
        cinemaTheme === "PLUM_HYDRANGEA"
          ? "#2E0B1C"
          : cinemaTheme === "BAROQUE_AMBER"
          ? "#5E432C"
          : "#ECE4D8";
      const envStroke =
        cinemaTheme === "PLUM_HYDRANGEA"
          ? "#D4AF6A"
          : cinemaTheme === "BAROQUE_AMBER"
          ? "#D1A95A"
          : "#C7B69E";

      ctx.fillStyle = envSide;
      ctx.strokeStyle = envStroke;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - slide, sy);
      ctx.lineTo(cx - slide, sealCenterY);
      ctx.lineTo(sx - slide, sy + sh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sx + sw + slide, sy);
      ctx.lineTo(cx + slide, sealCenterY);
      ctx.lineTo(sx + sw + slide, sy + sh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = envMain;
      ctx.beginPath();
      ctx.moveTo(sx, sy + sh + lift);
      ctx.lineTo(cx, sealCenterY + lift * 0.8);
      ctx.lineTo(sx + sw, sy + sh + lift);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (cinemaTheme === "PLUM_HYDRANGEA" && openProg > 0.04) {
        ctx.fillStyle = "#FAF5F7";
        ctx.beginPath();
        ctx.moveTo(sx + 10, sy - lift + 12);
        ctx.lineTo(sx + sw - 10, sy - lift + 12);
        ctx.lineTo(cx, sealCenterY + 24 - lift);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = envMain;
      ctx.beginPath();
      ctx.moveTo(sx, sy - lift);
      ctx.lineTo(sx + sw, sy - lift);
      ctx.lineTo(cx, sealCenterY + 8 - lift);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const sealFade = clamp01(1 - openProg * 1.75);
      if (sealFade > 0.02) {
        ctx.save();
        ctx.globalAlpha = coverAlpha * sealFade;
        const syPos = sealCenterY - lift * 0.35;
        if (cinemaTheme === "PEARL_SWAN") {
          ctx.fillStyle = "#EFE9DF";
          ctx.strokeStyle = "#B89C74";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, syPos, 28, 42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, syPos - 22);
          ctx.lineTo(cx, syPos + 24);
          ctx.moveTo(cx, syPos - 8);
          ctx.lineTo(cx + 8, syPos - 14);
          ctx.moveTo(cx, syPos + 4);
          ctx.lineTo(cx - 8, syPos - 2);
          ctx.stroke();
        } else {
          const wg = ctx.createRadialGradient(cx - 6, syPos - 6, 3, cx, syPos, 36);
          wg.addColorStop(0, "#FCE7AC");
          wg.addColorStop(0.55, "#C9963E");
          wg.addColorStop(1, "#6E4B17");
          ctx.fillStyle = wg;
          ctx.strokeStyle = "#FFF5D6";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, syPos, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "#3E260A";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx - 4, syPos + 16);
          ctx.quadraticCurveTo(cx, syPos, cx + 6, syPos - 16);
          ctx.stroke();
        }

        ctx.fillStyle = cinemaTheme === "PEARL_SWAN" ? "#6E5D4B" : "#F5DFB0";
        ctx.font = `700 ${Math.round(sw * 0.031)}px ${sansFont}`;
        ctx.fillText(isAr ? "اضغطوا على الختم" : "TAP THE SEAL", cx, syPos + 64);
        ctx.restore();
      }
    }

    if (t >= 0.05 && t <= 0.135) {
      const tapP = clamp01((t - 0.05) / 0.085);
      const r1 = 14 + tapP * 48;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 248, 220, ${(1 - tapP).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, sealCenterY, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 * (1 - tapP)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, sealCenterY, 16 * (1 - tapP * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  if (phoneMockupMode) {
    const diW = Math.round(sw * 0.27);
    const diH = Math.max(16, Math.round(sh * 0.028));
    fillAndStrokeRoundedBox(
      ctx,
      cx - diW / 2,
      sy + 10,
      diW,
      diH,
      diH / 2,
      "#070707",
      "rgba(255,255,255,0.14)",
      0.8
    );

    ctx.save();
    ctx.fillStyle = isLightPage && t > 0.24 ? "#25201D" : "#FFFFFF";
    ctx.font = `700 ${Math.max(10, Math.round(sw * 0.028))}px ${sansFont}`;
    ctx.textAlign = "left";
    ctx.fillText("20:30", sx + 18, sy + 10 + diH / 2);

    fillAndStrokeRoundedBox(
      ctx,
      sx + sw - 38,
      sy + 36,
      24,
      24,
      12,
      "rgba(15, 13, 12, 0.55)",
      "rgba(255, 255, 255, 0.35)",
      1
    );
    // Vector speaker sound glyph (zero Unicode pictorial symbols)
    const spX = sx + sw - 26;
    const spY = sy + 48;
    ctx.fillStyle = "#FDE68A";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(spX - 5, spY - 2);
    ctx.lineTo(spX - 2, spY - 2);
    ctx.lineTo(spX + 1, spY - 5);
    ctx.lineTo(spX + 1, spY + 5);
    ctx.lineTo(spX - 2, spY + 2);
    ctx.lineTo(spX - 5, spY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(spX + 1, spY, 4.2, -0.7, 0.7);
    ctx.stroke();

    fillAndStrokeRoundedBox(
      ctx,
      cx - sw * 0.17,
      sy + sh - 12,
      sw * 0.34,
      4,
      2,
      isLightPage && t > 0.24 ? "rgba(37,32,29,0.35)" : "rgba(255,255,255,0.45)",
      "transparent",
      0.5
    );
    ctx.restore();
  }

  ctx.restore();
}

function drawCoutureVideoIntro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cinemaTheme: CinemaThemeId,
  t: number
) {
  const isCoutureIntro =
    cinemaTheme === "CRIMSON_OPERA" ||
    cinemaTheme === "BLUSH_OLIVE" ||
    cinemaTheme === "PLUM_HYDRANGEA" ||
    cinemaTheme === "PEARL_SWAN" ||
    cinemaTheme === "BLUSH_GATEFOLD" ||
    cinemaTheme === "BAROQUE_AMBER";
  if (!isCoutureIntro) return;

  // Reveal choreography runs from t=0..0.28 of each video loop
  const openRaw = clamp01((t - 0.03) / 0.25);
  const eased = easeInOutCubic(openRaw);
  const fadeOut = clamp01(1 - (t - 0.22) / 0.1);
  if (fadeOut <= 0.01 && cinemaTheme !== "CRIMSON_OPERA") return;

  ctx.save();

  if (cinemaTheme === "CRIMSON_OPERA") {
    // Persistent gold marquee theater border bulbs
    ctx.save();
    const bulbPulse = 0.65 + 0.35 * Math.sin(t * Math.PI * 16);
    for (let y = height * 0.08; y <= height * 0.92; y += height * 0.075) {
      ctx.fillStyle = `rgba(253, 230, 138, ${bulbPulse})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#FDE68A";
      ctx.beginPath();
      ctx.arc(14, y, 3, 0, Math.PI * 2);
      ctx.arc(width - 14, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (eased < 0.98) {
      // Deep pleated ruby velvet curtains sliding left & right
      const halfW = width * 0.52 * (1 - eased * 0.92);
      const drawPleats = (startX: number, dir: 1 | -1) => {
        ctx.save();
        ctx.fillStyle = "#4A040A";
        ctx.fillRect(dir === 1 ? startX : width - halfW, 0, halfW, height);
        const pleatCount = 6;
        const pW = halfW / pleatCount;
        for (let i = 0; i < pleatCount; i++) {
          const x = dir === 1 ? i * pW : width - halfW + i * pW;
          const pg = ctx.createLinearGradient(x, 0, x + pW, 0);
          pg.addColorStop(0, "#2E0206");
          pg.addColorStop(0.5, "#7F0D1B");
          pg.addColorStop(1, "#3A0308");
          ctx.fillStyle = pg;
          ctx.fillRect(x, 0, pW + 0.5, height);
        }
        ctx.restore();
      };
      drawPleats(0, 1);
      drawPleats(width, -1);

      // Gold scalloped top valance
      ctx.fillStyle = "#3E0308";
      ctx.strokeStyle = "#DFC07A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, height * 0.08);
      ctx.quadraticCurveTo(width * 0.75, height * 0.16, width * 0.5, height * 0.1);
      ctx.quadraticCurveTo(width * 0.25, height * 0.16, 0, height * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Untying satin crimson bow belt
      const bowAlpha = clamp01(1 - openRaw * 1.9);
      if (bowAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = bowAlpha;
        const beltY = height * 0.5 + openRaw * 40;
        const bg = ctx.createLinearGradient(0, beltY - 22, 0, beltY + 22);
        bg.addColorStop(0, "#9A1222");
        bg.addColorStop(0.5, "#610610");
        bg.addColorStop(1, "#3C0208");
        ctx.fillStyle = bg;
        ctx.fillRect(0, beltY - 20, width, 40);
        ctx.strokeStyle = "#DFC07A99";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, beltY - 20, width, 40);
        ctx.restore();
      }
    }
  } else if (cinemaTheme === "BLUSH_GATEFOLD") {
    const halfW = width * 0.51 * (1 - eased * 0.96);
    if (halfW > 4) {
      ctx.save();
      ctx.globalAlpha = fadeOut;
      // Left & right blush-ivory French gatefold doors
      ctx.fillStyle = "#FBECE6";
      ctx.fillRect(0, 0, halfW, height);
      ctx.fillRect(width - halfW, 0, halfW, height);
      ctx.strokeStyle = "#C9A463";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(10, 14, Math.max(0, halfW - 14), height - 28);
      ctx.strokeRect(width - halfW + 4, 14, Math.max(0, halfW - 14), height - 28);

      // Glossy pearl-pink satin bow belt untying smoothly
      const bowAlpha = clamp01(1 - openRaw * 1.8);
      if (bowAlpha > 0.02) {
        const beltY = height * 0.5 + openRaw * 35;
        ctx.globalAlpha = fadeOut * bowAlpha;
        ctx.fillStyle = "#F3C6C2";
        ctx.fillRect(0, beltY - 18, width, 36);
        ctx.strokeStyle = "#C9A463";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, beltY - 18, width, 36);
      }
      ctx.restore();
    }
  } else if (cinemaTheme === "BLUSH_OLIVE") {
    const flapLift = eased * height * 0.62;
    ctx.globalAlpha = fadeOut;
    // Scalloped dusty-rose envelope flap
    ctx.fillStyle = "#ECC3BC";
    ctx.strokeStyle = "#C8A86B";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -flapLift);
    ctx.lineTo(width, -flapLift);
    ctx.lineTo(width, height * 0.42 - flapLift);
    ctx.quadraticCurveTo(width * 0.75, height * 0.54 - flapLift, width * 0.5, height * 0.62 - flapLift);
    ctx.quadraticCurveTo(width * 0.25, height * 0.54 - flapLift, 0, height * 0.42 - flapLift);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olive-green satin ribbon untying downward
    const bowAlpha = clamp01(1 - openRaw * 1.7);
    if (bowAlpha > 0.02) {
      const beltY = height * 0.52 + openRaw * 48;
      ctx.globalAlpha = fadeOut * bowAlpha;
      ctx.fillStyle = "#4A512A";
      ctx.fillRect(0, beltY - 19, width, 38);
      ctx.strokeStyle = "#C8A86B";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, beltY - 19, width, 38);
    }
  } else if (cinemaTheme === "PLUM_HYDRANGEA") {
    const flapLift = eased * height * 0.66;
    ctx.globalAlpha = fadeOut;
    // Matte mulberry-plum V-flap + crisp ivory inner liner edge
    ctx.fillStyle = "#3B1024";
    ctx.strokeStyle = "#D4AF6A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -flapLift);
    ctx.lineTo(width, -flapLift);
    ctx.lineTo(width * 0.5, height * 0.56 - flapLift);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Antique gold floral medallion seal
    const sealAlpha = clamp01(1 - openRaw * 1.9);
    if (sealAlpha > 0.02) {
      ctx.globalAlpha = fadeOut * sealAlpha;
      ctx.fillStyle = "#D4AF6A";
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.52 - flapLift * 0.4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FAF2F6";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (cinemaTheme === "PEARL_SWAN") {
    const slide = eased * width * 0.6;
    ctx.globalAlpha = fadeOut;
    // Porcelain-ivory diagonal envelope flaps
    ctx.fillStyle = "#FAF7F2";
    ctx.strokeStyle = "#C6B49E";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-slide, 0);
    ctx.lineTo(width / 2 - slide, height / 2);
    ctx.lineTo(-slide, height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(width + slide, 0);
    ctx.lineTo(width / 2 + slide, height / 2);
    ctx.lineTo(width + slide, height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted oval pearl feather wax seal
    const sealAlpha = clamp01(1 - openRaw * 1.9);
    if (sealAlpha > 0.02) {
      ctx.globalAlpha = fadeOut * sealAlpha;
      ctx.fillStyle = "#EFE8DC";
      ctx.strokeStyle = "#B89C74";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, 28, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(width / 2, height / 2 - 22);
      ctx.lineTo(width / 2, height / 2 + 24);
      ctx.stroke();
    }
  } else if (cinemaTheme === "BAROQUE_AMBER") {
    const flapLift = eased * height * 0.64;
    ctx.globalAlpha = fadeOut;
    // Espresso-bronze matte envelope with gold trim
    ctx.fillStyle = "#2B1C12";
    ctx.strokeStyle = "#D1A95A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -flapLift);
    ctx.lineTo(width, -flapLift);
    ctx.lineTo(width * 0.5, height * 0.56 - flapLift);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Molten antique-gold wax seal dissolving into Baroque glow
    const sealAlpha = clamp01(1 - openRaw * 1.8);
    if (sealAlpha > 0.02) {
      ctx.globalAlpha = fadeOut * sealAlpha;
      const g = ctx.createRadialGradient(width / 2 - 6, height / 2 - 6, 4, width / 2, height / 2, 38);
      g.addColorStop(0, "#F5DE9B");
      g.addColorStop(0.55, "#C99640");
      g.addColorStop(1, "#6E4B18");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2 - flapLift * 0.3, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFF4D6";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function renderCinemaFrame({
  ctx,
  width,
  height,
  aspect,
  elapsedMs,
  loopDurationMs,
  reelStyle,
  cinemaTheme,
  particleMood,
  accentColor,
  secondaryColor,
  backgroundColor,
  locale,
  script,
  particles,
  backdropImg,
  phoneMockupMode = true,
}: RenderCinemaFrameParams) {
  const safeDuration = Math.max(1000, loopDurationMs);
  const t = ((elapsedMs % safeDuration) + safeDuration) % safeDuration / safeDuration; // 0 .. 1
  const isAr = locale === "ar";
  const fontFamily = isAr
    ? "'Amiri', 'Tajawal', 'Cairo', 'Segoe UI', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const sansFont = isAr ? "'Tajawal', 'Segoe UI', sans-serif" : "'Inter', 'Segoe UI', sans-serif";
  const isTall = aspect === "9:16";
  const isSquare = aspect === "1:1";

  const activeAccent =
    cinemaTheme === "ZAFAF_GOLDEN_ARCH"
      ? "#D4AF37"
      : cinemaTheme === "DREAM_LIGHT_RAYS"
      ? "#FDE68A"
      : accentColor || "#BC9368";

  // 1. Base rich velvet background tailored to preset mood
  const bgCenterColor =
    cinemaTheme === "ZAFAF_GOLDEN_ARCH"
      ? "#2A1F14"
      : cinemaTheme === "DREAM_LIGHT_RAYS"
      ? "#271F18"
      : secondaryColor || "#241911";
  const bgMidColor =
    cinemaTheme === "ZAFAF_GOLDEN_ARCH" ? "#140E09" : backgroundColor || "#0C0A0A";

  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.35,
    width * 0.06,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.9
  );
  bgGrad.addColorStop(0, bgCenterColor);
  bgGrad.addColorStop(0.58, bgMidColor);
  bgGrad.addColorStop(1, "#050404");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. High-Res Architectural Backdrop with Eased Ken Burns Camera Pan/Zoom + Color Bloom
  if (backdropImg && backdropImg.complete && backdropImg.naturalWidth > 0) {
    ctx.save();
    const cam = computeCameraTransform(t, cinemaTheme);
    const coverScale = Math.max(width / backdropImg.width, height / backdropImg.height) * cam.zoom;
    const drawW = backdropImg.width * coverScale;
    const drawH = backdropImg.height * coverScale;

    if (cinemaTheme === "HAND_IN_HAND") {
      const grayPct = Math.max(0, 100 - (t / 0.34) * 100);
      ctx.filter = `grayscale(${grayPct.toFixed(0)}%) brightness(${(0.75 + Math.min(0.2, t)).toFixed(2)})`;
    } else if (cinemaTheme === "ZAFAF_GOLDEN_ARCH") {
      ctx.filter = "brightness(0.82) saturate(1.15) contrast(1.06)";
    } else if (cinemaTheme === "DREAM_LIGHT_RAYS") {
      ctx.filter = "brightness(0.88) saturate(1.08)";
    } else {
      ctx.filter = "brightness(0.84)";
    }

    ctx.globalAlpha = Math.min(0.88, 0.55 + easeOutCubic(Math.min(1, t * 4)) * 0.33);
    ctx.drawImage(
      backdropImg,
      (width - drawW) / 2 + cam.panX,
      (height - drawH) / 2 + cam.panY,
      drawW,
      drawH
    );
    ctx.filter = "none";
    ctx.restore();

    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.14,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, "rgba(12, 10, 9, 0.22)");
    vig.addColorStop(1, "rgba(6, 5, 4, 0.8)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Soft pulsing ambient aura behind centerpiece
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
  const aura = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    8,
    width * 0.5,
    height * 0.42,
    width * (0.36 + pulse * 0.06)
  );
  aura.addColorStop(0, `${activeAccent}44`);
  aura.addColorStop(0.6, `${activeAccent}11`);
  aura.addColorStop(1, "transparent");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // 3b. Dream Visuals Volumetric Light Rays & Warm Bokeh
  if (cinemaTheme === "DREAM_LIGHT_RAYS" || cinemaTheme === "GARDEN_ARCH") {
    drawDreamLightRays(ctx, width, height, activeAccent, t, elapsedMs);
  }

  // 4. Interactive Cinema Particles
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p) continue;
    p.x += p.vx + Math.sin(elapsedMs * 0.002 + p.phase) * 0.35;
    p.y += p.vy;
    p.rotation += p.vRot;

    const wrapX = (((p.phase * 137.5) % 1) + 1) % 1;
    if (particleMood === "FLOATING_BALLOONS") {
      if (p.y < -40) {
        p.y = height + 40;
        p.x = wrapX * width;
      }
    } else if (particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI") {
      if (p.y > height + 30) {
        p.y = -20;
        p.x = wrapX * width;
      }
    } else if (particleMood === "FIREWORKS_SPARKS") {
      if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
        p.x = width * (0.25 + (i % 3) * 0.25);
        p.y = height * (0.22 + ((i + 1) % 2) * 0.25);
      }
    } else if (p.y < -20) {
      p.y = height + 20;
      p.x = wrapX * width;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(elapsedMs * 0.004 + p.phase));

    if (particleMood === "FLOATING_BALLOONS") {
      ctx.beginPath();
      ctx.moveTo(0, p.size * 0.9);
      ctx.quadraticCurveTo(4, p.size * 1.5, -2, p.size * 2.2);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.92, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    } else if (particleMood === "GOLD_CONFETTI") {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
    } else if (particleMood === "ROSE_PETALS") {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.75, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.fill();
    }
    ctx.restore();
  }

  // 4b. Dedicated 4-Act Interactive Smartphone Unseal-and-Scroll Showcase Reel for all 6 Couture Presets
  if (reelStyle === "storyboard" && isCoutureReelTheme(cinemaTheme)) {
    renderCouturePhoneScrollReel({
      ctx,
      width,
      height,
      aspect,
      t,
      elapsedMs,
      cinemaTheme,
      locale,
      script,
      backdropImg,
      phoneMockupMode,
    });
    return;
  }

  // 5. Parting Sheer Silk Tulle Curtains on Opening Act
  if (cinemaTheme === "HAND_IN_HAND" && t < 0.28) {
    drawSheerSilkCurtains(ctx, width, height, Math.min(1, t / 0.24), activeAccent);
  } else if (cinemaTheme !== "PACEWALK_3D_UNSEAL" && t < 0.14) {
    drawSheerSilkCurtains(ctx, width, height, t / 0.14, activeAccent);
  }

  // 6. 3-Act Cinema Storyboard Overlay Card OR Classic Stage
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dirCtx = ctx as CanvasRenderingContext2D & { direction?: CanvasDirection };
  if ("direction" in ctx) {
    dirCtx.direction = isAr ? "rtl" : "ltr";
  }

  if (reelStyle === "storyboard") {
    const cardReveal = t < 0.06 ? 0.35 + easeOutCubic(t / 0.06) * 0.65 : 1;
    const cardX = isTall ? 38 : isSquare ? 48 : 74;
    const cardY = isTall ? 78 : isSquare ? 46 : 42;
    const cardW = width - cardX * 2;
    const cardH = height - cardY * 2;

    const motion = computeCardMotion(t, elapsedMs, cinemaTheme);
    const unsealSlideY =
      cinemaTheme === "PACEWALK_3D_UNSEAL" && t < 0.22
        ? (1 - easeInOutCubic(clamp01((t - 0.04) / 0.18))) * (height * 0.14)
        : 0;

    if (cinemaTheme === "PACEWALK_3D_UNSEAL") {
      drawPacewalkEnvelopeUnseal(ctx, width, height, cardX, cardY, cardW, cardH, activeAccent, t, "back");
    }

    ctx.save();
    ctx.globalAlpha = cardReveal;
    ctx.translate(width / 2, height / 2 + motion.translateY + unsealSlideY);
    ctx.transform(1, motion.skewX * 0.35, motion.skewX, 1, 0, 0);
    ctx.scale(motion.scale, motion.scale);
    ctx.translate(-width / 2, -height / 2);

    if (cinemaTheme === "ZAFAF_GOLDEN_ARCH") {
      drawGoldenArchFrame(ctx, cardX, cardY, cardW, cardH, activeAccent, t);
    } else {
      drawPearlGoldFrame(ctx, cardX, cardY, cardW, cardH, activeAccent, t);
      if (cinemaTheme === "DREAM_LIGHT_RAYS") {
        drawFloralCornerFlourish(ctx, cardX, cardY, cardW, cardH, activeAccent, t);
      }
    }

    // Smooth overlapping Act crossfades (Act 1/2: 0.02..0.57, Act 3: 0.52..1.00)
    const s1In = easeInOutSine(clamp01((t - 0.02) / 0.1));
    const s1Out = t > 0.48 ? 1 - easeInOutSine(clamp01((t - 0.48) / 0.09)) : 1;
    const s1Alpha = s1In * s1Out;

    const s2In = easeInOutSine(clamp01((t - 0.52) / 0.11));
    const s2EndLoop = t > 0.94 ? 1 - easeInOutSine(clamp01((t - 0.94) / 0.06)) * 0.25 : 1;
    const s2Alpha = s2In * s2EndLoop;

    if (s1Alpha > 0.02) {
      ctx.save();
      const s1Scale = t > 0.48 ? 1 - (1 - s1Out) * 0.03 : 1;
      ctx.translate(width / 2, height / 2);
      ctx.scale(s1Scale, s1Scale);
      ctx.translate(-width / 2, -height / 2);

      const blessingAlpha = s1Alpha * easeOutCubic(clamp01((t - 0.05) / 0.1));
      const hostsAlpha = s1Alpha * easeOutCubic(clamp01((t - 0.12) / 0.12));
      const titleReveal = easeOutCubic(clamp01((t - 0.19) / 0.14));
      const titleAlpha = s1Alpha * titleReveal;
      const diamondAlpha = s1Alpha * easeOutCubic(clamp01((t - 0.29) / 0.13));

      // Blessing Header
      ctx.globalAlpha = blessingAlpha;
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 ${isTall ? 18 : 15}px ${fontFamily}`;
      const blessLines = wrapCanvasText(ctx, script.blessingText, cardW - 64, 2);
      const blessBaseY = cinemaTheme === "ZAFAF_GOLDEN_ARCH" ? (isTall ? cardY + 86 : cardY + 56) : isTall ? cardY + 74 : cardY + 48;
      blessLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, blessBaseY + idx * 24);
      });

      // Ornamental hairline rule
      ctx.strokeStyle = `${activeAccent}88`;
      ctx.lineWidth = 1;
      const ruleY = blessBaseY + 36;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 58, ruleY);
      ctx.lineTo(width / 2 + 58, ruleY);
      ctx.stroke();

      // Hosts / Parents Declaration
      if (script.hostsText) {
        ctx.globalAlpha = hostsAlpha;
        ctx.fillStyle = "#E7DFD7";
        ctx.font = `600 ${isTall ? 19 : 15}px ${sansFont}`;
        const hostLines = wrapCanvasText(ctx, script.hostsText, cardW - 60, 2);
        const hostY = isTall ? cardY + 178 : cardY + 118;
        hostLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, hostY + idx * 26);
        });
      }

      // Giant Couple / Honoree Names with upward Amiri calligraphic settle + metallic gold shimmer sweep
      ctx.globalAlpha = titleAlpha;
      const titleOffsetY = (1 - titleReveal) * 16;
      const shimmerSweep = clamp01((t - 0.22) / 0.22);
      const glowPeak = 14 + Math.sin(shimmerSweep * Math.PI) * 16;
      const titleGrad = ctx.createLinearGradient(
        width / 2 - cardW * 0.42,
        0,
        width / 2 + cardW * 0.42,
        0
      );
      const highlightStop = clamp01(shimmerSweep);
      titleGrad.addColorStop(0, "#FFFFFF");
      titleGrad.addColorStop(Math.max(0, highlightStop - 0.14), "#FFF8E8");
      titleGrad.addColorStop(highlightStop, "#FDE68A");
      titleGrad.addColorStop(Math.min(1, highlightStop + 0.14), "#FFF8E8");
      titleGrad.addColorStop(1, "#FFFFFF");

      ctx.fillStyle = t >= 0.21 && t <= 0.46 ? titleGrad : "#FFFFFF";
      ctx.shadowBlur = glowPeak;
      ctx.shadowColor = `${activeAccent}BB`;
      ctx.font = `700 ${isTall ? 44 : 34}px ${fontFamily}`;
      const s1TitleLines = wrapCanvasText(ctx, script.title || "دعوة فاخرة", cardW - 54, 3);
      const s1TitleY = (isTall ? height * 0.45 : height * 0.47) + titleOffsetY;
      s1TitleLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, s1TitleY + idx * (isTall ? 54 : 42));
      });
      ctx.shadowBlur = 0;

      // Calligraphic ornament underline beneath title
      const afterTitleY = s1TitleY + s1TitleLines.length * (isTall ? 48 : 38);
      drawCalligraphicFlourish(
        ctx,
        width / 2,
        afterTitleY - 12,
        Math.min(cardW * 0.34, 118),
        (t - 0.23) / 0.14,
        activeAccent
      );

      // Subtle poetic subline under names
      if (script.subtitle) {
        ctx.fillStyle = activeAccent;
        ctx.font = `600 ${isTall ? 16 : 13}px ${sansFont}`;
        ctx.fillText(script.subtitle, width / 2, afterTitleY + 12);
      }

      // Animated Crest: Celebratory multi-point star for Anime Story Art, Sparkling Diamond Ring for weddings/galas
      ctx.globalAlpha = diamondAlpha;
      const gemY = isTall ? height * 0.705 : height * 0.725;
      const gemPulse = 0.9 + 0.14 * Math.sin(elapsedMs * 0.008);
      ctx.save();
      ctx.translate(width / 2, gemY);
      ctx.scale(gemPulse, gemPulse);
      if (cinemaTheme === "ANIME_STORY_ART") {
        const starRot = elapsedMs * 0.0014;
        ctx.rotate(starRot);
        ctx.strokeStyle = "#FDE68A";
        ctx.fillStyle = "rgba(250, 204, 21, 0.34)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 18 : 8;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#FDE68A";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 8, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(12, -7);
        ctx.lineTo(0, 1);
        ctx.lineTo(-12, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const spRot = elapsedMs * 0.002;
        ctx.rotate(spRot);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(22, 0);
        ctx.moveTo(0, -22);
        ctx.lineTo(0, 22);
        ctx.stroke();
      }
      ctx.restore();

      ctx.globalAlpha = s1Alpha;
      ctx.fillStyle = `${activeAccent}DD`;
      ctx.font = `700 ${isTall ? 14 : 12}px ${sansFont}`;
      ctx.fillText("INVAILIX  CINEMA", width / 2, cardY + cardH - (isTall ? 46 : 30));
      ctx.restore();
    }

    if (s2Alpha > 0.02) {
      ctx.save();
      const s2Rise = (1 - easeOutCubic(clamp01((t - 0.52) / 0.12))) * 14;
      ctx.globalAlpha = s2Alpha;
      ctx.translate(0, s2Rise);

      // Top Invocation
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 ${isTall ? 20 : 16}px ${fontFamily}`;
      ctx.fillText(
        isAr ? "وذلك بمشيئة الله تعالى" : "Save The Cherished Date",
        width / 2,
        cinemaTheme === "ZAFAF_GOLDEN_ARCH" ? (isTall ? cardY + 86 : cardY + 56) : isTall ? cardY + 78 : cardY + 46
      );

      // Structured Frosted Detail Rows with Drawn Vector Icons
      const rowStartY = isTall ? height * 0.31 : height * 0.32;
      const rowStep = isTall ? 72 : 52;
      const iconX = isTall ? cardX + cardW - 58 : cardX + cardW - 46;

      drawCalendarGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY, "#FDE68A");
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${isTall ? 21 : 17}px ${sansFont}`;
      ctx.fillText(script.dateStr || (isAr ? "الجمعة ٢٥ ديسمبر ٢٠٢٦" : "Friday, Dec 25, 2026"), width / 2, rowStartY);

      drawClockGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY + rowStep, "#FDE68A");
      ctx.fillStyle = "#F5EFEA";
      ctx.font = `700 ${isTall ? 20 : 16}px ${sansFont}`;
      ctx.fillText(script.timeStr || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM"), width / 2, rowStartY + rowStep);

      drawPinGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY + rowStep * 2, "#FDE68A");
      ctx.fillStyle = activeAccent;
      ctx.font = `700 ${isTall ? 21 : 17}px ${sansFont}`;
      const venueLines = wrapCanvasText(
        ctx,
        script.venue || (isAr ? "قاعة الاحتفالات الكبرى" : "Grand Ballroom"),
        cardW - 110,
        2
      );
      venueLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, rowStartY + rowStep * 2 + idx * 26);
      });

      if (script.verse) {
        ctx.fillStyle = "#E7DFD7";
        ctx.font = `500 ${isTall ? 18 : 14}px ${fontFamily}`;
        const verseLines = wrapCanvasText(ctx, script.verse, cardW - 56, 3);
        const vStart = isTall ? height * 0.61 : height * 0.63;
        verseLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, vStart + idx * (isTall ? 28 : 22));
        });
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${isTall ? 18 : 14}px ${fontFamily}`;
      ctx.fillText(
        script.closingText || (isAr ? "وبحضوركم يتم لنا الفرح والسرور" : "With Your Presence, Our Joy Is Complete"),
        width / 2,
        cardY + cardH - (isTall ? 92 : 56)
      );

      if (script.etiquetteText) {
        const pillW = Math.min(cardW - 50, Math.max(210, script.etiquetteText.length * 8.5));
        const pillY = cardY + cardH - (isTall ? 52 : 30);
        ctx.fillStyle = "rgba(188, 147, 104, 0.16)";
        ctx.strokeStyle = `${activeAccent}66`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(width / 2 - pillW / 2, pillY - 15, pillW, 30, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FDE68A";
        ctx.font = `600 ${isTall ? 12.5 : 11}px ${sansFont}`;
        ctx.fillText(script.etiquetteText, width / 2, pillY + 1);
      }

      ctx.restore();
    }

    ctx.restore();

    if (cinemaTheme === "PACEWALK_3D_UNSEAL") {
      drawPacewalkEnvelopeUnseal(ctx, width, height, cardX, cardY, cardW, cardH, activeAccent, t, "front");
    }
    drawCoutureVideoIntro(ctx, width, height, cinemaTheme, t);
  } else {
    // Classic Full-Stage Render with eased entrance & preset accents
    const topFade = easeOutCubic(Math.min(1, t * 4));
    ctx.globalAlpha = topFade;
    ctx.fillStyle = activeAccent;
    ctx.font = `700 ${isTall ? 16 : 14}px ${sansFont}`;
    ctx.fillText("INVAILIX  ·  STUDIO", width / 2, isTall ? 92 : 56);

    ctx.fillStyle = "#FFFFFF";
    ctx.shadowBlur = 18;
    ctx.shadowColor = `${activeAccent}66`;
    ctx.font = `800 ${isTall ? 40 : 32}px ${fontFamily}`;
    const titleLines = wrapCanvasText(ctx, script.title || "دعوة فاخرة", width - 86, 3);
    const baseTitleY = isTall ? height * 0.34 : height * 0.38;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, baseTitleY + idx * (isTall ? 50 : 38));
    });
    ctx.shadowBlur = 0;

    drawCalligraphicFlourish(
      ctx,
      width / 2,
      baseTitleY + titleLines.length * (isTall ? 46 : 36),
      Math.min(width * 0.28, 120),
      t * 3,
      activeAccent
    );

    if (script.verse) {
      ctx.fillStyle = "#E7DFD7";
      ctx.font = `500 ${isTall ? 20 : 16}px ${fontFamily}`;
      const verseLines = wrapCanvasText(ctx, script.verse, width - 94, 3);
      verseLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, (isTall ? height * 0.54 : height * 0.58) + idx * 30);
      });
    }

    const boxW = width - 88;
    const boxH = isTall ? 126 : 74;
    const boxX = 44;
    const boxY = isTall ? height * 0.72 : height * 0.74;
    ctx.fillStyle = "rgba(14, 11, 9, 0.72)";
    ctx.strokeStyle = `${activeAccent}88`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${isTall ? 18 : 15}px ${sansFont}`;
    ctx.fillText([script.dateStr, script.timeStr].filter(Boolean).join(" · "), width / 2, boxY + (isTall ? 42 : 26));
    ctx.fillStyle = activeAccent;
    ctx.font = `600 ${isTall ? 17 : 14}px ${sansFont}`;
    ctx.fillText(script.venue || "INVAILIX", width / 2, boxY + (isTall ? 84 : 52));
  }

  ctx.restore();
}
