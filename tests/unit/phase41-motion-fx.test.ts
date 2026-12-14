import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const HOMEPAGE_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public/images/homepage");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 41: Cinematic Motion Engine, V4 Ballroom Hero & Business Circle Showcase", () => {
  it("implements CinematicMotionEngine with zero external dependencies, SSR safety, and reduced-motion support", () => {
    const engine = readWebFile("components/motion/CinematicMotionEngine.tsx");

    expect(engine).toContain('"use client"');
    expect(engine).toContain('from "react"');
    expect(engine).not.toContain("framer-motion");
    expect(engine).not.toContain("gsap");
    expect(engine).not.toContain("canvas-confetti");
    expect(engine).not.toContain("Math.random");
    expect(engine).not.toContain("Date.now");

    expect(engine).toContain("export const ScrollGoldenProgress");
    expect(engine).toContain("export const TiltCard3D");
    expect(engine).toContain("export const MotionEntrance");
    expect(engine).toContain("export function launchLuxuryCelebrationBurst");

    expect(engine).toContain("prefers-reduced-motion: reduce");
    expect(engine).toContain('data-testid="scroll-golden-progress"');
    expect(engine).toContain("scaleX(");
    expect(engine).toContain("2200");
    expect(engine).toContain("removeChild");
  });

  it("adds holographic foil pulse, bokeh shimmer, luxury glow sweep, and reduced-motion guards to globals.css", () => {
    const css = readWebFile("app/globals.css");

    expect(css).toContain("@keyframes foilBorderPulse");
    expect(css).toContain(".foil-border-pulse");
    expect(css).toContain("@keyframes bokehDriftShimmer");
    expect(css).toContain(".bokeh-drift-shimmer");
    expect(css).toContain("@keyframes luxuryGlowSweep");
    expect(css).toContain(".luxury-glow-sweep");
    expect(css).toContain("@keyframes ambientMoteFloat");
    expect(css).toContain(".ambient-mote-float");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("upgrades HeroBackgroundLayers to hero_ballroom_crimson_v5.jpg with LTR mirroring and deterministic golden motes", () => {
    const heroBg = readWebFile("components/home/HeroBackgroundLayers.tsx");

    expect(heroBg).toContain("/images/homepage/hero_ballroom_crimson_v5.jpg");
    expect(heroBg).toContain('isRtl ? "" : "scale-x-[-1]"');
    expect(heroBg).toContain("HERO_GOLDEN_MOTES");
    expect(heroBg).toContain('data-testid="hero-golden-motes"');
    expect(heroBg).toContain("usePrefersReducedMotion");
    expect(heroBg).not.toContain("Math.random");
    expect(heroBg).not.toContain("Date.now");

    const v5HeroPath = path.join(HOMEPAGE_PUBLIC_DIR, "hero_ballroom_crimson_v5.jpg");
    expect(fs.existsSync(v5HeroPath)).toBe(true);
    expect(fs.statSync(v5HeroPath).size).toBeGreaterThan(50000);
  });

  it("adds shimmer sweep and Business Circle quick pill to HeroContent while preserving approved copy", () => {
    const heroContent = readWebFile("components/home/HeroContent.tsx");

    expect(heroContent).toContain("من أول دعوة");
    expect(heroContent).toContain("إلى تجربة استثنائية");
    expect(heroContent).toContain('data-testid="hero-live-wedding-cta"');
    expect(heroContent).toContain('data-testid="hero-design-free-cta"');
    expect(heroContent).toContain("luxury-glow-sweep");
    expect(heroContent).toContain('href="/business-circle"');
    expect(heroContent).toContain('data-testid="hero-business-circle-pill"');
    expect(heroContent).toContain("جديد: دائرة الأعمال والشركات ✦");
  });

  it("wraps all 4 Warm Ivory FeaturedEventCards in TiltCard3D and uses card_anime_eid_v4.jpg", () => {
    const cards = readWebFile("components/home/FeaturedEventCards.tsx");

    expect(cards).toContain("bg-[#F7F3EB]");
    expect(cards).toContain("<TiltCard3D");
    expect(cards).toContain("card_weddings_v3.jpg");
    expect(cards).toContain("card_conferences_v3.jpg");
    expect(cards).toContain("/images/homepage/card_anime_eid_v4.jpg");
    expect(cards).toContain("card_graduations_v2.jpg");
    expect(cards).toContain("priority");
    expect(cards).not.toContain("Math.random");

    const v4EidPath = path.join(HOMEPAGE_PUBLIC_DIR, "card_anime_eid_v4.jpg");
    expect(fs.existsSync(v4EidPath)).toBe(true);
    expect(fs.statSync(v4EidPath).size).toBeGreaterThan(50000);
  });

  it("mounts ScrollGoldenProgress and the 4-pillar Business Circle Showcase before Pricing/Steps on homepage", () => {
    const home = readWebFile("app/page.tsx");

    expect(home).toContain("<ScrollGoldenProgress />");
    expect(home).toContain('data-testid="home-business-circle-section"');
    expect(home).toContain('data-testid="home-business-circle-cta"');
    expect(home).toContain('href="/business-circle"');

    expect(home).toContain("VIP Corporate Accounts & Tables");
    expect(home).toContain("AI Brand Kit Auto-Apply");
    expect(home).toContain("Monthly/Annual Subscriptions");
    expect(home).toContain("Smart Networking Cards");

    const businessIdx = home.indexOf('data-testid="home-business-circle-section"');
    const featuresIdx = home.indexOf('id="features"');
    expect(businessIdx).toBeGreaterThan(-1);
    expect(featuresIdx).toBeGreaterThan(businessIdx);
  });
});
