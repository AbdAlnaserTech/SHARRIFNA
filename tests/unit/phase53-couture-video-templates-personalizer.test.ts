import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/providers/DirectionProvider", () => ({
  useDirection: () => ({
    locale: "ar",
    direction: "rtl",
    toggleLocale: () => {},
    setLocale: () => {},
  }),
}));
import {
  CURATED_WEDDING_THEMES,
  GALLERY_WEDDING_THEMES,
  EIGHT_FLAGSHIP_WEDDING_THEMES,
  resolveWeddingTheme,
  resolveThemeReelPreset,
} from "@sharrifna/shared";
import { RoyalPhoneEnvelopeShowcase } from "../../apps/web/src/components/invitation/RoyalPhoneEnvelopeShowcase";
import {
  renderCinemaFrame,
  isCoutureReelTheme,
  type CinemaThemeId,
} from "../../apps/web/src/components/invitation/cinema-reel-renderer";

const REPO_ROOT = path.resolve(__dirname, "../..");

const COUTURE_SLUGS = [
  "crimson-opera-curtains",
  "blush-olive-silk",
  "plum-silk-hydrangea",
  "pearl-swan-sanctuary",
  "blush-villa-gatefold",
  "baroque-amber-atelier",
] as const;

const FORBIDDEN_REFERENCE_TOKENS = ["proinvite", "proinvitee", "Оскар", "Мария"];

