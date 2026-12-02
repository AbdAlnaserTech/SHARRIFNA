import { NextResponse } from "next/server";
import { buildConciergeRecommendation, createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

/**
 * POST /api/v1/ai/concierge
 * Public + Authenticated guided AI Invitation Architect endpoint.
 * Extracts occasion category (Weddings, Engagements, Graduations, Birthdays, Kids),
 * honoree names, venue, date, best animated card preset, video reel profile, and poetic copy.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const locale = body?.locale === "en" ? "en" : "ar";
    const preferredWorld = typeof body?.preferredWorld === "string" ? body.preferredWorld : undefined;

    if (!prompt && !preferredWorld) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "يرجى كتابة وصف المناسبة أو اختيار نوع الحفلة ليقوم المساعد الذكي بتصميمها."),
        { status: 400 }
      );
    }

    const recommendation = buildConciergeRecommendation({
      prompt: prompt || (locale === "ar" ? "صمم دعوة فاخرة لهذه المناسبة" : "Design a luxury animated invitation"),
      locale,
      preferredWorld,
    });

    // Optional live Gemini enrichment when GEMINI_API_KEY is configured in environment
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey && prompt.length >= 6) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are INVAILIX Luxury Concierge AI. The user wrote: "${prompt}". Based on detected occasion "${recommendation.worldNameEn}", return strict JSON with fields { "verseAr": string, "verseEn": string, "assistantReplyAr": string } crafting 1 short poetic Arabic greeting line and 1 warm English line. JSON only.`,
                    },
                  ],
                },
              ],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.7,
              },
            }),
            signal: AbortSignal.timeout(4500),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            if (typeof parsed?.verseAr === "string" && parsed.verseAr.length >= 8) {
              recommendation.verseAr = parsed.verseAr;
            }
            if (typeof parsed?.verseEn === "string" && parsed.verseEn.length >= 8) {
              recommendation.verseEn = parsed.verseEn;
            }
            if (typeof parsed?.assistantReplyAr === "string" && parsed.assistantReplyAr.length >= 8) {
              recommendation.assistantReplyAr = parsed.assistantReplyAr;
            }
          }
        }
      } catch {
        // Fallback smoothly to deterministic poetic composer so UX stays instant
      }
    }

    return NextResponse.json(createSuccessResponse(recommendation));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to generate concierge recommendation"),
      { status: 500 }
    );
  }
}
