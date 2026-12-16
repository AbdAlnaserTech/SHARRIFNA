export interface PersonalizationTokens {
  guestName?: string;
  hostName?: string;
  eventName?: string;
  venueName?: string;
  tableNumber?: string | number;
  tableName?: string;
  seatNumber?: string | number;
  zoneName?: string;
  rsvpStatus?: string;
  date?: string;
  time?: string;
  ticketCode?: string;
  [key: string]: string | number | undefined;
}

/**
 * Replaces personalization placeholder tokens safely in invitation copy.
 * Strict sanitization: purely string replacement with zero code execution.
 * Missing tokens fallback cleanly to polite defaults without PII leakage.
 * Uses function replacers to prevent regex special characters ($1, $&, $$) from being evaluated.
 */
export function applyPersonalizationTokens(
  templateText: string,
  tokens: PersonalizationTokens,
  locale: "ar" | "en" = "ar"
): string {
  if (!templateText) return "";

  const isAr = locale === "ar";
  const defaultGuestName = isAr ? "ضيوفنا الكرام" : "Honored Guest";
  const defaultHostName = isAr ? "الداعي" : "The Host";
  const defaultEventName = isAr ? "المناسبة" : "The Event";
  const defaultVenueName = isAr ? "موقع الحفل" : "The Venue";
  const defaultTableNumber = isAr ? "سيحدد لاحقاً" : "TBD";
  const defaultTableName = isAr ? "طاولة المناسبة" : "Event Table";
  const defaultSeatNumber = isAr ? "حر" : "Open";
  const defaultZoneName = isAr ? "القاعة الرئيسية" : "Main Hall";
  const defaultRsvpStatus = isAr ? "قيد الانتظار" : "Pending";
  const defaultDate = isAr ? "سيحدد قريباً" : "TBD";
  const defaultTime = isAr ? "سيحدد قريباً" : "TBD";
  const defaultTicketCode = "—";

  const formatVal = (val: string | number | undefined, fallback: string): string => {
    if (val === undefined || val === null) return fallback;
    const str = String(val).trim();
    return str.length > 0 ? str : fallback;
  };

  return templateText
    .replace(/{{\s*guestName\s*}}/gi, () => formatVal(tokens.guestName, defaultGuestName))
    .replace(/{{\s*hostName\s*}}/gi, () => formatVal(tokens.hostName, defaultHostName))
    .replace(/{{\s*eventName\s*}}/gi, () => formatVal(tokens.eventName, defaultEventName))
    .replace(/{{\s*venueName\s*}}/gi, () => formatVal(tokens.venueName, defaultVenueName))
    .replace(/{{\s*tableNumber\s*}}/gi, () => formatVal(tokens.tableNumber, defaultTableNumber))
    .replace(/{{\s*tableName\s*}}/gi, () => formatVal(tokens.tableName, defaultTableName))
    .replace(/{{\s*seatNumber\s*}}/gi, () => formatVal(tokens.seatNumber, defaultSeatNumber))
    .replace(/{{\s*zoneName\s*}}/gi, () => formatVal(tokens.zoneName, defaultZoneName))
    .replace(/{{\s*rsvpStatus\s*}}/gi, () => formatVal(tokens.rsvpStatus, defaultRsvpStatus))
    .replace(/{{\s*date\s*}}/gi, () => formatVal(tokens.date, defaultDate))
    .replace(/{{\s*time\s*}}/gi, () => formatVal(tokens.time, defaultTime))
    .replace(/{{\s*ticketCode\s*}}/gi, () => formatVal(tokens.ticketCode, defaultTicketCode));
}
