import { describe, it, expect } from "vitest";
import {
  createSuccessResponse,
  createErrorResponse,
  getDirectionForLocale,
  BRAND_AR,
  BRAND_EN,
  HERO_TITLE_AR,
  HERO_DESC_AR,
  HERO_CTA_PRIMARY_AR,
  HERO_CTA_SECONDARY_AR,
  TEMPLATES_SECTION_TITLE_AR,
} from "@sharrifna/shared";

describe("API Contracts & Localization Conventions", () => {
  it("generates standardized success envelopes with metadata", () => {
    const data = { user: { id: "usr_123", email: "test@example.com" } };
    const response = createSuccessResponse(data, "req_custom_999");

    expect(response.success).toBe(true);
    expect(response.data).toEqual(data);
    expect(response.meta.requestId).toBe("req_custom_999");
    expect(response.meta.timestamp).toBeDefined();
  });

  it("generates standardized error envelopes with error codes", () => {
    const errorResponse = createErrorResponse(
      "ALREADY_CHECKED_IN",
      "Ticket has already been scanned",
      [{ field: "qrToken", issue: "Token recorded at Gate 1 at 10:14 AM" }]
    );

    expect(errorResponse.success).toBe(false);
    expect(errorResponse.error.code).toBe("ALREADY_CHECKED_IN");
    expect(errorResponse.error.details).toHaveLength(1);
    expect(errorResponse.error.details?.[0]?.field).toBe("qrToken");
  });

  it("maps locales to exact layout directions", () => {
    expect(getDirectionForLocale("ar")).toBe("rtl");
    expect(getDirectionForLocale("en")).toBe("ltr");
  });

  it("preserves brand and official hero Arabic copy exactly", () => {
    expect(BRAND_AR).toBe("شَرِّفنا");
    expect(BRAND_EN).toBe("SHARRIFNA");
    expect(HERO_TITLE_AR).toBe("من أول دعوة إلى آخر ضيف");
    expect(HERO_DESC_AR).toBe("صمّم دعوات استثنائية بالذكاء الاصطناعي، وأدر تجربة مناسبتك وضيوفك بكل سهولة.");
    expect(HERO_CTA_PRIMARY_AR).toBe("ابدأ التصميم الآن");
    expect(HERO_CTA_SECONDARY_AR).toBe("مشاهدة العرض التوضيحي");
    expect(TEMPLATES_SECTION_TITLE_AR).toBe("دعوات استثنائية لتجارب لا تُنسى");
  });
});
