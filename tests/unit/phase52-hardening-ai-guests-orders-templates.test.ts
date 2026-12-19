import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { POST as conciergeRoute } from "../../apps/web/src/app/api/v1/ai/concierge/route";
import { POST as copywriterRoute } from "../../apps/web/src/app/api/v1/ai/copywriter/route";
import {
  GET as getGuestsRoute,
  POST as createGuestRoute,
} from "../../apps/web/src/app/api/v1/events/[id]/guests/route";
import { PATCH as patchGuestRoute } from "../../apps/web/src/app/api/v1/events/[id]/guests/[guestId]/route";
import { POST as createPublicOrderRoute } from "../../apps/web/src/app/api/v1/public/events/[slug]/orders/route";
import {
  CloudRESTAIProviderAdapter,
  resolveThemeMediaUrl,
} from "@sharrifna/shared";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createSessionToken,
  createTicketType,
  seedDefaultPlansIfEmpty,
  getPlans,
  getPlanByCode,
  assignOrganizationPlan,
} from "@sharrifna/database";

let mockSessionToken = "";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "sharrifna_session" && mockSessionToken
        ? { value: mockSessionToken }
        : undefined,
  }),
}));

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 52: AI Header Auth, Guest Dedupe/Validation, Order Idempotency & Templates Hardening", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalCdnBase = process.env.NEXT_PUBLIC_MEDIA_CDN_BASE_URL;

  beforeEach(() => {
    vi.restoreAllMocks();
    mockSessionToken = "";
  });

  afterEach(() => {
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;

    if (originalCdnBase === undefined) delete process.env.NEXT_PUBLIC_MEDIA_CDN_BASE_URL;
    else process.env.NEXT_PUBLIC_MEDIA_CDN_BASE_URL = originalCdnBase;

    vi.unstubAllGlobals();
  });

  describe("1. AI Security (x-goog-api-key header) & Resilient JSON Fallback", () => {
    it("concierge sends GEMINI_API_KEY in header (never query string) and parses fenced JSON", async () => {
      process.env.GEMINI_API_KEY = "AIzaTestHeaderOnlyKey_52";
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: '```json\n{"verseAr":"ليلة من نور وفرح تزدان بحضوركم","verseEn":"An evening radiant with joy and your presence","assistantReplyAr":"صممنا لك دعوة ملكية فاخرة تليق بمناسبتك"}\n```',
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      const req = new Request("http://localhost:3000/api/v1/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "زفاف فاخر في قاعة نيارة الرياض يوم الجمعة",
          locale: "ar",
        }),
      });

      const res = await conciergeRoute(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.verseAr).toContain("ليلة من نور");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0];
      expect(String(calledUrl)).not.toContain("key=");
      const headers = new Headers(calledInit?.headers);
      expect(headers.get("x-goog-api-key")).toBe("AIzaTestHeaderOnlyKey_52");
    });

    it("concierge retries once on HTTP 500 and falls back gracefully on malformed JSON", async () => {
      process.env.GEMINI_API_KEY = "AIzaTestRetryKey_52";
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response("upstream error", { status: 500 }))
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: "{not valid json" }] } }],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const req = new Request("http://localhost:3000/api/v1/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "حفل خطوبة عائلي دافئ في جدة",
          locale: "ar",
        }),
      });

      const res = await conciergeRoute(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(typeof json.data.verseAr).toBe("string");
      expect(json.data.verseAr.length).toBeGreaterThan(5);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("copywriter uses x-goog-api-key header, sets GEMINI_ENHANCED on valid response, and falls back on network failure", async () => {
      process.env.GEMINI_API_KEY = "AIzaTestCopyKey_52";
      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        openingBlessing: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
                        poeticVerse: "أهلاً بكم في أمسية تزهو بالود والجمال",
                        formalBody: "يتشرف آل الكريم بدعوتكم لحضور حفل الزفاف الميمون ومشاركتنا الفرحة.",
                        act3Closing: "ننتظركم بكل شوق وترحاب",
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      const okRes = await copywriterRoute(
        new Request("http://localhost:3000/api/v1/ai/copywriter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            occasionWorld: "weddings",
            honoreeNames: "سارة وخالد",
            venue: "قاعة الريتز",
            dateStr: "2027-01-15",
          }),
        })
      );
      expect(okRes.status).toBe(200);
      const okJson = await okRes.json();
      expect(okJson.data.source).toBe("GEMINI_ENHANCED");
      const [url, init] = fetchMock.mock.calls[0];
      expect(String(url)).not.toContain("key=");
      expect(new Headers(init?.headers).get("x-goog-api-key")).toBe("AIzaTestCopyKey_52");

      // Network failure fallback
      fetchMock.mockRejectedValue(new Error("network down"));
      const fallbackRes = await copywriterRoute(
        new Request("http://localhost:3000/api/v1/ai/copywriter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            occasionWorld: "weddings",
            honoreeNames: "نورة وفهد",
          }),
        })
      );
      expect(fallbackRes.status).toBe(200);
      const fallbackJson = await fallbackRes.json();
      expect(fallbackJson.success).toBe(true);
      expect(fallbackJson.data.variations.length).toBeGreaterThan(0);
    });

    it("CloudRESTAIProviderAdapter sends header auth and rejects malformed JSON safely", async () => {
      const adapter = new CloudRESTAIProviderAdapter({
        apiKey: "AIzaAdapterKey_52",
        endpoint: "https://generativelanguage.googleapis.com/v1beta",
        modelName: "gemini-2.5-flash",
      });

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: '```json\n{"headline":"حفل التخرج الملكي","subheadline":"أهلاً بكم","body":"يسرنا حضوركم"}\n```',
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: "not-json-at-all" }] } }],
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const generated = await adapter.generateInvitationCopy({
        tone: "FORMAL_ROYAL",
        language: "ar",
        eventName: "حفل التخرج",
        eventType: "GRADUATION",
      });
      expect(generated.headline).toBe("حفل التخرج الملكي");
      expect(String(fetchMock.mock.calls[0][0])).not.toContain("key=");
      expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get("x-goog-api-key")).toBe(
        "AIzaAdapterKey_52"
      );

      await expect(
        adapter.rewriteInvitationCopy({
          currentCopy: "دعوة عامة",
          targetTone: "FORMAL_ROYAL",
          language: "ar",
        })
      ).rejects.toThrow(/AI_PROVIDER_INVALID_JSON/);
      expect(String(fetchMock.mock.calls[1][0])).not.toContain("key=");
      expect(new Headers(fetchMock.mock.calls[1][1]?.headers).get("x-goog-api-key")).toBe(
        "AIzaAdapterKey_52"
      );
    });
  });

  describe("2. Guests Validation, Duplicate Prevention & Multi-Tenant RBAC", () => {
    it("enforces 401/403 RBAC, 400 validation, 201 creation, and 409 dedupe on POST & PATCH", async () => {
      const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const ownerA = await createUser({
        email: `owner-a-${suffix}@invailix.test`,
        password: "Password123!",
        fullName: "Owner A",
      });
      const orgA = await createOrganization({
        name: `Org A ${suffix}`,
        slug: `org-a-${suffix}`,
        ownerId: ownerA.id,
      });
      const eventA = await createEventDraft({
        organizationId: orgA.id,
        createdById: ownerA.id,
        name: `Wedding A ${suffix}`,
        slug: `wedding-a-${suffix}`,
        eventType: "PRIVATE_WEDDING",
        accessModel: "PRIVATE_INVITATION",
      });

      const ownerB = await createUser({
        email: `owner-b-${suffix}@invailix.test`,
        password: "Password123!",
        fullName: "Owner B",
      });
      const orgB = await createOrganization({
        name: `Org B ${suffix}`,
        slug: `org-b-${suffix}`,
        ownerId: ownerB.id,
      });

      // Unauthenticated -> 401
      mockSessionToken = "";
      const unauthRes = await getGuestsRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(unauthRes.status).toBe(401);

      // Cross-tenant -> 403
      mockSessionToken = createSessionToken(ownerB.id, orgB.id, "OWNER");
      const crossTenantRes = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "متطفل" }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(crossTenantRes.status).toBe(403);

      // Authorized Owner A
      mockSessionToken = createSessionToken(ownerA.id, orgA.id, "OWNER");

      // Invalid email -> 400
      const badEmailRes = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "خالد العلي", email: "not-an-email" }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(badEmailRes.status).toBe(400);

      // Invalid mobile -> 400
      const badMobileRes = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "خالد العلي", mobile: "abc" }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(badMobileRes.status).toBe(400);

      // Valid guest 1 -> 201
      const createRes1 = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "فيصل السعيد",
            email: "faisal@example.com",
            mobile: "+966 50 111 2233",
            companionsAllowed: 2,
          }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(createRes1.status).toBe(201);
      const guest1 = (await createRes1.json()).data;

      // Duplicate email -> 409
      const dupEmailRes = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "فيصل مكرر",
            email: "FAISAL@EXAMPLE.COM",
          }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(dupEmailRes.status).toBe(409);

      // Duplicate phone (different formatting) -> 409
      const dupPhoneRes = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "فيصل مكرر جوال",
            mobile: "966501112233",
          }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(dupPhoneRes.status).toBe(409);

      // Valid guest 2 -> 201
      const createRes2 = await createGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "ريم الحربي",
            email: "reem@example.com",
            mobile: "+966559998877",
          }),
        }),
        { params: Promise.resolve({ id: eventA.id }) }
      );
      expect(createRes2.status).toBe(201);
      const guest2 = (await createRes2.json()).data;

      // PATCH guest2 to collide with guest1's email -> 409
      const patchDupRes = await patchGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests/${guest2.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "faisal@example.com" }),
        }),
        { params: Promise.resolve({ id: eventA.id, guestId: guest2.id }) }
      );
      expect(patchDupRes.status).toBe(409);

      // PATCH guest1 keeping own email -> 200
      const patchSelfRes = await patchGuestRoute(
        new Request(`http://localhost:3000/api/v1/events/${eventA.id}/guests/${guest1.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "faisal@example.com", seatInfo: "VIP-1" }),
        }),
        { params: Promise.resolve({ id: eventA.id, guestId: guest1.id }) }
      );
      expect(patchSelfRes.status).toBe(200);
      expect((await patchSelfRes.json()).data.seatInfo).toBe("VIP-1");
    });
  });

  describe("3. Public Orders Validation & Idempotency-Key Deduplication", () => {
    it("rejects invalid payloads and deduplicates repeated requests sharing Idempotency-Key", async () => {
      const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const user = await createUser({
        email: `orders-owner-${suffix}@invailix.test`,
        password: "Password123!",
        fullName: "Orders Owner",
      });
      const org = await createOrganization({
        name: `Orders Org ${suffix}`,
        slug: `orders-org-${suffix}`,
        ownerId: user.id,
      });
      // Assign Luxury plan so PAID_TICKETS entitlement is enabled
      await seedDefaultPlansIfEmpty();
      const luxuryPlan =
        (await getPlanByCode("B2C_LUXURY")) ||
        (await getPlans()).find((p) =>
          p.entitlements?.some((e) => e.featureKey === "PAID_TICKETS" && e.booleanValue)
        );
      expect(luxuryPlan).toBeDefined();
      await assignOrganizationPlan({
        organizationId: org.id,
        planId: luxuryPlan!.id,
        adminUserId: user.id,
      });

      const draft = await createEventDraft({
        organizationId: org.id,
        createdById: user.id,
        name: `Summit ${suffix}`,
        slug: `summit-${suffix}`,
        eventType: "CONFERENCE",
        accessModel: "TICKETED",
        startDateTime: new Date(Date.now() + 7 * 86400000),
        endDateTime: new Date(Date.now() + 8 * 86400000),
        capacity: 50,
      });
      const published = await publishEvent(draft.id);
      const ticketType = await createTicketType({
        eventId: published.id,
        name: "VIP Pass",
        priceCents: 25000,
        currency: "SAR",
        capacity: 20,
      });

      // Invalid email -> 400
      const invalidEmailRes = await createPublicOrderRoute(
        new Request(`http://localhost:3000/api/v1/public/events/${published.slug}/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buyerName: "أحمد",
            buyerEmail: "invalid",
            items: [{ ticketTypeId: ticketType.id, quantity: 1 }],
          }),
        }),
        { params: Promise.resolve({ slug: published.slug }) }
      );
      expect(invalidEmailRes.status).toBe(400);

      // Empty items -> 400
      const emptyItemsRes = await createPublicOrderRoute(
        new Request(`http://localhost:3000/api/v1/public/events/${published.slug}/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buyerName: "أحمد",
            buyerEmail: "ahmed@example.com",
            items: [],
          }),
        }),
        { params: Promise.resolve({ slug: published.slug }) }
      );
      expect(emptyItemsRes.status).toBe(400);

      // Idempotent order creation
      const idemKey = `idem-order-${suffix}`;
      const orderPayload = {
        buyerName: "سارة المنصور",
        buyerEmail: "sara@example.com",
        items: [{ ticketTypeId: ticketType.id, quantity: 1 }],
      };

      const firstRes = await createPublicOrderRoute(
        new Request(`http://localhost:3000/api/v1/public/events/${published.slug}/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idemKey,
          },
          body: JSON.stringify(orderPayload),
        }),
        { params: Promise.resolve({ slug: published.slug }) }
      );
      expect(firstRes.status).toBe(201);
      const firstOrder = (await firstRes.json()).data;

      const secondRes = await createPublicOrderRoute(
        new Request(`http://localhost:3000/api/v1/public/events/${published.slug}/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idemKey,
          },
          body: JSON.stringify(orderPayload),
        }),
        { params: Promise.resolve({ slug: published.slug }) }
      );
      expect(secondRes.status).toBe(200);
      const secondOrder = (await secondRes.json()).data;
      expect(secondOrder.deduplicated).toBe(true);
      expect(secondOrder.orderReference).toBe(firstOrder.orderReference);
    });
  });

  describe("4. Templates Gallery CDN Helper & Business Circle UI Polish", () => {
    it("resolveThemeMediaUrl prefixes relative paths only when NEXT_PUBLIC_MEDIA_CDN_BASE_URL is configured", () => {
      delete process.env.NEXT_PUBLIC_MEDIA_CDN_BASE_URL;
      expect(resolveThemeMediaUrl("/videos/themes/opener_silk_curtains.mp4")).toBe(
        "/videos/themes/opener_silk_curtains.mp4"
      );

      process.env.NEXT_PUBLIC_MEDIA_CDN_BASE_URL = "https://cdn.invailix.com/";
      expect(resolveThemeMediaUrl("/videos/themes/opener_silk_curtains.mp4")).toBe(
        "https://cdn.invailix.com/videos/themes/opener_silk_curtains.mp4"
      );
      expect(resolveThemeMediaUrl("https://other.cdn.example/clip.mp4")).toBe(
        "https://other.cdn.example/clip.mp4"
      );
      expect(resolveThemeMediaUrl(null)).toBeNull();
    });

    it("templates page keeps lazy video loading, search, play/pause toggle, and phase49 invariants", () => {
      const src = fs.readFileSync(
        path.join(REPO_ROOT, "apps/web/src/app/templates/page.tsx"),
        "utf8"
      );
      expect(src).toContain("templates-search-input");
      expect(src).toContain('preload="none"');
      expect(src).toContain('loading="lazy"');
      expect(src).toContain("template-video-toggle-");
      expect(src).toContain("item.heroVideoUrl");
      expect(src).toContain("hideCountdownScratch={true}");
    });

    it("business-circle page fixes AI credits meter wording and active tab contrast without hydration risk", () => {
      const src = fs.readFileSync(
        path.join(REPO_ROOT, "apps/web/src/app/business-circle/page.tsx"),
        "utf8"
      );
      expect(src).not.toContain("مستهلك / متاح");
      expect(src).toContain("text-[#0C0A0A]");
      expect(src).not.toMatch(/Math\.random\s*\(|Date\.now\s*\(/);
    });
  });
});
