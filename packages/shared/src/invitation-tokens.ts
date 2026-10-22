export interface PersonalizationTokens {
  guestName?: string;
  hostName?: string;
  eventName?: string;
  venueName?: string;
  [key: string]: string | undefined;
}

/**
 * Replaces personalization placeholder tokens safely in invitation copy.
 * Strict sanitization: purely string replacement with zero code execution.
 * Missing tokens fallback cleanly to polite defaults without PII leakage.
 */
export function applyPersonalizationTokens(
  templateText: string,
  tokens: PersonalizationTokens,
  locale: "ar" | "en" = "ar"
): string {
  if (!templateText) return "";

  const defaultGuestName = locale === "ar" ? "ضيوفنا الكرام" : "Honored Guest";
  const defaultHostName = locale === "ar" ? "الداعي" : "The Host";
  const defaultEventName = locale === "ar" ? "المناسبة" : "The Event";
  const defaultVenueName = locale === "ar" ? "موقع الحفل" : "The Venue";

  return templateText
    .replace(/{{\s*guestName\s*}}/gi, tokens.guestName?.trim() || defaultGuestName)
    .replace(/{{\s*hostName\s*}}/gi, tokens.hostName?.trim() || defaultHostName)
    .replace(/{{\s*eventName\s*}}/gi, tokens.eventName?.trim() || defaultEventName)
    .replace(/{{\s*venueName\s*}}/gi, tokens.venueName?.trim() || defaultVenueName);
}
