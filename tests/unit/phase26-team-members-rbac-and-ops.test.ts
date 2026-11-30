import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  GET as getMembersRoute,
  POST as postMemberRoute,
  PATCH as patchMemberRoute,
  DELETE as deleteMemberRoute,
} from "../../apps/web/src/app/api/v1/organizations/[id]/members/route";
import {
  GET as getEventsRoute,
  POST as postEventsRoute,
} from "../../apps/web/src/app/api/v1/events/route";
import {
  createUser,
  createOrganization,
  addOrganizationMember,
  createSessionToken,
  createEventDraft,
  createGuest,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";

let currentSessionToken = "";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "sharrifna_session" && currentSessionToken
        ? { value: currentSessionToken }
        : undefined,
  }),
}));

describe("Phase 26: Organization Team RBAC, Member Lifecycle & Event Scoping", () => {
  let ownerUser: any;
  let ownerOrg: any;
  let ownerToken: string;

  let organizerUser: any;
  let organizerToken: string;

  let staffUser: any;
  let staffToken: string;

  let tenantBUser: any;
  let tenantBOrg: any;
  let tenantBToken: string;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();
    const uid = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    ownerUser = await createUser({
      email: `owner_${uid}@invailix.test`,
      password: "Password123!",
      fullName: "Owner A",
    });
    ownerOrg = await createOrganization({
      name: `Org A ${uid}`,
      slug: `org-a-${uid}`,
      ownerId: ownerUser.id,
    });
    ownerToken = createSessionToken(ownerUser.id, ownerOrg.id, "OWNER");

    organizerUser = await createUser({
      email: `organizer_${uid}@invailix.test`,
      password: "Password123!",
      fullName: "Organizer A",
    });
    await addOrganizationMember(ownerOrg.id, organizerUser.id, "ORGANIZER");
    organizerToken = createSessionToken(organizerUser.id, ownerOrg.id, "ORGANIZER");

    staffUser = await createUser({
      email: `staff_${uid}@invailix.test`,
      password: "Password123!",
      fullName: "Staff A",
    });
    await addOrganizationMember(ownerOrg.id, staffUser.id, "STAFF");
    staffToken = createSessionToken(staffUser.id, ownerOrg.id, "STAFF");

    tenantBUser = await createUser({
      email: `tenantb_${uid}@invailix.test`,
      password: "Password123!",
      fullName: "Owner B",
    });
    tenantBOrg = await createOrganization({
      name: `Org B ${uid}`,
      slug: `org-b-${uid}`,
      ownerId: tenantBUser.id,
    });
    tenantBToken = createSessionToken(tenantBUser.id, tenantBOrg.id, "OWNER");
  });

  it("blocks unauthenticated and cross-tenant requests on /members", async () => {
    currentSessionToken = "";
    const unauthRes = await getMembersRoute(new Request("http://localhost/api/v1/organizations/x/members"), {
      params: Promise.resolve({ id: ownerOrg.id }),
    });
    expect(unauthRes.status).toBe(401);

    currentSessionToken = tenantBToken;
    const crossGet = await getMembersRoute(new Request("http://localhost/api/v1/organizations/x/members"), {
      params: Promise.resolve({ id: ownerOrg.id }),
    });
    expect(crossGet.status).toBe(403);
  });

  it("enforces OWNER vs ORGANIZER vs STAFF RBAC on organization team endpoints", async () => {
    // STAFF blocked from reading or mutating team members
    currentSessionToken = staffToken;
    const staffGet = await getMembersRoute(new Request("http://localhost/api/v1/organizations/x/members"), {
      params: Promise.resolve({ id: ownerOrg.id }),
    });
    expect(staffGet.status).toBe(403);

    // ORGANIZER can read members (200) but cannot create/modify/remove (403)
    currentSessionToken = organizerToken;
    const orgGet = await getMembersRoute(new Request("http://localhost/api/v1/organizations/x/members"), {
      params: Promise.resolve({ id: ownerOrg.id }),
    });
    expect(orgGet.status).toBe(200);
    const orgBody = await orgGet.json();
    expect(orgBody.data.members.length).toBe(3);

    const orgPost = await postMemberRoute(
      new Request("http://localhost/api/v1/organizations/x/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Unauthorized Add",
          email: `newstaff_${Date.now()}@invailix.test`,
          password: "Password123!",
          role: "STAFF",
        }),
      }),
      { params: Promise.resolve({ id: ownerOrg.id }) }
    );
    expect(orgPost.status).toBe(403);

    // OWNER cannot add an email belonging to Tenant B (409) and cannot demote sole OWNER (400)
    currentSessionToken = ownerToken;
    const conflictPost = await postMemberRoute(
      new Request("http://localhost/api/v1/organizations/x/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Conflict",
          email: tenantBUser.email,
          password: "Password123!",
          role: "STAFF",
        }),
      }),
      { params: Promise.resolve({ id: ownerOrg.id }) }
    );
    expect(conflictPost.status).toBe(409);

    const demoteSoleOwner = await patchMemberRoute(
      new Request("http://localhost/api/v1/organizations/x/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: ownerUser.id, role: "ORGANIZER" }),
      }),
      { params: Promise.resolve({ id: ownerOrg.id }) }
    );
    expect(demoteSoleOwner.status).toBe(400);

    const deleteSoleOwner = await deleteMemberRoute(
      new Request(`http://localhost/api/v1/organizations/x/members?userId=${ownerUser.id}`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: ownerOrg.id }) }
    );
    expect(deleteSoleOwner.status).toBe(400);
  });

  it("blocks STAFF from creating events and returns guest counts in GET /api/v1/events", async () => {
    currentSessionToken = staffToken;
    const staffCreate = await postEventsRoute(
      new Request("http://localhost/api/v1/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Blocked Event", eventType: "WEDDING" }),
      })
    );
    expect(staffCreate.status).toBe(403);

    currentSessionToken = organizerToken;
    const ev = await createEventDraft({
      organizationId: ownerOrg.id,
      createdById: organizerUser.id,
      name: "حفل التخرج",
      eventType: "GRADUATION",
    });
    await createGuest({
      eventId: ev.id,
      name: "عبدالله",
      mobile: "+966500000001",
    });

    const listRes = await getEventsRoute();
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    const found = listJson.data.find((e: any) => e.id === ev.id);
    expect(found).toBeTruthy();
    expect(found.name).toBe("حفل التخرج");
    expect(found._count?.guests).toBe(1);
  });
});
