import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import {
  findWeddingThemeOrNull,
  GALLERY_WEDDING_THEMES,
  resolveTemplateOccasionSection,
} from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";

const REPO_ROOT = path.resolve(__dirname, "../..");
const IMG_DIR = path.join(
  REPO_ROOT,
  "apps/web/public/images/templates/winter-carousel-village"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_winter_carousel_village.mp4"
);

const EXPECTED_IMAGES = [
  "snow-globe.webp",
  "golden-carousel.webp",
  "winter-village.webp",
  "cozy-balcony.webp",
  "clock-tower.webp",
  "golden-envelope.webp",
  "festive-street.webp",
  "grand-finale.webp",
] as const;

describe("Phase 55: Winter Carousel Village (قرية الثلج والدوّامة الذهبية)", () => {
  it("ships all 8 exclusive WebP images and a unique MP4 video on disk", () => {
    const hashes = new Set<string>();
    for (const file of EXPECTED_IMAGES) {
      const full = path.join(IMG_DIR, file);
      expect(fs.existsSync(full), `Missing image: ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(20_000);
      hashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(8);

    expect(fs.existsSync(VIDEO_PATH)).toBe(true);
    const vBuf = fs.readFileSync(VIDEO_PATH);
    expect(vBuf.length).toBeGreaterThan(1_000_000);
    expect(vBuf.subarray(0, 32).toString("latin1")).toContain("ftyp");
  });

  it("registers winter-carousel-village in shared theme catalog, section, gallery, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("winter-carousel-village");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("قرية الثلج والدوّامة الذهبية");
    expect(theme!.nameEn).toBe("Winter Carousel Village");
    expect(theme!.palette.background).toBe("#0E1B2E");
    expect(theme!.palette.primary).toBe("#E8B86D");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "winter-carousel-village")).toBe(true);
    expect(resolveTemplateOccasionSection("winter-carousel-village")).toBe("joy-celebrations");
    expect(hasRegisteredShowcase("winter-carousel-village")).toBe(true);
  });

  it("contains all 7 required cinematic scenes, crystal globe prompt, fonts, and scoped storage isolation", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/WinterCarouselVillageShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("لمسة واحدة تأخذك إلى عالم من السحر");
    expect(src).toContain("افتح الدعوة");
    expect(src).toContain("wcv-scene-carousel");
    expect(src).toContain("wcv-scene-village");
    expect(src).toContain("wcv-scene-balcony");
    expect(src).toContain("wcv-scene-clock-tower");
    expect(src).toContain("wcv-scene-envelope");
    expect(src).toContain("wcv-scene-street");
    expect(src).toContain("wcv-scene-finale");
    expect(src).toContain("wcv-windows-gallery");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("--font-aref-ruqaa");
    expect(src).toContain("--font-tajawal");
    expect(src).toContain("--font-cormorant");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
