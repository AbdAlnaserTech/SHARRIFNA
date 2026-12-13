import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 41 (Business Circle UI & Navigation): /business-circle Flagship Suite, Navigation & Footer", () => {
  it("creates /business-circle page with Navigation, Footer, useDirection RTL/LTR, WCAG #ABA49D contrast, 0px overflow & deterministic SSR", () => {
    const circlePage = readWebFile("app/business-circle/page.tsx");

    expect(circlePage).toContain('import { Navigation } from "@/components/Navigation"');
    expect(circlePage).toContain('import { Footer } from "@/components/Footer"');
    expect(circlePage).toContain('import { useDirection } from "@/providers/DirectionProvider"');
    expect(circlePage).toContain("dir={direction}");
    expect(circlePage).toContain("overflow-x-hidden");
    expect(circlePage).toContain("#ABA49D");
    expect(circlePage).toContain("motion-reduce:");
    expect(circlePage).toContain("tabular-nums");

    // Deterministic SSR: zero Math.random or Date.now in page component
    expect(circlePage).not.toContain("Math.random");
    expect(circlePage).not.toContain("Date.now");

    // Neutral names only
    expect(circlePage).not.toContain("آل سعود");
    expect(circlePage).not.toContain("Al-Saud");
    expect(circlePage).not.toContain("الحسون");
    expect(circlePage).not.toContain("Hassoun");

    // Shared HTTP JSON API contract endpoints
    expect(circlePage).toContain('"/api/v1/business-circle"');
    expect(circlePage).toContain('"/api/v1/business-circle/networking"');
    expect(circlePage).toContain("export default function BusinessCirclePage");
  });

  it("Tab 1 (accounts-vip): renders corporate header, 4 KPI tiles, live VIP events, /events/new?eventType=CONFERENCE CTA & CREATE_VIP_EVENT form", () => {
    const circlePage = readWebFile("app/business-circle/page.tsx");

    expect(circlePage).toContain('id: "accounts-vip"');
    expect(circlePage).toContain("حسابات الجهات وفعاليات VIP");
    expect(circlePage).toContain('data-testid={`circle-tab-${tab.id}`}');
    expect(circlePage).toContain('data-testid="circle-panel-accounts-vip"');

    // 4 KPI tiles
    expect(circlePage).toContain('data-testid={`kpi-tile-${tile.id}`}');
    expect(circlePage).toContain("Active Events");
    expect(circlePage).toContain("VIP Tables");
    expect(circlePage).toContain("Confirmed RSVPs");
    expect(circlePage).toContain("Multi-Gate QR");

    // Launch formal branded event CTA & inline CREATE_VIP_EVENT form
    expect(circlePage).toContain('href="/events/new?eventType=CONFERENCE"');
    expect(circlePage).toContain("إطلاق فعالية رسمية بهوية الجهة");
    expect(circlePage).toContain('action: "CREATE_VIP_EVENT"');
    expect(circlePage).toContain("normalizeVipEvents");
    expect(circlePage).toContain("titleAr:");
    expect(circlePage).toContain("vipSeatsTotal:");
    expect(circlePage).toContain("vipTablesCount:");
    expect(circlePage).toContain("qrGatesCount:");
    expect(circlePage).toContain('data-testid="vip-event-create-form"');
  });

  it("Tab 2 (ai-brand-kit): implements FileReader logo upload, URL input, color pickers, presets, live VIP mockup, localStorage sync & /#studio CTA", () => {
    const circlePage = readWebFile("app/business-circle/page.tsx");

    expect(circlePage).toContain('id: "ai-brand-kit"');
    expect(circlePage).toContain("AI Brand Kit الذكي");
    expect(circlePage).toContain('data-testid="circle-panel-ai-brand-kit"');

    // Logo upload & URL
    expect(circlePage).toContain("FileReader");
    expect(circlePage).toContain("readAsDataURL");
    expect(circlePage).toContain('data-testid="brand-kit-logo-url-input"');
    expect(circlePage).toContain('data-testid="brand-kit-logo-file-input"');

    // Primary / Secondary / Accent color pickers & luxury presets
    expect(circlePage).toContain('testId: "brand-kit-primary-color"');
    expect(circlePage).toContain('testId: "brand-kit-secondary-color"');
    expect(circlePage).toContain('testId: "brand-kit-accent-color"');
    expect(circlePage).toContain("LUXURY_BRAND_PRESETS");

    // Live mockup & persistence
    expect(circlePage).toContain('data-testid="brand-kit-live-mockup"');
    expect(circlePage).toContain('action: "UPDATE_BRAND_KIT"');
    expect(circlePage).toContain("invailix_active_brand_kit");
    expect(circlePage).toContain('href="/#studio"');
    expect(circlePage).toContain("تطبيق الهوية على الاستوديو الآن");
  });

  it("Tab 3 (subscriptions): implements Monthly/Annual 17% toggle, 3 B2B plans, usage progress bars & SWITCH_SUBSCRIPTION action", () => {
    const circlePage = readWebFile("app/business-circle/page.tsx");

    expect(circlePage).toContain('id: "subscriptions"');
    expect(circlePage).toContain('data-testid="circle-panel-subscriptions"');

    // Billing cycle toggle
    expect(circlePage).toContain('data-testid="subscription-billing-toggle"');
    expect(circlePage).toContain("سنوي — وفّر 17%");
    expect(circlePage).toContain('"MONTHLY"');
    expect(circlePage).toContain('"ANNUAL"');

    // 3 B2B Plans
    expect(circlePage).toContain("Circle Starter");
    expect(circlePage).toContain("Circle Growth");
    expect(circlePage).toContain("Circle Enterprise");
    expect(circlePage).toContain("entitlements?.maxEvents");
    expect(circlePage).toContain("تفعيل / ترقية الاشتراك");
    expect(circlePage).toContain('action: "SWITCH_SUBSCRIPTION"');
  });

  it("Tab 4 (smart-networking): implements 3D glassmorphic card, deterministic SVG QR, POST networking form & Smart Matchmaker compatibility panel", () => {
    const circlePage = readWebFile("app/business-circle/page.tsx");

    expect(circlePage).toContain('id: "smart-networking"');
    expect(circlePage).toContain('data-testid="circle-panel-smart-networking"');

    // 3D Card & deterministic SVG QR
    expect(circlePage).toContain('data-testid="networking-3d-card"');
    expect(circlePage).toContain('data-testid="networking-card-svg-qr"');
    expect(circlePage).toContain("generateDeterministicQrMatrix");
    expect(circlePage).toContain("preserve-3d");
    expect(circlePage).toContain("rotateY(180deg)");

    // Add card form + Smart Matchmaker
    expect(circlePage).toContain('data-testid="networking-card-create-form"');
    expect(circlePage).toContain('data-testid="smart-matchmaker-panel"');
    expect(circlePage).toContain("computeSmartMatches");
    expect(circlePage).toContain("jobTitle:");
    expect(circlePage).toContain("companyName:");
    expect(circlePage).toContain("peerCardId");
    expect(circlePage).toContain("matchScore");
    expect(circlePage).toContain("{match.compatibility}%");
    expect(circlePage).toContain("sharedInterests");
  });

  it("adds Business Circle (/business-circle) prominently to Navigation.tsx (desktop & mobile min-h-[44px]) and Footer.tsx while preserving existing links", () => {
    const nav = readWebFile("components/Navigation.tsx");
    const footer = readWebFile("components/Footer.tsx");

    // Navigation desktop + mobile drawer
    expect(nav).toContain('href: "/business-circle"');
    expect(nav).toContain('labelAr: "دائرة الأعمال"');
    expect(nav).toContain('labelEn: "Business Circle"');
    expect(nav).toContain("min-h-[44px]");
    expect(nav).toContain('data-testid={link.isVip ? "nav-business-circle-link" : undefined}');
    expect(nav).toContain('data-testid={link.isVip ? "mobile-nav-business-circle-link" : undefined}');

    // Existing nav links preserved
    for (const href of ["/", "/occasions", "/product", "/templates", "/pricing", "/contact"]) {
      expect(nav).toContain(`href: "${href}"`);
    }

    // Footer link
    expect(footer).toContain('href="/business-circle"');
    expect(footer).toContain('data-testid="footer-business-circle-link"');
    expect(footer).toContain("دائرة الأعمال");
    expect(footer).toContain("Business Circle");
  });
});
