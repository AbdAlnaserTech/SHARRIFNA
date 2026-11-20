import assert from "node:assert";

const BASE = "http://localhost:3005";

async function runIsolationAudit() {
  console.log("================================================================================");
  console.log("  INVAILIX — MULTI-TENANT & ROLE-BASED ACCESS CONTROL (RBAC) ISOLATION AUDIT");
  console.log("================================================================================\n");

  // 1. Create Tenant A
  const orgAEmail = `org_a_${Date.now()}@test.invailix`;
  const regARes = await fetch(`${BASE}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: orgAEmail,
      fullName: "منظم أ (Tenant Alpha)",
      password: "Password123!",
      organizationName: "شركة ألفا لتنظيم الفعاليات",
    }),
  });
  assert.strictEqual(regARes.status, 201, "Tenant A registration failed");
  const cookieA = regARes.headers.get("set-cookie");
  const dataA = await regARes.json();
  const orgAId = dataA.data.organization.id;
  console.log(`✓ Tenant A created: Org ID = ${orgAId}`);

  // 2. Create Event under Tenant A
  const createEventARes = await fetch(`${BASE}/api/v1/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({
      title: "حفل زفاف العلي والمنصور الفاخر (حفل خاص بألفا)",
      category: "WEDDING",
      startDate: new Date(Date.now() + 86400000 * 30).toISOString(),
      venueName: "قصر الفصول الأربعة",
      venueCity: "الرياض",
    }),
  });
  assert.strictEqual(createEventARes.status, 201, "Event A creation failed");
  const eventAData = await createEventARes.json();
  const eventAId = eventAData.data.id;
  console.log(`✓ Event A created: Event ID = ${eventAId}`);

  // 3. Add Guest to Event A
  const addGuestARes = await fetch(`${BASE}/api/v1/events/${eventAId}/guests`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({
      fullName: "الشيخ فهد التميمي",
      email: "fahad@al-tamimi.sa",
      category: "VIP",
      tier: "PLATINUM",
      seatsCount: 2,
    }),
  });
  assert.strictEqual(addGuestARes.status, 201, "Guest creation under Event A failed");
  const guestAData = await addGuestARes.json();
  const guestAId = guestAData.data.id;
  console.log(`✓ Guest added to Event A: Guest ID = ${guestAId}`);

  // 4. Create Tenant B
  const orgBEmail = `org_b_${Date.now()}@test.invailix`;
  const regBRes = await fetch(`${BASE}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: orgBEmail,
      fullName: "منظم ب (Tenant Beta - Attacker/Unauthorized)",
      password: "Password123!",
      organizationName: "شركة بيتا الدولية",
    }),
  });
  assert.strictEqual(regBRes.status, 201, "Tenant B registration failed");
  const cookieB = regBRes.headers.get("set-cookie");
  const dataB = await regBRes.json();
  const orgBId = dataB.data.organization.id;
  console.log(`✓ Tenant B created: Org ID = ${orgBId}\n`);

  console.log("--- Executing Cross-Tenant Access Attack Matrix (Tenant B -> Event A Resources) ---");

  // Attack Vector 1: Cross-tenant Guest Query
  const attack1 = await fetch(`${BASE}/api/v1/events/${eventAId}/guests`, {
    headers: { Cookie: cookieB },
  });
  console.log(`Vector 1 [Query Guests of Event A as Tenant B]: Status = ${attack1.status} (Expected: 403)`);
  assert.strictEqual(attack1.status, 403, "Vector 1 failed: Tenant B was not blocked from querying Event A guests");

  // Attack Vector 2: Cross-tenant CSV Export
  const attack2 = await fetch(`${BASE}/api/v1/events/${eventAId}/export?format=csv`, {
    headers: { Cookie: cookieB },
  });
  console.log(`Vector 2 [Export CSV Data of Event A as Tenant B]: Status = ${attack2.status} (Expected: 403)`);
  assert.strictEqual(attack2.status, 403, "Vector 2 failed: Tenant B was not blocked from exporting Event A CSV");

  // Attack Vector 3: Cross-tenant Duplicate Event
  const attack3 = await fetch(`${BASE}/api/v1/events/${eventAId}/duplicate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieB },
    body: JSON.stringify({ title: "Stolen Duplicate Event" }),
  });
  console.log(`Vector 3 [Duplicate Event A into Tenant B]: Status = ${attack3.status} (Expected: 403)`);
  assert.strictEqual(attack3.status, 403, "Vector 3 failed: Tenant B was not blocked from duplicating Event A");

  // Attack Vector 4: Cross-tenant Invitation Token Issuance
  const attack4 = await fetch(`${BASE}/api/v1/events/${eventAId}/guests/${guestAId}/invitation-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieB },
  });
  console.log(`Vector 4 [Issue Token for Guest A as Tenant B]: Status = ${attack4.status} (Expected: 403)`);
  assert.strictEqual(attack4.status, 403, "Vector 4 failed: Tenant B was not blocked from issuing invitation token");

  // Attack Vector 5: Cross-tenant Bulk Guest Addition
  const attack5 = await fetch(`${BASE}/api/v1/events/${eventAId}/guests/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieB },
    body: JSON.stringify({
      guests: [{ fullName: "Hacker Guest", email: "hacker@evil.com" }],
    }),
  });
  console.log(`Vector 5 [Bulk Inject Guests into Event A as Tenant B]: Status = ${attack5.status} (Expected: 403)`);
  assert.strictEqual(attack5.status, 403, "Vector 5 failed: Tenant B was not blocked from bulk-adding guests");

  // Attack Vector 6: Cross-tenant Segments Access
  const attack6 = await fetch(`${BASE}/api/v1/events/${eventAId}/segments`, {
    headers: { Cookie: cookieB },
  });
  console.log(`Vector 6 [Access Saved Segments of Event A as Tenant B]: Status = ${attack6.status} (Expected: 403)`);
  assert.strictEqual(attack6.status, 403, "Vector 6 failed: Tenant B was not blocked from reading segments");

  console.log("\n--- Executing Unauthenticated Access Matrix (Anonymous User -> Event A Resources) ---");

  // Anon Vector 1: Unauthenticated Guest Token Request
  const anon1 = await fetch(`${BASE}/api/v1/events/${eventAId}/guests/${guestAId}/invitation-token`, {
    method: "POST",
  });
  console.log(`Anon 1 [Unauthenticated Token Issuance]: Status = ${anon1.status} (Expected: 401)`);
  assert.strictEqual(anon1.status, 401, "Anon 1 failed: Unauthenticated user was not rejected with 401");

  // Anon Vector 2: Unauthenticated Export
  const anon2 = await fetch(`${BASE}/api/v1/events/${eventAId}/export?format=csv`);
  console.log(`Anon 2 [Unauthenticated CSV Export]: Status = ${anon2.status} (Expected: 401)`);
  assert.strictEqual(anon2.status, 401, "Anon 2 failed: Unauthenticated user was not rejected with 401");

  // Valid Operation: Tenant A accesses own Event A
  console.log("\n--- Executing Valid Tenant A Access Matrix ---");
  const validToken = await fetch(`${BASE}/api/v1/events/${eventAId}/guests/${guestAId}/invitation-token`, {
    method: "POST",
    headers: { Cookie: cookieA },
  });
  assert.strictEqual(validToken.status, 200, "Valid Tenant A token issuance failed");
  const tokenData = await validToken.json();
  const issuedToken = tokenData.data?.token || tokenData.data?.invitationToken;
  assert.ok(issuedToken, "Invitation token missing in valid response");
  console.log(`✓ Tenant A issued guest token successfully: ${issuedToken.slice(0, 16)}...`);
  console.log(`✓ Full invitation URL: ${tokenData.data?.invitationUrl}`);

  console.log("\n================================================================================");
  console.log("  ALL MULTI-TENANT ISOLATION TESTS PASSED (100% BLOCKED & PROTECTED)");
  console.log("================================================================================");
}

runIsolationAudit().catch((err) => {
  console.error("FATAL ISOLATION AUDIT FAILURE:", err);
  process.exit(1);
});
