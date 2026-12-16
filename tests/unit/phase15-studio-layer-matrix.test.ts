import { describe, it, expect, beforeEach } from "vitest";
import {
  createOrganization,
  createEventDraft,
  getEventById,
  upsertInvitationDraft,
  getInvitationByEvent,
  normalizeLayerDocument,
  createDefaultLayerDocument,
  updateCanvasBackground,
  addTextLayer,
  updateTextLayer,
  deleteTextLayer,
  reorderLayers,
  toggleLayerVisibility,
  generateInvitationSvg,
  generateLocalMockArtwork,
  sanitizeSvgColor,
  sanitizeSvgImageUrl,
  xmlEscape,
  MockArtworkStyle,
  InvitationLayerDocument,
  InvitationTextLayer,
  EXPORT_FORMATS,
  EXPORT_CAPABILITIES,
  validateExportRequest,
  buildPdfFromJpeg,
  getStudioPlanCapabilities,
  seedDefaultInvitationTemplates,
  getInvitationTemplates,
  getInvitationTemplateById,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

describe("Phase 15: Invitation & Experience Studio 2.0 Comprehensive Matrix Suite", () => {
  let orgId: string;
  let eventId: string;
  let attackerOrgId: string;
  const ownerUserId = `usr_owner_${Date.now()}`;
  const attackerUserId = `usr_attacker_${Date.now()}`;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();
    await seedDefaultInvitationTemplates();

    const org = await createOrganization({
      name: `Studio Co ${Date.now()}`,
      slug: `studio-co-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: ownerUserId,
    });
    orgId = org.id;

    const attackerOrg = await createOrganization({
      name: `Attacker Org ${Date.now()}`,
      slug: `attacker-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: attackerUserId,
    });
    attackerOrgId = attackerOrg.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: ownerUserId,
      name: "حفل الاستقبال واليوبيل الفضي",
      slug: `silver-jubilee-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "GALA",
      accessModel: "INVITATION_ONLY",
      startDateTime: new Date("2026-11-20T20:00:00Z"),
      venueName: "قصر الثقافة والمؤتمرات",
      address: "طريق الملك فهد، الرياض",
    });
    eventId = event.id;
  });

  // =========================================================================
  // SUITE 1: BACKGROUND ARTWORK & SIMULATED GENERATOR
  // =========================================================================
  describe("Suite 1: Background Artwork & Deterministic Mock Generator", () => {
    it("generates deterministic vector mock artwork across all 5 styles with zero credit cost and explicit simulation label", () => {
      const styles: MockArtworkStyle[] = [
        "ARABESQUE_GOLD",
        "ROYAL_MINIMAL",
        "DARK_MARBLE",
        "EMERALD_FLORAL",
        "GEOMETRIC_LATTICE",
      ];

      for (const style of styles) {
        const art = generateLocalMockArtwork("خلفية فنية فاخرة للمناسبة", style);

        expect(art).toBeDefined();
        expect(art.id).toMatch(/^mock_art_/);
        expect(art.style).toBe(style);
        expect(art.isSimulated).toBe(true); // Must be explicitly labeled as simulated
        expect(art.creditCost).toBe(0); // Zero credit consumption
        expect(art.svgDataUri.startsWith("data:image/svg+xml;base64,")).toBe(true);
        expect(art.nameAr.length).toBeGreaterThan(0);
        expect(art.nameEn.length).toBeGreaterThan(0);
        expect(art.descriptionAr).toContain("المحاكاة المحلي");

        // Verify data URI decodes into valid SVG markup
        const base64Data = art.svgDataUri.replace("data:image/svg+xml;base64,", "");
        const decodedSvg = Buffer.from(base64Data, "base64").toString("utf-8");
        expect(decodedSvg).toContain("<svg");
        expect(decodedSvg).toContain('viewBox="0 0 800 1130"');
        expect(decodedSvg).toContain("</svg>");
      }
    });

    it("guarantees no user-provided prompt or text is baked into generated background vectors", () => {
      const userSensitiveText = "SECRET_USER_NAME_12345_CONFERENCE";
      const art = generateLocalMockArtwork(userSensitiveText, "ARABESQUE_GOLD");
      const base64Data = art.svgDataUri.replace("data:image/svg+xml;base64,", "");
      const decodedSvg = Buffer.from(base64Data, "base64").toString("utf-8");

      // Verify that the generated background SVG contains ZERO user-provided text or <text> elements
      expect(decodedSvg).not.toContain(userSensitiveText);
      expect(decodedSvg).not.toContain("<text");
      expect(decodedSvg).not.toContain("</text>");
    });
  });

  // =========================================================================
  // SUITE 2: BACKGROUND REGENERATION WITHOUT TEXT LOSS
  // =========================================================================
  describe("Suite 2: Background Regeneration Without Text Loss", () => {
    it("updating or regenerating canvas background strictly preserves all text layers and properties", () => {
      const initialDoc = createDefaultLayerDocument({
        event: { name: "ملتقى القيادات" },
        invitation: { headline: "دعوة رسمية خاصة" },
      });
      const originalLayers = JSON.parse(JSON.stringify(initialDoc.layers));

      // 1. Update background to image URL
      const updatedDoc = updateCanvasBackground(initialDoc, {
        backgroundType: "IMAGE_URL",
        backgroundImageUrl: "https://assets.sharrifna.com/backgrounds/luxury-gold-mesh.webp",
        overlayOpacity: 0.65,
        backgroundColor: "#0C0A0A",
      });

      expect(updatedDoc.canvas.backgroundType).toBe("IMAGE_URL");
      expect(updatedDoc.canvas.backgroundImageUrl).toBe("https://assets.sharrifna.com/backgrounds/luxury-gold-mesh.webp");
      expect(updatedDoc.canvas.overlayOpacity).toBe(0.65);

      // Verify text layers remain 100% identical
      expect(updatedDoc.layers.length).toBe(originalLayers.length);
      for (let i = 0; i < updatedDoc.layers.length; i++) {
        expect(updatedDoc.layers[i].id).toBe(originalLayers[i].id);
        expect(updatedDoc.layers[i].content).toBe(originalLayers[i].content);
        expect(updatedDoc.layers[i].x).toBe(originalLayers[i].x);
        expect(updatedDoc.layers[i].y).toBe(originalLayers[i].y);
        expect(updatedDoc.layers[i].width).toBe(originalLayers[i].width);
        expect(updatedDoc.layers[i].fontFamily).toBe(originalLayers[i].fontFamily);
        expect(updatedDoc.layers[i].fontSize).toBe(originalLayers[i].fontSize);
        expect(updatedDoc.layers[i].color).toBe(originalLayers[i].color);
        expect(updatedDoc.layers[i].textAlign).toBe(originalLayers[i].textAlign);
        expect(updatedDoc.layers[i].direction).toBe(originalLayers[i].direction);
      }

      // 2. Regenerate with mock artwork
      const mockArt = generateLocalMockArtwork("نمط أرابيسك ملكي", "ARABESQUE_GOLD");
      const regeneratedDoc = updateCanvasBackground(updatedDoc, {
        backgroundType: "IMAGE_URL",
        backgroundImageUrl: mockArt.svgDataUri,
        overlayOpacity: 0.35,
      });

      expect(regeneratedDoc.canvas.backgroundImageUrl).toBe(mockArt.svgDataUri);
      expect(regeneratedDoc.layers.length).toBe(originalLayers.length);
      expect(regeneratedDoc.layers[1].content).toBe("دعوة رسمية خاصة");
    });
  });

  // =========================================================================
  // SUITE 3: LAYER EDITING, TYPOGRAPHY, POSITIONING & STACK ORDERING
  // =========================================================================
  describe("Suite 3: Layer Editing, Typography, Positioning & Stack Ordering", () => {
    it("supports adding, updating, toggling visibility, reordering, and deleting layers", () => {
      let doc = createDefaultLayerDocument({});
      const initialCount = doc.layers.length;

      // Add custom VIP layer
      doc = addTextLayer(doc, {
        id: "layer_vip_badge",
        nameAr: "شارة كبار الضيوف",
        nameEn: "VIP Badge",
        content: "★ ضيف شرف استثنائي ★",
        x: 50,
        y: 90,
        width: 70,
        fontSize: 16,
        color: "#FFD700",
        fontFamily: "Cairo",
        textAlign: "center",
        direction: "rtl",
      });
      expect(doc.layers.length).toBe(initialCount + 1);

      const added = doc.layers.find((l) => l.id === "layer_vip_badge");
      expect(added).toBeDefined();
      expect(added?.content).toBe("★ ضيف شرف استثنائي ★");
      expect(added?.fontSize).toBe(16);

      // Edit layer properties
      doc = updateTextLayer(doc, "layer_vip_badge", {
        content: "★ ضيوف المنصة الملكية ★",
        fontSize: 20,
        fontWeight: "bold",
        x: 48,
        color: "#D5B490",
      });
      const edited = doc.layers.find((l) => l.id === "layer_vip_badge");
      expect(edited?.content).toBe("★ ضيوف المنصة الملكية ★");
      expect(edited?.fontSize).toBe(20);
      expect(edited?.color).toBe("#D5B490");
      expect(edited?.x).toBe(48);

      // Toggle visibility
      expect(edited?.visible).toBe(true);
      doc = toggleLayerVisibility(doc, "layer_vip_badge");
      expect(doc.layers.find((l) => l.id === "layer_vip_badge")?.visible).toBe(false);

      // Reorder layers (bring to top)
      const maxZBefore = Math.max(...doc.layers.map((l) => l.zIndex));
      doc = reorderLayers(doc, "layer_vip_badge", "top");
      const topLayer = doc.layers.find((l) => l.id === "layer_vip_badge");
      expect(topLayer?.zIndex).toBeGreaterThan(maxZBefore);

      // Delete layer
      doc = deleteTextLayer(doc, "layer_vip_badge");
      expect(doc.layers.find((l) => l.id === "layer_vip_badge")).toBeUndefined();
      expect(doc.layers.length).toBe(initialCount);
    });
  });

  // =========================================================================
  // SUITE 4: SAVE, CLOSE & REOPEN PERSISTENCE
  // =========================================================================
  describe("Suite 4: Save, Close & Reopen Persistence", () => {
    it("saves custom layer document and restores it identically upon reopen", async () => {
      const customDoc: InvitationLayerDocument = {
        version: "1.0",
        canvas: {
          width: 800,
          height: 1130,
          backgroundType: "COLOR",
          backgroundColor: "#0D0C0B",
          overlayOpacity: 0.5,
        },
        layers: [
          {
            id: "custom_title",
            type: "text",
            nameAr: "عنوان الاحتفال التكريمي",
            nameEn: "Honor Gala Title",
            content: "حفل اليوبيل الذهبي 50 عاماً من العطاء",
            x: 50,
            y: 25,
            width: 90,
            zIndex: 1,
            visible: true,
            locked: false,
            fontFamily: "Amiri",
            fontSize: 34,
            fontWeight: "bold",
            color: "#D5B490",
            textAlign: "center",
            direction: "rtl",
            lineHeight: 1.4,
            letterSpacing: 1,
          },
          {
            id: "custom_guest",
            type: "text",
            nameAr: "اسم الضيف المخصص",
            nameEn: "Custom Guest Name",
            content: "{{guestName}}",
            x: 50,
            y: 45,
            width: 80,
            zIndex: 2,
            visible: true,
            locked: false,
            fontFamily: "Tajawal",
            fontSize: 26,
            fontWeight: "600",
            color: "#FFFFFF",
            textAlign: "center",
            direction: "rtl",
            lineHeight: 1.5,
            letterSpacing: 0,
          },
        ],
        updatedAt: new Date().toISOString(),
      };

      // Save draft with custom layer architecture
      const saved = await upsertInvitationDraft({
        eventId,
        headline: "حفل اليوبيل الذهبي",
        layoutConfig: customDoc,
      });

      expect(saved).toBeDefined();
      expect(saved.layoutConfig).toBeDefined();
      expect(saved.layoutConfig.layers.length).toBe(2);

      // Reopen via getInvitationByEvent
      const reopened = await getInvitationByEvent(eventId);
      expect(reopened).toBeDefined();
      const reopenedDoc: InvitationLayerDocument = reopened?.layoutConfig;

      expect(reopenedDoc.version).toBe("1.0");
      expect(reopenedDoc.canvas.backgroundColor).toBe("#0D0C0B");
      expect(reopenedDoc.layers.length).toBe(2);

      const titleLayer = reopenedDoc.layers.find((l) => l.id === "custom_title");
      expect(titleLayer?.content).toBe("حفل اليوبيل الذهبي 50 عاماً من العطاء");
      expect(titleLayer?.fontFamily).toBe("Amiri");
      expect(titleLayer?.fontSize).toBe(34);
      expect(titleLayer?.color).toBe("#D5B490");

      const guestLayer = reopenedDoc.layers.find((l) => l.id === "custom_guest");
      expect(guestLayer?.content).toBe("{{guestName}}");
      expect(guestLayer?.fontFamily).toBe("Tajawal");
      expect(guestLayer?.fontSize).toBe(26);
    });
  });

  // =========================================================================
  // SUITE 5: ARABIC RTL, ENGLISH LTR & MIXED CONTENT
  // =========================================================================
  describe("Suite 5: Arabic RTL, English LTR & Mixed Content", () => {
    it("handles Arabic RTL, English LTR, and mixed direction text with unicode-bidi isolation", () => {
      let doc = createDefaultLayerDocument({});

      // Arabic RTL layer
      doc = addTextLayer(doc, {
        id: "layer_ar",
        content: "أهلاً وسهلاً بحضوركم الكريم يا {{guestName}}",
        direction: "rtl",
        textAlign: "right",
      });

      // English LTR layer
      doc = addTextLayer(doc, {
        id: "layer_en",
        content: "Cordially inviting {{guestName}} to {{eventName}}",
        direction: "ltr",
        textAlign: "left",
        fontFamily: "Playfair Display",
      });

      // Mixed direction layer
      doc = addTextLayer(doc, {
        id: "layer_mixed",
        content: "تنظيم شركة SHARRIFNA LUXURY في قاعة Hall A بتاريخ 2026-11-20",
        direction: "auto",
        textAlign: "center",
      });

      const svg = generateInvitationSvg(doc, {
        previewTokens: {
          guestName: "معالي المهندس عادل",
          eventName: "القمة التقنية",
        },
        locale: "ar",
      });

      expect(svg).toContain("معالي المهندس عادل");
      expect(svg).toContain("القمة التقنية");
      expect(svg).toContain('direction="rtl"');
      expect(svg).toContain('direction="ltr"');
      expect(svg).toContain('direction="auto"');
      expect(svg).toContain('unicode-bidi="isolate"');
    });
  });

  // =========================================================================
  // SUITE 6: SVG SANITIZATION, XML ESCAPING & SECURITY
  // =========================================================================
  describe("Suite 6: SVG Sanitization, XML Escaping & Security", () => {
    it("escapes XML entities and prevents tag breakout or script injection", () => {
      let doc = createDefaultLayerDocument({});

      doc = addTextLayer(doc, {
        id: "layer_xss_test",
        content: 'دعوة خاصة: <script>alert("hacked")</script> & "مرحبا" \'بالجميع\'',
      });

      const svg = generateInvitationSvg(doc, {
        previewTokens: {
          guestName: 'أحمد & شركاؤه <VIP> "الموقرين"',
        },
      });

      expect(svg).not.toContain("<script>");
      expect(svg).not.toContain("</script>");
      expect(svg).toContain("&lt;script&gt;alert(&quot;hacked&quot;)&lt;/script&gt;");
      expect(svg).toContain("&amp; &quot;مرحبا&quot; &apos;بالجميع&apos;");
    });

    it("safely handles personalization tokens containing regex special characters ($1, $$, $&)", () => {
      let doc = createDefaultLayerDocument({});
      doc = addTextLayer(doc, {
        id: "layer_dollar_test",
        content: "تهنئة خاصة إلى {{guestName}} بمناسبة {{eventName}}",
      });

      const trickyTokens = {
        guestName: "د. خالد $100 و $$50 و $& المميز",
        eventName: "المؤتمر السنوي $1",
      };

      const svg = generateInvitationSvg(doc, {
        previewTokens: trickyTokens,
      });

      // Must preserve literal $100, $$50, $&, and $1 without regex corruption
      expect(svg).toContain("د. خالد $100 و $$50 و $&amp; المميز");
      expect(svg).toContain("المؤتمر السنوي $1");
    });

    it("rejects malicious URL protocols in background images", () => {
      let doc = createDefaultLayerDocument({});

      // Attempt javascript: protocol
      doc = updateCanvasBackground(doc, {
        backgroundType: "IMAGE_URL",
        backgroundImageUrl: "javascript:alert('XSS')",
      });
      let svg = generateInvitationSvg(doc);
      expect(svg).not.toContain("javascript:");
      expect(svg).not.toContain("<image");

      // Attempt data:text/html protocol
      doc = updateCanvasBackground(doc, {
        backgroundType: "IMAGE_URL",
        backgroundImageUrl: "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
      });
      svg = generateInvitationSvg(doc);
      expect(svg).not.toContain("data:text/html");
      expect(svg).not.toContain("<image");
    });

    it("sanitizes out-of-bounds coordinates and repairs corrupted layout document", () => {
      const corruptedInput = {
        version: "1.0",
        canvas: {
          width: -900,
          backgroundColor: "not-a-color",
        },
        layers: [
          {
            id: "corrupted_1",
            x: 99999, // Out of bounds
            y: -50,   // Out of bounds
            width: 2, // Below min 10
            fontSize: 999, // Above max 120
            opacity: 3,    // Above max 1
            fontWeight: "invalid_weight",
          },
        ],
      };

      const repaired = normalizeLayerDocument(corruptedInput);
      expect(repaired.canvas.width).toBe(800);
      const layer = repaired.layers[0];
      expect(layer.x).toBe(100); // Clamped
      expect(layer.y).toBe(0);   // Clamped
      expect(layer.width).toBe(10); // Clamped to min 10
      expect(layer.fontSize).toBe(120); // Clamped to max 120
      expect(layer.opacity).toBe(1); // Clamped to max 1
      expect(layer.fontWeight).toBe("normal");
    });

    it("enforces multi-tenant authorization security", async () => {
      const event = await getEventById(eventId);
      expect(event).toBeDefined();

      expect(() => {
        requireEventAccess(
          {
            user: { id: attackerUserId, email: "attacker@other.com", fullName: "Attacker", isVerified: true },
            organizationId: attackerOrgId,
            role: "OWNER",
          },
          event.organizationId
        );
      }).toThrow(/Cross-organization access forbidden/);
    });
  });

  // =========================================================================
  // SUITE 7: EXPORT FORMAT MATRIX & GOVERNANCE
  // =========================================================================
  describe("Suite 7: Export Format Matrix & Governance", () => {
    it("strictly verifies export availability and rejects unsupported formats with explicit owner decision references", () => {
      // 1. Vector SVG is AVAILABLE
      const svgRes = validateExportRequest("SVG");
      expect(svgRes.allowed).toBe(true);
      expect(svgRes.capability.isAvailable).toBe(true);
      expect(svgRes.capability.format).toBe("SVG");
      expect(svgRes.capability.mimeType).toBe("image/svg+xml");

      // 2. High-Res PNG is AVAILABLE (Decision B1 client canvas)
      const pngRes = validateExportRequest("PNG");
      expect(pngRes.allowed).toBe(true);
      expect(pngRes.capability.isAvailable).toBe(true);
      expect(pngRes.capability.format).toBe("PNG");
      expect(pngRes.capability.mimeType).toBe("image/png");

      // 3. Compressed JPEG is AVAILABLE (Decision B1 client canvas)
      const jpegRes = validateExportRequest("JPEG");
      expect(jpegRes.allowed).toBe(true);
      expect(jpegRes.capability.isAvailable).toBe(true);
      expect(jpegRes.capability.format).toBe("JPEG");
      expect(jpegRes.capability.mimeType).toBe("image/jpeg");

      // 4. Print-Ready PDF is AVAILABLE (Decision B1 zero-dependency client PDF)
      const pdfRes = validateExportRequest("PDF");
      expect(pdfRes.allowed).toBe(true);
      expect(pdfRes.capability.isAvailable).toBe(true);
      expect(pdfRes.capability.format).toBe("PDF");
      expect(pdfRes.capability.mimeType).toBe("application/pdf");

      // 5. MP4 Video remains strictly BLOCKED (Decision D)
      const mp4Res = validateExportRequest("MP4");
      expect(mp4Res.allowed).toBe(false);
      expect(mp4Res.capability.isAvailable).toBe(false);
      expect(mp4Res.capability.ownerDecisionRef).toBe("Decision D");
      expect(mp4Res.error).toContain("UNSUPPORTED_EXPORT_FORMAT");
      expect(mp4Res.error).toContain("Decision D");

      // 6. Unknown format is rejected
      const unknownRes = validateExportRequest("UNKNOWN_FORMAT_XYZ");
      expect(unknownRes.allowed).toBe(false);
      expect(unknownRes.error).toContain("UNKNOWN_EXPORT_FORMAT");
    });

    it("generates valid standard ISO PDF 1.4 document from raster JPEG bytes matching exact dimensions", () => {
      // Create minimal valid JPEG JFIF bytes
      const sampleJpeg = new Uint8Array([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00,
        0xFF, 0xD9
      ]);

      const pdfBytes = buildPdfFromJpeg(sampleJpeg, 800, 1130);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(sampleJpeg.length);

      const pdfString = Buffer.from(pdfBytes).toString("binary");

      // Standard PDF 1.4 Header
      expect(pdfString.startsWith("%PDF-1.4")).toBe(true);

      // PDF Object Structure
      expect(pdfString).toContain("/Type /Catalog");
      expect(pdfString).toContain("/Type /Pages");
      expect(pdfString).toContain("/Type /Page");
      expect(pdfString).toContain("/MediaBox [0 0 800 1130]");
      expect(pdfString).toContain("/Subtype /Image");
      expect(pdfString).toContain("/Filter /DCTDecode");
      expect(pdfString).toContain("/Width 800 /Height 1130");

      // Cross-Reference Table and EOF
      expect(pdfString).toContain("xref\n0 6");
      expect(pdfString).toContain("trailer\n<< /Size 6 /Root 1 0 R >>");
      expect(pdfString).toContain("startxref");
      expect(pdfString.trim().endsWith("%%EOF")).toBe(true);
    });

    it("renders multi-line text with tspan elements in SVG exports for structured layouts", () => {
      let doc = createDefaultLayerDocument({});

      doc = addTextLayer(doc, {
        id: "layer_multiline",
        content: "السطر الأول من الترحيب\nالسطر الثاني: نتشرف بحضوركم\nالسطر الثالث: في قصر الثقافة",
        fontSize: 22,
        lineHeight: 1.5,
      });

      const svg = generateInvitationSvg(doc);
      expect(svg).toContain("<tspan");
      expect(svg).toContain("السطر الأول من الترحيب");
      expect(svg).toContain("السطر الثاني: نتشرف بحضوركم");
      expect(svg).toContain("السطر الثالث: في قصر الثقافة");
    });
  });

  // =========================================================================
  // SUITE 8: PLAN-DEPENDENT CAPABILITIES (WITHOUT BILLING ACTIVATION)
  // =========================================================================
  describe("Suite 8: Plan-Dependent Capabilities (Without Billing Activation)", () => {
    it("evaluates plan entitlements without initiating payment or billing calls", () => {
      // Economy plan entitlements (PREMIUM_TEMPLATES: false, CUSTOM_BRANDING: false)
      const economyEntitlements = {
        PREMIUM_TEMPLATES: false,
        CUSTOM_BRANDING: false,
      };
      const economyCaps = getStudioPlanCapabilities(economyEntitlements, 5);
      expect(economyCaps.canUsePremiumTemplates).toBe(false);
      expect(economyCaps.canUseCustomBranding).toBe(false);
      expect(economyCaps.canUseCustomFonts).toBe(true); // Always true
      expect(economyCaps.aiCreditsBalance).toBe(5);

      // Basic/Pro plan entitlements (PREMIUM_TEMPLATES: true, CUSTOM_BRANDING: true)
      const proEntitlements = {
        PREMIUM_TEMPLATES: true,
        CUSTOM_BRANDING: true,
      };
      const proCaps = getStudioPlanCapabilities(proEntitlements, 50);
      expect(proCaps.canUsePremiumTemplates).toBe(true);
      expect(proCaps.canUseCustomBranding).toBe(true);
      expect(proCaps.aiCreditsBalance).toBe(50);
    });

    it("safely extracts boolean entitlements from raw PlanDefinition object structure", () => {
      const rawPlanEntitlements = {
        PREMIUM_TEMPLATES: { type: "BOOLEAN", value: false },
        CUSTOM_BRANDING: { type: "BOOLEAN", value: false },
      };
      const caps = getStudioPlanCapabilities(rawPlanEntitlements as any, 10);
      expect(caps.canUsePremiumTemplates).toBe(false);
      expect(caps.canUseCustomBranding).toBe(false);
      expect(caps.canUseCustomFonts).toBe(true);
      expect(caps.aiCreditsBalance).toBe(10);
    });

    it("verifies template library distinguishes standard vs premium templates", async () => {
      const templates = await getInvitationTemplates();
      const standardTemplates = templates.filter((t) => !t.isPremium);
      const premiumTemplates = templates.filter((t) => t.isPremium);

      expect(standardTemplates.length).toBeGreaterThan(0);
      expect(premiumTemplates.length).toBeGreaterThan(0);
      expect(templates.length).toBeGreaterThanOrEqual(14);
    });
  });
});
