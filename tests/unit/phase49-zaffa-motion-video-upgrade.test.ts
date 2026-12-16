import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  CURATED_WEDDING_THEMES,
  OPENER_VARIANT_MEDIA,
  resolveOpenerVariantMedia,
} from "../../packages/shared/src/wedding-themes";

const WEB_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public");
const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

describe("Phase 49: Zaffa-Grade Living H.264 Cinema Video Loops & Bespoke Theme Art", () => {
  it("provides 8 unique H.264 MP4 loops and portrait artworks across OPENER_VARIANT_MEDIA", () => {
    const entries = Object.values(OPENER_VARIANT_MEDIA);
    expect(entries).toHaveLength(8);

    const uniqueVideos = new Set(entries.map((e) => e.videoUrl));
    const uniquePosters = new Set(entries.map((e) => e.posterUrl));
    expect(uniqueVideos.size).toBe(8);
    expect(uniquePosters.size).toBe(8);

    for (const entry of entries) {
      const mp4Path = path.join(WEB_PUBLIC_DIR, entry.videoUrl.replace(/^\/+/, ""));
      const posterPath = path.join(WEB_PUBLIC_DIR, entry.posterUrl.replace(/^\/+/, ""));
      const jpgPath = path.join(WEB_PUBLIC_DIR, entry.heroArtUrl.replace(/^\/+/, ""));

      expect(fs.existsSync(mp4Path), `Missing MP4: ${entry.videoUrl}`).toBe(true);
      expect(fs.existsSync(posterPath), `Missing WebP poster: ${entry.posterUrl}`).toBe(true);
      expect(fs.existsSync(jpgPath), `Missing JPG poster: ${entry.heroArtUrl}`).toBe(true);

      const header = fs.readFileSync(mp4Path).subarray(0, 32).toString("latin1");
      expect(header).toContain("ftyp");
      expect(fs.statSync(mp4Path).size).toBeGreaterThan(50 * 1024);
    }

    expect(resolveOpenerVariantMedia("VELVET_POCKET").videoUrl).toBe(
      "/videos/themes/opener_velvet_atelier.mp4"
    );
  });

  it("upgrades all core curated themes away from flat .svg art to painterly editorial imagery & MP4 heroVideoUrl", () => {
    const coreSlugs = [
      "silk-ribbon",
      "bustan-floral",
      "ward-rose",
      "velvet-atelier",
      "liwan-olive",
      "palace-gates",
      "lilac-lavender",
      "emerald-ekran",
      "signature-elegance",
      "classic-luxe",
      "celebration-joy",
      "graduation-honors",
      "diriyah-najdi",
      "pearl-zafaf",
      "saffron-mehfil",
      "executive-summit",
    ];

    for (const slug of coreSlugs) {
      const theme = CURATED_WEDDING_THEMES.find((t) => t.slug === slug);
      expect(theme, `Missing curated theme: ${slug}`).toBeDefined();
      expect(theme!.artSvg?.endsWith(".svg")).toBe(false);
      expect(theme!.coverSvg?.endsWith(".svg")).toBe(false);
      expect(theme!.heroVideoUrl).toBeTruthy();

      const mp4Path = path.join(WEB_PUBLIC_DIR, theme!.heroVideoUrl!.replace(/^\/+/, ""));
      expect(fs.existsSync(mp4Path), `Missing theme heroVideoUrl: ${theme!.heroVideoUrl}`).toBe(true);
    }
  });

  it("wires LivingCinemaHeroFrame, variant synchronization, and non-duplicated scratch reveal", () => {
    const heroFrameSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/LivingCinemaHeroFrame.tsx"),
      "utf8"
    );
    expect(heroFrameSrc).toContain('data-testid="living-cinema-hero-frame"');
    expect(heroFrameSrc).toContain("<video");
    expect(heroFrameSrc).toContain("invailix-hero-kenburns");
    expect(heroFrameSrc).not.toContain("Math.random");
    expect(heroFrameSrc).not.toContain("Date.now");

    const rendererSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain("LivingCinemaHeroFrame");
    expect(rendererSrc).toContain("activeOpenerVariant");
    expect(rendererSrc).toContain("!hideCountdownScratch");

    const eventPageSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/e/[slug]/page.tsx"),
      "utf8"
    );
    expect(eventPageSrc).toContain("onVariantChange");
    expect(eventPageSrc).toContain("hideCountdownScratch={true}");

    const tokenPageSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );
    expect(tokenPageSrc).toContain("onVariantChange");
    expect(tokenPageSrc).toContain("hideCountdownScratch={true}");

    const templatesPageSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/templates/page.tsx"),
      "utf8"
    );
    expect(templatesPageSrc).toContain("item.heroVideoUrl");
    expect(templatesPageSrc).toContain("hideCountdownScratch={true}");
  });
});
