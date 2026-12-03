import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { createFeedbackSchema, resolveOccasionWorld } from "@sharrifna/shared";

const WEB_APP_DIR = path.resolve(process.cwd(), "apps/web/src/app");

describe("Phase 29: Guest Invitation Portal, Template Video Simulator & Responsive Header Clearance", () => {
  it("validates guestbook wishes using createFeedbackSchema and resolves occasion worlds", () => {
    const validWish = createFeedbackSchema.safeParse({
      rating: 5,
      category: "GUESTBOOK_WISH",
      attendeeName: "فيصل العتيبي",
      comment: "بارك الله لكما وبارك عليكما وجمع بينكما في خير",
    });
    expect(validWish.success).toBe(true);

    const invalidWish = createFeedbackSchema.safeParse({
      rating: 7,
      category: "GUESTBOOK_WISH",
    });
    expect(invalidWish.success).toBe(false);

    const kidsWorld = resolveOccasionWorld("KIDS_PARTY");
    expect(kidsWorld.particleMood).toBe("FLOATING_BALLOONS");
    const wedWorld = resolveOccasionWorld("WEDDING");
    expect(wedWorld.particleMood).toBe("GOLD_DUST");
  });

  it("wires ScratchDateReveal, VideoReelGenerator, and Guestbook Wishes into Guest Invitation Portal", () => {
    const guestPage = fs.readFileSync(
      path.join(WEB_APP_DIR, "e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );
    expect(guestPage).toContain("showScratchDateReveal={true}");
    expect(guestPage).toContain("VideoReelGenerator");
    expect(guestPage).toContain("resolveOccasionWorld");
    expect(guestPage).toContain("GuestbookWishesWall");

    const wishesWall = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/components/invitation/GuestbookWishesWall.tsx"),
      "utf8"
    );
    expect(wishesWall).toContain("GUESTBOOK_WISH");
    expect(wishesWall).toContain("/feedback");
  });

  it("wires ScratchDateReveal and Animated Video Reel toggle into individual template simulator", () => {
    const tplPage = fs.readFileSync(
      path.join(WEB_APP_DIR, "templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(tplPage).toContain("ScratchDateReveal");
    expect(tplPage).toContain("VideoReelGenerator");
    expect(tplPage).toContain("simulatorMode");
    expect(tplPage).toContain("فيديو القالب المتحرك");
    expect(tplPage).toContain("flex-wrap items-center justify-between gap-2");
  });

  it("enforces fixed-navbar top clearance (pt-24) on all public pages and reduced-motion CSS guards", () => {
    const routesWithFixedNav = [
      "checkout/page.tsx",
      "privacy/page.tsx",
      "refund-policy/page.tsx",
      "terms/page.tsx",
      "pricing/page.tsx",
      "sectors/page.tsx",
      "events/new/page.tsx",
    ];
    for (const rel of routesWithFixedNav) {
      const content = fs.readFileSync(path.join(WEB_APP_DIR, rel), "utf8");
      expect(content).toContain("pt-24");
    }

    const css = fs.readFileSync(path.join(WEB_APP_DIR, "globals.css"), "utf8");
    expect(css).toContain("@keyframes luxFloatSlow");
    expect(css).toContain(".lux-float");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
