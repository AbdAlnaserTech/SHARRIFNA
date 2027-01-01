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
  "apps/web/public/images/templates/royal-midnight-wedding"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_royal_midnight_wedding.mp4"
);

const EXPECTED_IMAGES = [
  "01-gates.webp",
  "02-kosha.webp",
  "03-bride.webp",
  "04-groom.webp",
  "05-couple.webp",
  "06-rings.webp",
  "07-invitation.webp",
  "08-finale.webp",
] as const;

describe("Phase 59: Royal Midnight Wedding (ليلة العمر)", () => {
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

  it("registers royal-midnight-wedding in weddings section, gallery, theme catalog, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("royal-midnight-wedding");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("ليلة العمر");
    expect(theme!.nameEn).toBe("Royal Midnight");
    expect(theme!.category).toBe("WEDDING");
    expect(theme!.palette.background).toBe("#090807");
    expect(theme!.palette.primary).toBe("#D9AF70");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "royal-midnight-wedding")).toBe(true);
    expect(resolveTemplateOccasionSection("royal-midnight-wedding")).toBe("weddings");
    expect(hasRegisteredShowcase("royal-midnight-wedding")).toBe(true);
  });

  it("creates TEMPLATE_CREATIVE_REGISTRY.md documenting wedding uniqueness and reserving Moonlight Garden", () => {
    const regPath = path.join(REPO_ROOT, "TEMPLATE_CREATIVE_REGISTRY.md");
    expect(fs.existsSync(regPath)).toBe(true);
    const doc = fs.readFileSync(regPath, "utf8");
    expect(doc).toContain("royal-midnight-wedding");
    expect(doc).toContain("Moonlight Garden");
    expect(doc).toContain("saudi-pearl-palace-wedding");
  });

  it("implements The Royal Key, Royal Mirror, Saudi Privacy Mode (no_people), Timepiece, Royal Letter, Golden Route, Guestbook, and scoped storage", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/RoyalMidnightWeddingShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("لك مفتاح الدخول إلى ليلة العمر");
    expect(src).toContain("دعوة بدون صور أشخاص");
    expect(src).toContain("كل لحظة تقرّبنا من ليلة العمر");
    expect(src).toContain("فرحتنا تكتمل بحضوركم");
    expect(src).toContain("بوجودكم تكتمل حكايتنا");
    expect(src).toContain("rmw-privacy-${m.id}");
    expect(src).toContain('"no_people"');
    expect(src).toContain("rmw-royal-mirror");
    expect(src).toContain("rmw-portrait-gallery");
    expect(src).toContain("rmw-royal-timepiece");
    expect(src).toContain("rmw-royal-letter");
    expect(src).toContain("rmw-evening-journey");
    expect(src).toContain("rmw-golden-route");
    expect(src).toContain("rmw-royal-guestbook");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
