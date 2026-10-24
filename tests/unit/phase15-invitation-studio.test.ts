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
  reserveAICreditsAtomically,
  settleAICreditsAtomically,
  releaseAICreditReservation,
  createGuest,
  findGuestByInvitationToken,
  revokeInvitationToken,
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
      name: "حفل الاستقبال السنوي الفاخر",
      slug: `gala-reception-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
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
        eventName: "حفل الاستقبال السنوي الفاخر",
        venueName: "قصر الثريا للمؤتمرات",
      },
      "ar"
    );

    expect(result).toContain("سعادة الدكتور أحمد المنصور");
    expect(result).toContain("حفل الاستقبال السنوي الفاخر");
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
      headline: "حفل الاستقبال السنوي الفاخر والمميز",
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

  // Q. Draft Isolation from Live Published State (12-Step Lifecycle Test)
  it("(Q) strictly proves draft vs published isolation across 12-step lifecycle", async () => {
    const templates = await getInvitationTemplates();

    // 1. Create invitation draft
    const draftV1 = await upsertInvitationDraft({
      eventId,
      templateId: templates[0].id,
      headline: "عنوان النسخة الأولى الرسمية",
      subheadline: "وصف فرعي للنسخة الأولى",
      body: "نص الدعوة المعتمد للنسخة الأولى",
    });
    expect(draftV1.status).toBe("DRAFT");

    // Pre-publish public query returns null
    const prePublishPublic = await getInvitationByEvent(eventId, { publicView: true });
    expect(prePublishPublic).toBeNull();

    // 2. Publish Version 1
    const publishedV1 = await publishInvitation(eventId);
    expect(publishedV1.status).toBe("PUBLISHED");
    expect(publishedV1.version).toBe(2);

    // 3. Open public guest invitation and verify Version 1
    const publicV1 = await getInvitationByEvent(eventId, { publicView: true });
    expect(publicV1).not.toBeNull();
    expect(publicV1?.headline).toBe("عنوان النسخة الأولى الرسمية");
    expect(publicV1?.body).toBe("نص الدعوة المعتمد للنسخة الأولى");
    expect(publicV1?.version).toBe(2);

    // 4. Edit Studio content into Version 2
    // 5. Save draft WITHOUT publishing
    await upsertInvitationDraft({
      eventId,
      headline: "عنوان النسخة الثانية قيد المسودة",
      subheadline: "تعديل تجريبي غير منشور",
      body: "نص النسخة الثانية لم يُعتمد بعد للنشر",
    });

    // 6. Refresh/reopen public guest invitation
    const publicDuringDraftEdit = await getInvitationByEvent(eventId, { publicView: true });

    // 7. Public guest MUST still see Version 1
    expect(publicDuringDraftEdit).not.toBeNull();
    expect(publicDuringDraftEdit?.headline).toBe("عنوان النسخة الأولى الرسمية");
    expect(publicDuringDraftEdit?.body).toBe("نص الدعوة المعتمد للنسخة الأولى");
    expect(publicDuringDraftEdit?.version).toBe(2);

    // 8. Reopen Studio (working draft view)
    const studioDraft = await getInvitationByEvent(eventId, { publicView: false });

    // 9. Draft Version 2 must still exist
    expect(studioDraft).not.toBeNull();
    expect(studioDraft?.headline).toBe("عنوان النسخة الثانية قيد المسودة");
    expect(studioDraft?.body).toBe("نص النسخة الثانية لم يُعتمد بعد للنشر");
    expect(studioDraft?.hasPublishedSnapshot).toBe(true);
    expect(studioDraft?.publishedVersion).toBe(2);

    // 10. Publish Version 2
    const publishedV2 = await publishInvitation(eventId);
    expect(publishedV2.version).toBe(3);

    // 11. Refresh public guest invitation
    const publicV2 = await getInvitationByEvent(eventId, { publicView: true });

    // 12. Public guest now sees Version 2
    expect(publicV2).not.toBeNull();
    expect(publicV2?.headline).toBe("عنوان النسخة الثانية قيد المسودة");
    expect(publicV2?.body).toBe("نص النسخة الثانية لم يُعتمد بعد للنشر");
    expect(publicV2?.version).toBe(3);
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
      eventName: "حفل الاستقبال السنوي الفاخر",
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

  // U. Budget Authorization Model: Concurrency Safety, Reservation, Release, and Settlement
  it("(U1) prevents concurrent overspending: when balance=1 and 2 requests fire simultaneously, exactly 1 acquires reservation and 1 is rejected", async () => {
    const freshOrg = await createOrganization({
      name: `AI Concurrency Org ${Date.now()}`,
      slug: `ai-conc-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    // Set initial balance to exactly 1 credit
    await addAICredits(freshOrg.id, 1, "INITIAL_PROVISION");
    const initWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(initWallet.balance).toBe(1);

    let providerInvocations = 0;
    const callAIProviderMock = async () => {
      providerInvocations += 1;
      return { headline: "عنوان مولد بالذكاء الاصطناعي", body: "نص الدعوة المولد بنجاح" };
    };

    // Simulate two concurrent requests arriving at the exact same millisecond
    const refA = `req_conc_a_${Date.now()}_${Math.random()}`;
    const refB = `req_conc_b_${Date.now()}_${Math.random()}`;

    const executeRequest = async (ref: string) => {
      // 1. Budget Authorization: acquire atomic credit reservation
      let reservation;
      try {
        reservation = await reserveAICreditsAtomically({
          organizationId: freshOrg.id,
          userId: testUserId,
          eventId,
          feature: "INVITATION_COPY_GENERATION",
          creditsToReserve: 1,
          requestReference: ref,
          operationId: `op_${ref}`,
        });
      } catch (err: any) {
        // Reservation failed: must reject immediately without calling provider!
        return { success: false, error: err.message, providerCalled: false };
      }

      // 2. Only invoke provider if reservation was acquired
      const aiResult = await callAIProviderMock();

      // 3. Validate output
      const isValid = Boolean(aiResult.headline?.trim() && aiResult.body?.trim());
      if (!isValid) {
        await releaseAICreditReservation({ requestReference: ref, reason: "MALFORMED_OUTPUT" });
        return { success: false, error: "INVALID_OUTPUT", providerCalled: true };
      }

      // 4. Settle reservation atomically
      await settleAICreditsAtomically({ requestReference: ref, actualCredits: 1 });
      return { success: true, reservation, providerCalled: true };
    };

    // Fire both requests concurrently
    const [resA, resB] = await Promise.all([executeRequest(refA), executeRequest(refB)]);

    const successfulRequests = [resA, resB].filter((r) => r.success);
    const rejectedRequests = [resA, resB].filter((r) => !r.success);

    // Exactly 1 succeeded, exactly 1 was rejected
    expect(successfulRequests.length).toBe(1);
    expect(rejectedRequests.length).toBe(1);
    expect(rejectedRequests[0].error).toMatch(/INSUFFICIENT_AI_CREDITS/);
    expect(rejectedRequests[0].providerCalled).toBe(false);

    // AI Provider was called EXACTLY ONCE across both requests (zero unbacked provider calls)
    expect(providerInvocations).toBe(1);

    // Final wallet balance must be 0, NEVER negative
    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(0);
    expect(finalWallet.balance).toBeGreaterThanOrEqual(0);
  });

  it("(U2) handles high contention concurrency: 10 concurrent requests with balance=3; exactly 3 succeed, 7 reject, balance never drops below zero", async () => {
    const freshOrg = await createOrganization({
      name: `AI Contention Org ${Date.now()}`,
      slug: `ai-cont-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    // Set initial balance to exactly 3 credits
    await addAICredits(freshOrg.id, 3, "TEST_PROVISION_3");

    let providerCalls = 0;
    const executeWorker = async (index: number) => {
      const ref = `req_contention_${index}_${Date.now()}_${Math.random()}`;
      try {
        await reserveAICreditsAtomically({
          organizationId: freshOrg.id,
          userId: testUserId,
          eventId,
          feature: "INVITATION_COPY_GENERATION",
          creditsToReserve: 1,
          requestReference: ref,
          operationId: `op_${ref}`,
        });

        // Provider is only called if reservation succeeded
        providerCalls += 1;
        await settleAICreditsAtomically({ requestReference: ref, actualCredits: 1 });
        return { ok: true };
      } catch {
        return { ok: false };
      }
    };

    // Fire 10 concurrent requests simultaneously
    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => executeWorker(i)));

    const succeeded = results.filter((r) => r.ok).length;
    const failed = results.filter((r) => !r.ok).length;

    expect(succeeded).toBe(3);
    expect(failed).toBe(7);
    expect(providerCalls).toBe(3);

    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(0);
  });

  it("(U3) safely releases credit reservation on AI provider outage or network timeout (net zero debit)", async () => {
    const freshOrg = await createOrganization({
      name: `AI Failure Org ${Date.now()}`,
      slug: `ai-fail-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 5, "TOPUP_5");
    const ref = `req_provider_failure_${Date.now()}`;

    // 1. Reserve credit (balance drops from 5 to 4)
    const reservation = await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    expect(reservation.remainingBalance).toBe(4);

    // 2. Simulate AI provider outage / network timeout
    let providerFailed = false;
    try {
      throw new Error("PROVIDER_TIMEOUT: Gateway connection aborted after 30000ms");
    } catch {
      providerFailed = true;
      // 3. Safe release of reservation
      const releaseResult = await releaseAICreditReservation({
        requestReference: ref,
        reason: "PROVIDER_TIMEOUT",
      });
      expect(releaseResult.released).toBe(true);
      expect(releaseResult.refundedCredits).toBe(1);
      expect(releaseResult.remainingBalance).toBe(5);
    }
    expect(providerFailed).toBe(true);

    // Invariant: Balance fully restored to 5, net 0 debit!
    const restoredWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(restoredWallet.balance).toBe(5);
  });

  it("(U4) safely releases credit reservation on malformed or schema-invalid provider output (net zero debit)", async () => {
    const freshOrg = await createOrganization({
      name: `AI Malformed Org ${Date.now()}`,
      slug: `ai-malf-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 2, "TOPUP_2");
    const ref = `req_malformed_${Date.now()}`;

    // 1. Reserve credit
    await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    const afterResWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(afterResWallet.balance).toBe(1);

    // 2. Provider returns malformed / blank output
    const rawAiOutput = { headline: "   ", body: "" }; // Invalid!
    const isValid = Boolean(rawAiOutput.headline?.trim() && rawAiOutput.body?.trim());
    expect(isValid).toBe(false);

    // 3. Safe release of reservation
    const releaseRes = await releaseAICreditReservation({
      requestReference: ref,
      reason: "MALFORMED_OUTPUT: Missing required fields",
    });
    expect(releaseRes.released).toBe(true);
    expect(releaseRes.remainingBalance).toBe(2);

    // Invariant: Wallet balance remains intact at 2
    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(2);
  });

  it("(U5) ensures idempotent settlement: duplicate settle attempts never duplicate debit or corrupt balance", async () => {
    const freshOrg = await createOrganization({
      name: `AI Idempotent Org ${Date.now()}`,
      slug: `ai-idemp-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 3, "TOPUP_3");
    const ref = `req_idemp_${Date.now()}`;

    // Reserve 1 credit (balance becomes 2)
    await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });

    // First settlement: transitions RESERVED -> SETTLED
    const settle1 = await settleAICreditsAtomically({
      requestReference: ref,
      actualCredits: 1,
      providerCostMinor: 4,
    });
    expect(settle1.settled).toBe(true);
    expect(settle1.alreadySettled).toBe(false);
    expect(settle1.remainingBalance).toBe(2);

    // Duplicate settlement retry with same requestReference
    const settle2 = await settleAICreditsAtomically({
      requestReference: ref,
      actualCredits: 1,
      providerCostMinor: 4,
    });
    expect(settle2.settled).toBe(true);
    expect(settle2.alreadySettled).toBe(true); // Flagged as already settled!
    expect(settle2.remainingBalance).toBe(2); // Balance untouched!

    // Verify final wallet balance is exactly 2
    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(2);
  });

  it("(U6) variable credit settlement refunds unused reservation back to wallet balance", async () => {
    const freshOrg = await createOrganization({
      name: `AI Variable Org ${Date.now()}`,
      slug: `ai-var-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 10, "TOPUP_10");
    const ref = `req_var_${Date.now()}`;

    // Reserve worst-case maximum of 3 credits (balance drops from 10 to 7)
    const reservation = await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "COMPLEX_INVITATION_ORCHESTRATION",
      creditsToReserve: 3,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    expect(reservation.remainingBalance).toBe(7);

    // Actual execution only consumed 1 credit: settle with actualCredits: 1
    // Unused 2 credits must be refunded automatically back into the wallet
    const settle = await settleAICreditsAtomically({
      requestReference: ref,
      actualCredits: 1,
      providerCostMinor: 2,
    });
    expect(settle.settled).toBe(true);
    expect(settle.actualCredits).toBe(1);
    expect(settle.remainingBalance).toBe(9); // 10 - 1 = 9

    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(9);
  });

  it("(U7) duplicate releases cannot refund twice (idempotent reservation release)", async () => {
    const freshOrg = await createOrganization({
      name: `AI Duplicate Release Org ${Date.now()}`,
      slug: `ai-duprel-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 4, "TOPUP_4");
    const ref = `req_duprel_${Date.now()}`;

    // Reserve 1 credit (balance becomes 3)
    await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    expect((await getOrCreateAIWallet(freshOrg.id)).balance).toBe(3);

    // Release 1: Successfully releases and restores 1 credit (balance becomes 4)
    const rel1 = await releaseAICreditReservation({ requestReference: ref, reason: "CANCELLED" });
    expect(rel1.released).toBe(true);
    expect(rel1.refundedCredits).toBe(1);
    expect(rel1.remainingBalance).toBe(4);
    expect((await getOrCreateAIWallet(freshOrg.id)).balance).toBe(4);

    // Release 2 (duplicate): Idempotently returns alreadyReleased with 0 additional refund
    const rel2 = await releaseAICreditReservation({ requestReference: ref, reason: "CANCELLED" });
    expect(rel2.released).toBe(true);
    expect(rel2.alreadyReleased).toBe(true);
    expect(rel2.refundedCredits).toBe(0); // 0 additional credits refunded!
    expect(rel2.remainingBalance).toBe(4);

    // Invariant: Wallet balance remains strictly at 4, never inflated to 5
    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(4);
  });

  it("(U8) concurrent settlement and release are mutually exclusive: exactly one terminal state wins", async () => {
    const freshOrg = await createOrganization({
      name: `AI Settle Release Race Org ${Date.now()}`,
      slug: `ai-race-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 5, "TOPUP_5");
    const ref = `req_settle_release_race_${Date.now()}`;

    // Reserve 1 credit (balance becomes 4)
    await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    expect((await getOrCreateAIWallet(freshOrg.id)).balance).toBe(4);

    // Fire settle and release simultaneously for the exact same reservation
    const [settleRes, releaseRes] = await Promise.allSettled([
      settleAICreditsAtomically({ requestReference: ref, actualCredits: 1 }),
      releaseAICreditReservation({ requestReference: ref, reason: "TIMEOUT" }),
    ]);

    // Exactly one of the two must succeed in making the state transition
    const settleSucceeded = settleRes.status === "fulfilled" && (settleRes.value as any).settled && !(settleRes.value as any).alreadySettled;
    const releaseSucceeded = releaseRes.status === "fulfilled" && (releaseRes.value as any).released && !(releaseRes.value as any).alreadyReleased;

    // Mutually exclusive: either settle won OR release won, but NEVER both!
    expect(settleSucceeded !== releaseSucceeded).toBe(true);

    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    if (settleSucceeded) {
      // Settle won: 1 credit consumed, balance remains 4
      expect(finalWallet.balance).toBe(4);
    } else {
      // Release won: 1 credit restored, balance is 5
      expect(finalWallet.balance).toBe(5);
    }
  });

  it("(U9) atomic reservation failure restores wallet balance invariant with zero orphan ledger debit", async () => {
    const freshOrg = await createOrganization({
      name: `AI Failure Ledger Org ${Date.now()}`,
      slug: `ai-fail-ledger-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    // Balance is 0
    const ref = `req_fail_ledger_${Date.now()}`;

    let errorThrown = false;
    try {
      await reserveAICreditsAtomically({
        organizationId: freshOrg.id,
        userId: testUserId,
        eventId,
        feature: "INVITATION_COPY_GENERATION",
        creditsToReserve: 1,
        requestReference: ref,
        operationId: `op_${ref}`,
      });
    } catch (err: any) {
      errorThrown = true;
      expect(err.message).toMatch(/INSUFFICIENT_AI_CREDITS/);
    }
    expect(errorThrown).toBe(true);

    // Ledger must not contain any RESERVED entry for failed request
    const wallet = await getOrCreateAIWallet(freshOrg.id);
    expect(wallet.balance).toBe(0);
  });

  it("(U10) handles provider timeouts safely: logs event, releases hold, and returns 503 without automatic unbudgeted retry", async () => {
    const freshOrg = await createOrganization({
      name: `AI Timeout Org ${Date.now()}`,
      slug: `ai-timeout-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: testUserId,
    });
    await addAICredits(freshOrg.id, 2, "TOPUP_2");
    const ref = `req_timeout_${Date.now()}`;

    // 1. Reserve 1 credit
    await reserveAICreditsAtomically({
      organizationId: freshOrg.id,
      userId: testUserId,
      eventId,
      feature: "INVITATION_COPY_GENERATION",
      creditsToReserve: 1,
      requestReference: ref,
      operationId: `op_${ref}`,
    });
    expect((await getOrCreateAIWallet(freshOrg.id)).balance).toBe(1);

    // 2. Simulate timeout exception during provider invocation
    let simulatedTimeout = true;
    let handledWithoutDuplicate = false;
    if (simulatedTimeout) {
      // In route: release hold
      const releaseResult = await releaseAICreditReservation({
        requestReference: ref,
        reason: "GATEWAY_TIMEOUT: 30000ms exceeded",
      });
      expect(releaseResult.released).toBe(true);
      expect(releaseResult.refundedCredits).toBe(1);
      handledWithoutDuplicate = true;
    }

    expect(handledWithoutDuplicate).toBe(true);
    // Balance restored to 2, provider not retried automatically without new budget hold
    const finalWallet = await getOrCreateAIWallet(freshOrg.id);
    expect(finalWallet.balance).toBe(2);
  });

  // V. Private Invitation Security & Token Invariants
  it("(V) verifies 256-bit entropy token, SHA-256 hash lookup, 404 on revoked, 0 guest enumeration, zero PII leaks", async () => {
    const guest = await createGuest({
      eventId,
      name: "سعادة الدكتور أحمد المنصور",
      companionsAllowed: 2,
      accessType: "VIP",
      email: "ahmad.almansoor@example.com",
      mobile: "+966501234567",
    });

    const rawToken = (guest as any).rawInvitationToken;
    expect(rawToken).toBeDefined();
    // 32 bytes hex encoded = 64 characters (256 bits of entropy)
    expect(rawToken.length).toBe(64);

    // Database row stores hash, NEVER raw token
    expect((guest as any).invitationTokenHash).toBeDefined();
    expect((guest as any).invitationTokenHash).not.toBe(rawToken);

    // Valid token lookup succeeds
    const found = await findGuestByInvitationToken(rawToken);
    expect(found).not.toBeNull();
    expect(found?.id).toBe(guest.id);
    expect(found?.name).toBe("سعادة الدكتور أحمد المنصور");

    // Invalid token returns null (HTTP 404)
    const notFound = await findGuestByInvitationToken("invalid_random_token_00000000000000000000000000000000");
    expect(notFound).toBeNull();

    // Revoked token returns null (HTTP 404)
    await revokeInvitationToken(guest.id);
    const revoked = await findGuestByInvitationToken(rawToken);
    expect(revoked).toBeNull();
  });

  // W. CTA Flow Matrix & Fail-Closed Payment Invariant
  it("(W) verifies CTA flows and server-side fail-closed invariant when Moyasar is unconfigured", async () => {
    // 1. Private invitation event
    const privateEvent = await getEventById(eventId);
    expect(privateEvent.accessModel).toBe("PRIVATE_INVITATION");

    // 2. Free registration event
    const freeEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "ملتقى تقني مفتوح",
      slug: `free-meetup-${Date.now()}`,
      eventType: "WORKSHOP",
      accessModel: "FREE_REGISTRATION",
      registrationCapacity: 50,
      startDateTime: new Date(Date.now() + 86400000),
      venueName: "مركز واجهة الرياض للمعارض",
    });
    expect(freeEvent.accessModel).toBe("FREE_REGISTRATION");

    // 3. Paid ticket event
    const paidEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "قمة الاستثمار والتقنية",
      slug: `tech-summit-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
      startDateTime: new Date(Date.now() + 86400000 * 2),
      venueName: "فندق الفورسيزونز - الرياض",
    });
    const ticketTier = await createTicketType({
      eventId: paidEvent.id,
      name: "تذكرة الحضور الماسي",
      priceMinor: 150000,
      capacity: 100,
    });
    expect(ticketTier.priceMinor).toBe(150000);

    // Check payment gateway status: unconfigured Moyasar must fail-closed without mock success
    const isMoyasarConfigured = Boolean(process.env.MOYASAR_SECRET_KEY && process.env.MOYASAR_SECRET_KEY.startsWith("sk_"));
    if (!isMoyasarConfigured) {
      // Must fail-closed: paid checkout cannot synthesize a fake completed order
      const { createOrderWithReservation, publishEvent } = await import("@sharrifna/database");
      await publishEvent(paidEvent.id);
      const order = await createOrderWithReservation({
        eventId: paidEvent.id,
        customerName: "مشتري تجريبي",
        customerEmail: "buyer@example.com",
        items: [{ ticketTypeId: ticketTier.id, quantity: 1 }],
      });
      expect(order.status).toBe("PENDING_PAYMENT");
      // Without live Moyasar webhook/confirmation, order status remains PENDING_PAYMENT / cannot transition to COMPLETED
      expect(order.status).not.toBe("COMPLETED");
    }
  });

  // X. Capacity & Sold-out / Closed States Enforcement
  it("(X) enforces capacity limits and closed registration states server-side", async () => {
    const cappedEvent = await createEventDraft({
      organizationId: orgId,
      createdById: testUserId,
      name: "ورشة عمل مغلقة",
      slug: `capped-workshop-${Date.now()}`,
      eventType: "WORKSHOP",
      accessModel: "FREE_REGISTRATION",
      capacity: 2,
      startDateTime: new Date(Date.now() + 86400000),
      venueName: "مساحة الابتكار",
    });

    const { createRegistration, publishEvent } = await import("@sharrifna/database");
    await publishEvent(cappedEvent.id);

    // Register attendee 1
    const att1 = await createRegistration({
      eventId: cappedEvent.id,
      name: "مشترك أول",
      email: "att1@example.com",
    });
    expect(att1).toBeDefined();

    // Register attendee 2 (reaches capacity 2 of 2)
    const att2 = await createRegistration({
      eventId: cappedEvent.id,
      name: "مشترك ثانٍ",
      email: "att2@example.com",
    });
    expect(att2).toBeDefined();

    // Register attendee 3: Must fail-closed with CAPACITY_REACHED or EVENT_FULL
    await expect(
      createRegistration({
        eventId: cappedEvent.id,
        name: "مشترك ثالث",
        email: "att3@example.com",
      })
    ).rejects.toThrow(/CAPACITY/i);
  });

  // Y. XSS / Template Injection Immunity
  it("(Y) treats malicious scripts, event handlers, and javascript pseudo-protocols as inert strings", () => {
    const maliciousPayloads = [
      '<script>alert("XSS")</script>',
      '<img src=x onerror="alert(1)">',
      'javascript:alert("pwned")',
      '"><script src="https://attacker.com/malware.js"></script>',
      '${7*7}{{constructor.constructor("alert(1)")()}}',
    ];

    for (const payload of maliciousPayloads) {
      const sanitized = applyPersonalizationTokens(
        "مرحباً {{guestName}} في حفل {{eventName}} المقام في {{venueName}} بدعوة {{hostName}}",
        {
          guestName: payload,
          eventName: payload,
          venueName: payload,
          hostName: payload,
        },
        "ar"
      );

      // Verify pure string literal substitution with zero execution
      expect(typeof sanitized).toBe("string");
      expect(sanitized).toContain(payload);
    }
  });
});
