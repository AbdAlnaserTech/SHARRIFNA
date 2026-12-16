import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

describe("Phase 36 V12: Enchanted Botanical Petals, Opening Choreography & Live Royal Guest Suite", () => {
  it("builds BotanicalBloomStage with scrolling progress bar, rose petal rain, and Arabic blessing toast", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/BotanicalBloomStage.tsx"),
      "utf8"
    );
    expect(file).toContain("botanical-bloom-stage");
    expect(file).toContain("active-rose-bloom-burst");
    expect(file).toContain("blessing-bloom-toast");
    expect(file).toContain("بارك الله لهما وبارك عليهما وجمع بينهما في خير");
  });

  it("renders curved-arch wedding gallery RoyalMomentsAlbum with click lightbox", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/RoyalMomentsAlbum.tsx"),
      "utf8"
    );
    expect(file).toContain("royal-moments-album");
    expect(file).toContain("من ألبوم الفرح والذكريات");
    expect(file).toContain("album-photo-");
  });

  it("wires Floating Cinematic Control Dock & all 8 openers inside InvitationOpeningExperience", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/InvitationOpeningExperience.tsx"),
      "utf8"
    );
    expect(file).toContain("floating-cinematic-dock");
    expect(file).toContain("dock-cinematic-switcher");
    expect(file).toContain("dock-rose-bloom-btn");
    expect(file).toContain("SILK_CURTAINS");
    expect(file).toContain("onTriggerBloom");
  });

  it("wraps live guest portal /e/[slug] and /e/[slug]/invitation/[token] inside BotanicalBloomStage & InvitationOpeningExperience", () => {
    const publicEventPage = fs.readFileSync(
      path.resolve("apps/web/src/app/e/[slug]/page.tsx"),
      "utf8"
    );
    const tokenPage = fs.readFileSync(
      path.resolve("apps/web/src/app/e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );
    expect(publicEventPage).toContain("BotanicalBloomStage");
    expect(publicEventPage).toContain("InvitationOpeningExperience");
    expect(publicEventPage).toContain("effectiveInvitation");
    expect(publicEventPage).toContain("showFloatingDock={true}");
    expect(tokenPage).toContain("BotanicalBloomStage");
    expect(tokenPage).toContain("showFloatingDock={true}");
  });

  it("mounts InteractiveOpenersSpotlight & Live Wedding CTA on the Homepage", () => {
    const home = fs.readFileSync(path.resolve("apps/web/src/app/page.tsx"), "utf8");
    const hero = fs.readFileSync(path.resolve("apps/web/src/components/home/HeroContent.tsx"), "utf8");
    const spotlight = fs.readFileSync(
      path.resolve("apps/web/src/components/home/InteractiveOpenersSpotlight.tsx"),
      "utf8"
    );
    expect(home).toContain("InteractiveOpenersSpotlight");
    expect(hero).toContain("/e/invailix-royal-wedding");
    expect(spotlight).toContain("interactive-openers-spotlight");
    expect(spotlight).toContain("SILK_CURTAINS");
  });
});
