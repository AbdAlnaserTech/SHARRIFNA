import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/providers/DirectionProvider", () => ({
  useDirection: () => ({
    locale: "ar",
    direction: "rtl",
    setLocale: () => {},
    toggleLocale: () => {},
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
    React.createElement("a", { href, ...props }, children),
}));

import {
  ANIME_STORYBOARDS,
  GALLERY_WEDDING_THEMES,
  resolveAnimeStoryboard,
  isAnimeStoryThemeSlug,
  resolveWeddingTheme,
  resolveThemeReelPreset,
  resolveExtendedOccasionWorld,
} from "@sharrifna/shared";
import { InvitationRenderer } from "../../apps/web/src/components/InvitationRenderer";

const ROOT_DIR = path.resolve(__dirname, "../..");
const PUBLIC_ANIME_DIR = path.join(ROOT_DIR, "apps/web/public/images/anime");

const EXPECTED_ANIME_SLUGS = [
  "anime-sea-captain",
  "anime-soccer-striker",
  "anime-sky-hero",
  "anime-ninja-scroll",
  "anime-ocean-coral",
  "anime-royal-princess",
  "anime-sakura-party",
] as const;

describe("Phase 43: Original Anime Kids Heroes, 9-Scene Storyboards & Parchment Cards", () => {
  it("1. Ships all 7 original anime key-art assets on disk with non-empty image payloads", () => {
    const expectedFiles = [
      "anime_sea_captain.jpg",
      "anime_soccer_striker.jpg",
      "anime_sky_hero.jpg",
      "anime_ninja_scroll.jpg",
      "anime_ocean_coral.jpg",
      "anime_royal_princess.jpg",
      "anime_sakura_party.jpg",
    ];
    for (const fileName of expectedFiles) {
      const fullPath = path.join(PUBLIC_ANIME_DIR, fileName);
      expect(fs.existsSync(fullPath), `Missing image asset ${fileName}`).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size).toBeGreaterThan(100_000);
    }
  });

  it("2. Defines 7 anime worlds × 9 ordered storyboard scenes & 4 activities with original IP (zero trademarks/forbidden surnames)", () => {
    expect(ANIME_STORYBOARDS.length).toBe(7);

    const copyrightTrademarks =
      /\b(Spider-?Man|Naruto|Luffy|One Piece|SpongeBob|Captain Tsubasa)\b|سبايدرمان|سبايدر مان|ناروتو|لوفي|سبونج بوب|كابتن ماجد/i;
    const forbiddenSurnames = /آل سعود|Al-Saud|Al Saud|الحسون|Hassoun/i;

    for (const slug of EXPECTED_ANIME_SLUGS) {
      expect(isAnimeStoryThemeSlug(slug)).toBe(true);
      const story = resolveAnimeStoryboard(slug);
      expect(story).not.toBeNull();
      expect(story!.scenes.length).toBe(9);
      expect(story!.activities.length).toBe(4);
      expect(story!.scenes.map((s) => s.stepNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

      const serialized = JSON.stringify(story);
      expect(copyrightTrademarks.test(serialized)).toBe(false);
      expect(forbiddenSurnames.test(serialized)).toBe(false);
    }
  });

  it("3. Wires all 7 anime heroes into CURATED gallery & ANIME_STORY_ART video presets without disturbing kids balloons/eid lanterns", () => {
    for (const slug of EXPECTED_ANIME_SLUGS) {
      const theme = resolveWeddingTheme(slug);
      expect(theme.slug).toBe(slug);
      expect(theme.galleryCategory).toBe("anime-kids");
      expect(theme.showInGallery).toBe(true);
      expect(GALLERY_WEDDING_THEMES.some((g) => g.slug === slug)).toBe(true);

      const preset = resolveThemeReelPreset(theme);
      expect(preset.cinemaTheme).toBe("ANIME_STORY_ART");
      expect(preset.soundtrack).toBe("JOYFUL_CHIMES");
    }

    const legacyBalloons = resolveThemeReelPreset(resolveWeddingTheme("anime-kids-balloons"));
    const legacyLanterns = resolveThemeReelPreset(resolveWeddingTheme("anime-eid-lanterns"));
    expect(legacyBalloons.cinemaTheme).toBe("ROYAL_FIREWORKS");
    expect(legacyLanterns.cinemaTheme).toBe("ROYAL_FIREWORKS");
  });

  it("4. Connects all 7 anime hero slugs to KIDS world recommendations while preserving canonical cards & hero image", () => {
    const kidsWorld = resolveExtendedOccasionWorld("kids");
    expect(kidsWorld.heroImage).toBe("/images/homepage/card_anime_kids_v4.jpg");
    expect(kidsWorld.cards.map((c) => c.id)).toEqual([
      "kids-wonderland",
      "kids-newborn",
      "kids-stars",
      "kids-saffron-joy",
      "kids-anime-balloons",
    ]);
    for (const slug of EXPECTED_ANIME_SLUGS) {
      expect(kidsWorld.recommendedThemeSlugs).toContain(slug);
    }
  });

  it("5. Renders interactive 9-scene storyboard and poster controls on InvitationRenderer with zero wedding badges or marriage verses", () => {
    const soccerTheme = resolveWeddingTheme("anime-soccer-striker");
    const html = renderToStaticMarkup(
      React.createElement(InvitationRenderer, {
        event: {
          id: "evt_anime_soccer",
          name: "حفلة بطل الملعب سعود",
          slug: "anime-soccer-striker",
          eventType: "CELEBRATION",
          accessModel: "INVITE_ONLY",
          startDateTime: "2026-10-25T16:00:00.000Z",
          venueName: "ملعب الأبطال — الرياض",
        },
        invitation: {
          template: soccerTheme,
          layoutConfig: {
            openerVariant: soccerTheme.openerVariant,
            weddingDetails: {
              groomName: "سعود",
              brideName: "",
              hostsText: "عائلة الصغير سعود",
            },
          },
        },
        guest: {
          id: "gst_kid_1",
          name: "ريان",
          rsvpStatus: "PENDING",
        },
        previewMode: true,
      })
    );

    expect(html).toContain('data-testid="anime-story-invitation-anime-soccer-striker"');
    expect(html).toContain('data-testid="anime-mode-storyboard-btn"');
    expect(html).toContain('data-testid="anime-mode-poster-btn"');
    for (let step = 1; step <= 9; step++) {
      expect(html).toContain(`data-testid="anime-scene-tile-${step}"`);
    }
    expect(html).not.toContain("العروسان");
    expect(html).not.toContain("وَمِنْ آيَاتِهِ");
    expect(html).not.toContain("أَزْوَاجًا");
    expect(html).not.toContain("بارك الله لهما");
  });

  it("6. Guarantees deterministic SSR hydration (zero Math.random/Date.now) across anime storyboard & occasions detail modules", () => {
    const filesToCheck = [
      path.join(ROOT_DIR, "packages/shared/src/anime-storyboards.ts"),
      path.join(ROOT_DIR, "apps/web/src/components/invitation/AnimeStoryInvitation.tsx"),
      path.join(ROOT_DIR, "apps/web/src/app/occasions/[slug]/page.tsx"),
    ];
    for (const file of filesToCheck) {
      const content = fs.readFileSync(file, "utf8");
      expect(/\bMath\.random\b/.test(content), `Math.random found in ${path.basename(file)}`).toBe(false);
      expect(/\bDate\.now\b/.test(content), `Date.now found in ${path.basename(file)}`).toBe(false);
    }
  });
});
