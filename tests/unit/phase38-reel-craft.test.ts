import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CINEMA_THEMES_META,
  SOUNDTRACK_MOODS_META,
  clamp01,
  easeInOutSine,
  easeOutCubic,
  easeInOutCubic,
  computeCameraTransform,
  computeCardMotion,
  resolveCinemaBackdrop,
  resolveDefaultCinemaPreset,
  createFestiveAudioTrack,
  renderCinemaFrame,
  getMoodColors,
  type CinemaThemeId,
  type SoundtrackMood,
  type ReelParticle,
  type CinemaSceneScript,
} from "../../apps/web/src/components/invitation/cinema-reel-renderer";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const WEB_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public");

function createMockCanvas2DContext() {
  const fillTexts: string[] = [];
  const compositeOps: string[] = [];
  const directions: string[] = [];
  let transformCount = 0;
  let bezierCount = 0;
  let roundRectCount = 0;

  const gradStub = {
    addColorStop: vi.fn(),
  };

  let _globalCompositeOperation = "source-over";
  let _direction = "inherit";

  const ctx = {
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    font: "16px sans-serif",
    textAlign: "center",
    textBaseline: "middle",
    globalAlpha: 1,
    shadowBlur: 0,
    shadowColor: "transparent",
    filter: "none",
    get globalCompositeOperation() {
      return _globalCompositeOperation;
    },
    set globalCompositeOperation(v: string) {
      _globalCompositeOperation = v;
      compositeOps.push(v);
    },
    get direction() {
      return _direction;
    },
    set direction(v: string) {
      _direction = v;
      directions.push(v);
    },
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    transform: vi.fn(() => {
      transformCount += 1;
    }),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(() => {
      bezierCount += 1;
    }),
    arc: vi.fn(),
    ellipse: vi.fn(),
    roundRect: vi.fn(() => {
      roundRectCount += 1;
    }),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    fillText: vi.fn((text: string) => {
      fillTexts.push(text);
    }),
    measureText: vi.fn((text: string) => ({ width: text.length * 8 })),
    createLinearGradient: vi.fn(() => gradStub),
    createRadialGradient: vi.fn(() => gradStub),
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    stats: {
      fillTexts,
      compositeOps,
      directions,
      get transformCount() {
        return transformCount;
      },
      get bezierCount() {
        return bezierCount;
      },
      get roundRectCount() {
        return roundRectCount;
      },
    },
  };
}

function makeSampleParticles(mood: Parameters<typeof getMoodColors>[0]): ReelParticle[] {
  const palette = getMoodColors(mood, "#D4AF37");
  return Array.from({ length: 12 }, (_, idx) => ({
    x: 40 + idx * 35,
    y: 60 + idx * 45,
    vx: 0.4,
    vy: -0.6,
    size: 5,
    alpha: 0.8,
    color: palette[idx % palette.length] || "#D4AF37",
    rotation: idx * 0.4,
    vRot: 0.02,
    phase: idx * 0.7,
  }));
}

const SAMPLE_SCRIPT: CinemaSceneScript = {
  blessingText: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
  hostsText: "تتشرف عائلتا آل فهد وآل منصور بدعوتكم",
  title: "فيصل & نورة",
  subtitle: "حفلات الزفاف الملكية",
  verse: "تشريفكم يزيد ليلتنا بهاءً وفرحاً",
  dateStr: "الجمعة ٢٥ ديسمبر ٢٠٢٦",
  timeStr: "الساعة ٧:٣٠ مساءً",
  venue: "قصر الريتز كارلتون — الرياض",
  closingText: "وبحضوركم يتم لنا الفرح والسرور",
  etiquetteText: "جنة الأطفال منازلهم",
};

