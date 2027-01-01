import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import {
  findWeddingThemeOrNull,
  GALLERY_WEDDING_THEMES,
  resolveTemplateOccasionSection,
  buildInvitationRenderData,
} from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";

const REPO_ROOT = path.resolve(__dirname, "../..");
const IMG_DIR = path.join(
  REPO_ROOT,
  "apps/web/public/images/templates/newborn-little-aviator"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_little_aviator.mp4"
);
const LEGACY_VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_newborn_prince_cradle.mp4"
);
const LEGACY_COVER_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/images/newborn/newborn_prince_cradle.jpg"
);

const EXPECTED_IMAGES = [
  "01-plane-clouds.webp",
  "02-boarding-ticket.webp",
  "03-nursery.webp",
  "04-journey-book.webp",
  "05-airport.webp",
  "06-reception.webp",
  "07-booties.webp",
  "08-heart-sky.webp",
] as const;

describe("Phase 63: Little Aviator v2 (الطيار الصغير — newborn-prince-cradle)", () => {
  it("ships 8 unique WebP images, a unique MP4 video, and preserves legacy v1 media untouched", () => {
    const hashes = new Set<string>();
    for (const file of EXPECTED_IMAGES) {
      const full = path.join(IMG_DIR, file);
      expect(fs.existsSync(full), `Missing image: ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(15_000);
      hashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(8);

    expect(fs.existsSync(VIDEO_PATH)).toBe(true);
    const vBuf = fs.readFileSync(VIDEO_PATH);
    expect(vBuf.length).toBeGreaterThan(1_000_000);
    expect(vBuf.subarray(0, 32).toString("latin1")).toContain("ftyp");

    // Legacy v1 files MUST remain intact
    expect(fs.existsSync(LEGACY_VIDEO_PATH)).toBe(true);
    expect(fs.existsSync(LEGACY_COVER_PATH)).toBe(true);
    const legacyHash = crypto.createHash("sha256").update(fs.readFileSync(LEGACY_VIDEO_PATH)).digest("hex");
    const newHash = crypto.createHash("sha256").update(vBuf).digest("hex");
    expect(newHash).not.toBe(legacyHash);
  });

  it("keeps slug, aliases, and B2C_BASIC plan intact while registering in TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("newborn-prince-cradle");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("الطيار الصغير");
    expect(theme!.nameEn).toBe("Little Aviator");
    expect(theme!.aliases).toContain("prince-cradle");
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.palette.background).toBe("#163F68");
    expect(GALLERY_WEDDING_THEMES.filter((t) => t.slug === "newborn-prince-cradle").length).toBe(1);
    expect(resolveTemplateOccasionSection("newborn-prince-cradle")).toBe("newborn");
    expect(hasRegisteredShowcase("newborn-prince-cradle")).toBe(true);
  });

  it("preserves legacy live newborn-prince-cradle invitations via templateVersion guard", () => {
    const theme = findWeddingThemeOrNull("newborn-prince-cradle")!;
    const oldData = buildInvitationRenderData({
      event: { id: "e_nb_old", slug: "old-baby", name: "بشارة تيم", eventType: "NEWBORN" },
      invitation: { id: "i_nb_old", template: theme, layoutConfig: {} },
      locale: "ar",
      isPreview: false,
    });
    expect(oldData.templateVersion).toBeNull();

    const newData = buildInvitationRenderData({
      event: { id: "e_nb_new", slug: "new-baby", name: "محمد", eventType: "NEWBORN" },
      invitation: { id: "i_nb_new", template: theme, layoutConfig: { templateVersion: "v2" } },
      locale: "ar",
      isPreview: false,
    });
    expect(newData.templateVersion).toBe("v2");

    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('"newborn-prince-cradle"');
    expect(rendererSrc).toContain("isVersionedLegacyV1");
  });

  it("implements draggable airplane window, dual age/reception clocks, fictional book PNG export, boarding pass without fake QR, paper plane wishes, memory capsule, and 3 usage modes", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/LittleAviatorShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("اسحب النافذة للأعلى");
    expect(src).toContain("دفتر رحلتي الأولى");
    expect(src).toContain("وصل إلى عالمنا");
    expect(src).toContain("وصلت إلى عالمنا");
    expect(src).toContain("لوحة رحلات الاستقبال");
    expect(src).toContain("هل سترافقنا في رحلة الفرح؟");
    expect(src).toContain("وصلت تهنئتك إلى عائلة الطيار الصغير");
    expect(src).toContain("رسالة لك عندما تكبر");
    expect(src).toContain("بدأت أجمل رحلات حياتنا");
    expect(src).toContain("la-window-shade");
    expect(src).toContain("la-journey-book");
    expect(src).toContain("la-age-counter");
    expect(src).toContain("la-arrivals-board");
    expect(src).toContain("la-boarding-pass");
    expect(src).toContain("la-paper-plane");
    expect(src).toContain("la-memory-capsule");
    expect(src).toContain("la-heart-finale");
    expect(src).toContain("announcement_only");
    expect(src).toContain("reception_only");
    expect(src).toContain("document.fonts.ready");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("storageScope");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
