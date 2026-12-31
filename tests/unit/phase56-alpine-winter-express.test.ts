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
  "apps/web/public/images/templates/alpine-winter-express"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_alpine_winter_express.mp4"
);

const EXPECTED_IMAGES = [
  "boarding-ticket.webp",
  "departure-station.webp",
  "alpine-valley-train.webp",
  "private-compartment.webp",
  "afternoon-tea.webp",
  "viaduct-bridge.webp",
  "locomotive-wheels.webp",
  "station-arrival.webp",
] as const;

describe("Phase 56: Alpine Winter Express (قطار الشتاء الذهبي)", () => {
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

  it("registers alpine-winter-express in shared theme catalog, section, gallery, and TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("alpine-winter-express");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("قطار الشتاء الذهبي");
    expect(theme!.nameEn).toBe("Alpine Winter Express");
    expect(theme!.palette.secondary).toBe("#7A1F24");
    expect(theme!.palette.primary).toBe("#E5A952");
    expect(theme!.palette.background).toBe("#26323E");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.some((t) => t.slug === "alpine-winter-express")).toBe(true);
    expect(resolveTemplateOccasionSection("alpine-winter-express")).toBe("joy-celebrations");
    expect(hasRegisteredShowcase("alpine-winter-express")).toBe(true);
  });

  it("contains all 5 railway stations, ticket punch opening, split-flap countdown, RSVP strings, fonts, and scoped storage isolation", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/AlpineWinterExpressShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("رحلة استثنائية تنتظر حضوركم");
    expect(src).toContain("ابدأ الرحلة");
    expect(src).toContain("أكد مقعدك في رحلتنا");
    expect(src).toContain("سأكون معكم");
    expect(src).toContain("أعتذر عن الحضور");
    expect(src).toContain("الوصول إلى وجهتنا");
    expect(src).toContain("STATION 01 — DEPARTURE");
    expect(src).toContain("STATION 02 — THE ALPINE VALLEY");
    expect(src).toContain("STATION 03 — THE PRIVATE COMPARTMENT");
    expect(src).toContain("STATION 04 — AFTERNOON TEA");
    expect(src).toContain("STATION 05 — ARRIVAL");
    expect(src).toContain("awe-splitflap-countdown");
    expect(src).toContain("awe-route-map");
    expect(src).toContain("awe-rsvp-board");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("--font-ibm-plex-arabic");
    expect(src).toContain("--font-cinzel");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
