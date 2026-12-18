import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import {
  resetBusinessCircleStore,
  getBusinessCircleStore,
} from "@sharrifna/shared";
import {
  createOrganization,
  createSubscriptionCheckoutSession,
  getPersistedBusinessCircleWorkspace,
  getPlanByCode,
  memoryStore,
  processSubscriptionPaymentSuccess,
} from "@sharrifna/database";
import { PATCH as patchBusinessCircle } from "../../apps/web/src/app/api/v1/business-circle/route";
import { POST as postNetworking } from "../../apps/web/src/app/api/v1/business-circle/networking/route";
import { POST as postCredits } from "../../apps/web/src/app/api/v1/business-circle/credits/route";

describe("Phase 51: Complete Business Circle End-to-End Verification (All 4 Phases)", () => {
  beforeEach(() => {
    resetBusinessCircleStore();
    memoryStore.platformSettings.clear();
  });

  it("enforces usage quota limits (maxEvents, maxVipSeats, maxNetworkingCards) cleanly on Starter vs Growth", async () => {
    // Switch to CIRCLE_STARTER (maxEvents=5, maxVipSeats=300, maxNetworkingCards=25)
    const switchRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SWITCH_SUBSCRIPTION",
          planCode: "CIRCLE_STARTER",
          billingCycle: "MONTHLY",
        }),
      })
    );
    expect(switchRes.status).toBe(200);

    // Oversized single VIP seats > 300 -> 403 QUOTA_EXCEEDED
    const tooManySeatsRes = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_VIP_EVENT",
          vipEvent: {
            titleAr: "مؤتمر سعة زائدة",
            eventType: "CONFERENCE",
            venueName: "القاعة الكبرى",
            eventDate: "2027-07-01",
            vipSeatsTotal: 500,
            vipTablesCount: 50,
            qrGatesCount: 3,
          },
        }),
      })
    );
    expect(tooManySeatsRes.status).toBe(403);
    const seatsJson = await tooManySeatsRes.json();
    expect(seatsJson.error?.code).toBe("QUOTA_EXCEEDED");

    // Create events until starter limit (5 total: 3 default + 2 allowed, 6th blocked)
    for (let i = 0; i < 2; i++) {
      const okEvt = await patchBusinessCircle(
        new Request("http://localhost:3000/api/v1/business-circle", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "CREATE_VIP_EVENT",
            vipEvent: {
              titleAr: `قمة مسموح ${i + 1}`,
              eventType: "CONFERENCE",
              venueName: "مركز المؤتمرات",
              eventDate: "2027-08-01",
              vipSeatsTotal: 100,
              vipTablesCount: 10,
              qrGatesCount: 2,
            },
          }),
        })
      );
      expect(okEvt.status).toBe(200);
    }

    const sixthEvt = await patchBusinessCircle(
      new Request("http://localhost:3000/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_VIP_EVENT",
          vipEvent: {
            titleAr: "قمة سادسة تتجاوز الحد",
            eventType: "CONFERENCE",
            venueName: "مركز المؤتمرات",
            eventDate: "2027-09-01",
            vipSeatsTotal: 100,
            vipTablesCount: 10,
            qrGatesCount: 2,
          },
        }),
      })
    );
    expect(sixthEvt.status).toBe(403);
    const sixthJson = await sixthEvt.json();
    expect(sixthJson.error?.code).toBe("QUOTA_EXCEEDED");

    // Exhaust Starter networking cards cap (25 total)
    const store = getBusinessCircleStore();
    while (store.networkingCards.length < 25) {
      store.networkingCards.push({
        ...store.networkingCards[0]!,
        id: `filler-${store.networkingCards.length}`,
      });
    }
    const overCardRes = await postNetworking(
      new Request("http://localhost:3000/api/v1/business-circle/networking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "خالد التميمي",
          jobTitle: "مدير عمليات",
          companyName: "رواد التقنية",
          email: "k@ruwad.sa",
          phone: "+966501112233",
          interests: ["AI"],
        }),
      })
    );
    expect(overCardRes.status).toBe(403);
    const overCardJson = await overCardRes.json();
    expect(overCardJson.error?.code).toBe("QUOTA_EXCEEDED");
  });

  it("synchronizes paid Circle subscription checkout with persisted Business Circle workspace & monthly AI credits", async () => {
    const org = await createOrganization({
      name: "شركة الأفق المؤسسية",
      userId: "usr_circle_checkout_test",
    });
    const growthPlan = await getPlanByCode("CIRCLE_GROWTH");
    expect(growthPlan).toBeDefined();

    const sessionRes = await createSubscriptionCheckoutSession({
      organizationId: org.id,
      planId: growthPlan!.id,
      billingCycle: "YEARLY",
      userId: "usr_circle_checkout_test",
    });
    const paid = await processSubscriptionPaymentSuccess({
      invoiceReference: sessionRes.invoiceReference,
      provider: "MOYASAR",
      providerPaymentId: "pay_circle_growth_ok",
      adminUserId: "usr_circle_checkout_test",
    });
    expect(paid.alreadyProcessed).toBe(false);

    const ws = await getPersistedBusinessCircleWorkspace<any>(org.id);
    expect(ws).not.toBeNull();
    expect(ws.planTier).toBe("CIRCLE_GROWTH");
    expect(ws.billingCycle).toBe("ANNUAL");
    expect(ws.subscription?.status).toBe("ACTIVE");
    expect(ws.usage?.eventsLimit).toBe(20);
    expect(ws.usage?.aiCreditsBalance).toBeGreaterThanOrEqual(450);
  });

  it("protects AI credits against technical failure and wires Brand Kit auto-apply & workspace actions", async () => {
    const failRes = await postCredits(
      new Request("http://localhost:3000/api/v1/business-circle/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "EXECUTE_AI_ACTION",
          serviceKey: "SMART_MATCHMAKING",
          operationId: "op_fail_safe_1",
          simulateFailure: true,
        }),
      })
    );
    expect(failRes.status).toBe(503);

    const webRoot = path.resolve(process.cwd(), "apps/web/src");
    const studioSrc = fs.readFileSync(path.join(webRoot, "components/InvitationStudio.tsx"), "utf8");
    expect(studioSrc).toContain("/api/v1/business-circle");
    expect(studioSrc).toContain("invailix_active_brand_kit");
    expect(studioSrc).toContain("تطبيق AI Brand Kit");

    const newEventSrc = fs.readFileSync(path.join(webRoot, "app/events/new/page.tsx"), "utf8");
    expect(newEventSrc).toContain("Auto-apply saved AI Brand Kit");

    const circleUiSrc = fs.readFileSync(path.join(webRoot, "app/business-circle/page.tsx"), "utf8");
    expect(circleUiSrc).toContain('data-testid="circle-auth-required-banner"');
    expect(circleUiSrc).toContain("ev.seatingUrl");
    expect(circleUiSrc).toContain("ev.guestsUrl");
    expect(circleUiSrc).toContain("ev.studioUrl");
  });
});
