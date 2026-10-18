import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createEventDraft,
  getEventBrand,
  updateEventBrand,
  getInvitationTemplates,
  upsertInvitationDraft,
  getInvitationByEvent,
  publishInvitation,
  addAICredits,
  getOrCreateAIWallet,
  deductAICreditsAtomically,
} from "@sharrifna/database";
import { defaultAIGateway } from "@sharrifna/shared";

describe("Phase 6 E2E: Interactive Invitation Engine & AI Studio Journey", () => {
  let orgId: string;
  let eventId: string;
  let testUserId: string;

  it("Step 1: Creates organization and private event workspace", async () => {
    testUserId = `usr_p6_${Date.now()}`;
    const org = await createOrganization({
      name: "Shariffna Luxury Events Co",
      slug: `luxury-co-${Date.now()}`,
      ownerUserId: testUserId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      name: "حفل الاستقبال الفاخر السنوي",
      slug: `luxury-gala-${Date.now()}`,
      eventType: "GALA",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-12-01T20:00:00Z"),
      venueName: "قصر الثقافة بالرياض",
      venueAddress: "حي السفارات، الرياض",
    });
    eventId = event.id;

    expect(event.id).toBeDefined();
    expect(event.accessModel).toBe("PRIVATE_INVITATION");
  });

  it("Step 2: Configures custom event brand styling tokens", async () => {
    const brand = await getEventBrand(eventId);
    expect(brand).toBeDefined();

    const updated = await updateEventBrand(eventId, {
      primaryColor: "#BC9368",
      secondaryColor: "#252322",
      accentColor: "#D5B490",
      backgroundColor: "#1B1B1B",
      textColor: "#FFFFFF",
      borderRadiusPreset: "rounded-2xl",
      visualStyle: "LUXURY_MINIMAL",
    });

    expect(updated.primaryColor).toBe("#BC9368");
    expect(updated.borderRadiusPreset).toBe("rounded-2xl");
  });

  it("Step 3: Discovers and selects from the 14 invitation templates", async () => {
    const templates = await getInvitationTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(14);

    const categories = new Set(templates.map((t: any) => t.category));
    expect(categories.size).toBeGreaterThanOrEqual(5);

    const eleganceTemplate = templates.find((t: any) => t.slug === "signature-elegance");
    expect(eleganceTemplate).toBeDefined();
    expect(eleganceTemplate?.category).toBe("Luxury");
  });

  it("Step 4: Provisions AI Wallet and deducts credit for creative copywriting", async () => {
    await addAICredits(orgId, 5);
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);

    const requestRef = `req_ai_copy_${Date.now()}`;
    const deduction = await deductAICreditsAtomically({
      organizationId: orgId,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 1,
      requestReference: requestRef,
    });

    expect(deduction.success).toBe(true);
    expect(deduction.remainingBalance).toBe(4);

    // Call AI Gateway with strict factual protection
    const aiOutput = await defaultAIGateway.generateInvitationCopy({
      tone: "FORMAL_ROYAL",
      language: "ar",
      eventType: "GALA",
      eventName: "حفل الاستقبال الفاخر السنوي",
      hostName: "مجلس الإدارة الموقر",
    });

    expect(aiOutput.headline).toBeDefined();
    expect(aiOutput.body).toContain("مجلس الإدارة الموقر");
  });

  it("Step 5: Saves invitation draft and publishes it (version tracking)", async () => {
    const templates = await getInvitationTemplates();
    const tpl = templates[0];

    const draft = await upsertInvitationDraft({
      eventId,
      templateId: tpl.id,
      headline: "يشرفنا حضوركم ومشاركتنا أبهى اللحظات",
      subheadline: "دعوة خاصة لحضور فعاليات حفل الاستقبال الفاخر السنوي",
      body: "يتشرف الداعون بدعوة سعادتكم لمشاركتنا هذه المناسبة الكريمة والاستثنائية.",
    });

    expect(draft.status).toBe("DRAFT");
    expect(draft.version).toBe(1);

    // Publish invitation
    const published = await publishInvitation(eventId);
    expect(published.status).toBe("PUBLISHED");
    expect(published.version).toBe(2);
    expect(published.publishedAt).toBeDefined();

    // Verify invitation retrieval includes template
    const retrieved = await getInvitationByEvent(eventId);
    expect(retrieved?.status).toBe("PUBLISHED");
    expect(retrieved?.headline).toBe("يشرفنا حضوركم ومشاركتنا أبهى اللحظات");
  });
});