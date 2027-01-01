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
  "apps/web/public/images/templates/moonlight-garden-wedding"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_moonlight_garden_wedding.mp4"
);

const EXPECTED_IMAGES = [
  "01-lake.webp",
  "02-boat-letter.webp",
  "03-bride.webp",
  "04-groom.webp",
  "05-couple-boat.webp",
  "06-crescent-kosha.webp",
  "07-pearl-card.webp",
  "08-sky-lanterns.webp",
] as const;

describe("Phase 60: Moonlight Garden Wedding (تحت ضوء القمر)", () => {
  it("ships all 8 unique WebP images and a unique MP4 video on disk", () => {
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

  it("registers moonlight-garden-wedding in weddings section, gallery, theme catalog, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("moonlight-garden-wedding");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("تحت ضوء القمر");
    expect(theme!.nameEn).toBe("Moonlight Garden");
    expect(theme!.category).toBe("WEDDING");
    expect(theme!.palette.background).toBe("#07182E");
    expect(theme!.palette.primary).toBe("#C9D8E8");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "moonlight-garden-wedding")).toBe(true);
    expect(resolveTemplateOccasionSection("moonlight-garden-wedding")).toBe("weddings");
    expect(hasRegisteredShowcase("moonlight-garden-wedding")).toBe(true);

    const gallerySrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/templates/page.tsx"),
      "utf8"
    );
    expect(gallerySrc).toContain('"moonlight-garden-wedding"');
  });

  it("updates TEMPLATE_CREATIVE_REGISTRY.md with moonlight-garden-wedding as active with exclusive assets", () => {
    const regPath = path.join(REPO_ROOT, "TEMPLATE_CREATIVE_REGISTRY.md");
    expect(fs.existsSync(regPath)).toBe(true);
    const doc = fs.readFileSync(regPath, "utf8");
    expect(doc).toContain("moonlight-garden-wedding");
    expect(doc).toContain("تحت ضوء القمر");
    expect(doc).toContain("Wish Lantern RSVP");
  });

  it("implements water ripple opening, boat letter, constellation, privacy mode (no_people), lunar orbs, pearl card, lake journey, dock, wish lantern RSVP, and sky finale", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/MoonlightGardenWeddingShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("دعوة بدون صور أشخاص");
    expect(src).toContain("أضأت ليلتنا بحضورك");
    expect(src).toContain("mgw-privacy-${m.id}");
    expect(src).toContain('"no_people"');
    expect(src).toContain("mgw-moon-screen");
    expect(src).toContain("mgw-boat-screen");
    expect(src).toContain("mgw-video-stage");
    expect(src).toContain("mgw-constellation");
    expect(src).toContain("mgw-reflections-gallery");
    expect(src).toContain("mgw-lunar-countdown");
    expect(src).toContain("mgw-pearl-card");
    expect(src).toContain('getScene("pearlCard")');
    expect(src).toContain("mgw-lake-journey");
    expect(src).toContain("mgw-arrival-dock");
    expect(src).toContain("mgw-wish-lantern");
    expect(src).toContain("mgw-sky-finale");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
