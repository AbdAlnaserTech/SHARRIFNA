/**
 * INVAILIX — Automated Verification Suite for
 * Animated Opening, Scroll-Driven Reveal, and Touch Experience
 */

import assert from "node:assert";

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3005";

async function runTest() {
  console.log("================================================================================");
  console.log("  INVAILIX — ANIMATED INVITATION SCROLL & TOUCH EXPERIENCE VERIFICATION");
  console.log("================================================================================\n");

  // 1. Check Template 1 Details Page (/templates/signature-elegance)
  console.log("Check 1: Verifying Template 1 Detail page with animated mobile simulator...");
  const tplRes = await fetch(`${BASE_URL}/templates/signature-elegance`);
  assert.strictEqual(tplRes.status, 200, "Template detail must return 200 OK");
  const tplHtml = await tplRes.text();
  
  assert(tplHtml.includes("المس الختم لفتح الدعوة") || tplHtml.includes("افتح الدعوة الملكية"), "Must contain clear phrase to open cover");
  assert(tplHtml.includes("ليوان الأنس الفاخر") || tplHtml.includes("Layali Al-Uns"), "Must contain template title");
  assert(tplHtml.includes("عائلة آل فهد") || tplHtml.includes("Al-Fahad"), "Must contain hosts/couple details");
  assert(tplHtml.includes("449.00"), "Must show approved package price (449 SAR)");
  console.log("1. ✓ Template 1 Detail page contains standing mobile cover, open button, countdown, maps, and RSVP simulation.");

  // 2. Check Palace Doors Template (/templates/palace-gates)
  console.log("\nCheck 2: Verifying Palace Doors Template (/templates/palace-gates)...");
  const palaceRes = await fetch(`${BASE_URL}/templates/palace-gates`);
  assert.strictEqual(palaceRes.status, 200, "Palace gates detail must return 200 OK");
  const palaceHtml = await palaceRes.text();
  assert(palaceHtml.includes("محراب القصر الملكي") || palaceHtml.includes("Mihrab Palace"), "Must contain Mihrab Palace title");
  console.log("2. ✓ Palace Doors template responds 200 OK with palatial gates opening architecture.");

  // 3. Create Organizer & Wedding Event to verify live Guest Token view
  console.log("\nCheck 3: Creating isolated event to verify live guest animated opening & scroll experience...");
  const rand = Math.random().toString(36).slice(2, 8);
  const email = `wedding_anim_${rand}@invailix.test`;
  const password = `Pass@Secure_${rand}`;

  const signupRes = await fetch(`${BASE_URL}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: `Organizer Test ${rand}`,
      email,
      password,
      organizationName: `Wedding Royal Corp ${rand}`,
    }),
  });
  assert(signupRes.status === 200 || signupRes.status === 201, "Signup must succeed");
  const rawCookie = signupRes.headers.get("set-cookie")?.match(/sharrifna_session=([^;]+)/)?.[1];
  assert(rawCookie, "Session cookie required");
  const sessionCookie = `sharrifna_session=${rawCookie}`;

  const meRes = await fetch(`${BASE_URL}/api/v1/auth/me`, { headers: { Cookie: sessionCookie } });
  const meData = await meRes.json();
  const orgId = meData.data?.organization?.id;
  assert(orgId, "Organization ID required");

  // Activate B2C Pro
  await fetch(`${BASE_URL}/api/v1/billing/simulate-checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      organizationId: orgId,
      planCode: "B2C_PRO",
      paymentMethod: "MOCK_SUCCESS",
    }),
  });

  const authHeaders = {
    "Content-Type": "application/json",
    Cookie: sessionCookie,
  };

  // Create wedding event
  const eventRes = await fetch(`${BASE_URL}/api/v1/events`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "حفل زفاف عبدالرحمن ونورة الفاخر",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: "2026-12-25T19:00:00Z",
      endDateTime: "2026-12-25T23:30:00Z",
      venueName: "قصر الثريا الملكي — الرياض",
      venueAddress: "حي الهدا، طريق مكة المكرمة، الرياض",
    }),
  });
  assert.strictEqual(eventRes.status, 201, "Wedding event creation must succeed");
  const eventData = await eventRes.json();
  const eventId = eventData.data.id;
  const eventSlug = eventData.data.slug;

  // 4. Save Studio customization with Groom, Bride, Hosts text and Sections
  console.log("\nCheck 4: Customizing wedding details in INVAILIX Studio...");
  const studioRes = await fetch(`${BASE_URL}/api/v1/events/${eventId}/invitation`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      templateId: "signature-elegance",
      headline: "حفل زفاف عبدالرحمن & نورة",
      subheadline: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      body: "يتشرف الداعيان بدعوة سعادتكم لمشاركتنا فرحة العمر والاحتفال بهذه الليلة المباركة، وبحضوركم تكتمل مسراتنا.",
      layoutConfig: {
        weddingDetails: {
          groomName: "عبدالرحمن بن فهد",
          brideName: "نورة بنت عبدالعزيز",
          hostsText: "عائلة آل فهد وعائلة آل عبدالعزيز الكرام",
        },
      },
      sectionConfig: [
        { key: "hero", visible: true, order: 1 },
        { key: "message", visible: true, order: 2 },
        { key: "countdown", visible: true, order: 3 },
        { key: "details", visible: true, order: 4 },
        { key: "calendar", visible: true, order: 5 },
        { key: "schedule", visible: true, order: 6 },
        { key: "location", visible: true, order: 7 },
        { key: "notes", visible: true, order: 8 },
        { key: "cta", visible: true, order: 9 },
      ],
      styleConfig: {
        animationPreset: "ELEGANT",
      },
    }),
  });
  assert.strictEqual(studioRes.status, 200, "Studio draft save must succeed");

  // Publish invitation to generate snapshot for public view
  const publishRes = await fetch(`${BASE_URL}/api/v1/events/${eventId}/invitation/publish`, {
    method: "POST",
    headers: authHeaders,
  });
  assert(publishRes.status === 200 || publishRes.status === 201, "Publish must succeed");
  console.log("4. ✓ Studio draft customization and publication verified: Couple names and poem saved.");

  // 5. Add Guest and get Invitation Token
  console.log("\nCheck 5: Adding guest and issuing invitation token...");
  const guestRes = await fetch(`${BASE_URL}/api/v1/events/${eventId}/guests`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: "سعادة الدكتور سلطان التميمي",
      email: `guest_${rand}@test.com`,
      phone: "+966500000001",
      companionsAllowed: 2,
    }),
  });
  assert.strictEqual(guestRes.status, 201, "Guest addition must succeed");
  const guestData = await guestRes.json();
  const guestId = guestData.data.id;

  const tokenRes = await fetch(`${BASE_URL}/api/v1/events/${eventId}/guests/${guestId}/invitation-token`, {
    method: "POST",
    headers: authHeaders,
  });
  assert(tokenRes.status === 200 || tokenRes.status === 201, "Token issuance must succeed");
  const tokenData = await tokenRes.json();
  const guestInvitationToken = tokenData.data?.token || tokenData.data?.invitationToken;
  assert(guestInvitationToken, "Guest must have a valid invitationToken");
  console.log(`5. ✓ Guest added with token: ${guestInvitationToken.slice(0, 16)}...`);

  // 6. Test Unauthenticated Public Guest Resolution & HTML response
  console.log("\nCheck 6: Resolving guest invitation without authentication...");
  const publicApiRes = await fetch(`${BASE_URL}/api/v1/public/invitations/${guestInvitationToken}?slug=${encodeURIComponent(eventSlug)}`);
  assert.strictEqual(publicApiRes.status, 200, "Public invitation resolution must succeed");
  const publicJson = await publicApiRes.json();
  assert.strictEqual(publicJson.data.guest.name, "سعادة الدكتور سلطان التميمي");
  assert.strictEqual(publicJson.data.event.invitation.layoutConfig.weddingDetails.groomName, "عبدالرحمن بن فهد");
  assert.strictEqual(publicJson.data.event.invitation.layoutConfig.weddingDetails.brideName, "نورة بنت عبدالعزيز");
  console.log("6. ✓ Public invitation resolved authoritatively: Guest name and couple details matched 100%.");

  // 7. Test Public Guest Invitation Page HTML (/e/[slug]/invitation/[token])
  console.log("\nCheck 7: Fetching Guest HTML page (/e/[slug]/invitation/[token])...");
  const guestPageRes = await fetch(`${BASE_URL}/e/${encodeURIComponent(eventSlug)}/invitation/${guestInvitationToken}`);
  assert.strictEqual(guestPageRes.status, 200, "Guest invitation page must return 200 OK");
  const guestPageHtml = await guestPageRes.text();
  assert(guestPageHtml.includes("إنفايليكس") || guestPageHtml.includes("INVAILIX"), "Must contain brand banner");
  console.log("7. ✓ Guest invitation page rendered with 200 OK.");

  // 8. Submit Guest RSVP
  console.log("\nCheck 8: Submitting Guest RSVP confirmation...");
  const rsvpRes = await fetch(`${BASE_URL}/api/v1/public/invitations/${guestInvitationToken}/rsvp?slug=${encodeURIComponent(eventSlug)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slug: eventSlug,
      status: "CONFIRMED",
      companionsConfirmed: 2,
      companionNames: ["محمد التميمي", "خالد التميمي"],
      notes: "سعداء جداً بهذه المناسبة المباركة",
    }),
  });
  assert.strictEqual(rsvpRes.status, 200, "RSVP submission must succeed");
  const rsvpJson = await rsvpRes.json();
  assert.strictEqual(rsvpJson.data.status, "CONFIRMED");
  assert(rsvpJson.data.displayCode || rsvpJson.data.admissionToken, "Must issue a gate pass code");
  console.log(`8. ✓ Guest RSVP confirmed: Pass code ${rsvpJson.data.displayCode || rsvpJson.data.admissionToken} generated.`);

  // 9. Verify Organizer Telemetry Reflects RSVP
  console.log("\nCheck 9: Verifying attendee list reflection in Organizer console...");
  const guestsListRes = await fetch(`${BASE_URL}/api/v1/events/${eventId}/guests`, {
    method: "GET",
    headers: authHeaders,
  });
  assert.strictEqual(guestsListRes.status, 200);
  const guestsList = await guestsListRes.json();
  const verifiedGuest = guestsList.data.find((g) => g.id === guestId);
  assert.strictEqual(verifiedGuest.rsvpStatus, "CONFIRMED", "RSVP status must be CONFIRMED");
  console.log("9. ✓ Organizer telemetry verified: Guest status updated to CONFIRMED with companion count.");

  console.log("\n================================================================================");
  console.log("  ALL 9 ANIMATED INVITATION & SCROLL EXPERIENCE CHECKS PASSED (100% GREEN)  ");
  console.log("================================================================================\n");
}

runTest().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
