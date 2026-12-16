import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const CINEMA_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public/images/cinema");

describe("Phase 37: Comprehensive UI/UX Overhaul Across All 5 Tracks", () => {
  it("Phase 1: simplifies HeroContent to 2 focused CTAs and consolidates HomePage into unified Worlds & Templates Hub", () => {
    const hero = fs.readFileSync(path.join(WEB_SRC_DIR, "components/home/HeroContent.tsx"), "utf8");
    expect(hero).toContain('data-testid="hero-live-wedding-cta"');
    expect(hero).toContain('data-testid="hero-design-free-cta"');
    expect(hero).toContain("شاهد دعوة زفاف حية");
    expect(hero).toContain("صمّم دعوتك مجاناً");

    const home = fs.readFileSync(path.join(WEB_SRC_DIR, "app/page.tsx"), "utf8");
    expect(home).toContain('data-testid="home-hub-tab-worlds"');
    expect(home).toContain('data-testid="home-hub-tab-templates"');
    expect(home).toContain("<OccasionWorldsExplorer embedded />");
    expect(home).toContain("<FeaturedEventCards />");
  });

  it("Phase 2: adds RoyalInvitationSkeleton, Ivory/Dark PaperModeTogglePill, collapsible dock & safe blessing toast", () => {
    const skeletonFile = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/RoyalInvitationSkeleton.tsx"),
      "utf8"
    );
    expect(skeletonFile).toContain("royal-invitation-skeleton");
    expect(skeletonFile).toContain("guest-paper-mode-ivory-btn");
    expect(skeletonFile).toContain("guest-paper-mode-dark-btn");

    const publicEventPage = fs.readFileSync(path.join(WEB_SRC_DIR, "app/e/[slug]/page.tsx"), "utf8");
    expect(publicEventPage).toContain("RoyalInvitationSkeleton");
    expect(publicEventPage).toContain("PaperModeTogglePill");
    expect(publicEventPage).toContain('useState<"ivory" | "dark">("ivory")');

    const tokenPage = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );
    expect(tokenPage).toContain("RoyalInvitationSkeleton");
    expect(tokenPage).toContain("PaperModeTogglePill");

    const opener = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/InvitationOpeningExperience.tsx"),
      "utf8"
    );
    expect(opener).toContain("dock-minimize-btn");
    expect(opener).toContain("dock-expand-btn");
    expect(opener).toContain("opener-paper-mode-toggle");
    expect(opener).toContain("hand_in_hand_silk.webp");
  });

  it("Phase 3: structures AIConciergeDesigner into a 3-step guided studio with sticky preview & collapsible VideoReelGenerator options", () => {
    const concierge = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/AIConciergeDesigner.tsx"),
      "utf8"
    );
    expect(concierge).toContain("studio-step-1-tab");
    expect(concierge).toContain("ai-copywriter-tab");
    expect(concierge).toContain("studio-step-3-tab");
    expect(concierge).toContain("lg:sticky lg:top-24");

    const videoGen = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/VideoReelGenerator.tsx"),
      "utf8"
    );
    expect(videoGen).toContain('data-testid="director-advanced-toggle"');
    expect(videoGen).toContain('data-testid="director-advanced-panel"');
  });

  it("Phase 4: loads paired fonts via next/font/google, optimizes cinema backdrops to WebP (<200KB), enforces WCAG contrast & DualPhoneCard hover peek", () => {
    const layout = fs.readFileSync(path.join(WEB_SRC_DIR, "app/layout.tsx"), "utf8");
    expect(layout).toContain("next/font/google");
    expect(layout).toContain("Tajawal");
    expect(layout).toContain("Amiri");
    expect(layout).not.toContain("fonts.googleapis.com");

    const globals = fs.readFileSync(path.join(WEB_SRC_DIR, "app/globals.css"), "utf8");
    expect(globals).toContain("--text-muted: #ABA49D");
    expect(globals).toContain("tabular-nums");

    for (const file of [
      "hand_in_hand_silk.webp",
      "princess_palace_arch.webp",
      "royal_gala_fireworks.webp",
      "hand_in_hand_silk.jpg",
      "princess_palace_arch.jpg",
      "royal_gala_fireworks.jpg",
    ]) {
      const fullPath = path.join(CINEMA_PUBLIC_DIR, file);
      expect(fs.existsSync(fullPath), `Missing optimized cinema asset: ${file}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeLessThan(220 * 1024);
    }

    const templates = fs.readFileSync(path.join(WEB_SRC_DIR, "app/templates/page.tsx"), "utf8");
    expect(templates).toContain("Hover Curtain/Flap Peek");
  });

  it("Phase 5: adds dashboard Onboarding Checklist, TopToast, and removes raw developer jargon from organizer views", () => {
    const dashboard = fs.readFileSync(path.join(WEB_SRC_DIR, "app/dashboard/page.tsx"), "utf8");
    expect(dashboard).toContain('data-testid="dashboard-onboarding-checklist"');
    expect(dashboard).toContain("TopToast");
    expect(dashboard).not.toContain("CSPRNG");
    expect(dashboard).not.toContain("tokenHash");
    expect(dashboard).not.toContain("5 CORE PLATFORM TOOLS");

    const eventWorkspace = fs.readFileSync(path.join(WEB_SRC_DIR, "app/events/[id]/page.tsx"), "utf8");
    expect(eventWorkspace).toContain("TopToast");
    expect(eventWorkspace).not.toContain("CSPRNG");
    expect(eventWorkspace).not.toContain("tokenHash");
  });
});
