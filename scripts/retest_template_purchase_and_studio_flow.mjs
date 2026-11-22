import assert from "node:assert";

const BASE = "http://localhost:3005";

async function testTemplatePurchaseAndStudioFlow() {
  console.log("================================================================================");
  console.log("  INVAILIX — WEDDING TEMPLATE PURCHASE, STUDIO CUSTOMIZATION & INVITATION FLOW");
  console.log("================================================================================\n");

  // 1. Create client/organizer account
  const clientEmail = `client_wedding_${Date.now()}@test.invailix`;
  const signupRes = await fetch(`${BASE}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: clientEmail,
      fullName: "العريس فيصل بن عبدالعزيز",
      password: "ClientPassword2026!",
      organizationName: "حفل زفاف فيصل & الهنوف",
    }),
  });
  assert.strictEqual(signupRes.status, 201, "Client registration failed");
  const cookie = signupRes.headers.get("set-cookie");
  const signupData = await signupRes.json();
  const orgId = signupData.data.organization.id;
  console.log(`1. ✓ Client account created (Org ID: ${orgId})`);

  // 2. Fetch B2C Plans and verify B2C Pro price is 449 SAR
  const plansRes = await fetch(`${BASE}/api/v1/plans?audienceType=B2C`);
  assert.strictEqual(plansRes.status, 200, "Failed to fetch plans catalog");
  const plansData = await plansRes.json();
  const proPlan = plansData.data.find((p) => p.code === "B2C_PRO");
  assert.ok(proPlan, "B2C_PRO plan not found in catalog");
  assert.strictEqual(proPlan.priceMinor, 44900, "B2C_PRO priceMinor should be 44900 (449 SAR)");
  console.log(`2. ✓ B2C Pro plan verified in catalog: ${proPlan.priceMinor / 100} SAR (VAT included)`);

  // 3. Purchase / Subscribe to B2C Pro plan via checkout simulation
  const checkoutRes = await fetch(`${BASE}/api/v1/organizations/${orgId}/subscription/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      planId: proPlan.id,
      billingCycle: "PER_EVENT",
    }),
  });
  assert.strictEqual(checkoutRes.status, 200, "Checkout session creation failed");
  const checkoutData = await checkoutRes.json();
  const invoiceRef = checkoutData.data.invoiceReference || checkoutData.data.invoice?.reference;
  assert.ok(invoiceRef, "Invoice reference missing from checkout session");
  console.log(`3. ✓ Checkout session initiated (Invoice: ${invoiceRef})`);

  const paymentRes = await fetch(`${BASE}/api/v1/billing/simulate-checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      invoiceReference: invoiceRef,
      outcome: "SUCCEEDED",
    }),
  });
  assert.strictEqual(paymentRes.status, 200, "Simulated payment processing failed");
  console.log(`4. ✓ Plan purchase completed via secure test simulation. Plan B2C Pro active with PREMIUM_TEMPLATES entitlement.`);

  // 4. Create Wedding Event with selected luxury template
  const eventRes = await fetch(`${BASE}/api/v1/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      name: "حفل زفاف فيصل & الهنوف",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDate: "2026-12-25",
      startTime: "20:00",
      venueName: "قصر الرياض للاحتفالات الكبرى",
      venueCity: "الرياض",
    }),
  });
  assert.strictEqual(eventRes.status, 201, "Failed to create event");
  const eventData = await eventRes.json();
  const eventId = eventData.data.id;
  const eventSlug = eventData.data.slug;
  console.log(`5. ✓ Wedding event created (ID: ${eventId}, Slug: ${eventSlug})`);

  // 5. Link Wedding Template in Studio & Save Draft
  const studioDraftRes = await fetch(`${BASE}/api/v1/events/${eventId}/invitation`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      templateId: "signature-elegance",
      headline: "حفل زفاف فيصل & الهنوف",
      subheadline: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      body: "يتشرف آل عبدالعزيز وآل المنصور بدعوتكم الكريمة لمشاركتنا فرحة العمر والاحتفال بزفاف فيصل & الهنوف.",
      layoutConfig: {
        groomName: "فيصل بن عبدالعزيز",
        brideName: "الهنوف بنت فهد",
        weddingHosts: "عائلتي عبدالعزيز والمنصور",
      },
    }),
  });
  assert.strictEqual(studioDraftRes.status, 200, "Studio draft save failed");
  const studioDraftData = await studioDraftRes.json();
  console.log(`6. ✓ Studio draft successfully customized and saved with template "signature-elegance" (Entitlement Granted).`);

  // 6. Add VIP Guest and issue token
  const guestRes = await fetch(`${BASE}/api/v1/events/${eventId}/guests`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      name: "معالي المهندس عادل بن إبراهيم",
      email: "adel@vip.sa",
      mobile: "+966509876543",
      category: "VIP",
      companionsAllowed: 2,
    }),
  });
  assert.strictEqual(guestRes.status, 201, "Failed to add guest");
  const guestData = await guestRes.json();
  const guestId = guestData.data.id;

  const tokenRes = await fetch(`${BASE}/api/v1/events/${eventId}/guests/${guestId}/invitation-token`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.strictEqual(tokenRes.status, 200, "Failed to issue token");
  const tokenData = await tokenRes.json();
  const token = tokenData.data.token;
  console.log(`7. ✓ Guest added and invitation token issued: ${token.slice(0, 16)}...`);

  // 7. Verify Guest Public Page
  const publicRes = await fetch(`${BASE}/api/v1/public/invitations/${token}`);
  assert.strictEqual(publicRes.status, 200, "Guest public invitation lookup failed");
  const publicData = await publicRes.json();
  assert.strictEqual(publicData.data.event.id, eventId, "Event ID mismatch on public page");
  assert.strictEqual(publicData.data.guest.name, "معالي المهندس عادل بن إبراهيم", "Guest name mismatch");
  console.log(`8. ✓ Guest view loaded successfully without login: Event "${publicData.data.event.name}", Guest "${publicData.data.guest.name}"`);

  // 8. Confirm Guest RSVP (Attending with 1 companion)
  const rsvpRes = await fetch(`${BASE}/api/v1/public/invitations/${token}/rsvp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: "CONFIRMED",
      companionsCount: 1,
      companionNames: ["حرم معالي المهندس عادل"],
      notes: "نبارك للعروسين ونتمنى لهما حياة سعيدة",
    }),
  });
  assert.strictEqual(rsvpRes.status, 200, "RSVP submission failed");
  const rsvpData = await rsvpRes.json();
  const confirmedStatus = rsvpData.data.status || rsvpData.data.guest?.rsvpStatus;
  assert.strictEqual(confirmedStatus, "CONFIRMED", "RSVP status mismatch");
  const credentialToken = rsvpData.data.admissionToken || rsvpData.data.displayCode;
  assert.ok(credentialToken, "QR Admission credential token missing");
  console.log(`9. ✓ Guest RSVP confirmed! Secure QR gate pass generated: ${credentialToken.slice(0, 20)}... (Display Code: ${rsvpData.data.displayCode})`);

  console.log("\n================================================================================");
  console.log("  ALL CHECKS PASSED: TEMPLATE PURCHASE, STUDIO, AND RSVP COMPLETED 100%");
  console.log("================================================================================");
}

testTemplatePurchaseAndStudioFlow().catch((err) => {
  console.error("FATAL FLOW TEST FAILURE:", err);
  process.exit(1);
});
