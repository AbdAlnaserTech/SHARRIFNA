import { describe, it, expect, beforeEach } from "vitest";
import {
  enablePhaseCTestMemoryMock,
  getAdminAllEvents,
  createSessionToken,
  createOrganization,
  createEventDraft,
} from "@sharrifna/database";
import { GET as adminEventsGet } from "../../apps/web/src/app/api/v1/admin/events/route";
import { POST as adminUsersPost } from "../../apps/web/src/app/api/v1/admin/users/route";
import { GET as eventByIdGet } from "../../apps/web/src/app/api/v1/events/[id]/route";
import fs from "fs";
import path from "path";

describe("Phase 28: Super Admin Unlocked Access, Analyst BI Terminal & V4 Service Excellence", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  it("enforces ANALYST+ access on /api/v1/admin/events and lists events across organizations", async () => {
    const orgA = await createOrganization({ name: "Tenant A Org", slug: "tenant-a-p28" });
    await createEventDraft({ organizationId: orgA.id, createdById: "u_a", name: "Alpha Wedding" });

    // 1. Unauthenticated -> 401
    const unauth = await adminEventsGet(new Request("http://localhost:3000/api/v1/admin/events"));
    expect(unauth.status).toBe(401);

    // 2. Normal Organization OWNER -> 403 (strictly isolated from platform admin/analyst APIs)
    const ownerToken = createSessionToken("u_a", orgA.id, "OWNER", null);
    const ownerRes = await adminEventsGet(
      new Request("http://localhost:3000/api/v1/admin/events", {
        headers: { cookie: `sharrifna_session=${encodeURIComponent(ownerToken)}` },
      })
    );
    expect(ownerRes.status).toBe(403);

    // 3. ANALYST -> 200 & can inspect events across orgs, but blocked (403) from creating users
    const analystToken = createSessionToken("u_analyst", orgA.id, "ORGANIZER", "ANALYST");
    const analystEventsRes = await adminEventsGet(
      new Request("http://localhost:3000/api/v1/admin/events", {
        headers: { cookie: `sharrifna_session=${encodeURIComponent(analystToken)}` },
      })
    );
    expect(analystEventsRes.status).toBe(200);
    const evJson = await analystEventsRes.json();
    expect(evJson.data.events.some((e: any) => e.name === "Alpha Wedding")).toBe(true);

    const analystCreateUserRes = await adminUsersPost(
      new Request("http://localhost:3000/api/v1/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: `sharrifna_session=${encodeURIComponent(analystToken)}`,
        },
        body: JSON.stringify({ email: "blocked@test.com", fullName: "No", password: "password123" }),
      })
    );
    expect(analystCreateUserRes.status).toBe(403);

    const events = await getAdminAllEvents(20);
    expect(events.some((e: any) => e.name === "Alpha Wedding")).toBe(true);
  });

  it("verifies SUPER_ADMIN, ANALYST routes, /product 10-system showcase, InteractiveDemoModal & 8 openers exist cleanly", () => {
    const paths = [
      "apps/web/src/app/analyst/page.tsx",
      "apps/web/src/app/api/v1/admin/events/route.ts",
      "apps/web/src/app/api/v1/admin/users/route.ts",
      "apps/web/src/components/home/InteractiveDemoModal.tsx",
      "apps/web/src/app/product/page.tsx",
    ];
    for (const rel of paths) {
      expect(fs.existsSync(path.resolve(process.cwd(), rel))).toBe(true);
    }

    const productCode = fs.readFileSync(path.resolve(process.cwd(), "apps/web/src/app/product/page.tsx"), "utf-8");
    expect(productCode).toContain("الأنظمة العشرة المتكاملة للمنصة");
    expect(productCode).toContain("SmartEventCalculator");

    const openerCode = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/components/invitation/InvitationOpeningExperience.tsx"),
      "utf-8"
    );
    expect(openerCode).toContain("ROYAL_SCROLL");
    expect(openerCode).toContain("SILK_CURTAINS");
    expect(openerCode).toContain("GOLD_SCRATCH");

    const eventsByIdRoute = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/api/v1/events/[id]/route.ts"),
      "utf-8"
    );
    expect(eventsByIdRoute).toContain('platformRole !== "SUPER_ADMIN"');
    expect(typeof adminUsersPost).toBe("function");
    expect(typeof eventByIdGet).toBe("function");
  });
});
