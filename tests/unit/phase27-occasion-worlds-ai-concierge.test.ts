import { describe, it, expect } from "vitest";
import {
  OCCASION_WORLDS,
  resolveOccasionWorld,
  buildConciergeRecommendation,
} from "@sharrifna/shared";
import { POST as conciergePost } from "../../apps/web/src/app/api/v1/ai/concierge/route";
import fs from "fs";
import path from "path";

describe("Phase 27: INVAILIX V2 - 5 Separate Occasion Worlds, Video Reel & AI Concierge", () => {
  it("provides 5 distinct dedicated occasion worlds with unique themes, particles & cards", () => {
    expect(OCCASION_WORLDS.length).toBe(5);
    const slugs = OCCASION_WORLDS.map((w) => w.slug);
    expect(slugs).toEqual(["weddings", "engagements", "graduations", "birthdays", "kids"]);

    const moods = new Set(OCCASION_WORLDS.map((w) => w.particleMood));
    expect(moods.size).toBe(5);

    for (const world of OCCASION_WORLDS) {
      expect(world.cards.length).toBeGreaterThanOrEqual(2);
      expect(world.heroImage).toBeTruthy();
      expect(world.aiQuickPromptsAr.length).toBeGreaterThan(0);
    }
  });

  it("resolves occasion worlds cleanly by slug or eventType", () => {
    expect(resolveOccasionWorld("graduations").eventType).toBe("GRADUATION");
    expect(resolveOccasionWorld("NEWBORN").slug).toBe("kids");
    expect(resolveOccasionWorld("ENGAGEMENT").slug).toBe("engagements");
    expect(resolveOccasionWorld("BIRTHDAY").slug).toBe("birthdays");
    expect(resolveOccasionWorld("unknown-slug").slug).toBe("weddings");
  });

  it("extracts details from Arabic prompts and flags missing fields to guide hesitant users", () => {
    const partialGrad = buildConciergeRecommendation({
      prompt: "بدي حفلة تخرج راقية بس محتار بالتفاصيل",
      locale: "ar",
    });
    expect(partialGrad.worldSlug).toBe("graduations");
    expect(partialGrad.particleMood).toBe("GOLD_CONFETTI");
    expect(partialGrad.missingFields.length).toBeGreaterThan(0);
    expect(partialGrad.suggestedFollowUpQuestionsAr.length).toBeGreaterThan(0);
    expect(partialGrad.createEventUrl).toContain("/events/new?");
    expect(partialGrad.createEventUrl).toContain("world=graduations");

    const detailedKids = buildConciergeRecommendation({
      prompt: "صمّم دعوة عيد ميلاد ولدي تيم يوم الجمعة في منتجع النرجس",
      locale: "ar",
    });
    expect(detailedKids.worldSlug).toBe("kids");
    expect(detailedKids.particleMood).toBe("FLOATING_BALLOONS");
    expect(detailedKids.venueName).toContain("النرجس");

    const explicitTariq = buildConciergeRecommendation({
      prompt: "صمم دعوة حفل تخرج طارق من كلية الهندسة في قاعة الفيصل بالرياض",
      locale: "ar",
    });
    expect(explicitTariq.worldSlug).toBe("graduations");
    expect(explicitTariq.honoreeNames).toBe("طارق");
    expect(explicitTariq.venueName).toContain("الفيصل");
  });

  it("handles POST /api/v1/ai/concierge validation and returns valid AI spec", async () => {
    const badReq = new Request("http://localhost:3000/api/v1/ai/concierge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "" }),
    });
    const badRes = await conciergePost(badReq);
    expect(badRes.status).toBe(400);

    const okReq = new Request("http://localhost:3000/api/v1/ai/concierge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Create a 21st birthday invitation for Layan in Dubai with fireworks",
        locale: "en",
      }),
    });
    const okRes = await conciergePost(okReq);
    expect(okRes.status).toBe(200);
    const json = await okRes.json();
    expect(json.success).toBe(true);
    expect(json.data.worldSlug).toBe("birthdays");
    expect(json.data.particleMood).toBe("FIREWORKS_SPARKS");
    expect(json.data.createEventUrl).toContain("eventType=BIRTHDAY");
  });

  it("verifies V2 routes, Video Reel generator, and Studio tab integration exist", () => {
    const filesToCheck = [
      "apps/web/src/components/invitation/VideoReelGenerator.tsx",
      "apps/web/src/components/invitation/ScratchDateReveal.tsx",
      "apps/web/src/components/home/OccasionWorldsExplorer.tsx",
      "apps/web/src/components/home/AIConciergeDesigner.tsx",
      "apps/web/src/components/home/SmartEventCalculator.tsx",
      "apps/web/src/app/occasions/page.tsx",
      "apps/web/src/app/occasions/[slug]/page.tsx",
      "apps/web/public/images/homepage/card_kids_v2.jpg",
    ];
    for (const rel of filesToCheck) {
      expect(fs.existsSync(path.resolve(process.cwd(), rel))).toBe(true);
    }

    const studioCode = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/components/InvitationStudio.tsx"),
      "utf-8"
    );
    expect(studioCode).toContain("VideoReelGenerator");
    expect(studioCode).toContain("video_reel");

    const openerCode = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/components/invitation/InvitationOpeningExperience.tsx"),
      "utf-8"
    );
    expect(openerCode).toContain("SILK_CURTAINS");
    expect(openerCode).toContain("GOLD_SCRATCH");
    expect(openerCode).toContain("ScratchDateReveal");

    const videoCode = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/components/invitation/VideoReelGenerator.tsx"),
      "utf-8"
    );
    expect(videoCode).toContain("storyboard");
  });
});
