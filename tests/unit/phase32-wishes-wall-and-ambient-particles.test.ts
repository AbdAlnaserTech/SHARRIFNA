import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import {
  enablePhaseCTestMemoryMock,
  createOrganization,
  createEventDraft,
  submitEventFeedback,
  getPublicEventWishes,
  memoryStore,
} from "@sharrifna/database";
import { GET as publicFeedbackGet } from "../../apps/web/src/app/api/v1/public/events/[slug]/feedback/route";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

describe("Phase 32: Live Guestbook Wishes Wall & Ambient Particles Overlay", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  it("sanitizes public wishes (no email/PII leak) and restricts GET to PUBLISHED events", async () => {
    const org = await createOrganization({ name: "Wishes Org", slug: "wishes-org-p32" });
    const draftEv = await createEventDraft({
      organizationId: org.id,
      createdById: "u_p32",
      name: "حفل زفاف محمد",
      slug: "mohammad-p32",
    });

    // Draft event must reject public GET wishes (403)
    const draftRes = await publicFeedbackGet(
      new NextRequest("http://localhost:3000/api/v1/public/events/mohammad-p32/feedback"),
      { params: Promise.resolve({ slug: "mohammad-p32" }) }
    );
    expect(draftRes.status).toBe(403);

    // Unknown event returns 404
    const notFoundRes = await publicFeedbackGet(
      new NextRequest("http://localhost:3000/api/v1/public/events/missing-p32/feedback"),
      { params: Promise.resolve({ slug: "missing-p32" }) }
    );
    expect(notFoundRes.status).toBe(404);

    // Publish event cleanly in memoryStore
    const storedEv = memoryStore.events.get(draftEv.id);
    storedEv.status = "PUBLISHED";

    await submitEventFeedback(draftEv.id, {
      rating: 5,
      category: "GUESTBOOK_WISH",
      attendeeName: "سلطان الغامدي",
      attendeeEmail: "private-email@example.com",
      comment: "ألف مبروك وجمع الله بينكما في خير",
    });

    // Direct helper check
    const directWishes = await getPublicEventWishes(draftEv.id);
    expect(directWishes.length).toBe(1);
    expect(directWishes[0]?.attendeeName).toBe("سلطان الغامدي");
    expect((directWishes[0] as any).attendeeEmail).toBeUndefined();

    // Route handler GET check
    const pubRes = await publicFeedbackGet(
      new NextRequest("http://localhost:3000/api/v1/public/events/mohammad-p32/feedback"),
      { params: Promise.resolve({ slug: "mohammad-p32" }) }
    );
    expect(pubRes.status).toBe(200);
    const pubJson = await pubRes.json();
    expect(pubJson.success).toBe(true);
    expect(pubJson.data.wishes).toHaveLength(1);
    expect(pubJson.data.wishes[0].comment).toContain("ألف مبروك");
    expect(pubJson.data.wishes[0].attendeeEmail).toBeUndefined();
  });

  it("mounts AmbientParticlesCanvas on Occasion Worlds heroes and Guestbook + Video Reel on /e/[slug]", () => {
    const occasionsHub = fs.readFileSync(path.join(WEB_SRC_DIR, "app/occasions/page.tsx"), "utf8");
    const occasionDetail = fs.readFileSync(path.join(WEB_SRC_DIR, "app/occasions/[slug]/page.tsx"), "utf8");
    const publicEvent = fs.readFileSync(path.join(WEB_SRC_DIR, "app/e/[slug]/page.tsx"), "utf8");
    const canvasComp = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/AmbientParticlesCanvas.tsx"),
      "utf8"
    );

    expect(occasionsHub).toContain("AmbientParticlesCanvas");
    expect(occasionDetail).toContain("AmbientParticlesCanvas");
    expect(publicEvent).toContain("GuestbookWishesWall");
    expect(publicEvent).toContain("VideoReelGenerator");
    expect(canvasComp).toContain("prefers-reduced-motion");
  });
});
