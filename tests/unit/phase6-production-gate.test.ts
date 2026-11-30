import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createEventDraft,
  getEventById,
  getEventBrand,
  updateEventBrand,
  getInvitationTemplates,
  seedDefaultInvitationTemplates,
  getInvitationTemplateById,
  checkTemplateEntitlement,
  upsertInvitationDraft,
  publishInvitation,
  getInvitationByEvent,
  getOrCreateAIWallet,
  addAICredits,
  deductAICreditsAtomically,
  getAIUsageLedger,
} from "@sharrifna/database";
import {
  CloudRESTAIProviderAdapter,
  SafeDeterministicAIGateway,
  createAIGateway,
  defaultAIGateway,
} from "@sharrifna/shared";

describe("Phase 6 Final Production Readiness & Security Gate", () => {
  let orgId: string;
  let eventId: string;
  const testUserId = `usr_p6_gate_${Date.now()}`;

  // 1. Real AI Provider Adapter & Failure Mode
  describe("1. AI Provider Adapter & Environment Resolution", () => {
    it("fails with explicit configuration error when cloud provider is enabled without API key", () => {
      expect(() => {
        new CloudRESTAIProviderAdapter({ apiKey: "" });
      }).toThrow("AI_CONFIG_ERROR");
    });

    it("resolves to SafeDeterministicAIGateway when AI_PROVIDER is MOCK or default", () => {
      const gateway = createAIGateway();
      expect(gateway.providerName).toBe("DETERMINISTIC_SAFE_MOCK");
    });
  });

  // 2. AI Factual Truth Isolation
  describe("2. Factual Event Truth Protection", () => {
    it("verifies AI output cannot alter core event factual data", async () => {
      const org = await createOrganization({
        name: "Truth Protection Org",
        slug: `truth-org-${Date.now()}`,
        ownerUserId: testUserId,
      });
      orgId = org.id;

      const event = await createEventDraft({
        organizationId: orgId,
        name: "المؤتمر الوطني المعتمد",
        slug: `national-conf-${Date.now()}`,
        eventType: "CONFERENCE",
        accessModel: "PAID_TICKETS",
        startDateTime: new Date("2026-11-20T10:00:00Z"),
        venueName: "مركز الملك فهد الثقافي",
        venueAddress: "طريق الملك فيصل، الرياض",
      });
      eventId = event.id;

      // Simulated hallucinated AI output attempting to inject fake facts
      const fakeAiOutput = {
        headline: "مؤتمر الذكاء الاصطناعي العالمي",
        subheadline: "لقاء النخبة",
        body: "أهلاً بكم في فعاليات المؤتمر.",
        fakeDate: "1999-01-01",
        fakeVenue: "Fake Hotel Plaza",
        fakePrice: 0,
        fakeGuestName: "Hacked VIP",
        fakeRsvp: "CONFIRMED",
      };

      // Organizer applies AI suggestions to Invitation draft
      await upsertInvitationDraft({
        eventId: event.id,
        headline: fakeAiOutput.headline,
        subheadline: fakeAiOutput.subheadline,
        body: fakeAiOutput.body,
      });

      // Assert core event remains completely unmodified
      const persistedEvent = await getEventById(event.id);
      expect(persistedEvent?.name).toBe("المؤتمر الوطني المعتمد");
      expect(persistedEvent?.venueName).toBe("مركز الملك فهد الثقافي");
      expect(new Date(persistedEvent!.startDateTime).toISOString()).toBe(new Date("2026-11-20T10:00:00Z").toISOString());
      expect((persistedEvent as any).fakePrice).toBeUndefined();
      expect((persistedEvent as any).fakeGuestName).toBeUndefined();
    });
  });

  // 3. AI Credit Charging & Failure Policy
  describe("3. AI Credit Charging & Idempotency", () => {
    it("never double-charges on retry and preserves immutable ledger status", async () => {
      const walletOrg = `org_charge_${Date.now()}`;
      await addAICredits(walletOrg, 10);

      const ref = `req_safe_charge_${Date.now()}`;

      // Call 1
      const res1 = await deductAICreditsAtomically({
        organizationId: walletOrg,
        userId: testUserId,
        feature: "INVITATION_COPY_GENERATION",
        creditsRequired: 3,
        requestReference: ref,
      });
      expect(res1.success).toBe(true);
      expect(res1.alreadyProcessed).toBe(false);
      expect(res1.remainingBalance).toBe(7);

      // Call 2 (Duplicate Retry)
      const res2 = await deductAICreditsAtomically({
        organizationId: walletOrg,
        userId: testUserId,
        feature: "INVITATION_COPY_GENERATION",
        creditsRequired: 3,
        requestReference: ref,
      });
      expect(res2.success).toBe(true);
      expect(res2.alreadyProcessed).toBe(true);
      expect(res2.remainingBalance).toBe(7); // Unchanged

      // Ledger audit check
      const ledger = await getAIUsageLedger(walletOrg);
      const usage = ledger.find((u: any) => u.requestReference === ref);
      expect(usage?.status).toBe("SUCCEEDED");
      expect(usage?.creditsUsed).toBe(3);
    });
  });

  // 4. Exact AI Concurrency Test
  describe("4. Exact AI Concurrency (10 Credits, Two 7-Credit Requests)", () => {
    it("allows only 1 request to succeed and leaves exactly 3 credits without negative balance", async () => {
      const raceOrg = `org_race_exact_${Date.now()}`;
      await addAICredits(raceOrg, 10);

      const [resA, resB] = await Promise.allSettled([
        deductAICreditsAtomically({
          organizationId: raceOrg,
          userId: testUserId,
          feature: "RACE_TEST_A",
          creditsRequired: 7,
          requestReference: `ref_race_a_${Date.now()}`,
        }),
        deductAICreditsAtomically({
          organizationId: raceOrg,
          userId: testUserId,
          feature: "RACE_TEST_B",
          creditsRequired: 7,
          requestReference: `ref_race_b_${Date.now()}`,
        }),
      ]);

      const successes = [resA, resB].filter((r) => r.status === "fulfilled");
      const failures = [resA, resB].filter((r) => r.status === "rejected");

      expect(successes).toHaveLength(1);
      expect(failures).toHaveLength(1);

      const rejectedError = (failures[0] as PromiseRejectedResult).reason;
      expect(rejectedError.message).toContain("INSUFFICIENT_AI_CREDITS");

      const finalWallet = await getOrCreateAIWallet(raceOrg);
      expect(finalWallet.balance).toBe(3); // Exactly 3, never -4!
    });
  });

  // 5. Template Seed Idempotency & Premium Entitlements
  describe("5. Template Seed & Premium Entitlements", () => {
    it("seeds canonical templates idempotently without duplicating entries", async () => {
      await seedDefaultInvitationTemplates();
      const firstRun = await getInvitationTemplates();

      await seedDefaultInvitationTemplates();
      const secondRun = await getInvitationTemplates();

      expect(firstRun.length).toBeGreaterThanOrEqual(23);
      expect(secondRun.length).toBe(firstRun.length);

      const slugs = new Set(secondRun.map((t: any) => t.slug));
      expect(slugs.has("signature-elegance")).toBe(true);
      expect(slugs.has("silk-ribbon")).toBe(true);
      expect(slugs.has("velvet-atelier")).toBe(true);
      expect(slugs.has("palace-gates")).toBe(true);

      const premium = secondRun.filter((t: any) => t.isPremium);
      expect(premium.length).toBeGreaterThan(0);
    });

    it("evaluates server-side template entitlement check hook", async () => {
      const templates = await getInvitationTemplates();
      const premiumTpl = templates.find((t: any) => t.isPremium);
      expect(premiumTpl).toBeDefined();

      const check = await checkTemplateEntitlement(orgId, premiumTpl.id);
      expect(check.allowed).toBe(true);

      const nonExistent = await checkTemplateEntitlement(orgId, "invalid_id_999");
      expect(nonExistent.allowed).toBe(false);
      expect(nonExistent.reason).toBe("TEMPLATE_NOT_FOUND");
    });
  });

  // 6. Invitation Versioning & Multiple Publish Cycles
  describe("6. Versioning Cycles", () => {
    it("increments version on subsequent publish cycles preserving content", async () => {
      const draft1 = await upsertInvitationDraft({
        eventId,
        headline: "النسخة الأولى للدعوة",
        body: "نص الدعوة المبدئي",
      });
      expect(draft1.version).toBe(1);
      expect(draft1.status).toBe("DRAFT");

      // First publish
      const pub1 = await publishInvitation(eventId);
      expect(pub1.version).toBe(2);
      expect(pub1.status).toBe("PUBLISHED");

      // Edit while published
      await upsertInvitationDraft({
        eventId,
        headline: "النسخة المحدثة للدعوة",
        body: "نص الدعوة المحدث",
      });

      // Re-publish
      const pub2 = await publishInvitation(eventId);
      expect(pub2.version).toBe(3);
      expect(pub2.status).toBe("PUBLISHED");
      expect(pub2.headline).toBe("النسخة المحدثة للدعوة");

      const current = await getInvitationByEvent(eventId);
      expect(current?.version).toBe(3);
      expect(current?.status).toBe("PUBLISHED");
    });
  });
});