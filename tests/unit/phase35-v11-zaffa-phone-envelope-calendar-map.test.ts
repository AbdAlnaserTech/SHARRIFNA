import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { resolveWeddingTheme, GALLERY_WEDDING_THEMES } from "@sharrifna/shared";

describe("Phase 35 V11: Interactive Phone Envelope Showcase, Monthly Calendar & Route Map", () => {
  it("provides a localized MonthlyWeddingCalendar component with weekday columns and heart marker", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/MonthlyWeddingCalendar.tsx"),
      "utf8"
    );
    expect(file).toContain("monthly-wedding-calendar");
    expect(file).toContain("ARABIC_WEEKDAYS");
    expect(file).toContain("Heart");
    expect(file).toContain('variant = "ivory"');
  });

  it("provides a localized VenueRouteMapCard with Google Maps navigation action", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/VenueRouteMapCard.tsx"),
      "utf8"
    );
    expect(file).toContain("venue-route-map-card");
    expect(file).toContain("maps.google.com/?q=");
    expect(file).toContain("افتحوا في خرائط Google");
    expect(file).toContain("الطريق إلينا");
  });

  it("renders the 3D silk/wax envelope showcase inside smartphone frame with Ivory/Night switcher", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/invitation/RoyalPhoneEnvelopeShowcase.tsx"),
      "utf8"
    );
    expect(file).toContain("royal-phone-showcase");
    expect(file).toContain("phone-sealed-envelope");
    expect(file).toContain("phone-opened-invitation");
    expect(file).toContain("paper-mode-ivory-btn");
    expect(file).toContain("paper-mode-dark-btn");
    expect(file).toContain("MonthlyWeddingCalendar");
    expect(file).toContain("VenueRouteMapCard");
    expect(file).toContain("حتى يومنا الكبير");
  });

  it("wires RoyalPhoneEnvelopeShowcase, dynamic theme resolution, and related showcase into /templates/[slug]", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/app/templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(file).toContain("RoyalPhoneEnvelopeShowcase");
    expect(file).toContain("related-themes-strip");
    expect(file).toContain("كيف تعمل دعوتك الرقمية في ٣ خطوات");
    expect(GALLERY_WEDDING_THEMES.length).toBeGreaterThanOrEqual(8);
    expect(resolveWeddingTheme("ward").slug).toBe("ward-rose");
  });

  it("wires MonthlyWeddingCalendar and VenueRouteMapCard directly into real guest invitations (/e/[slug])", () => {
    const file = fs.readFileSync(
      path.resolve("apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(file).toContain("MonthlyWeddingCalendar");
    expect(file).toContain("VenueRouteMapCard");
  });
});
