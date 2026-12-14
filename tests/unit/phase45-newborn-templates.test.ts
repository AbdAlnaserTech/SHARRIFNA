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
  NEWBORN_STORYBOARDS,
  ALL_INTERACTIVE_STORYBOARDS,
  GALLERY_WEDDING_THEMES,
  resolveAnimeStoryboard,
  isAnimeStoryThemeSlug,
  resolveWeddingTheme,
  resolveThemeReelPreset,
  resolveExtendedOccasionWorld,
} from "@sharrifna/shared";
import { InvitationRenderer } from "../../apps/web/src/components/InvitationRenderer";
import { AnimeStoryInvitation } from "../../apps/web/src/components/invitation/AnimeStoryInvitation";

const ROOT_DIR = path.resolve(__dirname, "../..");
const PUBLIC_NEWBORN_DIR = path.join(ROOT_DIR, "apps/web/public/images/newborn");

const EXPECTED_NEWBORN_SLUGS = [
  "newborn-prince-cradle",
  "newborn-princess-blossom",
  "newborn-celestial-moon",
  "newborn-royal-blue-reception",
  "newborn-blush-pram-reception",
  "newborn-pastel-table-welcome",
  "newborn-sage-cart-reception",
] as const;

describe("Phase 45: Newborn Arrival Interactive Storyboards (Illustrated + Reception Photography), Gallery Filter & Responsive Layout", () => {
  it("1. Ships all 7 bespoke Newborn Arrival image assets on disk with non-empty high-res payloads", () => {
    const expectedFiles = [
      "newborn_prince_cradle.jpg",
      "newborn_princess_blossom.jpg",
      "newborn_celestial_moon.jpg",
      "newborn_royal_blue_reception.jpg",
      "newborn_blush_pram_reception.jpg",
      "newborn_pastel_table_welcome.jpg",
      "newborn_sage_cart_reception.jpg",
    ];
    for (const fileName of expectedFiles) {
      const fullPath = path.join(PUBLIC_NEWBORN_DIR, fileName);
      expect(fs.existsSync(fullPath), `Missing image asset ${fileName}`).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size).toBeGreaterThan(100_000);
    }
  });

  it("2. Registers 7 NEWBORN storyboards (×9 scenes each) alongside untouched 7 ANIME_STORYBOARDS", () => {
    expect(ANIME_STORYBOARDS.length).toBe(7);
    expect(NEWBORN_STORYBOARDS.length).toBe(7);
    expect(ALL_INTERACTIVE_STORYBOARDS.length).toBe(14);

    const copyrightTrademarks =
      /\b(Spider-?Man|Naruto|Luffy|One Piece|SpongeBob|Captain Tsubasa)\b|سبايدرمان|ناروتو|لوفي|كابتن ماجد/i;
    const forbiddenSurnames = /آل سعود|Al-Saud|Al Saud|الحسون|Hassoun/i;
    const marriageWords = /وَمِنْ آيَاتِهِ|أَزْوَاجًا|بارك الله لهما|ليلة زفاف|العريسان/i;

    for (const slug of EXPECTED_NEWBORN_SLUGS) {
      expect(isAnimeStoryThemeSlug(slug)).toBe(true);
      const story = resolveAnimeStoryboard(slug);
      expect(story).not.toBeNull();
      expect(story!.occasionKind).toBe("NEWBORN");
      expect(story!.scenes.length).toBe(9);
      expect(story!.activities.length).toBe(4);
      expect(story!.scenes.map((s) => s.stepNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

      const serialized = JSON.stringify(story);
      expect(copyrightTrademarks.test(serialized)).toBe(false);
      expect(forbiddenSurnames.test(serialized)).toBe(false);
      expect(marriageWords.test(serialized)).toBe(false);
    }
  });

  it("3. Publishes all 7 Newborn themes under dedicated 'newborn' gallery category & links to Kids/Newborn world", () => {
    const galleryNewborns = GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === "newborn");
    expect(galleryNewborns.map((t) => t.slug)).toEqual([...EXPECTED_NEWBORN_SLUGS]);

    for (const slug of EXPECTED_NEWBORN_SLUGS) {
      const theme = resolveWeddingTheme(slug);
      expect(theme.category).toBe("NEWBORN");
      expect(theme.showInGallery).toBe(true);
      const preset = resolveThemeReelPreset(theme);
      expect(preset.cinemaTheme).toBe("ANIME_STORY_ART");
      expect(preset.soundtrack).toBe("JOYFUL_CHIMES");
    }

    const kidsWorld = resolveExtendedOccasionWorld("kids");
    for (const slug of EXPECTED_NEWBORN_SLUGS) {
      expect(kidsWorld.recommendedThemeSlugs).toContain(slug);
    }
    const newbornCard = kidsWorld.cards.find((c) => c.id === "kids-newborn");
    expect(newbornCard).toBeDefined();
    expect(newbornCard!.templateSlug).toBe("newborn-celestial-moon");
    expect(newbornCard!.cardImage).toBe("/images/newborn/newborn_celestial_moon.jpg");
  });

  it("4. Renders both illustrated and reception photography Newborn templates cleanly in SSR storyboard & poster modes", () => {
    const royalBlueTheme = resolveWeddingTheme("newborn-royal-blue-reception");
    const receptionHtml = renderToStaticMarkup(
      React.createElement(InvitationRenderer, {
        event: {
          id: "evt_newborn_royal_blue",
          name: "حفل استقبال المولود أنس",
          slug: "newborn-royal-blue-reception",
          eventType: "NEWBORN",
          accessModel: "INVITE_ONLY",
          startDateTime: "2026-12-26T17:00:00.000Z",
          venueName: "قاعة الاستقبال الملكية — الرياض",
        },
        invitation: {
          template: royalBlueTheme,
          layoutConfig: {
            openerVariant: royalBlueTheme.openerVariant,
            weddingDetails: {
              groomName: "أنس",
              brideName: "",
              hostsText: "عائلة أنس ترحب بالمهنئين الكرام",
            },
          },
        },
        guest: {
          id: "gst_baby_2",
          name: "أم فيصل",
          rsvpStatus: "PENDING",
        },
        previewMode: true,
      })
    );

    expect(receptionHtml).toContain(
      'data-testid="anime-story-invitation-newborn-royal-blue-reception"'
    );
    expect(receptionHtml).toContain("/images/newborn/newborn_royal_blue_reception.jpg");
    expect(receptionHtml).toContain("قوس بالونات سماوي");
    for (let step = 1; step <= 9; step++) {
      expect(receptionHtml).toContain(`data-testid="anime-scene-tile-${step}"`);
    }
    expect(receptionHtml).not.toContain("وَمِنْ آيَاتِهِ");
    expect(receptionHtml).not.toContain("عيد ميلاد");

    const blushStory = resolveAnimeStoryboard("newborn-blush-pram-reception")!;
    const posterHtml = renderToStaticMarkup(
      React.createElement(AnimeStoryInvitation, {
        storyboard: blushStory,
        honoreeName: "جوري",
        initialMode: "poster",
        locale: "ar",
      })
    );
    expect(posterHtml).toContain('data-testid="anime-poster-card-stage"');
    expect(posterHtml).toContain("يسرنا أن نبشّركم بقدوم");
    expect(posterHtml).toContain("المولود السعيد");
    expect(posterHtml).not.toContain("عيد ميلاد");
  });

  it("5. Wires Newborn filter & multi-viewport responsive breakpoints cleanly", () => {
    const templatesPageSrc = fs.readFileSync(
      path.join(ROOT_DIR, "apps/web/src/app/templates/page.tsx"),
      "utf8"
    );
    expect(templatesPageSrc).toContain('"newborn"');
    expect(templatesPageSrc).toContain("قدوم مولود");
    expect(templatesPageSrc).toContain("grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4");

    const detailPageSrc = fs.readFileSync(
      path.join(ROOT_DIR, "apps/web/src/app/templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(detailPageSrc).toContain('t.galleryCategory === "newborn"');
    expect(detailPageSrc).toContain("max-w-3xl");

    const componentSrc = fs.readFileSync(
      path.join(ROOT_DIR, "apps/web/src/components/invitation/AnimeStoryInvitation.tsx"),
      "utf8"
    );
    expect(componentSrc).toContain("grid-cols-1 lg:grid-cols-12");
    expect(componentSrc).not.toMatch(/Math\.random\(|Date\.now\(/);
  });
});
