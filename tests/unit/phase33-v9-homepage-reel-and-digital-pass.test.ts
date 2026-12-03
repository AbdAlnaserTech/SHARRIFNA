import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { validateEnvironmentConfig } from "@sharrifna/shared";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

describe("Phase 33: Homepage Video Reel Preview Modal, Guest Digital Pass Export & Production Config", () => {
  it("adds animated Card/Reel toggle & VideoReelGenerator inside homepage TemplatePreviewModal", () => {
    const modalSource = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/TemplatePreviewModal.tsx"),
      "utf8"
    );

    expect(modalSource).toContain("VideoReelGenerator");
    expect(modalSource).toContain("CATEGORY_TO_MOOD");
    expect(modalSource).toContain('useState<"card" | "reel">("card")');
    expect(modalSource).toContain('data-testid="home-preview-tab-card"');
    expect(modalSource).toContain('data-testid="home-preview-tab-reel"');
    expect(modalSource).toContain("viewMode === \"reel\"");
  });

  it("provides downloadable PNG gate pass, .ics calendar export, Google Maps directions & print action for confirmed guests", () => {
    const guestPageSource = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );

    expect(guestPageSource).toContain("handleDownloadAdmissionPass");
    expect(guestPageSource).toContain("handleDownloadCalendarIcs");
    expect(guestPageSource).toContain('data-testid="guest-digital-admission-pass"');
    expect(guestPageSource).toContain('data-testid="download-admission-pass-btn"');
    expect(guestPageSource).toContain('data-testid="add-to-calendar-btn"');
    expect(guestPageSource).toContain("invailix-pass-");
    expect(guestPageSource).toContain("BEGIN:VCALENDAR");
    expect(guestPageSource).toContain("https://www.google.com/maps/search/?api=1&query=");
  });

  it("validates public production APP_ENV cleanly with valid DB and strong AUTH_SECRET", () => {
    const result = validateEnvironmentConfig({
      NODE_ENV: "production",
      APP_ENV: "production",
      NEXT_PUBLIC_ENVIRONMENT: "production",
      DATABASE_URL: "postgresql://user:pass@db.example.com:5432/invailix",
      AUTH_SECRET: "strong-production-secret-minimum-32-characters-long",
      NEXT_PUBLIC_APP_URL: "https://invailix.vercel.app",
    });

    expect(result.isValid).toBe(true);
    expect(result.infrastructureValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});
