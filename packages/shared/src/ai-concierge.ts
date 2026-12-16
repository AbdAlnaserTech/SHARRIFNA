import {
  OCCASION_WORLDS,
  resolveOccasionWorld,
  type OccasionWorldSlug,
  type OccasionWorldDefinition,
  type OccasionCardPreset,
} from "./occasion-worlds";

export interface ConciergeChatInput {
  prompt: string;
  locale?: "ar" | "en";
  preferredWorld?: OccasionWorldSlug | string;
}

export interface ConciergeInvitationSpec {
  worldSlug: OccasionWorldSlug;
  worldNameAr: string;
  worldNameEn: string;
  eventType: OccasionWorldDefinition["eventType"];
  cardPresetId: string;
  templateSlug: string;
  openerVariant: OccasionCardPreset["openerVariant"];
  particleMood: OccasionCardPreset["particleMood"];
  titleAr: string;
  titleEn: string;
  honoreeNames: string;
  hostsText: string;
  venueName: string;
  dateHint: string;
  verseAr: string;
  verseEn: string;
  assistantReplyAr: string;
  assistantReplyEn: string;
  missingFields: Array<"names" | "venue" | "date">;
  suggestedFollowUpQuestionsAr: string[];
  suggestedFollowUpQuestionsEn: string[];
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  createEventUrl: string;
  studioQuickParams: Record<string, string>;
}

const KNOWN_CITIES_AND_VENUES = [
  "الريتز كارلتون",
  "الفيصلية",
  "فورسيزونز",
  "نيارا",
  "سانت ريجيس",
  "هيلتون",
  "الخزامى",
  "جامعة الملك سعود",
  "الرياض",
  "جدة",
  "الدمام",
  "الخبر",
  "مكة",
  "المدينة",
  "دبي",
  "أبوظبي",
  "الدوحة",
  "Ritz",
  "Riyadh",
  "Jeddah",
  "Dubai",
  "Hilton",
  "Four Seasons",
];

function detectWorldFromPrompt(prompt: string, preferredWorld?: string): OccasionWorldDefinition {
  const lower = prompt.toLowerCase();

  // Explicit keywords win over ambient preferredWorld if user clearly named another occasion
  if (/(خطوب|ملك[ةه]|عقد قران|engag|betroth|ring)/i.test(lower)) {
    return resolveOccasionWorld("engagements");
  }
  if (/(تخرج|خريج|خريج[ةه]|دفعة|هندسة|طب|دكتورا|ماجستير|بكلوريوس|بكالوريوس|جامعة|graduat|class of|honors|degree)/i.test(lower)) {
    return resolveOccasionWorld("graduations");
  }
  if (/(طفل|اطفال|أطفال|اولاد|أولاد|ولدي|بنتي|مولود|بشارة|تمايم|سبوع|عمر[هها]?\s*\d|kids|child|newborn|baby|son|daughter|boy|girl)/i.test(lower)) {
    return resolveOccasionWorld("kids");
  }
  if (/(عيد ميلاد|ميلاد|سنة حلوة|عام جديد|birthday|bday|milestone|\d+(st|nd|rd|th))/i.test(lower)) {
    return resolveOccasionWorld("birthdays");
  }
  if (/(زفاف|عرس|عروس|زواج|افراح|أفراح|فرح|wedding|bride|groom|marriage)/i.test(lower)) {
    return resolveOccasionWorld("weddings");
  }
  if (preferredWorld) {
    return resolveOccasionWorld(preferredWorld);
  }
  return OCCASION_WORLDS[0]!;
}

function extractVenue(prompt: string): string | null {
  const venuePattern = /(?:في|بـ|بقاعة|قاعة|فندق|منتجع|لاونج|حديقة|جامعة|استراحة|at|in|venue)\s+([^،.\n]{3,45}?)(?=\s+(?:يوم|تاريخ|الساعة|غدا|الجمعة|السبت|الخميس|on|at\s+\d|with|بأسلوب|بطابع)|[،.\n]|$)/i;
  const match = prompt.match(venuePattern);
  if (match?.[1]) {
    const cleaned = match[1].trim();
    if (cleaned.length >= 3) return cleaned;
  }

  for (const known of KNOWN_CITIES_AND_VENUES) {
    if (prompt.toLowerCase().includes(known.toLowerCase())) {
      return known;
    }
  }
  return null;
}