describe("Phase 38: Cinema Reel Craft — Curated Presets, 3D Unseal, Light Rays & Audio Studio", () => {
  it("exposes all 7 curated cinema presets and 5 soundtrack moods with bilingual metadata & valid public assets", () => {
    const themeIds = CINEMA_THEMES_META.map((t) => t.id);
    expect(themeIds).toEqual(
      expect.arrayContaining([
        "ZAFAF_GOLDEN_ARCH",
        "PACEWALK_3D_UNSEAL",
        "DREAM_LIGHT_RAYS",
        "PRINCESS_PALACE",
        "HAND_IN_HAND",
        "ROYAL_FIREWORKS",
        "GARDEN_ARCH",
      ])
    );

    for (const meta of CINEMA_THEMES_META) {
      expect(meta.labelAr.length).toBeGreaterThan(2);
      expect(meta.labelEn.length).toBeGreaterThan(2);
      const backdropRel = resolveCinemaBackdrop(meta.id);
      expect(backdropRel).toBeTruthy();
      const absPath = path.join(WEB_PUBLIC_DIR, backdropRel!.replace(/^\//, ""));
      expect(fs.existsSync(absPath), `Missing backdrop asset: ${backdropRel}`).toBe(true);
    }

    expect(resolveCinemaBackdrop("CUSTOM_PHOTO")).toBeNull();

    const moodIds = SOUNDTRACK_MOODS_META.map((m) => m.id);
    expect(moodIds).toEqual(
      expect.arrayContaining([
        "ROMANTIC_HARP",
        "ROYAL_ZAFFA",
        "OUD_MAQAM",
        "DREAM_STRINGS",
        "JOYFUL_CHIMES",
      ])
    );
  });

  it("maps opener variants, occasion worlds, and literary styles cleanly to matched cinema presets", () => {
    expect(resolveDefaultCinemaPreset({ openerVariant: "PALACE_DOORS", worldSlug: "weddings" })).toEqual({
      cinemaTheme: "ZAFAF_GOLDEN_ARCH",
      soundtrackMood: "ROYAL_ZAFFA",
    });

    expect(resolveDefaultCinemaPreset({ openerVariant: "SILK_CURTAINS", worldSlug: "weddings" })).toEqual({
      cinemaTheme: "DREAM_LIGHT_RAYS",
      soundtrackMood: "DREAM_STRINGS",
    });

    expect(resolveDefaultCinemaPreset({ openerVariant: "ROYAL_ENVELOPE", copyStyle: "POETIC_GULF" })).toEqual({
      cinemaTheme: "PACEWALK_3D_UNSEAL",
      soundtrackMood: "OUD_MAQAM",
    });

    expect(resolveDefaultCinemaPreset({ particleMood: "GOLD_CONFETTI", worldSlug: "graduations" })).toEqual({
      cinemaTheme: "ROYAL_FIREWORKS",
      soundtrackMood: "JOYFUL_CHIMES",
    });
  });

  it("computes monotonic easing curves and bounded finite camera & 3D card motion transforms", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(1.5)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);

    expect(easeInOutSine(0)).toBeCloseTo(0, 5);
    expect(easeInOutSine(0.5)).toBeCloseTo(0.5, 5);
    expect(easeInOutSine(1)).toBeCloseTo(1, 5);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    expect(easeInOutCubic(0.25)).toBeLessThan(easeInOutCubic(0.75));

    const themes: CinemaThemeId[] = [
      "ZAFAF_GOLDEN_ARCH",
      "PACEWALK_3D_UNSEAL",
      "DREAM_LIGHT_RAYS",
      "PRINCESS_PALACE",
      "HAND_IN_HAND",
      "ROYAL_FIREWORKS",
      "GARDEN_ARCH",
    ];

    for (const theme of themes) {
      for (const t of [0, 0.2, 0.5, 0.85, 1]) {
        const cam = computeCameraTransform(t, theme);
        expect(Number.isFinite(cam.zoom)).toBe(true);
        expect(cam.zoom).toBeGreaterThanOrEqual(1);
        expect(cam.zoom).toBeLessThanOrEqual(1.2);
        expect(Number.isFinite(cam.panX)).toBe(true);
        expect(Number.isFinite(cam.panY)).toBe(true);

        const card = computeCardMotion(t, t * 14000, theme);
        expect(Number.isFinite(card.scale)).toBe(true);
        expect(card.scale).toBeGreaterThan(0.95);
        expect(card.scale).toBeLessThan(1.05);
        expect(Math.abs(card.skewX)).toBeLessThan(0.05);
      }
    }
  });

  it("renders Zafaf Golden Arch, Pacewalk 3D Unseal, and Dream Light Rays cleanly across 3 acts & aspects", () => {
    // 1) ZAFAF_GOLDEN_ARCH in Act 2 Arabic 9:16
    const zafaf = createMockCanvas2DContext();
    renderCinemaFrame({
      ctx: zafaf.ctx,
      width: 540,
      height: 960,
      aspect: "9:16",
      elapsedMs: 4900, // t = 0.35 (Act 2 calligraphy reveal)
      loopDurationMs: 14000,
      reelStyle: "storyboard",
      cinemaTheme: "ZAFAF_GOLDEN_ARCH",
      particleMood: "GOLD_DUST",
      accentColor: "#D4AF37",
      secondaryColor: "#2A1F14",
      backgroundColor: "#0C0A0A",
      locale: "ar",
      script: SAMPLE_SCRIPT,
      particles: makeSampleParticles("GOLD_DUST"),
      backdropImg: null,
    });
    expect(zafaf.stats.bezierCount).toBeGreaterThan(0);
    expect(zafaf.stats.directions).toContain("rtl");
    expect(zafaf.stats.fillTexts.some((t) => t.includes("فيصل"))).toBe(true);

    // 2) PACEWALK_3D_UNSEAL during Act 0-1 envelope unboxing (t = 0.08)
    const pacewalk = createMockCanvas2DContext();
    renderCinemaFrame({
      ctx: pacewalk.ctx,
      width: 720,
      height: 720,
      aspect: "1:1",
      elapsedMs: 1120,
      loopDurationMs: 14000,
      reelStyle: "storyboard",
      cinemaTheme: "PACEWALK_3D_UNSEAL",
      particleMood: "GOLD_CONFETTI",
      accentColor: "#E4C590",
      secondaryColor: "#1B1510",
      backgroundColor: "#0C0A0A",
      locale: "en",
      script: { ...SAMPLE_SCRIPT, title: "Faisal & Noura" },
      particles: makeSampleParticles("GOLD_CONFETTI"),
      backdropImg: null,
    });
    expect(pacewalk.stats.transformCount).toBeGreaterThan(0);
    expect(pacewalk.stats.directions).toContain("ltr");
    expect(pacewalk.stats.roundRectCount).toBeGreaterThan(0);

    // 3) DREAM_LIGHT_RAYS during Act 3 details & etiquette pill (t = 0.72) in 16:9
    const dream = createMockCanvas2DContext();
    renderCinemaFrame({
      ctx: dream.ctx,
      width: 800,
      height: 450,
      aspect: "16:9",
      elapsedMs: 10080,
      loopDurationMs: 14000,
      reelStyle: "storyboard",
      cinemaTheme: "DREAM_LIGHT_RAYS",
      particleMood: "ROSE_PETALS",
      accentColor: "#FDE68A",
      secondaryColor: "#241911",
      backgroundColor: "#0C0A0A",
      locale: "ar",
      script: SAMPLE_SCRIPT,
      particles: makeSampleParticles("ROSE_PETALS"),
      backdropImg: null,
    });
    expect(dream.stats.compositeOps).toContain("lighter");
    expect(dream.stats.fillTexts.some((t) => t.includes("الريتز كارلتون"))).toBe(true);
    expect(dream.stats.fillTexts).toContain("جنة الأطفال منازلهم");

    // 4) Classic slide mode with balloons & fireworks
    const classic = createMockCanvas2DContext();
    renderCinemaFrame({
      ctx: classic.ctx,
      width: 540,
      height: 960,
      aspect: "9:16",
      elapsedMs: 3500,
      loopDurationMs: 10000,
      reelStyle: "classic",
      cinemaTheme: "ROYAL_FIREWORKS",
      particleMood: "FLOATING_BALLOONS",
      accentColor: "#FBBF24",
      secondaryColor: "#1B1510",
      backgroundColor: "#0C0A0A",
      locale: "ar",
      script: SAMPLE_SCRIPT,
      particles: makeSampleParticles("FLOATING_BALLOONS"),
      backdropImg: null,
    });
    expect(classic.stats.fillTexts).toContain("INVAILIX  ·  STUDIO");
  });

  it("synthesizes Web Audio tracks safely across all 5 soundtrack moods and supports node SSR fallback", () => {
    // Node / SSR without AudioContext
    const fallback = createFestiveAudioTrack("OUD_MAQAM", 14);
    expect(fallback.stream).toBeNull();
    expect(() => fallback.stop()).not.toThrow();

    const moods: SoundtrackMood[] = [
      "ROMANTIC_HARP",
      "ROYAL_ZAFFA",
      "JOYFUL_CHIMES",
      "OUD_MAQAM",
      "DREAM_STRINGS",
    ];

    for (const mood of moods) {
      const mockStream = { id: `stream-${mood}` } as unknown as MediaStream;
      const oscillators: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];
      const mockCtx = {
        currentTime: 0,
        state: "running",
        destination: { id: "speakers" },
        createMediaStreamDestination: vi.fn(() => ({ stream: mockStream })),
        createGain: vi.fn(() => ({
          gain: {
            value: 0,
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
        })),
        createOscillator: vi.fn(() => {
          const osc = {
            type: "sine",
            frequency: {
              setValueAtTime: vi.fn(),
              exponentialRampToValueAtTime: vi.fn(),
            },
            connect: vi.fn(),
            start: vi.fn(),
            stop: vi.fn(),
          };
          oscillators.push(osc);
          return osc;
        }),
        close: vi.fn(),
      } as unknown as AudioContext;

      const track = createFestiveAudioTrack(mood, 14, {
        audioCtx: mockCtx,
        previewOnSpeakers: true,
      });

      expect(track.stream).toBe(mockStream);
      expect(oscillators.length).toBeGreaterThan(15);
      expect(oscillators.every((o) => o.start.mock.calls.length === 1)).toBe(true);
      track.stop();
      expect(mockCtx.close).toHaveBeenCalledTimes(1);
    }
  });

  it("keeps VideoReelGenerator deduplicated and preserves all required testids & AIConciergeDesigner sync", () => {
    const videoGenSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/VideoReelGenerator.tsx"),
      "utf8"
    );

    // Deduplication check: chord tables live in cinema-reel-renderer.ts only
    expect(videoGenSrc).not.toContain("const progressions:");
    expect(videoGenSrc).toContain("CINEMA_THEMES_META");
    expect(videoGenSrc).toContain("SOUNDTRACK_MOODS_META");
    expect(videoGenSrc).toContain("createFestiveAudioTrack");
    expect(videoGenSrc).toContain("createMediaStreamDestination");

    // Required testids preserved
    for (const tid of [
      "cinema-video-studio",
      "director-advanced-toggle",
      "director-advanced-panel",
      "toggle-reel-script-editor",
      "reel-script-editor-panel",
      "export-cinema-video-btn",
      "preview-soundtrack-btn",
    ]) {
      expect(videoGenSrc).toContain(tid);
    }

    const conciergeSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/AIConciergeDesigner.tsx"),
      "utf8"
    );
    for (const tid of [
      "studio-step-1-tab",
      "ai-copywriter-tab",
      "studio-step-3-tab",
      "concierge-video-tab-btn",
      "apply-copy-to-video-btn",
    ]) {
      expect(conciergeSrc).toContain(tid);
    }
    expect(conciergeSrc).toContain("resolveDefaultCinemaPreset");
    expect(conciergeSrc).toContain("defaultCinemaTheme={cinemaTheme}");
    expect(conciergeSrc).toContain("defaultSoundtrack={soundtrackMood}");
  });
});
