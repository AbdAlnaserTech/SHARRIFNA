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
  "apps/web/public/images/templates/rose-snow-city"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_rose_snow_city.mp4"
);

// 6 unique SHA-256 visual assets (2 of the 8 user uploads were exact byte duplicates)
const EXPECTED_UNIQUE_IMAGES = [
  "french-window.webp",
  "paris-skyline.webp",
  "burgundy-tram.webp",
  "cafe-portrait.webp",
  "velvet-card.webp",
  "bridge-panorama.webp",
] as const;

describe("Phase 57: Rose Snow City (مدينة الثلج الوردية)", () => {
  it("ships all 6 unique WebP images and a unique MP4 video on disk", () => {
    const hashes = new Set<string>();
    for (const file of EXPECTED_UNIQUE_IMAGES) {
      const full = path.join(IMG_DIR, file);
      expect(fs.existsSync(full), `Missing image: ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(20_000);
      hashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(6);

    expect(fs.existsSync(VIDEO_PATH)).toBe(true);
    const vBuf = fs.readFileSync(VIDEO_PATH);
    expect(vBuf.length).toBeGreaterThan(1_000_000);
    expect(vBuf.subarray(0, 32).toString("latin1")).toContain("ftyp");
  });

  it("registers rose-snow-city in shared theme catalog, section, gallery, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("rose-snow-city");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("مدينة الثلج الوردية");
    expect(theme!.nameEn).toBe("Rose Snow City");
    expect(theme!.palette.primary).toBe("#E8A2B8");
    expect(theme!.palette.secondary).toBe("#8C2D42");
    expect(theme!.palette.background).toBe("#3B2635");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "rose-snow-city")).toBe(true);
    expect(resolveTemplateOccasionSection("rose-snow-city")).toBe("joy-celebrations");
    expect(hasRegisteredShowcase("rose-snow-city")).toBe(true);
  });

  it("contains French window opening, Parisian street clock, French postcard RSVP, character toggle, fonts, and scoped storage", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/RoseSnowCityShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("خلف هذه النافذة حكاية جميلة تنتظرك");
    expect(src).toContain("افتح النافذة");
    expect(src).toContain("بحضوركم تكتمل الحكاية");
    expect(src).toContain("يسعدني الحضور");
    expect(src).toContain("أعتذر عن الحضور");
    expect(src).toContain("rsc-street-clock");
    expect(src).toContain("rsc-postcard-rsvp");
    expect(src).toContain("rsc-toggle-character-scenes");
    expect(src).toContain("rsc-video-character-notice");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("--font-alexandria");
    expect(src).toContain("--font-playfair");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
