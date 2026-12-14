import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  OCCASION_WORLDS,
  OCCASION_FLAIR_BURSTS,
  resolveOccasionWorld,
  resolveOccasionReelPreset,
  getOccasionRecommendedThemes,
  resolveWeddingTheme,
  findWeddingThemeOrNull,
  buildConciergeRecommendation,
  type OccasionFlairKind,
} from "@sharrifna/shared";
import {
  CINEMA_THEMES_META,
  SOUNDTRACK_MOODS_META,
} from "../../apps/web/src/components/invitation/cinema-reel-renderer";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const SHARED_SRC_DIR = path.resolve(process.cwd(), "packages/shared/src");

describe("Phase 39 (Worlds Craft): Upgraded 5 Occasion Worlds, Tactile Previews & Wave-1 Theme/Reel Sync", () => {
  it("provides 5 dedicated worlds with unique flairs, deterministic burst nodes, Wave-1 luxury themes & valid cinema presets", () => {
    expect(OCCASION_WORLDS).toHaveLength(5);
    expect(OCCASION_WORLDS.map((w) => w.slug)).toEqual([
      "weddings",
      "engagements",
      "graduations",
      "birthdays",
      "kids",
    ]);

    const expectedFlairs: Record<string, OccasionFlairKind> = {
      weddings: "WEDDING_BLOSSOMS",
      engagements: "ENGAGEMENT_RING_SHIMMER",
      graduations: "GRADUATION_CAP_CONFETTI",
      birthdays: "BIRTHDAY_FIREWORKS",
      kids: "KIDS_PASTEL_BALLOONS",
    };

    const validCinemaThemeIds = new Set(CINEMA_THEMES_META.map((m) => m.id));
    const validSoundtracks = new Set(SOUNDTRACK_MOODS_META.map((m) => m.id));
    const allSyncedThemeSlugs = new Set<string>();

    for (const world of OCCASION_WORLDS) {
      expect(world.flair.kind).toBe(expectedFlairs[world.slug]);
      expect(world.flair.labelAr.length).toBeGreaterThan(2);
      expect(world.flair.labelEn.length).toBeGreaterThan(2);
      expect(world.flair.tapHintAr.length).toBeGreaterThan(4);
      expect(world.flair.tapHintEn.length).toBeGreaterThan(4);
      expect(world.flair.openedToastAr.length).toBeGreaterThan(4);
      expect(world.flair.openedToastEn.length).toBeGreaterThan(4);

      const burstNodes = OCCASION_FLAIR_BURSTS[world.flair.kind];
      expect(burstNodes.length).toBeGreaterThanOrEqual(7);
      for (const node of burstNodes) {
        expect(Number.isFinite(node.dxPct)).toBe(true);
        expect(Number.isFinite(node.dyPct)).toBe(true);
        expect(Number.isFinite(node.sizePx)).toBe(true);
        expect(node.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }

      expect(validCinemaThemeIds.has(world.defaultCinemaTheme)).toBe(true);
      expect(validSoundtracks.has(world.defaultSoundtrack)).toBe(true);

      const recThemes = getOccasionRecommendedThemes(world);
      expect(recThemes.length).toBeGreaterThanOrEqual(4);
      for (const theme of recThemes) {
        expect(findWeddingThemeOrNull(theme.slug)).not.toBeNull();
        allSyncedThemeSlugs.add(theme.slug);
      }

      expect(world.cards.length).toBeGreaterThanOrEqual(4);
      for (const card of world.cards) {
        const canonicalTheme = resolveWeddingTheme(card.templateSlug);
        expect(canonicalTheme.slug).toBeTruthy();

        const reelPreset = resolveOccasionReelPreset(world, card);
        expect(validCinemaThemeIds.has(reelPreset.cinemaTheme)).toBe(true);
        expect(validSoundtracks.has(reelPreset.soundtrackMood)).toBe(true);
      }
    }

    // Confirm Wave-1 luxury themes are synced into the 5 Occasion Worlds
    expect(allSyncedThemeSlugs.has("diriyah-najdi")).toBe(true);
    expect(allSyncedThemeSlugs.has("pearl-zafaf")).toBe(true);
    expect(allSyncedThemeSlugs.has("saffron-mehfil")).toBe(true);

    // Confirm fallback when card is null/omitted uses world default preset
    const wedWorld = resolveOccasionWorld("weddings");
    expect(resolveOccasionReelPreset(wedWorld, null)).toEqual({
      cinemaTheme: wedWorld.defaultCinemaTheme,
      soundtrackMood: wedWorld.defaultSoundtrack,
    });
  });

  it("preserves AI Concierge preset indexing and resolves Wave-1 cards cleanly", () => {
    const palaceWedding = buildConciergeRecommendation({
      prompt: "صمّم دعوة زفاف ببوابات القصر لفيصل ونورة في الرياض",
      locale: "ar",
    });
    expect(palaceWedding.worldSlug).toBe("weddings");
    expect(palaceWedding.cardPresetId).toBe("wed-palace");

    const velvetWedding = buildConciergeRecommendation({
      prompt: "دعوة زفاف مخمل مع صورة العروسين خالد ومها في جدة",
      locale: "ar",
    });
    expect(velvetWedding.cardPresetId).toBe("wed-velvet");

    const lilacEng = buildConciergeRecommendation({
      prompt: "دعوة خطوبة ليلكي ليارا وخالد",
      locale: "ar",
    });
    expect(lilacEng.worldSlug).toBe("engagements");
    expect(lilacEng.cardPresetId).toBe("eng-lilac");

    const wedCards = resolveOccasionWorld("weddings").cards;
    expect(wedCards.some((c) => c.templateSlug === "diriyah-najdi")).toBe(true);
    expect(wedCards.some((c) => c.templateSlug === "pearl-zafaf")).toBe(true);

    const engCards = resolveOccasionWorld("engagements").cards;
    expect(engCards.some((c) => c.templateSlug === "saffron-mehfil")).toBe(true);
  });

  it("upgrades OccasionWorldsExplorer with tactile opener previews, Wave-1 theme sync, cinema props & deterministic SSR", () => {
    const sharedSrc = fs.readFileSync(path.join(SHARED_SRC_DIR, "occasion-worlds.ts"), "utf8");
    expect(sharedSrc).not.toContain("Math.random");
    expect(sharedSrc).not.toContain("Date.now");

    const explorerSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/OccasionWorldsExplorer.tsx"),
      "utf8"
    );

    expect(explorerSrc).toContain("export function OccasionOpenerPreviewCard");
    expect(explorerSrc).toContain("export function WorldRecommendedThemesStrip");
    expect(explorerSrc).toContain("OCCASION_FLAIR_BURSTS");
    expect(explorerSrc).toContain("resolveOccasionReelPreset");
    expect(explorerSrc).toContain("defaultCinemaTheme={reelPreset.cinemaTheme}");
    expect(explorerSrc).toContain("defaultSoundtrack={reelPreset.soundtrackMood}");

    // All 5 occasion-tailored celebration flairs handled
    for (const flair of [
      "WEDDING_BLOSSOMS",
      "ENGAGEMENT_RING_SHIMMER",
      "GRADUATION_CAP_CONFETTI",
      "BIRTHDAY_FIREWORKS",
      "KIDS_PASTEL_BALLOONS",
    ]) {
      expect(explorerSrc).toContain(flair);
    }

    // Accessibility, RTL/LTR, mobile touch targets & zero SSR mismatch checks
    expect(explorerSrc).toContain("min-h-[44px]");
    expect(explorerSrc).toContain("overflow-x-hidden");
    expect(explorerSrc).toContain("prefers-reduced-motion: reduce");
    expect(explorerSrc).toContain('role="tablist"');
    expect(explorerSrc).toContain('role="tab"');
    expect(explorerSrc).not.toContain("Math.random");
    expect(explorerSrc).not.toContain("Date.now");
    expect(explorerSrc).not.toContain("typeof window");
  });

  it("upgrades /occasions and /occasions/[slug] with tactile opener previews, Wave-1 theme links & VideoReelGenerator preset sync", () => {
    const hubSrc = fs.readFileSync(path.join(WEB_SRC_DIR, "app/occasions/page.tsx"), "utf8");
    expect(hubSrc).toContain("AmbientParticlesCanvas");
    expect(hubSrc).toContain("OccasionOpenerPreviewCard");
    expect(hubSrc).toContain("getOccasionRecommendedThemes");
    expect(hubSrc).toContain("occasion-world-card-");
    expect(hubSrc).toContain("occasions-hub-opener");
    expect(hubSrc).toContain("min-h-[44px]");
    expect(hubSrc).toContain("overflow-x-hidden");
    expect(hubSrc).not.toContain("Math.random");
    expect(hubSrc).not.toContain("Date.now");

    const detailSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/occasions/[slug]/page.tsx"),
      "utf8"
    );
    expect(detailSrc).toContain("AmbientParticlesCanvas");
    expect(detailSrc).toContain("OccasionOpenerPreviewCard");
    expect(detailSrc).toContain("WorldRecommendedThemesStrip");
    expect(detailSrc).toContain("resolveOccasionReelPreset");
    expect(detailSrc).toContain("defaultCinemaTheme=");
    expect(detailSrc).toContain("reelPreset.cinemaTheme");
    expect(detailSrc).toContain("defaultSoundtrack=");
    expect(detailSrc).toContain("reelPreset.soundtrackMood");
    expect(detailSrc).toContain("customTitle");
    expect(detailSrc).toContain("customVenue");
    expect(detailSrc).toContain("customDate");
    expect(detailSrc).toContain("effectiveTitle");
    expect(detailSrc).toContain("effectiveVenue");
    expect(detailSrc).toContain("effectiveDate");
    expect(detailSrc).toContain("secondaryColor: activeCard.secondaryColor");
    expect(detailSrc).toContain("opener: activeCard.openerVariant");
    expect(detailSrc).toContain("min-h-[44px]");
    expect(detailSrc).toContain("overflow-x-hidden");
    expect(detailSrc).not.toContain("placeholder:text-white/40");
    expect(detailSrc).not.toContain("Math.random");
    expect(detailSrc).not.toContain("Date.now");
  });
});