function extractDateHint(prompt: string): string | null {
  const datePattern = /((?:يوم\s+)?(?:السبت|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة)(?:\s+القادم[ةه]?)?(?:\s+\d{1,2}\s+\S+)?|\d{1,2}\s+(?:يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|شوال|رمضان|ذو\s+\S+|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec\S*)(?:\s+\d{2,4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:غداً|اليوم|tomorrow|this\s+(?:friday|saturday|weekend)))/i;
  const match = prompt.match(datePattern);
  return match?.[1]?.trim() || null;
}

function extractHonoreeNames(prompt: string, world: OccasionWorldDefinition, locale: "ar" | "en"): { found: boolean; names: string } {
  // Match couple pairs first ("خالد ويارا", "Faisal & Noura", "Ahmed and Sarah")
  const pairMatch = prompt.match(
    /(?:لـ|ل|اسمها|اسمه|باسم|العروسين|تجمع|for)?\s*([\p{L}]{2,20})\s*(?:و|&|and)\s*([\p{L}]{2,20})/u
  );
  if (pairMatch?.[1] && pairMatch?.[2]) {
    const first = pairMatch[1].trim();
    const second = pairMatch[2].trim();
    const stopWords = new Set(["أبي", "ابي", "حفلة", "دعوة", "زفاف", "خطوبة", "تخرج", "عيد", "ميلاد", "فخمة", "متحركة", "فيديو", "تصميم", "style", "with", "luxury"]);
    if (!stopWords.has(first) && !stopWords.has(second)) {
      return { found: true, names: `${first} & ${second}` };
    }
  }

  // Single name after explicit Arabic/English honorific markers or occasion phrases
  const singleMatch = prompt.match(
    /(?:اسمه|اسمها|باسم|لأخوي|لأختي|لولدي|لبنتي|للدكتورة|للدكتور|للمهندس|للمبدع|لـ|for|named|(?:تخرج|ميلاد|خطوبة|زفاف)(?:\s+(?:أخي|اخي|أخوي|اختي|أختي|ولدي|ابني|بنتي|ابنتي|الدكتورة|الدكتور|المهندسة|المهندس|الطالب|الأميرة|الأمير))?)\s+([\p{L}]{2,20}(?:\s+[\p{L}]{2,20})?)/u
  );
  if (singleMatch?.[1]) {
    const cleaned = singleMatch[1]
      .replace(/\s+(من|في|يوم|بأسلوب|عمره|دفعة|بالرياض|بجدة|الـ|at|in|on).*$/i, "")
      .trim();
    const badNames = new Set(["كلية", "قاعة", "فخمة", "راقية", "متحركة", "بس", "جديد", "مبهج", "بطابع", "بأسلوب", "حفلة", "دعوة"]);
    const firstWord = cleaned.split(/\s+/)[0] || "";
    if (cleaned.length >= 2 && !badNames.has(firstWord)) {
      return { found: true, names: cleaned };
    }
  }

  const fallbackCard = world.cards[0]!;
  return {
    found: false,
    names: locale === "ar" ? fallbackCard.sampleTitleAr : fallbackCard.sampleTitleEn,
  };
}

function selectBestPreset(prompt: string, world: OccasionWorldDefinition): OccasionCardPreset {
  const lower = prompt.toLowerCase();
  if (world.slug === "weddings") {
    if (/(قصر|أندلس|تراث|بواب|palace|gates|door)/i.test(lower)) return world.cards[1]!;
    if (/(صورة|مخمل|عنابي|photo|velvet|portrait)/i.test(lower)) return world.cards[2]!;
    return world.cards[0]!;
  }
  if (world.slug === "engagements") {
    if (/(ليلك|بنفسج|lilac)/i.test(lower)) return world.cards[1]!;
    if (/(ذهب|فخم|ملك|gold|luxury)/i.test(lower)) return world.cards[2]!;
    return world.cards[0]!;
  }
  if (world.slug === "graduations") {
    if (/(طبيب|دكتور|دكتورة|بنات|طالبات|لؤلؤ|pearl|ivory)/i.test(lower)) return world.cards[1]!;
    if (/(قصر|قوس|معماري|arch)/i.test(lower)) return world.cards[2]!;
    return world.cards[0]!;
  }
  if (world.slug === "birthdays") {
    if (/(شباب|ذهب|أسود|vip|soiree|rooftop)/i.test(lower)) return world.cards[1]!;
    if (/(ورد|بنات|روز|rose|blush)/i.test(lower)) return world.cards[2]!;
    return world.cards[0]!;
  }
  if (world.slug === "kids") {
    if (/(مولود|بشارة|جديد|newborn|baby)/i.test(lower)) return world.cards[1]!;
    if (/(أبطال|مهرجان|مسابقات|champions)/i.test(lower)) return world.cards[2]!;
    return world.cards[0]!;
  }
  return world.cards[0]!;
}

export function buildConciergeRecommendation(input: ConciergeChatInput): ConciergeInvitationSpec {
  const prompt = (input.prompt || "").trim();
  const locale: "ar" | "en" = input.locale || (/[\u0600-\u06FF]/.test(prompt) ? "ar" : "en");
  const world = detectWorldFromPrompt(prompt, input.preferredWorld);
  const preset = selectBestPreset(prompt, world);

  const nameExtraction = extractHonoreeNames(prompt, world, locale);
  const detectedVenue = extractVenue(prompt);
  const detectedDate = extractDateHint(prompt);

  const missingFields: Array<"names" | "venue" | "date"> = [];
  if (!nameExtraction.found) missingFields.push("names");
  if (!detectedVenue) missingFields.push("venue");
  if (!detectedDate) missingFields.push("date");

  const finalNames = nameExtraction.found
    ? nameExtraction.names
    : world.slug === "weddings"
    ? "عبدالله & نورة"
    : world.slug === "engagements"
    ? "خالد & يارا"
    : world.slug === "graduations"
    ? "فيصل الحربي"
    : world.slug === "birthdays"
    ? "ليان"
    : "تيم";

  const finalVenue = detectedVenue || preset.sampleVenueAr;
  const finalDate = detectedDate || preset.sampleDateStr;

  const titlePrefixAr: Record<OccasionWorldSlug, string> = {
    weddings: "حفل زفاف",
    engagements: "حفل خطوبة",
    graduations: "حفل تخرج",
    birthdays: "عيد ميلاد",
    kids: "فرحة واحتفال",
  };
  const titlePrefixEn: Record<OccasionWorldSlug, string> = {
    weddings: "Wedding of",
    engagements: "Engagement of",
    graduations: "Graduation Honors:",
    birthdays: "Birthday Gala:",
    kids: "Kids Party:",
  };

  const titleAr = `${titlePrefixAr[world.slug]} ${finalNames}`;
  const titleEn = `${titlePrefixEn[world.slug]} ${finalNames}`;

  const suggestedFollowUpQuestionsAr: string[] = [];
  const suggestedFollowUpQuestionsEn: string[] = [];

  if (!nameExtraction.found) {
    suggestedFollowUpQuestionsAr.push("أضف اسم صاحب المناسبة: مثلاً باسم سارة وعبدالله");
    suggestedFollowUpQuestionsEn.push("Set names: e.g. for Sarah & Abdullah");
  }
  if (!detectedVenue) {
    suggestedFollowUpQuestionsAr.push("أضف مكان الحفل: مثلاً في قاعة الريتز كارلتون الرياض");
    suggestedFollowUpQuestionsEn.push("Set venue: e.g. at The Ritz-Carlton Riyadh");
  }
  if (!detectedDate) {
    suggestedFollowUpQuestionsAr.push("حدد الموعد: مثلاً يوم الجمعة ٢٧ نوفمبر الساعة ٨ مساءً");
    suggestedFollowUpQuestionsEn.push("Set date & time: e.g. Friday Nov 27 at 8:00 PM");
  }

  const assistantReplyAr =
    missingFields.length === 0
      ? `تم تجهيز ${titleAr} بالكامل! اخترت لك قالب «${preset.titleAr}» من عالم ${world.nameAr} مع ${preset.videoEffectLabelAr} وصياغة جاهزة للمشاركة والفيديو.`
      : `ممتاز! صمّمت لك مبدئياً ${titleAr} بأسلوب «${preset.titleAr}» ضمن ${world.nameAr}. يمكنك تعديل الاسم أو القاعة مباشرة أو الضغط على أحد الاقتراحات بالأسفل لإكمال التفاصيل بدقة.`;

  const assistantReplyEn =
    missingFields.length === 0
      ? `Your ${titleEn} invitation suite is ready! Paired with "${preset.titleEn}" from ${world.nameEn} (${preset.videoEffectLabelEn}), animated opener, and video reel export.`
      : `Awesome! I drafted ${titleEn} using "${preset.titleEn}" in ${world.nameEn}. Tap a quick suggestion below or tweak the names, venue, or date to finalize.`;

  const studioQuickParams: Record<string, string> = {
    templateId: preset.templateSlug,
    eventType: world.eventType,
    plan: world.recommendedPlanCode,
    world: world.slug,
    title: locale === "en" ? titleEn : titleAr,
    venue: finalVenue,
    dateHint: finalDate,
    color: preset.accentColor,
    secondaryColor: preset.secondaryColor,
    verse: locale === "en" ? preset.sampleVerseEn : preset.sampleVerseAr,
    opener: preset.openerVariant,
    hosts: preset.sampleHostsAr,
  };

  const qs = new URLSearchParams(studioQuickParams).toString();

  return {
    worldSlug: world.slug,
    worldNameAr: world.nameAr,
    worldNameEn: world.nameEn,
    eventType: world.eventType,
    cardPresetId: preset.id,
    templateSlug: preset.templateSlug,
    openerVariant: preset.openerVariant,
    particleMood: preset.particleMood,
    titleAr,
    titleEn,
    honoreeNames: finalNames,
    hostsText: preset.sampleHostsAr,
    venueName: finalVenue,
    dateHint: finalDate,
    verseAr: preset.sampleVerseAr,
    verseEn: preset.sampleVerseEn,
    assistantReplyAr,
    assistantReplyEn,
    missingFields,
    suggestedFollowUpQuestionsAr,
    suggestedFollowUpQuestionsEn,
    accentColor: preset.accentColor,
    secondaryColor: preset.secondaryColor,
    backgroundColor: preset.backgroundColor,
    createEventUrl: `/events/new?${qs}`,
    studioQuickParams,
  };
}
