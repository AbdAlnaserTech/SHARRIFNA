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
  "apps/web/public/images/templates/dream-carnival-birthday"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_dream_carnival_birthday.mp4"
);

// 7 unique WebP images (1 uploaded file was an exact SHA-256 duplicate of 08-finale)
const EXPECTED_UNIQUE_IMAGES = [
  "01-entrance.webp",
  "02-ticket.webp",
  "03-stage.webp",
  "05-cake.webp",
  "06-food.webp",
  "07-carousel.webp",
  "08-finale.webp",
] as const;

describe("Phase 58: Dream Carnival Birthday (كرنفال الأحلام)", () => {
  it("ships all 7 unique WebP images and a unique MP4 video on disk", () => {
    const hashes = new Set<string>();
    for (const file of EXPECTED_UNIQUE_IMAGES) {
      const full = path.join(IMG_DIR, file);
      expect(fs.existsSync(full), `Missing image: ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(20_000);
      hashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(7);

    expect(fs.existsSync(VIDEO_PATH)).toBe(true);
    const vBuf = fs.readFileSync(VIDEO_PATH);
    expect(vBuf.length).toBeGreaterThan(1_000_000);
    expect(vBuf.subarray(0, 32).toString("latin1")).toContain("ftyp");
  });

  it("registers dream-carnival-birthday in birthdays section, gallery, theme catalog, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("dream-carnival-birthday");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("كرنفال الأحلام");
    expect(theme!.nameEn).toBe("Dream Carnival");
    expect(theme!.category).toBe("BIRTHDAY");
    expect(theme!.palette.primary).toBe("#D92332");
    expect(theme!.palette.secondary).toBe("#2459C4");
    expect(theme!.palette.accent).toBe("#FFC928");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "dream-carnival-birthday")).toBe(true);
    expect(resolveTemplateOccasionSection("dream-carnival-birthday")).toBe("birthdays");
    expect(hasRegisteredShowcase("dream-carnival-birthday")).toBe(true);
  });

  it("contains entrance ticket, SVG details train, cake flip counter, program CRUD, carousel gallery, RSVP stamp, and scoped storage", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/DreamCarnivalBirthdayShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("أنت مدعو إلى عالم المرح");
    expect(src).toContain("اضغط لفتح دعوتك");
    expect(src).toContain("تم تأكيد حضورك");
    expect(src).toContain("dc-train-section");
    expect(src).toContain("dc-stage-section");
    expect(src).toContain("dc-countdown-section");
    expect(src).toContain("dc-program-section");
    expect(src).toContain("dc-carousel-section");
    expect(src).toContain("dc-map-section");
    expect(src).toContain("dc-rsvp-section");
    expect(src).toContain("dc-finale-section");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
