import { beforeEach, describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import {
  BUSINESS_CIRCLE_PLANS,
  DEFAULT_BUSINESS_CIRCLE_BRAND_KIT,
  DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS,
  DEFAULT_NETWORKING_CARDS,
  computeNetworkingMatches,
  getBusinessCirclePlan,
  getBusinessCirclePlanPriceSar,
  resetBusinessCircleStore,
  type NetworkingCardProfile,
} from "@sharrifna/shared";
import {
  GET as getBusinessCircle,
  PATCH as patchBusinessCircle,
} from "../../apps/web/src/app/api/v1/business-circle/route";
import {
  GET as getNetworking,
  POST as postNetworking,
} from "../../apps/web/src/app/api/v1/business-circle/networking/route";

describe("Phase 41: Business Circle Backend & Architecture", () => {
  beforeEach(() => {
    resetBusinessCircleStore();
  });

  it("defines 3 recurring B2B corporate plans with monthly/annual pricing and entitlements", () => {
    expect(BUSINESS_CIRCLE_PLANS).toHaveLength(3);

    const starter = getBusinessCirclePlan("CIRCLE_STARTER");
    const growth = getBusinessCirclePlan("CIRCLE_GROWTH");
    const enterprise = getBusinessCirclePlan("CIRCLE_ENTERPRISE");

    expect(starter.monthlyPriceSar).toBe(799);
    expect(starter.annualPriceSar).toBe(7990);
    expect(starter.pricingMode).toBe("FIXED");
    expect(starter.annualSavingsPercent).toBe(17);

    expect(growth.monthlyPriceSar).toBe(1699);
    expect(growth.annualPriceSar).toBe(16990);
    expect(growth.pricingMode).toBe("FIXED");
    expect(growth.annualSavingsPercent).toBe(17);

    expect(enterprise.pricingMode).toBe("CUSTOM_QUOTE");
    expect(enterprise.annualStartingFrom).toBe(true);
    expect(enterprise.annualPriceSar).toBe(34990);

    expect(getBusinessCirclePlanPriceSar("CIRCLE_GROWTH", "MONTHLY")).toBe(1699);
    expect(getBusinessCirclePlanPriceSar("CIRCLE_GROWTH", "ANNUAL")).toBe(16990);

    for (const plan of BUSINESS_CIRCLE_PLANS) {
      expect(plan.entitlements.maxEvents).toBeGreaterThan(0);
      expect(plan.entitlements.maxVipSeats).toBeGreaterThan(0);
      expect(plan.entitlements.aiCreditsMonthly).toBeGreaterThan(0);
      expect(plan.entitlements.maxNetworkingCards).toBeGreaterThan(0);
      expect(typeof plan.entitlements.autoBrandKit).toBe("boolean");
      expect(typeof plan.entitlements.smartMatchmaker).toBe("boolean");
    }

    expect(enterprise.entitlements.maxEvents).toBeGreaterThan(
      growth.entitlements.maxEvents
    );
    expect(growth.entitlements.maxVipSeats).toBeGreaterThan(
      starter.entitlements.maxVipSeats
    );
  });

  it("uses neutral Saudi executive names and zero royal surnames across defaults", () => {
    expect(DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.organizationName).toBe(
      "مجموعة المدار للتقنية"
    );
    expect(DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.primaryColor).toMatch(/^#/);
    expect(DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.secondaryColor).toMatch(/^#/);
    expect(DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.accentColor).toMatch(/^#/);
    expect(DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.typography).toBeTruthy();

    const names = DEFAULT_NETWORKING_CARDS.map((c) => c.fullName);
    expect(names).toContain("طارق الفهد");
    expect(names).toContain("سارة المنصور");

    const source = fs.readFileSync(
      path.resolve(process.cwd(), "packages/shared/src/business-circle.ts"),
      "utf-8"
    );
    expect(source).not.toMatch(/آل سعود|Al-Saud|Al Saud|الأمير|سمو/);

    expect(DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS).toHaveLength(3);
    const eventTypes = DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS.map((e) => e.eventType);
    expect(eventTypes).toContain("CONFERENCE");
    expect(eventTypes).toContain("EXECUTIVE_SUMMIT");
    expect(eventTypes).toContain("GALA_DINNER");
    for (const evt of DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS) {
      expect(evt.vipTablesCount).toBeGreaterThan(0);
      expect(evt.qrGatesCount).toBeGreaterThan(0);
      expect(evt.multiGateQrEnabled).toBe(true);
    }
  });

  it("deterministically computes Smart Matchmaker rankings from shared interests & roles", () => {
    const sampleCards: NetworkingCardProfile[] = [
      {
        id: "c1",
        fullName: "طارق الفهد",
        jobTitle: "الرئيس التنفيذي للاستراتيجية",
        companyName: "مجموعة المدار للتقنية",
        email: "t@almadar.sa",
        phone: "+966500000001",
        interests: ["AI", "FinTech", "Cloud"],
        cardTheme: "OBSIDIAN_GOLD",
        qrPayload: "INVAILIX-B2B-CARD:c1:0001",
        verifiedExecutive: true,
        createdAt: "2027-01-01T00:00:00.000Z",
      },
      {
        id: "c2",
        fullName: "سارة المنصور",
        jobTitle: "نائبة الرئيس للاستثمار والشراكات",
        companyName: "شركة روافد",
        email: "s@rawafid.sa",
        phone: "+966500000002",
        interests: ["AI", "FinTech", "ESG"],
        cardTheme: "ROYAL_BRONZE",
        qrPayload: "INVAILIX-B2B-CARD:c2:0002",
        verifiedExecutive: true,
        createdAt: "2027-01-01T00:00:00.000Z",
      },
      {
        id: "c3",
        fullName: "فهد السبيعي",
        jobTitle: "مستشار الاستراتيجية",
        companyName: "مجموعة المدار للتقنية",
        email: "f@almadar.sa",
        phone: "+966500000003",
        interests: ["Logistics"],
        cardTheme: "PEARL_EXECUTIVE",
        qrPayload: "INVAILIX-B2B-CARD:c3:0003",
        verifiedExecutive: true,
        createdAt: "2027-01-01T00:00:00.000Z",
      },
    ];

    const matchesFirstRun = computeNetworkingMatches(sampleCards, "c1");
    const matchesSecondRun = computeNetworkingMatches(sampleCards, "c1");

    expect(matchesFirstRun).toEqual(matchesSecondRun);
    expect(matchesFirstRun).toHaveLength(2);
    expect(matchesFirstRun[0]?.peerCardId).toBe("c2");
    expect(matchesFirstRun[0]?.sharedInterests).toEqual(["AI", "FinTech"]);
    expect(matchesFirstRun[0]?.complementaryRoles).toBe(true);
    expect(matchesFirstRun[0]?.matchScore).toBeGreaterThan(
      matchesFirstRun[1]?.matchScore ?? 0
    );
    expect(matchesFirstRun[0]?.reasonAr).toBeTruthy();
    expect(matchesFirstRun[0]?.reasonEn).toBeTruthy();
    expect(computeNetworkingMatches([sampleCards[0]!], "c1")).toEqual([]);
  });

  it("handles GET and PATCH /api/v1/business-circle cleanly with resilient store", async () => {
    const getRes = await getBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle")
    );
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.success).toBe(true);
    expect(getJson.data.organizationName).toBe("مجموعة المدار للتقنية");
    expect(getJson.data.planTier).toBe("CIRCLE_GROWTH");
    expect(getJson.data.billingCycle).toBe("MONTHLY");
    expect(getJson.data.plans).toHaveLength(3);
    expect(getJson.data.vipEvents).toHaveLength(3);
    expect(getJson.data.networkingCards.length).toBeGreaterThanOrEqual(4);

    // Invalid hex color -> 400
    const badPatchRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_BRAND_KIT",
          brandKit: { primaryColor: "not-a-hex" },
        }),
      })
    );
    expect(badPatchRes.status).toBe(400);

    // Valid UPDATE_BRAND_KIT
    const brandPatchRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_BRAND_KIT",
          brandKit: {
            organizationName: "شركة أفق القابضة",
            primaryColor: "#D4AF37",
            taglineEn: "Executive Hospitality Redefined",
          },
        }),
      })
    );
    expect(brandPatchRes.status).toBe(200);
    const brandJson = await brandPatchRes.json();
    expect(brandJson.success).toBe(true);
    expect(brandJson.data.organizationName).toBe("شركة أفق القابضة");
    expect(brandJson.data.brandKit.primaryColor).toBe("#D4AF37");

    // SWITCH_SUBSCRIPTION to STARTER ANNUAL (7,990 SAR, ~17% saved)
    const subPatchRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SWITCH_SUBSCRIPTION",
          planCode: "CIRCLE_STARTER",
          billingCycle: "ANNUAL",
        }),
      })
    );
    expect(subPatchRes.status).toBe(200);
    const subJson = await subPatchRes.json();
    expect(subJson.data.planTier).toBe("CIRCLE_STARTER");
    expect(subJson.data.billingCycle).toBe("ANNUAL");
    expect(subJson.data.subscription.priceSar).toBe(7990);
    expect(subJson.data.usage.eventsLimit).toBe(5);
    expect(subJson.data.usage.aiCreditsBalance).toBe(120);

    // Self-serve SWITCH_SUBSCRIPTION to ENTERPRISE must require Custom Quote (400)
    const entBlockedRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SWITCH_SUBSCRIPTION",
          planCode: "CIRCLE_ENTERPRISE",
          billingCycle: "ANNUAL",
        }),
      })
    );
    expect(entBlockedRes.status).toBe(400);

    // CREATE_VIP_EVENT
    const evtPatchRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_VIP_EVENT",
          vipEvent: {
            titleAr: "ملتقى الاستثمار التقني ٢٠٢٧",
            titleEn: "Tech Investment Forum 2027",
            eventType: "EXECUTIVE_SUMMIT",
            venueName: "برج الفيصلية — قاعة كبار الشخصيات",
            eventDate: "2027-05-12",
            vipSeatsTotal: 200,
            vipTablesCount: 20,
            qrGatesCount: 4,
            multiGateQrEnabled: true,
          },
        }),
      })
    );
    expect(evtPatchRes.status).toBe(200);
    const evtJson = await evtPatchRes.json();
    expect(evtJson.data.vipEvents).toHaveLength(4);
    expect(evtJson.data.usage.eventsUsed).toBe(4);
    expect(evtJson.data.vipEvents[0].titleAr).toBe("ملتقى الاستثمار التقني ٢٠٢٧");
  });

  it("handles GET and POST /api/v1/business-circle/networking with QR payload & matches", async () => {
    const getRes = await getNetworking(
      new Request("http://localhost:3000/api/v1/business-circle/networking")
    );
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.success).toBe(true);
    expect(getJson.data.networkingCards.length).toBeGreaterThanOrEqual(4);
    expect(getJson.data.matches.length).toBeGreaterThanOrEqual(3);

    // Validation failure on invalid email
    const badPostRes = await postNetworking(
      new Request("http://localhost:3000/api/v1/business-circle/networking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "ريم العلي",
          jobTitle: "مديرة الابتكار",
          companyName: "مجموعة نجد الرقمية",
          email: "invalid-email",
          phone: "+966501234567",
          interests: ["الذكاء الاصطناعي"],
        }),
      })
    );
    expect(badPostRes.status).toBe(400);

    // Valid card creation -> 201
    const okPostRes = await postNetworking(
      new Request("http://localhost:3000/api/v1/business-circle/networking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "ريم العلي",
          jobTitle: "مديرة الشراكات والاستثمار",
          companyName: "مجموعة نجد الرقمية",
          email: "reem.alali@najd-digital.sa",
          phone: "+966501234567",
          interests: ["الذكاء الاصطناعي", "التقنية المالية", "القمم التنفيذية"],
          cardTheme: "OBSIDIAN_GOLD",
        }),
      })
    );
    expect(okPostRes.status).toBe(201);
    const okJson = await okPostRes.json();
    expect(okJson.success).toBe(true);
    expect(okJson.data.card.fullName).toBe("ريم العلي");
    expect(okJson.data.card.qrPayload).toMatch(/^INVAILIX-B2B-CARD:/);
    expect(okJson.data.networkingCards.length).toBe(
      DEFAULT_NETWORKING_CARDS.length + 1
    );
    expect(okJson.data.matches.length).toBe(DEFAULT_NETWORKING_CARDS.length);
    expect(okJson.data.matches[0]?.matchScore).toBeGreaterThanOrEqual(70);
  });
});
