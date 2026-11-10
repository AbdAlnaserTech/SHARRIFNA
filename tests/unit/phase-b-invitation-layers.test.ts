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
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

describe("Phase B: Invitation Studio Layer Architecture & Canvas Controls Suite", () => {
  let orgId: string;
  let eventId: string;
  let attackerOrgId: string;
  const ownerUserId = `usr_owner_${Date.now()}`;
  const attackerUserId = `usr_attacker_${Date.now()}`;

  beforeEach(async () => {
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
    });
    eventId = event.id;
  });

  // 1. Layer Document Creation & Defaults
  it("1. creates canonical 7-layer document with responsive percentage coordinates", () => {
    const doc = createDefaultLayerDocument({
      event: { name: "حفل التكريم السنوي", venueName: "قاعة الريتز" },
      brand: { primaryColor: "#BC9368", accentColor: "#D5B490", backgroundColor: "#1B1B1B" },
      invitation: { headline: "دعوة رسمية خاصة" },
    });

    expect(doc.version).toBe("1.0");
    expect(doc.canvas.width).toBe(800);
    expect(doc.canvas.height).toBe(1130);
    expect(doc.canvas.backgroundColor).toBe("#1B1B1B");
    expect(doc.layers.length).toBe(7);

    // Verify key canonical layers exist
    const headlineLayer = doc.layers.find((l) => l.id === "layer_headline");
    expect(headlineLayer).toBeDefined();
    expect(headlineLayer?.content).toBe("دعوة رسمية خاصة");
    expect(headlineLayer?.x).toBe(50);
    expect(headlineLayer?.y).toBe(22);
    expect(headlineLayer?.fontFamily).toBe("Tajawal");
    expect(headlineLayer?.fontWeight).toBe("bold");
    expect(headlineLayer?.direction).toBe("rtl");
  });

  // 2. Separation of Artwork & Text Content
  it("2. updating canvas background artwork strictly preserves text layers and positions", () => {
    const initialDoc = createDefaultLayerDocument({
      event: { name: "ملتقى القيادات" },
    });
    const originalLayers = JSON.parse(JSON.stringify(initialDoc.layers));

    // Update background from solid dark color to branded image artwork with dimming
    const updatedDoc = updateCanvasBackground(initialDoc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: "https://assets.sharrifna.com/backgrounds/luxury-gold-mesh.webp",
      overlayOpacity: 0.65,
      backgroundColor: "#0C0A0A",
    });

    // Background changed
    expect(updatedDoc.canvas.backgroundType).toBe("IMAGE_URL");
    expect(updatedDoc.canvas.backgroundImageUrl).toBe("https://assets.sharrifna.com/backgrounds/luxury-gold-mesh.webp");
    expect(updatedDoc.canvas.overlayOpacity).toBe(0.65);
    expect(updatedDoc.canvas.backgroundColor).toBe("#0C0A0A");

    // Text layers must be 100% identical in count, coordinates, fonts, and content
    expect(updatedDoc.layers.length).toBe(originalLayers.length);
    for (let i = 0; i < updatedDoc.layers.length; i++) {
      expect(updatedDoc.layers[i].id).toBe(originalLayers[i].id);
      expect(updatedDoc.layers[i].x).toBe(originalLayers[i].x);
      expect(updatedDoc.layers[i].y).toBe(originalLayers[i].y);
      expect(updatedDoc.layers[i].width).toBe(originalLayers[i].width);
      expect(updatedDoc.layers[i].content).toBe(originalLayers[i].content);
      expect(updatedDoc.layers[i].fontFamily).toBe(originalLayers[i].fontFamily);
      expect(updatedDoc.layers[i].fontSize).toBe(originalLayers[i].fontSize);
    }
  });

  // 3. Layer Editing Operations
  it("3. supports adding, editing, deleting, toggling visibility, and reordering layers", () => {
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
      fontSize: 18,
      fontWeight: "bold",
      x: 48,
    });
    const edited = doc.layers.find((l) => l.id === "layer_vip_badge");
    expect(edited?.content).toBe("★ ضيوف المنصة الملكية ★");
    expect(edited?.fontSize).toBe(18);
    expect(edited?.x).toBe(48);

    // Toggle visibility
    expect(edited?.visible).toBe(true);
    doc = toggleLayerVisibility(doc, "layer_vip_badge");
    expect(doc.layers.find((l) => l.id === "layer_vip_badge")?.visible).toBe(false);
    doc = toggleLayerVisibility(doc, "layer_vip_badge");
    expect(doc.layers.find((l) => l.id === "layer_vip_badge")?.visible).toBe(true);

    // Reorder layers (bring to top)
    const maxBefore = Math.max(...doc.layers.map((l) => l.zIndex));
    doc = reorderLayers(doc, "layer_vip_badge", "top");
    const topLayer = doc.layers.find((l) => l.id === "layer_vip_badge");
    expect(topLayer?.zIndex).toBeGreaterThan(maxBefore);

    // Delete layer
    doc = deleteTextLayer(doc, "layer_vip_badge");
    expect(doc.layers.find((l) => l.id === "layer_vip_badge")).toBeUndefined();
    expect(doc.layers.length).toBe(initialCount);
  });

  // 4. Arabic RTL, English LTR & Mixed Direction Content
  it("4. handles Arabic RTL, English LTR, and mixed direction text with token resolution", () => {
    let doc = createDefaultLayerDocument({});

    // Add Arabic layer
    doc = addTextLayer(doc, {
      id: "layer_ar",
      content: "أهلاً وسهلاً بحضوركم الكريم يا {{guestName}}",
      direction: "rtl",
      textAlign: "right",
    });

    // Add English layer
    doc = addTextLayer(doc, {
      id: "layer_en",
      content: "Cordially inviting {{guestName}} to {{eventName}}",
      direction: "ltr",
      textAlign: "left",
      fontFamily: "Playfair Display",
    });

    // Add Mixed direction layer (Arabic greeting with English brand & date)
    doc = addTextLayer(doc, {
      id: "layer_mixed",
      content: "تنظيم شركة SHARRIFNA LUXURY في قاعة Hall A بتاريخ 2026-11-20",
      direction: "auto",
      textAlign: "center",
    });

    const arLayer = doc.layers.find((l) => l.id === "layer_ar");
    expect(arLayer?.direction).toBe("rtl");
    expect(arLayer?.textAlign).toBe("right");

    const enLayer = doc.layers.find((l) => l.id === "layer_en");
    expect(enLayer?.direction).toBe("ltr");
    expect(enLayer?.fontFamily).toBe("Playfair Display");

    const mixedLayer = doc.layers.find((l) => l.id === "layer_mixed");
    expect(mixedLayer?.direction).toBe("auto");

    // Test SVG generation with personalization token resolution across all directions
    const svg = generateInvitationSvg(doc, {
      previewTokens: {
        guestName: "معالي المهندس عادل الجبير",
        eventName: "المؤتمر الدولي السنوي",
      },
      locale: "ar",
    });

    expect(svg).toContain("معالي المهندس عادل الجبير");
    expect(svg).toContain("المؤتمر الدولي السنوي");
    expect(svg).toContain('direction="rtl"');
    expect(svg).toContain('direction="ltr"');
    expect(svg).toContain('direction="auto"');
  });

  // 5. Save, Close, Reopen Persistence Workflow
  it("5. saves custom layers and restores them identically upon reopen", async () => {
    const customDoc: InvitationLayerDocument = {
      version: "1.0",
      canvas: {
        width: 800,
        height: 1130,
        backgroundType: "COLOR",
        backgroundColor: "#0C0A0A",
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
    expect(saved.layoutConfig.version).toBe("1.0");
    expect(saved.layoutConfig.layers.length).toBe(2);

    // Simulate closing studio and reopening via getInvitationByEvent
    const reopened = await getInvitationByEvent(eventId);
    expect(reopened).toBeDefined();
    expect(reopened?.layoutConfig).toBeDefined();

    const reopenedDoc: InvitationLayerDocument = reopened?.layoutConfig;
    expect(reopenedDoc.version).toBe("1.0");
    expect(reopenedDoc.canvas.backgroundColor).toBe("#0C0A0A");
    expect(reopenedDoc.layers.length).toBe(2);

    const titleLayer = reopenedDoc.layers.find((l) => l.id === "custom_title");
    expect(titleLayer).toBeDefined();
    expect(titleLayer?.content).toBe("حفل اليوبيل الذهبي 50 عاماً من العطاء");
    expect(titleLayer?.fontFamily).toBe("Amiri");
    expect(titleLayer?.fontSize).toBe(34);
    expect(titleLayer?.color).toBe("#D5B490");
    expect(titleLayer?.y).toBe(25);

    const guestLayer = reopenedDoc.layers.find((l) => l.id === "custom_guest");
    expect(guestLayer?.content).toBe("{{guestName}}");
    expect(guestLayer?.fontFamily).toBe("Tajawal");
    expect(guestLayer?.fontSize).toBe(26);
  });

  // 6. Backward Compatibility for Legacy / Missing Layer Data
  it("6. safely upgrades legacy layoutConfig without layers to canonical version 1.0 schema", () => {
    // Legacy format from Phase 1 had layoutConfig: { showHeroImage: true, showCountdown: true }
    const legacyConfig = { showHeroImage: true, showCountdown: true };
    const normalized = normalizeLayerDocument(legacyConfig, {
      event: { name: "معرض الابتكار التقني" },
      invitation: { headline: "دعوة لزيارة المعرض" },
    });

    expect(normalized.version).toBe("1.0");
    expect(normalized.canvas.width).toBe(800);
    expect(normalized.canvas.height).toBe(1130);
    expect(normalized.layers.length).toBeGreaterThanOrEqual(7);
    expect(normalized.layers.some((l) => l.content.includes("دعوة لزيارة المعرض"))).toBe(true);
  });

  // 7. Resiliency against Corrupted / Out-of-Bounds Layer Data
  it("7. sanitizes and repairs out-of-bounds coordinates, invalid fonts, and malformed layers", () => {
    const corruptedInput = {
      version: "1.0",
      canvas: {
        width: -500, // Invalid width
        backgroundColor: "not-a-color",
      },
      layers: [
        {
          id: "corrupted_1",
          x: 99999, // Out of bounds
          y: -50,   // Out of bounds
          width: 5, // Below min 10
          fontSize: 999, // Exceeds max 120
          opacity: 2.5,  // Exceeds max 1
          fontWeight: "super-ultra-heavy", // Invalid enum
          textAlign: "diagonal", // Invalid enum
          direction: "upside-down", // Invalid enum
        },
        null, // Malformed null entry
        {
          id: "", // Empty ID
          content: "Valid content with repaired ID",
        },
      ],
    };

    const repaired = normalizeLayerDocument(corruptedInput);
    expect(repaired.version).toBe("1.0");
    expect(repaired.canvas.width).toBe(800); // Repaired to default 800

    const layer1 = repaired.layers.find((l) => l.id === "corrupted_1");
    expect(layer1).toBeDefined();
    expect(layer1?.x).toBe(100); // Clamped to max 100
    expect(layer1?.y).toBe(0);   // Clamped to min 0
    expect(layer1?.width).toBe(10); // Clamped to min 10
    expect(layer1?.fontSize).toBe(120); // Clamped to max 120
    expect(layer1?.opacity).toBe(1); // Clamped to max 1
    expect(layer1?.fontWeight).toBe("normal"); // Repaired to valid fallback
    expect(layer1?.textAlign).toBe("center");  // Repaired to valid fallback
    expect(layer1?.direction).toBe("rtl");      // Repaired to valid fallback

    // Verify empty ID was assigned a non-empty unique ID
    const layer2 = repaired.layers.find((l) => l.content === "Valid content with repaired ID");
    expect(layer2).toBeDefined();
    expect(layer2?.id.length).toBeGreaterThan(0);
  });

  // 8. Deterministic High-Res Vector SVG Export
  it("8. generates compliant, high-resolution SVG export excluding hidden layers", () => {
    let doc = createDefaultLayerDocument({
      event: { name: "حفل التكريم والريادة" },
    });

    // Add personalized guest layer with token
    doc = addTextLayer(doc, {
      id: "layer_personalized_guest",
      content: "الدعوة الكريمة موجهة إلى: {{guestName}}",
      visible: true,
    });

    // Add hidden layer
    doc = addTextLayer(doc, {
      id: "layer_secret_draft",
      content: "مسودة غير معتمدة - لا تظهر في التصدير",
      visible: false,
    });

    const svg = generateInvitationSvg(doc, {
      previewTokens: { guestName: "سعادة الدكتور عبد الله" },
      locale: "ar",
    });

    expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('viewBox="0 0 800 1130"');
    expect(svg).toContain("سعادة الدكتور عبد الله");
    expect(svg).not.toContain("مسودة غير معتمدة - لا تظهر في التصدير"); // Hidden layer excluded
    expect(svg).toContain("</svg>");
  });

  // 9. Multi-Tenant Authorization Security
  it("9. prevents cross-organization access to invitation draft and layer document", async () => {
    const invitation = await getInvitationByEvent(eventId);
    expect(invitation).toBeDefined();

    const event = await getEventById(eventId);
    expect(event).toBeDefined();

    // Verify attacker from foreign organization is rejected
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

  // 10. SVG Security Hardening & Protocol Whitelisting
  it("10. rejects malicious background image URL protocols and script injection attempts", () => {
    let doc = createDefaultLayerDocument({});

    // Attempt 1: javascript: URI injection
    doc = updateCanvasBackground(doc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: "javascript:alert('XSS')",
    });
    let svg = generateInvitationSvg(doc);
    expect(svg).not.toContain("javascript:");
    expect(svg).not.toContain("<image"); // Unsafe image element must NOT be rendered

    // Attempt 2: data:text/html URI injection
    doc = updateCanvasBackground(doc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
    });
    svg = generateInvitationSvg(doc);
    expect(svg).not.toContain("data:text/html");
    expect(svg).not.toContain("<image");

    // Attempt 3: Attribute quote breakout in image URL
    doc = updateCanvasBackground(doc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: 'https://example.com/bg.png" onload="alert(1)',
    });
    svg = generateInvitationSvg(doc);
    expect(svg).not.toContain('onload="alert(1)"');

    // Valid HTTPS background image URL must render safely
    doc = updateCanvasBackground(doc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: "https://cdn.sharrifna.com/backgrounds/royal-gold.png",
    });
    svg = generateInvitationSvg(doc);
    expect(svg).toContain('<image href="https://cdn.sharrifna.com/backgrounds/royal-gold.png"');
  });

  // 11. SVG XML Escaping and Character Sanitization
  it("11. thoroughly escapes XML entities and control characters in user copy and tokens", () => {
    let doc = createDefaultLayerDocument({});

    // Inject XML markup and special characters into layer content
    doc = addTextLayer(doc, {
      id: "layer_xss_test",
      content: 'دعوة خاصة: <script>alert("hacked")</script> & "مرحبا" \'بالجميع\'',
    });

    const svg = generateInvitationSvg(doc, {
      previewTokens: {
        guestName: 'أحمد & شركاؤه <VIP> "الموقرين"',
      },
    });

    // Verify raw tags and unescaped entities do NOT exist in output SVG
    expect(svg).not.toContain("<script>");
    expect(svg).not.toContain("</script>");
    expect(svg).toContain("&lt;script&gt;alert(&quot;hacked&quot;)&lt;/script&gt;");
    expect(svg).toContain("&amp; &quot;مرحبا&quot; &apos;بالجميع&apos;");

    // Token resolution with special chars must also be escaped
    doc = addTextLayer(doc, {
      id: "layer_token_test",
      content: "أهلاً بك يا {{guestName}}",
    });
    const svgWithToken = generateInvitationSvg(doc, {
      previewTokens: {
        guestName: 'أحمد & شركاؤه <VIP> "الموقرين"',
      },
    });
    expect(svgWithToken).toContain("أحمد &amp; شركاؤه &lt;VIP&gt; &quot;الموقرين&quot;");
  });

  // 12. SVG Bidirectional Isolation & Layout Ordering
  it("12. enforces unicode-bidi isolation and preserves z-index stack ordering", () => {
    let doc = createDefaultLayerDocument({});

    // Layer A (bottom z-index)
    doc = addTextLayer(doc, {
      id: "layer_bottom",
      content: "Bottom Layer Text",
      zIndex: 10,
      direction: "ltr",
    });

    // Layer B (top z-index)
    doc = addTextLayer(doc, {
      id: "layer_top",
      content: "Top Layer Text",
      zIndex: 20,
      direction: "rtl",
    });

    const svg = generateInvitationSvg(doc);

    // Verify unicode-bidi isolation is applied
    expect(svg).toContain('unicode-bidi="isolate"');

    // Layer ordering verification: layer_bottom must appear before layer_top in SVG XML
    const indexOfBottom = svg.indexOf('id="layer_bottom"');
    const indexOfTop = svg.indexOf('id="layer_top"');
    expect(indexOfBottom).toBeGreaterThan(-1);
    expect(indexOfTop).toBeGreaterThan(-1);
    expect(indexOfBottom).toBeLessThan(indexOfTop);
  });

  // 13. Deterministic Local Mock AI Artwork Generation
  it("13. generates deterministic vector mock artwork across all 5 styles with zero credit cost", () => {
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
      expect(art.isSimulated).toBe(true);
      expect(art.creditCost).toBe(0);
      expect(art.svgDataUri.startsWith("data:image/svg+xml;base64,")).toBe(true);
      expect(art.nameAr.length).toBeGreaterThan(0);
      expect(art.descriptionAr).toContain("المحاكاة المحلي");

      // Verify data URI is valid and decodable into valid SVG
      const base64Data = art.svgDataUri.replace("data:image/svg+xml;base64,", "");
      const decodedSvg = Buffer.from(base64Data, "base64").toString("utf-8");
      expect(decodedSvg).toContain("<svg");
      expect(decodedSvg).toContain('viewBox="0 0 800 1130"');
      expect(decodedSvg).toContain("</svg>");
    }
  });

  // 14. Applying Mock Artwork to Canvas Preserves All Text Layers
  it("14. applying local mock artwork updates canvas background while strictly preserving all text layers", () => {
    let doc = createDefaultLayerDocument({
      event: { name: "منتدى الاستثمار" },
    });

    const layersBefore = JSON.parse(JSON.stringify(doc.layers));

    // Generate local mock artwork
    const mockArt = generateLocalMockArtwork("نمط إسلامي ذهبي", "ARABESQUE_GOLD");

    // Apply mock artwork as canvas background
    doc = updateCanvasBackground(doc, {
      backgroundType: "IMAGE_URL",
      backgroundImageUrl: mockArt.svgDataUri,
      overlayOpacity: 0.35,
    });

    expect(doc.canvas.backgroundType).toBe("IMAGE_URL");
    expect(doc.canvas.backgroundImageUrl).toBe(mockArt.svgDataUri);
    expect(doc.canvas.overlayOpacity).toBe(0.35);

    // Text layers must be completely untouched
    expect(doc.layers.length).toBe(layersBefore.length);
    for (let i = 0; i < doc.layers.length; i++) {
      expect(doc.layers[i].id).toBe(layersBefore[i].id);
      expect(doc.layers[i].content).toBe(layersBefore[i].content);
      expect(doc.layers[i].x).toBe(layersBefore[i].x);
      expect(doc.layers[i].y).toBe(layersBefore[i].y);
      expect(doc.layers[i].fontSize).toBe(layersBefore[i].fontSize);
    }

    // Verify SVG generation with mock artwork background is valid and contains image tag
    const svg = generateInvitationSvg(doc);
    expect(svg).toContain("<image");
    expect(svg).toContain('data:image/svg+xml;base64,');
  });

  // 15. Direct Security Helper Unit Tests
  it("15. verifies xmlEscape, sanitizeSvgColor, and sanitizeSvgImageUrl utility behavior", () => {
    // xmlEscape
    expect(xmlEscape("normal text")).toBe("normal text");
    expect(xmlEscape("a & b < c > d \" e ' f")).toBe("a &amp; b &lt; c &gt; d &quot; e &apos; f");
    expect(xmlEscape(null)).toBe("");
    expect(xmlEscape(undefined)).toBe("");
    // Strips ASCII control chars (e.g. \x00, \x08, \x1F)
    expect(xmlEscape("test\x00\x08null\x1F")).toBe("testnull");

    // sanitizeSvgColor
    expect(sanitizeSvgColor("#BC9368")).toBe("#BC9368");
    expect(sanitizeSvgColor("#fff")).toBe("#fff");
    expect(sanitizeSvgColor("rgba(0, 0, 0, 0.5)")).toBe("rgba(0, 0, 0, 0.5)");
    expect(sanitizeSvgColor("transparent")).toBe("transparent");
    // Injections fallback to safe default
    expect(sanitizeSvgColor('red" onload="alert(1)')).toBe("#FFFFFF");
    expect(sanitizeSvgColor("javascript:void(0)")).toBe("#FFFFFF");

    // sanitizeSvgImageUrl
    expect(sanitizeSvgImageUrl("https://example.com/image.jpg")).toBe("https://example.com/image.jpg");
    expect(sanitizeSvgImageUrl("http://example.com/image.png")).toBe("http://example.com/image.png");
    expect(sanitizeSvgImageUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeSvgImageUrl("data:text/html,<html>")).toBeNull();
    expect(sanitizeSvgImageUrl("file:///etc/passwd")).toBeNull();
    expect(sanitizeSvgImageUrl("")).toBeNull();
    expect(sanitizeSvgImageUrl(null)).toBeNull();
  });
});
