import { NextResponse } from "next/server";
import {
  generateProInvitationCopySuite,
  createSuccessResponse,
  createErrorResponse,
  type CopywritingStyle,
  type KidsPolicy,
} from "@sharrifna/shared";

function safeParseJsonObject(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * POST /api/v1/ai/copywriter
 * Pro Literary AI Copywriting & Poetic Invitation Suite Engine.
 * Generates 3 stylized variations (Calligraphy Blessing, Hosts Declaration,
 * Poetic Verse, Formal Body, Ready-to-Send WhatsApp Message, and 3-Act Cinema Reel Script).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const occasionWorld = typeof body?.occasionWorld === "string" ? body.occasionWorld : "weddings";
    const style = (typeof body?.style === "string" ? body.style : "PRINCESS_FAIRY") as CopywritingStyle;
    const language = body?.language === "en" ? "en" : "ar";
    const honoreeNames = typeof body?.honoreeNames === "string" ? body.honoreeNames.trim() : "";
    const hostsText = typeof body?.hostsText === "string" ? body.hostsText.trim() : "";
    const venue = typeof body?.venue === "string" ? body.venue.trim() : "";
    const dateStr = typeof body?.dateStr === "string" ? body.dateStr.trim() : "";
    const timeStr = typeof body?.timeStr === "string" ? body.timeStr.trim() : "";
    const kidsPolicy = (typeof body?.kidsPolicy === "string" ? body.kidsPolicy : "NONE") as KidsPolicy;
    const customNote = typeof body?.customNote === "string" ? body.customNote.trim() : "";

    const suite = generateProInvitationCopySuite({
      occasionWorld,
      style,
      language,
      honoreeNames,
      hostsText,
      venue,
      dateStr,
      timeStr,
      kidsPolicy,
      customNote,
    });

    // Optional live Gemini poetic refinement on the primary variation when configured
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey && suite.variations[0]) {
      const endpoint =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
      const payload = JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are INVAILIX Master Literary Copywriter. Occasion: ${suite.worldSlug}, Style: ${style}, Language: ${language}, Names: "${honoreeNames || suite.variations[0].headline}", Hosts: "${hostsText || suite.variations[0].hostsDeclaration}", Venue: "${venue}", Date: "${dateStr}". Craft original elevated invitation text without inventing new dates or venues. Return strict JSON: { "openingBlessing": string, "poeticVerse": string, "formalBody": string, "act3Closing": string }.`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.78,
        },
      });

      const maxAttempts = 2; // 1 initial attempt + 1 bounded retry on transient errors
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: payload,
            signal: AbortSignal.timeout(5500),
          });

          if (res.ok) {
            const data = await res.json().catch(() => null);
            const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            const parsed = safeParseJsonObject(raw);
            if (parsed) {
              const primary = suite.variations[0];
              if (typeof parsed.openingBlessing === "string" && parsed.openingBlessing.length > 6) {
                primary.openingBlessing = parsed.openingBlessing;
                primary.reelScript.act1Blessing = parsed.openingBlessing;
              }
              if (typeof parsed.poeticVerse === "string" && parsed.poeticVerse.length > 12) {
                primary.poeticVerse = parsed.poeticVerse;
                primary.reelScript.act2Subline = parsed.poeticVerse.split("\n")[0] || parsed.poeticVerse;
              }
              if (typeof parsed.formalBody === "string" && parsed.formalBody.length > 20) {
                primary.formalBody = parsed.formalBody;
              }
              if (typeof parsed.act3Closing === "string" && parsed.act3Closing.length > 6) {
                primary.reelScript.act3Closing = parsed.act3Closing;
              }
              suite.source = "GEMINI_ENHANCED";
            }
            break;
          }

          if ((res.status === 429 || res.status >= 500) && attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 250));
            continue;
          }
          break;
        } catch {
          if (attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 250));
            continue;
          }
          // Keep rich deterministic literary variations on timeout/error
        }
      }
    }

    return NextResponse.json(createSuccessResponse(suite));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate invitation copy";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
