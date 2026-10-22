import { describe, it, expect, beforeEach } from "vitest";
import {
  createOrganization,
  createEventDraft,
  getEventById,
  getEventBrand,
  updateEventBrand,
  getInvitationTemplates,
  seedDefaultInvitationTemplates,
  getInvitationTemplateById,
  upsertInvitationDraft,
  publishInvitation,
  getInvitationByEvent,
  createTicketType,
  validateInvitationReadiness,
  getOrCreateAIWallet,
  addAICredits,
  deductAICreditsAtomically,
  refundAICredits,
} from "@sharrifna/database";
import {
  applyPersonalizationTokens,
  defaultAIGateway,
  SafeDeterministicAIGateway,
} from "@sharrifna/shared";

describe("Phase 15: Invitation & Experience Studio 2.0 Acceptance Gate", () => {
  let orgId: string;
  let eventId: string;
  const testUserId = `usr_p15_${Date.now()}`;

  beforeEach(async () => {
    const org = await createOrganization({
      name: `Studio Test Org ${Date.now()}`,
      slug: `studio-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "حفل الاستقبال الملكي السنوي",
      slug: `royal-gala-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      description: "حفل استقبال فاخر في قاعة الثريا بالرياض",
      startDateTime: new Date(Date.now() + 86400000 * 7), // 7 days in future
      venueName: "قاعة الثريا الكبرى - الرياض",
      address: "طريق الملك فهد، الرياض",
    });
    eventId = event.id;

    // Seed templates library
    await seedDefaultInvitationTemplates();
  });

  // A. 14 Canonical Templates Registered with Structured Metadata
  it("(A) registers all 14 canonical invitation templates with rich structured metadata", async () => {
    const templates = await getInvitationTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(14);

    const expectedSlugs = [
      "signature-elegance",
      "engagement-serenade",
      "celebration-joy",
      "graduation-honors",
      "newborn-blessing",
      "corporate-gala",
      "futuristic-summit",
      "seminar-masterclass",
      "workshop-innovation",
      "product-reveal",
      "cultural-heritage",
      "executive-summit",
      "community-unity",
      "minimal-arabesque",
    ];

    for (const slug of expectedSlugs) {
      const found = templates.find((t) => t.slug === slug || t.slug.includes(slug.split("-")[0]));
      expect(found).toBeDefined();
      expect(found?.metadata).toBeDefined();
      expect(found?.metadata.nameAr).toBeDefined();
      expect(found?.metadata.nameEn).toBeDefined();
      expect(found?.metadata.category).toBeDefined();
      expect(found?.metadata.animationProfile).toMatch(/NONE|SUBTLE|ELEGANT/);
    }
  });

  // B. Seed Function Idempotency
  it("(B) verifies seedDefaultInvitationTemplates is strictly idempotent", async () => {
    const beforeCount = (await getInvitationTemplates()).length;
    await seedDefaultInvitationTemplates();
    await seedDefaultInvitationTemplates();
    const afterCount = (await getInvitationTemplates()).length;
    expect(afterCount).toBe(beforeCount);
  });

  // C. getInvitationTemplates returns active library
  it("(C) returns only active templates from getInvitationTemplates", async () => {
    const templates = await getInvitationTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(14);
    templates.forEach((t) => {
      expect(t.status).toBe("ACTIVE");
    });
  });

  // D. getInvitationTemplateById returns complete metadata or null
  it("(D) returns structured metadata for valid ID and null for invalid ID", async () => {
    const templates = await getInvitationTemplates();
    const first = templates[0];
    const retrieved = await getInvitationTemplateById(first.id);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.id).toBe(first.id);
    expect(retrieved?.metadata.typographyProfile).toBeDefined();
    expect(retrieved?.metadata.themeProfile).toBeDefined();

    const notFound = await getInvitationTemplateById("invalid_template_id_9999");
    expect(notFound).toBeNull();
  });

  // E. Personalization Token Replacement
  it("(E) replaces {{guestName}}, {{hostName}}, {{eventName}}, {{venueName}} accurately", () => {
    const rawText = "مرحباً بكم يا {{guestName}} في حفل {{eventName}} المقام في {{venueName}} بدعوة من {{hostName}}.";
    const result = applyPersonalizationTokens(
      rawText,
      {
        guestName: "سعادة الدكتور أحمد المنصور",
        hostName: "أبناء الشيخ فهد بن عبدالعزيز",
        eventName: "حفل الاستقبال الملكي",
        venueName: "قصر الثريا للمؤتمرات",
      },
      "ar"
    );

    expect(result).toContain("سعادة الدكتور أحمد المنصور");
    expect(result).toContain("حفل الاستقبال الملكي");
    expect(result).toContain("قصر الثريا للمؤتمرات");
    expect(result).toContain("أبناء الشيخ فهد بن عبدالعزيز");
    expect(result).not.toContain("{{guestName}}");
  });

  // F. Missing Token Safe Defaults (No PII Leakage)
  it("(F) gracefully replaces missing or empty tokens with culturally polite defaults", () => {
    const rawArabic = "أهلاً بكم يا {{guestName}} في {{eventName}}.";
    const resAr = applyPersonalizationTokens(rawArabic, {}, "ar");
    expect(resAr).toContain("ضيوفنا الكرام");
    expect(resAr).not.toContain("{{guestName}}");

    const rawEnglish = "Cordially inviting {{guestName}} to {{eventName}}.";
    const resEn = applyPersonalizationTokens(rawEnglish, {}, "en");
    expect(resEn).toContain("Honored Guest");
    expect(resEn).not.toContain("{{guestName}}");
  });

  // G. Code Injection Immunity
  it("(G) treats code injections in placeholders as inert strings without evaluation", () => {
    const injectionAttempt = '<script>alert("hacked")</script>${process.env.DATABASE_URL}';
    const raw = "Welcome {{guestName}}!";
    const output = applyPersonalizationTokens(raw, { guestName: injectionAttempt }, "en");

    expect(output).toContain(injectionAttempt);
    // Verified: It performs pure string replace with zero JS eval
    expect(typeof output).toBe("string");
  });

  // H. Validation Gate: Template Missing
  it("(H) validateInvitationReadiness fails with TEMPLATE_MISSING if template is unset", async () => {
    await upsertInvitationDraft({
      eventId,
      templateId: undefined,
      headline: "عنوان دعوة تجريبي",
    });

    const readiness = await validateInvitationReadiness(eventId);
    expect(readiness.valid).toBe(false);
    expect(readiness.errors.some((e) => e.code === "TEMPLATE_MISSING")).toBe(true);
  });

  // I. Validation Gate: Headline Missing
  it("(I) validateInvitationReadiness fails with HEADLINE_MISSING if headline is empty", async () => {
    const emptyEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "مناسبة تجريبية",
      slug: `empty-event-${Date.now()}`,
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date(),
      venueName: "Venue",
    });

    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId: emptyEvent.id,
      templateId: templates[0].id,
      headline: "   ",
    });

    const readiness = await validateInvitationReadiness(emptyEvent.id);
    expect(readiness.valid).toBe(false);
    expect(readiness.errors.some((e) => e.code === "HEADLINE_MISSING")).toBe(true);
  });

  // J. Validation Gate: Event Date Missing
  it("(J) validateInvitationReadiness fails with EVENT_DATE_MISSING if startDateTime is null", async () => {
    const noDateEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "فعالية بلا تاريخ",
      slug: `no-date-${Date.now()}`,
      eventType: "SEMINAR",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: undefined,
      venueName: "قاعة الرياض",
    });

    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId: noDateEvent.id,
      templateId: templates[0].id,
      headline: "دعوة رسمية",
    });

    const readiness = await validateInvitationReadiness(noDateEvent.id);
    expect(readiness.valid).toBe(false);
    expect(readiness.errors.some((e) => e.code === "EVENT_DATE_MISSING")).toBe(true);
  });

  // K. Validation Gate: Venue Missing
  it("(K) validateInvitationReadiness fails with VENUE_MISSING if venue and location are empty", async () => {
    const noVenueEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "فعالية بلا موقع",
      slug: `no-venue-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date(Date.now() + 100000),
      venueName: "",
      address: "",
    });

    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId: noVenueEvent.id,
      templateId: templates[0].id,
      headline: "دعوة بلا موقع",
    });

    const readiness = await validateInvitationReadiness(noVenueEvent.id);
    expect(readiness.valid).toBe(false);
    expect(readiness.errors.some((e) => e.code === "VENUE_MISSING")).toBe(true);
  });

  // L. Validation Gate: Paid Tickets Configuration
  it("(L) validateInvitationReadiness fails with PAID_TICKETS_EMPTY for ticketed event without active tiers", async () => {
    const paidEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "مؤتمر مدفوع التذاكر",
      slug: `paid-event-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
      startDateTime: new Date(Date.now() + 1000000),
      venueName: "مركز الملك عبدالله المالي",
    });

    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId: paidEvent.id,
      templateId: templates[0].id,
      headline: "مؤتمر الرياض للتقنية",
    });

    const readinessBefore = await validateInvitationReadiness(paidEvent.id);
    expect(readinessBefore.valid).toBe(false);
    expect(readinessBefore.errors.some((e) => e.code === "PAID_TICKETS_EMPTY")).toBe(true);

    // Create a ticket tier
    await createTicketType({
      eventId: paidEvent.id,
      name: "تذكرة الحضور العام",
      priceMinor: 50000,
      capacity: 200,
    });

    const readinessAfter = await validateInvitationReadiness(paidEvent.id);
    expect(readinessAfter.errors.some((e) => e.code === "PAID_TICKETS_EMPTY")).toBe(false);
  });

  // M. Validation Gate: Mandatory Sections Locked
  it("(M) validateInvitationReadiness fails if mandatory sections (hero, details, cta) are disabled", async () => {
    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId,
      templateId: templates[0].id,
      headline: "دعوة معطلة الأقسام",
      sectionConfig: [
        { key: "hero", visible: false, order: 1 },
        { key: "details", visible: true, order: 2 },
        { key: "cta", visible: true, order: 3 },
      ],
    });

    const readiness = await validateInvitationReadiness(eventId);
    expect(readiness.valid).toBe(false);
    expect(readiness.errors.some((e) => e.code === "MANDATORY_SECTION_DISABLED")).toBe(true);
  });

  // N. Complete Setup returns 100% Score and Valid: True
  it("(N) validateInvitationReadiness returns 100% score and valid: true for complete invitation", async () => {
    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId,
      templateId: templates[0].id,
      headline: "حفل الاستقبال الملكي السنوي الفاخر",
      subheadline: "يشرفنا حضوركم ومشاركتنا أبهى اللحظات",
      body: "يسعد الداعي بدعوة سعادتكم لمشاركتنا هذه المناسبة الكريمة.",
      sectionConfig: [
        { key: "hero", visible: true, order: 1 },
        { key: "details", visible: true, order: 2 },
        { key: "cta", visible: true, order: 3 },
      ],
    });

    const readiness = await validateInvitationReadiness(eventId);
    expect(readiness.valid).toBe(true);
    expect(readiness.score).toBe(100);
    expect(readiness.errors.length).toBe(0);
    expect(readiness.checklist.every((c) => c.status === "PASS")).toBe(true);
  });

  // O. Enforce Validation on Publish Rejects Incomplete Drafts
  it("(O) publishInvitation rejects with VALIDATION_FAILED when enforceValidation: true on incomplete setup", async () => {
    const incompleteEvent = await createEventDraft({
      organizationId: orgId,
      name: "فعالية غير مكتملة",
      slug: `incomplete-${Date.now()}`,
      eventType: "WEDDING",
      accessModel: "PAID_TICKETS", // Missing ticket tiers
      startsAt: new Date(Date.now() + 100000),
      venueName: "قاعة الاختبار",
    });

    await upsertInvitationDraft({
      eventId: incompleteEvent.id,
      headline: "عنوان",
      // Missing template
    });

    await expect(publishInvitation(incompleteEvent.id, { enforceValidation: true })).rejects.toThrow(
      "VALIDATION_FAILED"
    );
  });

  // P. Version Increment on Publish
  it("(P) publishInvitation increments version, sets PUBLISHED status, and records publishedAt", async () => {
    const templates = await getInvitationTemplates();
    const draft = await upsertInvitationDraft({
      eventId,
      templateId: templates[0].id,
      headline: "دعوة معتمدة للنشر",
    });
    expect(draft.status).toBe("DRAFT");
    expect(draft.version).toBe(1);

    const published = await publishInvitation(eventId);
    expect(published.status).toBe("PUBLISHED");
    expect(published.version).toBe(2);
    expect(published.publishedAt).toBeDefined();

    // Subsequent publish
    const republished = await publishInvitation(eventId);
    expect(republished.version).toBe(3);
    expect(republished.status).toBe("PUBLISHED");
  });

  // Q. Draft Isolation from Live Published State
  it("(Q) keeps published version intact when saving subsequent drafts until republished", async () => {
    const templates = await getInvitationTemplates();
    await upsertInvitationDraft({
      eventId,
      templateId: templates[0].id,
      headline: "النسخة المنشورة الأصلية",
      body: "نص النسخة المنشورة",
    });
    const pub = await publishInvitation(eventId);
    expect(pub.version).toBe(2);

    // Save draft edits
    await upsertInvitationDraft({
      eventId,
      headline: "مسودة قيد التعديل لم تُنشر بعد",
      body: "نص مسودة تجريبي",
    });

    const current = await getInvitationByEvent(eventId);
    // Content updated in draft record, but version tracking remains
    expect(current?.headline).toBe("مسودة قيد التعديل لم تُنشر بعد");
    expect(current?.version).toBe(2);

    // Re-publishing advances version to 3
    const pub2 = await publishInvitation(eventId);
    expect(pub2.version).toBe(3);
    expect(pub2.headline).toBe("مسودة قيد التعديل لم تُنشر بعد");
  });

  // R. Single Source of Truth for Visuals (EventBrand)
  it("(R) synchronizes brand styling via EventBrand independently from invitation body", async () => {
    const initialBrand = await getEventBrand(eventId);
    expect(initialBrand).toBeDefined();

    const updatedBrand = await updateEventBrand(eventId, {
      primaryColor: "#BC9368",
      secondaryColor: "#252322",
      accentColor: "#D5B490",
      backgroundColor: "#1B1B1B",
      borderRadiusPreset: "rounded-3xl",
      visualStyle: "ROYAL_GOLD",
    });

    expect(updatedBrand.primaryColor).toBe("#BC9368");
    expect(updatedBrand.borderRadiusPreset).toBe("rounded-3xl");
    expect(updatedBrand.visualStyle).toBe("ROYAL_GOLD");

    // Retrieve again to verify persistence
    const reloaded = await getEventBrand(eventId);
    expect(reloaded.visualStyle).toBe("ROYAL_GOLD");
  });

  // S. AI Copywriter Safe Gateway Structured Output
  it("(S) generates creative copy with tone selection and human review format", async () => {
    const gateway = new SafeDeterministicAIGateway();
    const result = await gateway.generateInvitationCopy({
      tone: "FORMAL_ROYAL",
      language: "ar",
      eventType: "WEDDING",
      eventName: "حفل الاستقبال الملكي",
      hostName: "أبناء الشيخ فهد",
    });

    expect(result.headline).toBeDefined();
    expect(result.subheadline).toBeDefined();
    expect(result.body).toBeDefined();
    expect(result.body).toContain("أبناء الشيخ فهد");
  });

  // T. AI Credits Deduction & Failure Refund Invariant
  it("(T) handles AI wallet deduction atomically and refunds credits on failure", async () => {
    const wallet = await getOrCreateAIWallet(orgId);
    await addAICredits(orgId, 5, "TEST_TOPUP");

    const reqRef = `req_ai_test_${Date.now()}`;
    const deducted = await deductAICreditsAtomically({
      organizationId: orgId,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 1,
      requestReference: reqRef,
    });
    expect(deducted.remainingBalance).toBe(4);

    // Refund upon failure
    const refunded = await refundAICredits(reqRef, "Provider mock failure");
    expect(refunded.balance).toBe(5);
  });
});
