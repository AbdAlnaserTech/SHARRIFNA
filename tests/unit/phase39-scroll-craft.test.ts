import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { MonthlyWeddingCalendar } from "../../apps/web/src/components/invitation/MonthlyWeddingCalendar";
import { ScratchDateReveal } from "../../apps/web/src/components/invitation/ScratchDateReveal";
import { GuestbookWishesWall } from "../../apps/web/src/components/invitation/GuestbookWishesWall";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 39 (Scroll Craft): Bidirectional Choreography, Scratch Celebration, Wishes Glow & Surface Polish", () => {
  it("upgrades ScrollRevealSection with bidirectional scroll choreography, gold-hairline glow, reduced-motion & deterministic SSR", () => {
    const file = readWebFile("components/invitation/ScrollRevealSection.tsx");

    expect(file).toContain("bidirectional = true");
    expect(file).toContain("accentGlow = true");
    expect(file).toContain('data-reveal-state={isVisible ? "visible" : "hidden"}');
    expect(file).toContain('data-scroll-direction={enterFrom === "top" ? "up" : "down"}');
    expect(file).toContain("-translate-y-6");
    expect(file).toContain("translate-y-6");
    expect(file).toContain("prefers-reduced-motion: reduce");
    expect(file).toContain("useState(false)");

    // Deterministic SSR: no Math.random / Date.now in file
    expect(file).not.toContain("Math.random");
    expect(file).not.toContain("Date.now");
  });

  it("upgrades ScratchDateReveal with instant golden confetti & rose petal celebration burst on scratch or click with zero layout shift", () => {
    const file = readWebFile("components/invitation/ScratchDateReveal.tsx");

    expect(file).toContain('data-testid="scratch-date-reveal"');
    expect(file).toContain('data-testid="scratch-celebration-burst"');
    expect(file).toContain('data-testid="scratch-reveal-all-btn"');
    expect(file).toContain('data-testid="scratch-date-confirmed-message"');
    expect(file).toContain("CELEBRATION_BURST_PARTICLES");
    expect(file).toContain("scratch-celebration-ring");
    expect(file).toContain("scratch-burst-particle");
    expect(file).toContain("getUTCDate");
    expect(file).toContain("getUTCMonth");
    expect(file).toContain("getUTCFullYear");
    expect(file).toContain("prefers-reduced-motion: reduce");
    expect(file).toContain("#FAF6EE");
    expect(file).toContain("#16120F");
    expect(file).not.toContain("Math.random");
    expect(file).not.toContain("Date.now");

    // Verify SSR markup renders identically twice (deterministic hydration)
    const ssrIvoryA = renderToStaticMarkup(
      React.createElement(ScratchDateReveal, {
        eventDate: "2026-12-25T20:00:00Z",
        locale: "ar",
        variant: "ivory",
      })
    );
    const ssrIvoryB = renderToStaticMarkup(
      React.createElement(ScratchDateReveal, {
        eventDate: "2026-12-25T20:00:00Z",
        locale: "ar",
        variant: "ivory",
      })
    );
    expect(ssrIvoryA).toBe(ssrIvoryB);
    expect(ssrIvoryA).toContain('data-testid="scratch-date-reveal"');
    expect(ssrIvoryA).toContain("tabular-nums");
    expect(ssrIvoryA).toContain("25");
    expect(ssrIvoryA).toContain("12");
    expect(ssrIvoryA).toContain("2026");

    const ssrDark = renderToStaticMarkup(
      React.createElement(ScratchDateReveal, {
        eventDate: "2027-05-18T19:00:00Z",
        locale: "en",
        variant: "dark",
      })
    );
    expect(ssrDark).toContain("18");
    expect(ssrDark).toContain("05");
    expect(ssrDark).toContain("2027");
    expect(ssrDark).toContain("Reveal date instantly");
  });

  it("upgrades GuestbookWishesWall with floating blessing glow, Amiri calligraphic dividers, tabular-nums, Ivory (#FAF6EE) & Dark (#16120F)", () => {
    const file = readWebFile("components/invitation/GuestbookWishesWall.tsx");

    expect(file).toContain('data-testid="guestbook-wishes-wall"');
    expect(file).toContain('data-testid="guestbook-blessing-glow"');
    expect(file).toContain("GUESTBOOK_WISH");
    expect(file).toContain("/feedback");
    expect(file).toContain("font-amiri");
    expect(file).toContain("tabular-nums");
    expect(file).toContain("#FAF6EE");
    expect(file).toContain("#16120F");
    expect(file).toContain("overflow-hidden");
    expect(file).toContain("prefers-reduced-motion: reduce");
    expect(file).not.toContain("Math.random");

    const ssrIvory = renderToStaticMarkup(
      React.createElement(GuestbookWishesWall, {
        slug: "invailix-royal-wedding",
        locale: "ar",
        variant: "ivory",
      })
    );
    expect(ssrIvory).toContain('data-testid="guestbook-wishes-wall"');
    expect(ssrIvory).toContain("bg-[#FAF6EE]");
    expect(ssrIvory).toContain("font-amiri");

    const ssrDark = renderToStaticMarkup(
      React.createElement(GuestbookWishesWall, {
        slug: "invailix-royal-wedding",
        locale: "en",
        variant: "dark",
      })
    );
    expect(ssrDark).toContain("bg-[#16120F]");
    expect(ssrDark).toContain("Send Warm Wish");
  });

  it("upgrades MonthlyWeddingCalendar with UTC-safe grid, Amiri calligraphic header, tabular-nums & Ivory/Dark luxury parity", () => {
    const file = readWebFile("components/invitation/MonthlyWeddingCalendar.tsx");

    expect(file).toContain('data-testid="monthly-wedding-calendar"');
    expect(file).toContain("ARABIC_WEEKDAYS");
    expect(file).toContain("font-amiri");
    expect(file).toContain("tabular-nums");
    expect(file).toContain("#FAF6EE");
    expect(file).toContain("#16120F");
    expect(file).toContain("getUTCFullYear");
    expect(file).toContain("getUTCMonth");
    expect(file).toContain("getUTCDate");
    expect(file).toContain("motion-safe:animate-pulse");
    expect(file).not.toContain("Math.random");

    const ssrCalAr = renderToStaticMarkup(
      React.createElement(MonthlyWeddingCalendar, {
        eventDate: "2026-11-28T20:00:00Z",
        locale: "ar",
        variant: "ivory",
      })
    );
    expect(ssrCalAr).toContain('data-testid="monthly-wedding-calendar"');
    expect(ssrCalAr).toContain("نوفمبر 2026");
    expect(ssrCalAr).toContain("يوم الزفاف 28");

    const ssrCalEn = renderToStaticMarkup(
      React.createElement(MonthlyWeddingCalendar, {
        eventDate: "2027-05-18T18:00:00Z",
        locale: "en",
        variant: "dark",
      })
    );
    expect(ssrCalEn).toContain("May 2027");
    expect(ssrCalEn).toContain("Wedding day 18");
  });

  it("upgrades InvitationRenderer with Amiri calligraphic dividers, Ivory (#FAF6EE) & Dark (#16120F) surfaces, UTC-safe dates & 0px overflow guards", () => {
    const file = readWebFile("components/InvitationRenderer.tsx");

    expect(file).toContain('data-testid="invitation-renderer"');
    expect(file).toContain('data-testid="calligraphic-section-divider"');
    expect(file).toContain("CalligraphicSectionDivider");
    expect(file).toContain("font-amiri");
    expect(file).toContain("tabular-nums");
    expect(file).toContain("#FAF6EE");
    expect(file).toContain("#16120F");
    expect(file).toContain('timeZone: "UTC"');
    expect(file).toContain("overflow-x-hidden");
    expect(file).toContain("bidirectional={scrollEnabled}");
    expect(file).toContain("accentGlow={scrollEnabled}");
    expect(file).toContain("MonthlyWeddingCalendar");
    expect(file).toContain("VenueRouteMapCard");
    expect(file).toContain("ScratchDateReveal");
    expect(file).toContain("RoyalMomentsAlbum");
    expect(file).toContain("IslamicBlessingsBanner");

    // Preserve all existing action callback hooks
    expect(file).toContain("onRsvpClick");
    expect(file).toContain("onDeclineClick");
    expect(file).toContain("onRegisterClick");
    expect(file).toContain("onBuyTicketsClick");

    // Ensure no Math.random or Date.now in JSX markup
    const fnStart = file.indexOf("export function InvitationRenderer");
    expect(fnStart).toBeGreaterThan(-1);
    const jsxStart = file.indexOf("return (", fnStart);
    expect(jsxStart).toBeGreaterThan(-1);
    const jsxMarkup = file.slice(jsxStart);
    expect(file).not.toContain("Math.random");
    expect(jsxMarkup).not.toContain("Date.now");
  });
});