describe("Phase 53: Couture Cinema Video Templates, Openers & Live Personalizer", () => {
  it("registers all 6 original Couture themes with bespoke faststart MP4 opener videos on disk", () => {
    expect(EIGHT_FLAGSHIP_WEDDING_THEMES[0]?.slug).toBe("silk-ribbon");
    expect(EIGHT_FLAGSHIP_WEDDING_THEMES.length).toBe(8);

    const expectedVideos: Record<(typeof COUTURE_SLUGS)[number], string> = {
      "crimson-opera-curtains": "/videos/themes/opener_crimson_opera.mp4",
      "blush-olive-silk": "/videos/themes/opener_blush_olive.mp4",
      "plum-silk-hydrangea": "/videos/themes/opener_plum_hydrangea.mp4",
      "pearl-swan-sanctuary": "/videos/themes/opener_pearl_swan.mp4",
      "blush-villa-gatefold": "/videos/themes/opener_blush_gatefold.mp4",
      "baroque-amber-atelier": "/videos/themes/opener_baroque_amber.mp4",
    };

    for (const slug of COUTURE_SLUGS) {
      const theme = CURATED_WEDDING_THEMES.find((t) => t.slug === slug);
      expect(theme, `Missing theme ${slug}`).toBeDefined();
      expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === slug)).toBe(true);
      expect(theme!.showInGallery).toBe(true);
      expect(theme!.isPremium).toBe(true);
      expect(theme!.heroVideoUrl).toBe(expectedVideos[slug]);
      expect(theme!.durationSec).toBeGreaterThanOrEqual(20);
      expect(theme!.defaultFontId).toBeTruthy();
      expect(theme!.defaultMusicTrack).toBeTruthy();
      expect(theme!.dressCodeSwatches?.length).toBeGreaterThanOrEqual(4);

      const mp4DiskPath = path.join(REPO_ROOT, "apps/web/public", expectedVideos[slug].replace(/^\/+/, ""));
      expect(fs.existsSync(mp4DiskPath), `Missing MP4 on disk: ${expectedVideos[slug]}`).toBe(true);
      expect(fs.statSync(mp4DiskPath).size).toBeGreaterThan(50 * 1024);
      const header = fs.readFileSync(mp4DiskPath).subarray(0, 32).toString("latin1");
      expect(header).toContain("ftyp");

      const serialized = JSON.stringify(theme);
      for (const token of FORBIDDEN_REFERENCE_TOKENS) {
        expect(serialized).not.toContain(token);
      }
    }

    const opera = resolveWeddingTheme("crimson-opera-curtains");
    expect(opera.openerVariant).toBe("SILK_CURTAINS");
    expect(resolveThemeReelPreset(opera).cinemaTheme).toBe("CRIMSON_OPERA");
    expect(resolveThemeReelPreset(resolveWeddingTheme("blush-olive-silk")).cinemaTheme).toBe("BLUSH_OLIVE");
    expect(resolveThemeReelPreset(resolveWeddingTheme("plum-silk-hydrangea")).cinemaTheme).toBe("PLUM_HYDRANGEA");
    expect(resolveThemeReelPreset(resolveWeddingTheme("pearl-swan-sanctuary")).cinemaTheme).toBe("PEARL_SWAN");
    expect(resolveThemeReelPreset(resolveWeddingTheme("blush-villa-gatefold")).cinemaTheme).toBe("BLUSH_GATEFOLD");
    expect(resolveThemeReelPreset(resolveWeddingTheme("baroque-amber-atelier")).cinemaTheme).toBe("BAROQUE_AMBER");
  });

  it("renders SILK_CURTAINS closed stage with chandelier & bow plus custom dress code, photo, and font when opened", () => {
    const opera = resolveWeddingTheme("crimson-opera-curtains");
    const closedHtml = renderToStaticMarkup(
      React.createElement(RoyalPhoneEnvelopeShowcase, {
        slug: opera.slug,
        titleAr: opera.nameAr,
        titleEn: opera.nameEn,
        coupleAr: opera.sampleCoupleAr,
        coupleEn: opera.sampleCoupleEn,
        hostsAr: opera.sampleHostsAr,
        hostsEn: opera.sampleHostsEn,
        poemAr: opera.poemAr || "",
        poemEn: opera.poemEn || "",
        venueAr: opera.sampleVenueAr,
        venueEn: opera.sampleVenueEn,
        eventDate: "2027-05-21T20:00:00",
        openerVariant: opera.openerVariant,
        motifKey: opera.motifKey,
        accentColor: opera.palette.primary,
        defaultOpened: false,
        defaultPaperMode: "dark",
        locale: "ar",
      })
    );
    expect(closedHtml).toContain("phone-silk-curtains-opener");
    expect(closedHtml).toContain("الأوبرا الملكية");
    expect(closedHtml).toContain("سلطان &amp; ريم");

    const openedHtml = renderToStaticMarkup(
      React.createElement(RoyalPhoneEnvelopeShowcase, {
        slug: opera.slug,
        titleAr: opera.nameAr,
        titleEn: opera.nameEn,
        coupleAr: "نايف & دانة",
        coupleEn: "Naif & Dana",
        hostsAr: opera.sampleHostsAr,
        hostsEn: opera.sampleHostsEn,
        poemAr: opera.poemAr || "",
        poemEn: opera.poemEn || "",
        venueAr: opera.sampleVenueAr,
        venueEn: opera.sampleVenueEn,
        eventDate: "2027-05-21T20:00:00",
        openerVariant: opera.openerVariant,
        motifKey: opera.motifKey,
        accentColor: "#C9A463",
        customPhotoUrl: "data:image/png;base64,AAAA",
        fontFamilyCss: '"Cairo", sans-serif',
        musicTrack: "OPERA_VIOLIN",
        dressCodeSwatches: opera.dressCodeSwatches,
        defaultOpened: true,
        defaultPaperMode: "dark",
        locale: "ar",
      })
    );
    expect(openedHtml).toContain("phone-dress-code-swatches");
    expect(openedHtml).toContain("phone-custom-photo");
    expect(openedHtml).toContain("Cairo");
    expect(openedHtml).toContain("نايف &amp; دانة");
    expect(openedHtml).toContain("from-[#3A0308]");
  });

  it("renders olive-blush, plum-silk, pearl-feather, blush-gatefold, and baroque-gold Couture openers cleanly via SSR", () => {
    for (const slug of [
      "blush-olive-silk",
      "plum-silk-hydrangea",
      "pearl-swan-sanctuary",
      "blush-villa-gatefold",
      "baroque-amber-atelier",
    ] as const) {
      const theme = resolveWeddingTheme(slug);
      const html = renderToStaticMarkup(
        React.createElement(RoyalPhoneEnvelopeShowcase, {
          slug: theme.slug,
          titleAr: theme.nameAr,
          titleEn: theme.nameEn,
          coupleAr: theme.sampleCoupleAr,
          coupleEn: theme.sampleCoupleEn,
          hostsAr: theme.sampleHostsAr,
          hostsEn: theme.sampleHostsEn,
          poemAr: theme.poemAr || "",
          poemEn: theme.poemEn || "",
          venueAr: theme.sampleVenueAr,
          venueEn: theme.sampleVenueEn,
          eventDate: "2027-06-03T20:00:00",
          openerVariant: theme.openerVariant,
          motifKey: theme.motifKey,
          accentColor: theme.palette.primary,
          dressCodeSwatches: theme.dressCodeSwatches,
          defaultOpened: false,
          defaultPaperMode: theme.palette.isLightBackground ? "ivory" : "dark",
          locale: "ar",
        })
      );
      expect(html).toContain("phone-sealed-envelope");
      expect(html).toContain(theme.nameAr);
      if (slug === "blush-villa-gatefold") {
        expect(html).toContain("phone-blush-gatefold-opener");
      }
      if (slug === "baroque-amber-atelier") {
        expect(html).toContain("phone-baroque-gold-opener");
      }
    }
  });

  it("wires Live Template Personalizer, gallery SILK_CURTAINS overlays, and events/new query params", () => {
    const detailSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(detailSrc).toContain("live-template-personalizer");
    expect(detailSrc).toContain("personalizer-couple-input");
    expect(detailSrc).toContain("personalizer-date-input");
    expect(detailSrc).toContain("personalizer-venue-input");
    expect(detailSrc).toContain("personalizer-font-select");
    expect(detailSrc).toContain("personalizer-music-select");
    expect(detailSrc).toContain("personalizer-opener-select");
    expect(detailSrc).toContain("personalizer-photo-input");
    expect(detailSrc).toContain("invailix_template_draft_prefs");

    const gallerySrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/templates/page.tsx"),
      "utf8"
    );
    expect(gallerySrc).toContain('case "SILK_CURTAINS"');
    expect(gallerySrc).toContain('motif === "opera-velvet"');
    expect(gallerySrc).toContain('motif === "olive-blush"');
    expect(gallerySrc).toContain('motif === "plum-silk"');
    expect(gallerySrc).toContain('motif === "pearl-feather"');
    expect(gallerySrc).toContain('motif === "blush-gatefold"');
    expect(gallerySrc).toContain('motif === "baroque-gold"');
    expect(gallerySrc).toContain("couture-video-suites-spotlight");
    expect(gallerySrc).toContain('"video-couture"');

    const newEventSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/events/new/page.tsx"),
      "utf8"
    );
    expect(newEventSrc).toContain('searchParams.get("font")');
    expect(newEventSrc).toContain('searchParams.get("music")');
    expect(newEventSrc).toContain('searchParams.get("date")');
  });

  it("ensures every curated theme image exists on disk and anime-eid-lanterns never falls back to dinner-table MP4", () => {
    const publicDir = path.join(REPO_ROOT, "apps/web/public");
    for (const theme of CURATED_WEDDING_THEMES) {
      if (theme.coverSvg && theme.coverSvg.startsWith("/images/")) {
        const diskPath = path.join(publicDir, theme.coverSvg.replace(/^\/+/, ""));
        expect(fs.existsSync(diskPath), `Missing image ${theme.coverSvg} for ${theme.slug}`).toBe(true);
      }
    }

    const animeEid = resolveWeddingTheme("anime-eid-lanterns");
    const animeHtml = renderToStaticMarkup(
      React.createElement(RoyalPhoneEnvelopeShowcase, {
        slug: animeEid.slug,
        titleAr: animeEid.nameAr,
        titleEn: animeEid.nameEn,
        coupleAr: animeEid.sampleCoupleAr,
        coupleEn: animeEid.sampleCoupleEn,
        hostsAr: animeEid.sampleHostsAr,
        hostsEn: animeEid.sampleHostsEn,
        poemAr: animeEid.poemAr || "",
        poemEn: animeEid.poemEn || "",
        venueAr: animeEid.sampleVenueAr,
        venueEn: animeEid.sampleVenueEn,
        eventDate: "2027-03-10T20:00:00",
        openerVariant: animeEid.openerVariant,
        motifKey: animeEid.motifKey,
        category: animeEid.category,
        artImageUrl: animeEid.artSvg,
        coverImageUrl: animeEid.coverSvg,
        heroVideoUrl: animeEid.heroVideoUrl,
        defaultOpened: true,
        defaultPaperMode: "dark",
        locale: "ar",
      })
    );
    expect(animeHtml).not.toContain("opener_bustan_floral.mp4");
    expect(animeHtml).toContain("card_anime_eid_v4.jpg");
  });

  it("includes all 6 couture video reel presets and custom opening choreographer inside cinema-reel-renderer", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/cinema-reel-renderer.ts"),
      "utf8"
    );
    for (const presetId of [
      "CRIMSON_OPERA",
      "BLUSH_OLIVE",
      "PLUM_HYDRANGEA",
      "PEARL_SWAN",
      "BLUSH_GATEFOLD",
      "BAROQUE_AMBER",
    ]) {
      expect(rendererSrc).toContain(`id: "${presetId}"`);
    }
    expect(rendererSrc).toContain("function drawCoutureVideoIntro");
    expect(rendererSrc).toContain("function renderCouturePhoneScrollReel");

    const reelsPageSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/reels/page.tsx"),
      "utf8"
    );
    expect(reelsPageSrc).toContain("couture-reels-studio-page");
    expect(reelsPageSrc).toContain("VideoReelGenerator");

    const couturePresets: CinemaThemeId[] = [
      "CRIMSON_OPERA",
      "BLUSH_OLIVE",
      "PLUM_HYDRANGEA",
      "PEARL_SWAN",
      "BLUSH_GATEFOLD",
      "BAROQUE_AMBER",
    ];

    for (const preset of couturePresets) {
      expect(isCoutureReelTheme(preset)).toBe(true);
      const fillTexts: string[] = [];
      const gradStub = { addColorStop: vi.fn() };
      const mockCtx = {
        fillStyle: "#000",
        strokeStyle: "#000",
        lineWidth: 1,
        font: "14px sans-serif",
        textAlign: "center",
        textBaseline: "middle",
        globalAlpha: 1,
        shadowBlur: 0,
        shadowColor: "transparent",
        filter: "none",
        globalCompositeOperation: "source-over",
        direction: "rtl",
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        scale: vi.fn(),
        transform: vi.fn(),
        beginPath: vi.fn(),
        closePath: vi.fn(),
        clip: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        quadraticCurveTo: vi.fn(),
        bezierCurveTo: vi.fn(),
        arc: vi.fn(),
        ellipse: vi.fn(),
        roundRect: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        fillRect: vi.fn(),
        drawImage: vi.fn(),
        fillText: vi.fn((txt: string) => fillTexts.push(txt)),
        measureText: vi.fn((txt: string) => ({ width: txt.length * 8 })),
        createLinearGradient: vi.fn(() => gradStub),
        createRadialGradient: vi.fn(() => gradStub),
      } as unknown as CanvasRenderingContext2D;

      for (const elapsedMs of [1600, 6200, 12800, 18200]) {
        renderCinemaFrame({
          ctx: mockCtx,
          width: 540,
          height: 960,
          aspect: "9:16",
          elapsedMs,
          loopDurationMs: 20000,
          reelStyle: "storyboard",
          cinemaTheme: preset,
          particleMood: "ROSE_PETALS",
          accentColor: "#C9A463",
          secondaryColor: "#3B1024",
          backgroundColor: "#12060C",
          locale: "ar",
          script: {
            blessingText: "بارك الله لهما وبارك عليهما",
            hostsText: "تتشرف العائلتان بدعوتكم",
            title: "سلطان & ريم",
            subtitle: "زفاف ملكي",
            verse: "أهلاً بكم في ليلة العمر",
            dateStr: "21 مايو 2027",
            timeStr: "20:30",
            venue: "قاعة الأوبرا الكبرى — الرياض",
            closingText: "وبحضوركم يتم الفرح والسرور",
            etiquetteText: "نرجو عدم اصطحاب الأطفال",
          },
          particles: [],
          backdropImg: null,
          phoneMockupMode: true,
        });
      }

      expect(fillTexts.some((t) => t.includes("سلطان"))).toBe(true);
      expect(fillTexts.some((t) => t.includes("جدول الأمسية"))).toBe(true);
      expect(fillTexts.some((t) => t.includes("لوحة ألوان الحفل"))).toBe(true);
      expect(fillTexts.some((t) => t.includes("أؤكد الحضور"))).toBe(true);
    }
  });
});
