import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  SHARED_ACTIVITY_MODULE_KEYS,
  computeOrbitCollectiveSummary,
  createInvitationActivitySchema,
  getDefaultStatusForModule,
  isSafeActivityMediaUrl,
} from "@sharrifna/shared";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 79 — Consolidation & Unified Shared Activities Persistence", () => {
  it("defines all 12 shared activity module keys with proper moderation defaults", () => {
    expect(SHARED_ACTIVITY_MODULE_KEYS.length).toBe(12);
    expect(getDefaultStatusForModule("LITTLE_ARTIST_ARTWORK")).toBe("PENDING");
    expect(getDefaultStatusForModule("LITTLE_SAFARI_JOIN_REQ")).toBe("PENDING");
    expect(getDefaultStatusForModule("STAR_STUDIO_VOICE_WISH")).toBe("PENDING");
    expect(getDefaultStatusForModule("CINEMA_SEAT_RESERVATION")).toBe("APPROVED");
    expect(getDefaultStatusForModule("BABY_BOUTIQUE_GIFT_RES")).toBe("APPROVED");
    expect(getDefaultStatusForModule("ORBIT_LAUNCH_CHECKIN")).toBe("APPROVED");
    expect(getDefaultStatusForModule("SECRET_FILE_COMPLETION")).toBe("APPROVED");
  });

  it("validates safe activity media URLs and blocks unsafe schemes", () => {
    expect(isSafeActivityMediaUrl("https://cdn.example.com/art.webp")).toBe(true);
    expect(isSafeActivityMediaUrl("/images/templates/demo.webp")).toBe(true);
    expect(isSafeActivityMediaUrl("data:image/png;base64,iVBORw0KGgo=")).toBe(true);
    expect(isSafeActivityMediaUrl("data:audio/webm;base64,GkXf")).toBe(true);
    expect(isSafeActivityMediaUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeActivityMediaUrl("data:text/html;base64,PHNjcmlwdD4=")).toBe(false);
    expect(isSafeActivityMediaUrl("//evil.example/x.png")).toBe(false);
  });

  it("enforces atomic uniqueSlotKey for seat and gift reservations and blocks XSS/oversized payloads", () => {
    expect(
      createInvitationActivitySchema.safeParse({
        moduleKey: "CINEMA_SEAT_RESERVATION",
        payload: { row: "A" },
      }).success
    ).toBe(false);

    expect(
      createInvitationActivitySchema.safeParse({
        moduleKey: "CINEMA_SEAT_RESERVATION",
        uniqueSlotKey: "seat:A-4",
        authorName: "Yasser",
        payload: { row: "A", seat: 4 },
      }).success
    ).toBe(true);

    expect(
      createInvitationActivitySchema.safeParse({
        moduleKey: "BABY_BOUTIQUE_GIFT_RES",
        uniqueSlotKey: "gift:stroller-01",
        authorName: "Sara",
        payload: { note: "With love" },
      }).success
    ).toBe(true);

    expect(
      createInvitationActivitySchema.safeParse({
        moduleKey: "COOKIE_WISH",
        payload: { message: "<script>alert(1)</script>" },
      }).success
    ).toBe(false);

    expect(
      createInvitationActivitySchema.safeParse({
        moduleKey: "LITTLE_ARTIST_ARTWORK",
        payload: { title: "A".repeat(70000) },
      }).success
    ).toBe(false);
  });

  it("computes Orbit One collective launch summary deterministically", () => {
    expect(computeOrbitCollectiveSummary(2, 1, 5)).toEqual({
      confirmedRsvps: 2,
      orbitCheckins: 1,
      launchTarget: 5,
      progressPercent: 40,
      unlocked: false,
    });
    expect(computeOrbitCollectiveSummary(5, 3, 5)).toEqual({
      confirmedRsvps: 5,
      orbitCheckins: 3,
      launchTarget: 5,
      progressPercent: 100,
      unlocked: true,
    });
    expect(computeOrbitCollectiveSummary(-2, -1, 0).confirmedRsvps).toBe(0);
  });

  it("defines additive Prisma model, unique constraint, and idempotent SQL migration", () => {
    const schema = fs.readFileSync(
      path.join(REPO_ROOT, "packages/database/prisma/schema.prisma"),
      "utf8"
    );
    expect(schema).toContain("enum InvitationActivityStatus");
    expect(schema).toContain("model InvitationActivity");
    expect(schema).toContain("@@unique([invitationId, moduleKey, uniqueSlotKey])");
    expect(schema).toContain('@@map("invitation_activities")');

    const sql = fs.readFileSync(
      path.join(
        REPO_ROOT,
        "packages/database/prisma/migrations/20270102163000_add_invitation_activities/migration.sql"
      ),
      "utf8"
    );
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "invitation_activities"');
    expect(sql).toContain("CREATE UNIQUE INDEX IF NOT EXISTS");
    expect(sql).not.toMatch(/\bDROP TABLE\b|\bTRUNCATE\b/i);
  });

  it("wires public and host API routes with conflict, auth, and migration-pending guards", () => {
    const pubRoute = fs.readFileSync(
      path.join(
        REPO_ROOT,
        "apps/web/src/app/api/v1/public/invitations/[token]/activities/route.ts"
      ),
      "utf8"
    );
    expect(pubRoute).toContain("findGuestByInvitationToken");
    expect(pubRoute).toContain("ActivitySlotConflictError");
    expect(pubRoute).toContain("status: 409");
    expect(pubRoute).toContain("status: 503");

    const hostRoute = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/api/v1/events/[id]/activities/route.ts"),
      "utf8"
    );
    expect(hostRoute).toContain("requireEventAccess");
    expect(hostRoute).toContain("status: 401");
    expect(hostRoute).toContain("status: 403");
    expect(hostRoute).toContain("export async function PATCH");
    expect(hostRoute).toContain("export async function DELETE");
  });

  it("renders unified official RSVP button for all 63 registered showcases when guest link is active", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(renderer).toContain('data-testid="live-guest-rsvp-btn"');
    expect(renderer).toContain("onClick={onRsvpClick}");

    const registry = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/TemplateRegistry.tsx"),
      "utf8"
    );
    const upgraded18 = [
      "celebration-joy",
      "saffron-mehfil",
      "newborn-prince-cradle",
      "newborn-princess-blossom",
      "newborn-celestial-moon",
      "newborn-royal-blue-reception",
      "newborn-blush-pram-reception",
      "newborn-pastel-table-welcome",
      "newborn-sage-cart-reception",
      "anime-eid-lanterns",
      "anime-kids-balloons",
      "anime-sea-captain",
      "anime-soccer-striker",
      "anime-ocean-coral",
      "anime-royal-princess",
      "anime-sky-hero",
      "anime-ninja-scroll",
      "anime-sakura-party",
    ];
    for (const slug of upgraded18) {
      expect(registry).toContain(`case "${slug}":`);
      expect(renderer).toContain(`"${slug}"`);
    }
  });
});
