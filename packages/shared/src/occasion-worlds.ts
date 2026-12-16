import {
  findWeddingThemeOrNull,
  type CanonicalWeddingTheme,
  type ThemeOpenerVariant,
} from "./wedding-themes";

export type OccasionWorldSlug =
  | "weddings"
  | "engagements"
  | "graduations"
  | "birthdays"
  | "kids";

export type ExtendedOccasionWorldSlug = OccasionWorldSlug | "conferences";

export type ParticleMood =
  | "GOLD_DUST"
  | "ROSE_PETALS"
  | "GOLD_CONFETTI"
  | "FIREWORKS_SPARKS"
  | "FLOATING_BALLOONS";

export type OccasionCinemaThemeId =
  | "ZAFAF_GOLDEN_ARCH"
  | "PACEWALK_3D_UNSEAL"
  | "DREAM_LIGHT_RAYS"
  | "ANIME_STORY_ART"
  | "PRINCESS_PALACE"
  | "HAND_IN_HAND"
  | "ROYAL_FIREWORKS"
  | "GARDEN_ARCH";

export type OccasionSoundtrackMood =
  | "ROMANTIC_HARP"
  | "ROYAL_ZAFFA"
  | "JOYFUL_CHIMES"
  | "OUD_MAQAM"
  | "DREAM_STRINGS";

export type OccasionFlairKind =
  | "WEDDING_BLOSSOMS"
  | "ENGAGEMENT_RING_SHIMMER"
  | "GRADUATION_CAP_CONFETTI"
  | "BIRTHDAY_FIREWORKS"
  | "KIDS_PASTEL_BALLOONS"
  | "CONFERENCE_EXECUTIVE_SUMMIT";

export interface OccasionFlairSpec {
  kind: OccasionFlairKind;
  labelAr: string;
  labelEn: string;
  tapHintAr: string;
  tapHintEn: string;
  openedToastAr: string;
  openedToastEn: string;
  primaryHex: string;
  secondaryHex: string;
  glowRgba: string;
}

export interface OccasionFlairBurstNode {
  id: number;
  dxPct: number;
  dyPct: number;
  sizePx: number;
  rotateDeg: number;
  delayMs: number;
  color: string;
}

/**
 * Deterministic SSR-safe particle burst coordinates per occasion celebration flair.
 * Zero unseeded randomness or clock timestamps so initial SSR & client hydration match byte-for-byte.
 */
export const OCCASION_FLAIR_BURSTS: Record<OccasionFlairKind, readonly OccasionFlairBurstNode[]> = {
  WEDDING_BLOSSOMS: [
    { id: 1, dxPct: -42, dyPct: -34, sizePx: 14, rotateDeg: -24, delayMs: 20, color: "#FDA4AF" },
    { id: 2, dxPct: 40, dyPct: -32, sizePx: 13, rotateDeg: 28, delayMs: 60, color: "#FDE68A" },
    { id: 3, dxPct: -28, dyPct: -46, sizePx: 11, rotateDeg: 14, delayMs: 90, color: "#D4AF37" },
    { id: 4, dxPct: 26, dyPct: -44, sizePx: 12, rotateDeg: -18, delayMs: 120, color: "#FB7185" },
    { id: 5, dxPct: -48, dyPct: 8, sizePx: 13, rotateDeg: -38, delayMs: 50, color: "#F5DFB0" },
    { id: 6, dxPct: 48, dyPct: 10, sizePx: 12, rotateDeg: 34, delayMs: 80, color: "#FECDD3" },
    { id: 7, dxPct: -22, dyPct: 36, sizePx: 10, rotateDeg: 22, delayMs: 130, color: "#D5B490" },
    { id: 8, dxPct: 24, dyPct: 38, sizePx: 11, rotateDeg: -26, delayMs: 150, color: "#FDA4AF" },
    { id: 9, dxPct: 0, dyPct: -48, sizePx: 14, rotateDeg: 6, delayMs: 40, color: "#FDE68A" },
    { id: 10, dxPct: -36, dyPct: 26, sizePx: 9, rotateDeg: 45, delayMs: 110, color: "#FBBF24" },
  ],
  ENGAGEMENT_RING_SHIMMER: [
    { id: 1, dxPct: -38, dyPct: -30, sizePx: 12, rotateDeg: 0, delayMs: 20, color: "#FDF4E3" },
    { id: 2, dxPct: 38, dyPct: -28, sizePx: 13, rotateDeg: 45, delayMs: 50, color: "#F4A5B9" },
    { id: 3, dxPct: -20, dyPct: -44, sizePx: 10, rotateDeg: 20, delayMs: 80, color: "#FDE68A" },
    { id: 4, dxPct: 22, dyPct: -44, sizePx: 11, rotateDeg: -20, delayMs: 110, color: "#D8B4FE" },
    { id: 5, dxPct: -46, dyPct: 6, sizePx: 10, rotateDeg: 15, delayMs: 70, color: "#FFFFFF" },
    { id: 6, dxPct: 46, dyPct: 8, sizePx: 11, rotateDeg: -15, delayMs: 100, color: "#F4A5B9" },
    { id: 7, dxPct: -26, dyPct: 34, sizePx: 9, rotateDeg: 30, delayMs: 130, color: "#FDE68A" },
    { id: 8, dxPct: 28, dyPct: 32, sizePx: 10, rotateDeg: -30, delayMs: 150, color: "#E5C794" },
    { id: 9, dxPct: 0, dyPct: -48, sizePx: 14, rotateDeg: 0, delayMs: 35, color: "#FDE68A" },
  ],
  GRADUATION_CAP_CONFETTI: [
    { id: 1, dxPct: -44, dyPct: -32, sizePx: 11, rotateDeg: -32, delayMs: 20, color: "#F5C451" },
    { id: 2, dxPct: 42, dyPct: -34, sizePx: 12, rotateDeg: 36, delayMs: 50, color: "#34D399" },
    { id: 3, dxPct: -26, dyPct: -45, sizePx: 10, rotateDeg: 18, delayMs: 80, color: "#FDE68A" },
    { id: 4, dxPct: 28, dyPct: -46, sizePx: 10, rotateDeg: -22, delayMs: 100, color: "#E4D3C4" },
    { id: 5, dxPct: -48, dyPct: 12, sizePx: 11, rotateDeg: 52, delayMs: 65, color: "#FBBF24" },
    { id: 6, dxPct: 48, dyPct: 14, sizePx: 11, rotateDeg: -48, delayMs: 95, color: "#60A5FA" },
    { id: 7, dxPct: -20, dyPct: 38, sizePx: 9, rotateDeg: -14, delayMs: 125, color: "#34D399" },
    { id: 8, dxPct: 22, dyPct: 38, sizePx: 10, rotateDeg: 26, delayMs: 145, color: "#F5C451" },
    { id: 9, dxPct: -36, dyPct: -10, sizePx: 8, rotateDeg: 64, delayMs: 115, color: "#FDE68A" },
    { id: 10, dxPct: 35, dyPct: -8, sizePx: 8, rotateDeg: -60, delayMs: 135, color: "#FBBF24" },
  ],
  BIRTHDAY_FIREWORKS: [
    { id: 1, dxPct: -44, dyPct: -34, sizePx: 13, rotateDeg: -36, delayMs: 15, color: "#C084FC" },
    { id: 2, dxPct: 44, dyPct: -34, sizePx: 13, rotateDeg: 36, delayMs: 35, color: "#FBBF24" },
    { id: 3, dxPct: -24, dyPct: -46, sizePx: 11, rotateDeg: -18, delayMs: 60, color: "#F472B6" },
    { id: 4, dxPct: 24, dyPct: -46, sizePx: 11, rotateDeg: 18, delayMs: 80, color: "#38BDF8" },
    { id: 5, dxPct: -50, dyPct: 2, sizePx: 12, rotateDeg: -90, delayMs: 45, color: "#FDE68A" },
    { id: 6, dxPct: 50, dyPct: 2, sizePx: 12, rotateDeg: 90, delayMs: 65, color: "#C084FC" },
    { id: 7, dxPct: -36, dyPct: 34, sizePx: 11, rotateDeg: -125, delayMs: 100, color: "#F472B6" },
    { id: 8, dxPct: 36, dyPct: 34, sizePx: 11, rotateDeg: 125, delayMs: 120, color: "#FBBF24" },
    { id: 9, dxPct: 0, dyPct: -48, sizePx: 14, rotateDeg: 0, delayMs: 25, color: "#FDE68A" },
    { id: 10, dxPct: 0, dyPct: 40, sizePx: 10, rotateDeg: 180, delayMs: 140, color: "#38BDF8" },
  ],
  KIDS_PASTEL_BALLOONS: [
    { id: 1, dxPct: -40, dyPct: -36, sizePx: 18, rotateDeg: -10, delayMs: 25, color: "#38BDF8" },
    { id: 2, dxPct: -18, dyPct: -44, sizePx: 20, rotateDeg: 6, delayMs: 55, color: "#F472B6" },
    { id: 3, dxPct: 16, dyPct: -42, sizePx: 19, rotateDeg: -5, delayMs: 85, color: "#FBBF24" },
    { id: 4, dxPct: 40, dyPct: -34, sizePx: 18, rotateDeg: 12, delayMs: 115, color: "#34D399" },
    { id: 5, dxPct: -46, dyPct: 6, sizePx: 15, rotateDeg: -14, delayMs: 75, color: "#A78BFA" },
    { id: 6, dxPct: 46, dyPct: 8, sizePx: 16, rotateDeg: 14, delayMs: 105, color: "#7DD3FC" },
    { id: 7, dxPct: 0, dyPct: -48, sizePx: 17, rotateDeg: 2, delayMs: 40, color: "#FDE68A" },
  ],
  CONFERENCE_EXECUTIVE_SUMMIT: [
    { id: 1, dxPct: -42, dyPct: -32, sizePx: 11, rotateDeg: 45, delayMs: 20, color: "#D4AF37" },
    { id: 2, dxPct: 42, dyPct: -32, sizePx: 11, rotateDeg: 45, delayMs: 45, color: "#F5DFB0" },
    { id: 3, dxPct: -24, dyPct: -44, sizePx: 9, rotateDeg: 0, delayMs: 70, color: "#38BDF8" },
    { id: 4, dxPct: 24, dyPct: -44, sizePx: 9, rotateDeg: 0, delayMs: 95, color: "#D4AF37" },
    { id: 5, dxPct: -48, dyPct: 8, sizePx: 10, rotateDeg: 45, delayMs: 60, color: "#FDE68A" },
    { id: 6, dxPct: 48, dyPct: 8, sizePx: 10, rotateDeg: 45, delayMs: 85, color: "#38BDF8" },
    { id: 7, dxPct: -22, dyPct: 36, sizePx: 9, rotateDeg: 45, delayMs: 110, color: "#D4AF37" },
    { id: 8, dxPct: 22, dyPct: 36, sizePx: 9, rotateDeg: 45, delayMs: 130, color: "#F5DFB0" },
  ],
};

export interface OccasionCardPreset {
  id: string;
  templateSlug: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr: string;
  badgeEn: string;
  openerVariant: ThemeOpenerVariant;
  particleMood: ParticleMood;
  cinemaTheme?: OccasionCinemaThemeId;
  soundtrackMood?: OccasionSoundtrackMood;
  inspirationTagAr?: string;
  inspirationTagEn?: string;
  sampleTitleAr: string;
  sampleTitleEn: string;
  sampleVerseAr: string;
  sampleVerseEn: string;
  sampleHostsAr: string;
  sampleHostsEn: string;
  sampleVenueAr: string;
  sampleVenueEn: string;
  sampleDateStr: string;
  videoEffectLabelAr: string;
  videoEffectLabelEn: string;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  cardImage?: string;
}

export interface OccasionWorldDefinition {
  slug: OccasionWorldSlug;
  eventType: "WEDDING" | "ENGAGEMENT" | "GRADUATION" | "BIRTHDAY" | "NEWBORN";
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  heroImage: string;
  accentColor: string;
  glowColor: string;
  gradientFrom: string;
  gradientTo: string;
  particleMood: ParticleMood;
  defaultOpener: ThemeOpenerVariant;
  defaultCinemaTheme: OccasionCinemaThemeId;
  defaultSoundtrack: OccasionSoundtrackMood;
  recommendedThemeSlugs: string[];
  flair: OccasionFlairSpec;
  recommendedPlanCode: "B2C_PRO" | "B2C_BASIC";
  aiQuickPromptsAr: string[];
  aiQuickPromptsEn: string[];
  cards: OccasionCardPreset[];
}

export interface ExtendedOccasionWorldDefinition
  extends Omit<OccasionWorldDefinition, "slug" | "eventType"> {
  slug: ExtendedOccasionWorldSlug;
  eventType: OccasionWorldDefinition["eventType"] | "CORPORATE" | "CONFERENCE";
}

export const OCCASION_WORLDS: OccasionWorldDefinition[] = [
  {
    slug: "weddings",
    eventType: "WEDDING",
    nameAr: "حفلات الزفاف",
    nameEn: "Luxury Weddings",
    taglineAr: "دعوات ملكية بأختام شمعية وشريط حرير وفيديو سينمائي",
    taglineEn: "Royal suites with 3D wax seals, silk ribbons & cinema reels",
    descriptionAr:
      "عالم مخصص لأفراحكم الكبرى: مغلفات ثلاثية الأبعاد، بوابات قصر تفتح باللمس، تخصيص كامل لأسماء العروسين وصورتهما، وفيديو دعوة جاهز للنشر.",
    descriptionEn:
      "A bespoke realm for grand weddings featuring 3D palace doors, silk ribbon bows, couple portraits, live RSVP, and instant video reels.",
    heroImage: "/images/homepage/card_weddings_v3.jpg",
    accentColor: "#D5B490",
    glowColor: "rgba(213, 180, 144, 0.35)",
    gradientFrom: "#241911",
    gradientTo: "#0C0A09",
    particleMood: "GOLD_DUST",
    defaultOpener: "SILK_RIBBON",
    defaultCinemaTheme: "ZAFAF_GOLDEN_ARCH",
    defaultSoundtrack: "ROYAL_ZAFFA",
    recommendedThemeSlugs: [
      "diriyah-najdi",
      "pearl-zafaf",
      "silk-ribbon",
      "palace-gates",
      "velvet-atelier",
    ],
    flair: {
      kind: "WEDDING_BLOSSOMS",
      labelAr: "أزهار وبتلات ذهبية",
      labelEn: "Gold & Rose Blossoms",
      tapHintAr: "اضغط لفتح البوابة وتنثر الزهور والذهب",
      tapHintEn: "Tap to unseal with gold & rose blossoms",
      openedToastAr: "تفتحت الدعوة ببتلات الورد والذهب الملكي",
      openedToastEn: "Unsealed with golden dust & rose blossoms",
      primaryHex: "#D4AF37",
      secondaryHex: "#FDA4AF",
      glowRgba: "rgba(212, 175, 55, 0.34)",
    },
    recommendedPlanCode: "B2C_PRO",
    aiQuickPromptsAr: [
      "صمّم دعوة زفاف ملكية لفيصل ونورة في قاعة الريتز كارلتون الرياض يوم 20 نوفمبر",
      "أبي دعوة زفاف عاجية مع شريط حرير وشعر ترحيبي فخم باسم عائلة الفهد",
    ],
    aiQuickPromptsEn: [
      "Design a royal wedding invite for Faisal & Noura at The Ritz-Carlton Riyadh on Nov 20",
      "Create an ivory silk ribbon wedding suite with golden verses",
    ],
    cards: [
      {
        id: "wed-silk",
        templateSlug: "silk-ribbon",
        titleAr: "شريط الحرير الملكي",
        titleEn: "Royal Silk Ribbon",
        subtitleAr: "ينحل الشريط وينكسر الختم الشمعي بحركة ناعمة 60fps",
        subtitleEn: "Satin ribbon unties smoothly with gilded wax seal reveal",
        badgeAr: "فيديو + 3D",
        badgeEn: "Video + 3D",
        openerVariant: "SILK_RIBBON",
        particleMood: "GOLD_DUST",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "ROMANTIC_HARP",
        inspirationTagAr: "حرير زفّة",
        inspirationTagEn: "Zafaf Silk",
        sampleTitleAr: "زفاف ليلى وعمر",
        sampleTitleEn: "Layla & Omar Wedding",
        sampleVerseAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة العمر نلتقي بكم»",
        sampleVerseEn: "Honored by your presence as two hearts unite in joy.",
        sampleHostsAr: "عائلة آل فهد وعائلة آل منصور الكرام",
        sampleHostsEn: "Al-Fahad & Al-Mansour Families",
        sampleVenueAr: "قاعة الخزامى الكبرى — الرياض",
        sampleVenueEn: "Al-Khozama Grand Ballroom, Riyadh",
        sampleDateStr: "٢٠ نوفمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "فتح ٣D لؤلؤي + شريط حرير متحرك",
        videoEffectLabelEn: "3D Unseal + Silk Sweep",
        accentColor: "#D5B490",
        secondaryColor: "#252322",
        backgroundColor: "#14110E",
      },
      {
        id: "wed-palace",
        templateSlug: "palace-gates",
        titleAr: "بوابات القصر الأندلسي",
        titleEn: "Andalusian Palace Gates",
        subtitleAr: "مصراعا القصر ينفتحان سينمائياً نحو البهو المضاء",
        subtitleEn: "Ornate golden palace doors swing open into the courtyard",
        badgeAr: "بوابات 3D",
        badgeEn: "3D Doors",
        openerVariant: "PALACE_DOORS",
        particleMood: "GOLD_DUST",
        cinemaTheme: "ZAFAF_GOLDEN_ARCH",
        soundtrackMood: "ROYAL_ZAFFA",
        inspirationTagAr: "محراب زفّة",
        inspirationTagEn: "Zafaf Arch",
        sampleTitleAr: "أفراح طارق وسارة",
        sampleTitleEn: "Tariq & Sara Wedding",
        sampleVerseAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير»",
        sampleVerseEn: "Joined in grace, love, and everlasting blessing.",
        sampleHostsAr: "بدعوة كريمة من الوالدين الكريمين",
        sampleHostsEn: "With the blessing of both families",
        sampleVenueAr: "فندق قصر الإمارات — أبوظبي",
        sampleVenueEn: "Emirates Palace Ballroom",
        sampleDateStr: "١٢ ديسمبر ٢٠٢٦ · ٧:٣٠ م",
        videoEffectLabelAr: "بوابة زفاف الذهبية + زفة ملكية",
        videoEffectLabelEn: "Zafaf Golden Arch Reveal",
        accentColor: "#E8C374",
        secondaryColor: "#1E1912",
        backgroundColor: "#0E0B08",
      },
      {
        id: "wed-velvet",
        templateSlug: "velvet-atelier",
        titleAr: "مخمل أتيلييه + صورة العروسين",
        titleEn: "Velvet Atelier Portrait",
        subtitleAr: "مخمل عنابي مع جيب صورة العروسين ولمعان النجوم",
        subtitleEn: "Burgundy velvet pocket sliding portrait photo into starlight",
        badgeAr: "مع صورة شخصية",
        badgeEn: "Portrait Frame",
        openerVariant: "VELVET_POCKET",
        particleMood: "GOLD_DUST",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "DREAM_STRINGS",
        inspirationTagAr: "أشعة Dream",
        inspirationTagEn: "Dream Visuals",
        sampleTitleAr: "سلطان ومها",
        sampleTitleEn: "Sultan & Maha",
        sampleVerseAr: "«معاً نخطو أولى خطواتنا نحو أجمل ليالي العمر»",
        sampleVerseEn: "Stepping together into a lifetime of unforgettable nights.",
        sampleHostsAr: "عائلة آل عبدالعزيز الكرام",
        sampleHostsEn: "Al-Abdulaziz Family",
        sampleVenueAr: "قاعة الفيصلية الكبرى — الرياض",
        sampleVenueEn: "Al Faisaliah Grand Hall, Riyadh",
        sampleDateStr: "١٨ يناير ٢٠٢٧ · ٨:٣٠ م",
        videoEffectLabelAr: "أشعة ضوئية حالمة لصورة العروسين",
        videoEffectLabelEn: "Dream Light Rays Portrait Reel",
        accentColor: "#F2D2A9",
        secondaryColor: "#3D1119",
        backgroundColor: "#17070A",
      },
      {
        id: "wed-diriyah",
        templateSlug: "diriyah-najdi",
        titleAr: "ليالي الدرعية النجدية",
        titleEn: "Diriyah Najdi Gold",
        subtitleAr: "بوابة نجدية محفورة بنقوش السدو المذهّبة تنفتح على بهو الدرعية",
        subtitleEn: "Carved Najdi geometric archway parting into a gilded heritage courtyard",
        badgeAr: "تراث زفّة 3D",
        badgeEn: "Zafaf Heritage",
        openerVariant: "PALACE_DOORS",
        particleMood: "GOLD_DUST",
        cinemaTheme: "ZAFAF_GOLDEN_ARCH",
        soundtrackMood: "OUD_MAQAM",
        inspirationTagAr: "طراز زفّة السعودي",
        inspirationTagEn: "Zafaf Najdi",
        sampleTitleAr: "بدر والشيهانة",
        sampleTitleEn: "Badr & Al-Shihana",
        sampleVerseAr: "«على أصالة نجد وكرم الضيافة نلتقي بكم في ليلةٍ تفيض بهجةً وسروراً»",
        sampleVerseEn: "Rooted in Najdi grace and timeless hospitality, join our joyous evening.",
        sampleHostsAr: "عائلة الفهد وعائلة المنصور الكرام",
        sampleHostsEn: "Al-Fahad & Al-Mansour Families",
        sampleVenueAr: "قصر البجيري التراثي — الدرعية",
        sampleVenueEn: "Al-Bujairi Heritage Pavilion, Diriyah",
        sampleDateStr: "١٤ يناير ٢٠٢٧ · ٨:٠٠ م",
        videoEffectLabelAr: "محراب زفاف الذهبي + تقاسيم عود",
        videoEffectLabelEn: "Zafaf Arch + Oud Maqam",
        accentColor: "#D4AF37",
        secondaryColor: "#2D1E12",
        backgroundColor: "#160F09",
      },
      {
        id: "wed-pearl-zafaf",
        templateSlug: "pearl-zafaf",
        titleAr: "لؤلؤة الزفة وأشعة الحلم",
        titleEn: "Pearl Zafaf Light Rays",
        subtitleAr: "مظروف لؤلؤي ومخمل ليلي ببريق الشامبانيا وهالة أشعة ضوئية حالمة",
        subtitleEn: "Champagne pearl foil & volumetric dream light rays with wax crest",
        badgeAr: "بريق اللؤلؤ",
        badgeEn: "Dream Foil",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "GOLD_DUST",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "DREAM_STRINGS",
        inspirationTagAr: "أشعة Dream Visuals",
        inspirationTagEn: "Dream Light Rays",
        sampleTitleAr: "تركي ولمى",
        sampleTitleEn: "Turki & Lama",
        sampleVerseAr: "«بين سحر اللؤلؤ وبريق الليل ننسج فرحة العمر، وبحضوركم تضيء القلوب»",
        sampleVerseEn: "Woven in pearl light and midnight radiance, our night shines with you.",
        sampleHostsAr: "أسرتا التميمي والمنصور الكريمتان",
        sampleHostsEn: "Al-Tamimi & Al-Mansour Families",
        sampleVenueAr: "فندق سانت ريجيس — الرياض",
        sampleVenueEn: "The St. Regis Grand Ballroom, Riyadh",
        sampleDateStr: "٤ فبراير ٢٠٢٧ · ٨:٣٠ م",
        videoEffectLabelAr: "أشعة الحلم والورود + أوتار حالمة",
        videoEffectLabelEn: "Dream Light Rays + Strings",
        accentColor: "#E5C794",
        secondaryColor: "#1D1B22",
        backgroundColor: "#0E0D11",
      },
    ],
  },
  {
    slug: "engagements",
    eventType: "ENGAGEMENT",
    nameAr: "حفلات الخطوبة",
    nameEn: "Engagements & Promise",
    taglineAr: "أمسية الوعد ببتلات الورد المتحركة والألوان الوردية والمذهبة",
    taglineEn: "Romantic promise cards with floating rose petals and glowing gold",
    descriptionAr:
      "تصاميم شاعرية لحفلات الخطوبة والملكة، مع بتلات متساقطة تفاعلياً وفيديو دعوة رومانسي باسم العروسين وتأكيد حضور الضيوف والمرافقين.",
    descriptionEn:
      "Tailored engagement and Milkah realms with animated falling petals, rose-gold seals, couple monograms, and romantic video reels.",
    heroImage: "/templates/engagement.jpg",
    accentColor: "#F4A5B9",
    glowColor: "rgba(244, 165, 185, 0.35)",
    gradientFrom: "#29141E",
    gradientTo: "#0D090B",
    particleMood: "ROSE_PETALS",
    defaultOpener: "FLORAL_ENVELOPE",
    defaultCinemaTheme: "DREAM_LIGHT_RAYS",
    defaultSoundtrack: "DREAM_STRINGS",
    recommendedThemeSlugs: [
      "saffron-mehfil",
      "pearl-zafaf",
      "ward-rose",
      "lilac-lavender",
      "celebration-joy",
    ],
    flair: {
      kind: "ENGAGEMENT_RING_SHIMMER",
      labelAr: "بريق الخاتم والورود",
      labelEn: "Sparkling Ring Shimmer",
      tapHintAr: "المس الختم لتتوهج الخواتم بالبريق والورود",
      tapHintEn: "Tap to unseal with sparkling ring shimmer",
      openedToastAr: "تألق بريق الخاتم الماسي مع بتلات الوعد",
      openedToastEn: "Diamond ring shimmer & rose petals unlocked",
      primaryHex: "#F4A5B9",
      secondaryHex: "#FDE68A",
      glowRgba: "rgba(244, 165, 185, 0.36)",
    },
    recommendedPlanCode: "B2C_PRO",
    aiQuickPromptsAr: [
      "أبي كرت خطوبة رومانسي لخالد ويارا في فندق فورسيزونز جدة يوم الجمعة",
      "صمّم دعوة ملكة وردية ناعمة باسم عائلة الشريف مع موسيقى وفيديو قصير",
    ],
    aiQuickPromptsEn: [
      "Create a romantic rose-gold engagement invite for Khalid & Yara in Jeddah",
      "Write an intimate Milkah evening invitation with RSVP and floral seal",
    ],
    cards: [
      {
        id: "eng-ward",
        templateSlug: "ward",
        titleAr: "ورد وعهد المحبة",
        titleEn: "Rose Promise Seal",
        subtitleAr: "مظروف وردي يتفتح مع بتلات ورد متحركة وبريق ذهبي",
        subtitleEn: "Blush silk envelope unfolding amidst soft drifting rose petals",
        badgeAr: "بتلات متحركة",
        badgeEn: "Floating Petals",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "ROSE_PETALS",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "ROMANTIC_HARP",
        inspirationTagAr: "ورود Dream",
        inspirationTagEn: "Dream Rose",
        sampleTitleAr: "خطوبة يارا وخالد",
        sampleTitleEn: "Yara & Khalid Engagement",
        sampleVerseAr: "«وبدأت أجمل حكاياتنا بوعدٍ يضيء العمر محبةً ووداً»",
        sampleVerseEn: "Here begins our forever story bathed in grace and promise.",
        sampleHostsAr: "يسر أسرتي الخالد والمنصور دعوتكم لمشاركتهما الفرحة",
        sampleHostsEn: "Hosted with love by our families",
        sampleVenueAr: "لاونج الحديقة الملكية — جدة",
        sampleVenueEn: "Royal Garden Lounge, Jeddah",
        sampleDateStr: "الجمعة ٢٧ نوفمبر ٢٠٢٦ · ٧:٣٠ م",
        videoEffectLabelAr: "أشعة الحلم وتطاير بتلات الورد",
        videoEffectLabelEn: "Dream Rays & Rose Petals",
        accentColor: "#F4A5B9",
        secondaryColor: "#331924",
        backgroundColor: "#140A0E",
      },
      {
        id: "eng-lilac",
        templateSlug: "lilac",
        titleAr: "ليلك القمر والأماس",
        titleEn: "Moonlit Lilac Promise",
        subtitleAr: "تدرج ليلكي ساحر مع خواتم مضيئة وإهداءات المدعوين",
        subtitleEn: "Pastel lilac glow with shimmering ring crest and guest wishes",
        badgeAr: "أنيميشن ليلكي",
        badgeEn: "Lilac Glow",
        openerVariant: "SILK_RIBBON",
        particleMood: "ROSE_PETALS",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "DREAM_STRINGS",
        inspirationTagAr: "حالم وأثيري",
        inspirationTagEn: "Dream Garden",
        sampleTitleAr: "ملكة لمى وتركي",
        sampleTitleEn: "Lama & Turki Celebration",
        sampleVerseAr: "«عقدنا العزم على الفرح ويزدان مساؤنا بحضوركم البهي»",
        sampleVerseEn: "Celebrating our pledge under golden lights with loved ones.",
        sampleHostsAr: "عائلة التميمي وعائلة القحطاني",
        sampleHostsEn: "The Al-Tamimi & Al-Qahtani Families",
        sampleVenueAr: "فندق سانت ريجيس — الرياض",
        sampleVenueEn: "St. Regis Riyadh",
        sampleDateStr: "٤ ديسمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "أشعة ضوء ليلكية + أوتار الحلم",
        videoEffectLabelEn: "Lilac Dream Rays + Strings",
        accentColor: "#D8B4FE",
        secondaryColor: "#261B36",
        backgroundColor: "#100B18",
      },
      {
        id: "eng-golden",
        templateSlug: "celebration-joy",
        titleAr: "الوعد الذهبي الفاخر",
        titleEn: "Gilded Engagement Gala",
        subtitleAr: "إضاءة ذهبية فاخرة مناسبة لحفلات الملكة الكبرى",
        subtitleEn: "Champagne gold foil celebration crafted for grand engagements",
        badgeAr: "مظهر ملكي",
        badgeEn: "Luxury Gold",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "GOLD_DUST",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "ROYAL_ZAFFA",
        inspirationTagAr: "بريق Pacewalk",
        inspirationTagEn: "Pacewalk 3D",
        sampleTitleAr: "خطوبة شهد وعبدالرحمن",
        sampleTitleEn: "Shahad & Abdulrahman",
        sampleVerseAr: "«تكتمل سعادة ليلتنا بحضور الأحبة والأقارب»",
        sampleVerseEn: "Your warmth completes our celebration tonight.",
        sampleHostsAr: "بدعوة كريمة من العائلتين",
        sampleHostsEn: "Warmly invited by both families",
        sampleVenueAr: "قاعة نيارا — الرياض",
        sampleVenueEn: "Niyara Grand Venue, Riyadh",
        sampleDateStr: "١٨ ديسمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "مظروف ٣D ملكي + لحن زفة",
        videoEffectLabelEn: "3D Unseal + Royal Zaffa",
        accentColor: "#F5C451",
        secondaryColor: "#2B2111",
        backgroundColor: "#120D06",
      },
      {
        id: "eng-saffron-mehfil",
        templateSlug: "saffron-mehfil",
        titleAr: "إشراقة الخطوبة والزعفران",
        titleEn: "Saffron Promise E-Card",
        subtitleAr: "نقوش الزعفران والياسمين المذهّبة مستوحاة من بطاقات Pacewalk الاحتفالية",
        subtitleEn: "Warm saffron-gold jasmine e-card inspired by Pacewalk engagement suites",
        badgeAr: "إبداع Pacewalk",
        badgeEn: "Pacewalk E-Card",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "ROSE_PETALS",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "ROMANTIC_HARP",
        inspirationTagAr: "إبداعات Pacewalk",
        inspirationTagEn: "Pacewalk Spark",
        sampleTitleAr: "خطوبة نايف والجوري",
        sampleTitleEn: "Naif & Al-Jouri",
        sampleVerseAr: "«أشرقت أنوار الفرح وتفتّحت أزهار الأنس، أهلاً بكم في أمسية تفيض بهجةً ووداً»",
        sampleVerseEn: "Golden lanterns and saffron blossoms glow as we celebrate our promise.",
        sampleHostsAr: "عائلة القحطاني وعائلة السبيعي",
        sampleHostsEn: "Al-Qahtani & Al-Subaie Families",
        sampleVenueAr: "تراس قصر الياسمين — جدة",
        sampleVenueEn: "Yasmin Palace Terrace, Jeddah",
        sampleDateStr: "١٩ مارس ٢٠٢٧ · ٨:٠٠ م",
        videoEffectLabelAr: "بطاقة ٣D مضيئة + هارب رومانسي",
        videoEffectLabelEn: "3D E-Card + Romantic Harp",
        accentColor: "#E6A845",
        secondaryColor: "#2A1914",
        backgroundColor: "#170D0A",
      },
      {
        id: "eng-pearl-promise",
        templateSlug: "pearl-zafaf",
        titleAr: "لؤلؤة الوعد وبريق القمر",
        titleEn: "Pearl Noir Promise",
        subtitleAr: "ظرف لؤلؤي ليلي ببريق الخاتم وهالة ضوئية حالمة",
        subtitleEn: "Midnight pearl stationery with shimmering ring halo & volumetric rays",
        badgeAr: "بريق الخاتم",
        badgeEn: "Ring Shimmer",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "ROSE_PETALS",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "DREAM_STRINGS",
        inspirationTagAr: "أشعة Dream",
        inspirationTagEn: "Dream Foil",
        sampleTitleAr: "خطوبة راكان وديمة",
        sampleTitleEn: "Rakan & Deema",
        sampleVerseAr: "«في ليلةٍ يرصّعها اللؤلؤ والضوء نحتفل بعهدنا الجديد بين الأحبة»",
        sampleVerseEn: "Under pearl radiance and starlight, join us to celebrate our promise.",
        sampleHostsAr: "أسرتا آل فهد وآل راشد",
        sampleHostsEn: "Al-Fahad & Al-Rashed Families",
        sampleVenueAr: "قاعة اللؤلؤة الملكية — الخبر",
        sampleVenueEn: "Royal Pearl Ballroom, Khobar",
        sampleDateStr: "٢٦ فبراير ٢٠٢٧ · ٨:٠٠ م",
        videoEffectLabelAr: "هالة الخاتم المضيئة + أوتار الحلم",
        videoEffectLabelEn: "Dream Light Rays + Strings",
        accentColor: "#F5DFB0",
        secondaryColor: "#231B29",
        backgroundColor: "#100C14",
      },
    ],
  },
  {
    slug: "graduations",
    eventType: "GRADUATION",
    nameAr: "حفلات التخرج",
    nameEn: "Graduation Honors",
    taglineAr: "تتويج التفوق بقصاصات ذهبية متحركة وفيديو تهنئة مبهر",
    taglineEn: "Prestigious honors reveals with golden confetti and reel exports",
    descriptionAr:
      "عالم مستقل لحفلات التخرج الجامعية والثانوية والدراسات العليا: شارات شرف مذهبة، اسم التخصص والدفعة، فيديو قصير لتخليد الإنجاز، وبوابات حضور للعائلة والأصدقاء.",
    descriptionEn:
      "Dedicated graduation showcase with animated honor crests, academic titles, gold confetti bursts, shareable video reels, and family RSVP.",
    heroImage: "/images/homepage/card_graduations_v2.jpg",
    accentColor: "#F5C451",
    glowColor: "rgba(245, 196, 81, 0.38)",
    gradientFrom: "#101B30",
    gradientTo: "#080D18",
    particleMood: "GOLD_CONFETTI",
    defaultOpener: "ROYAL_ENVELOPE",
    defaultCinemaTheme: "PACEWALK_3D_UNSEAL",
    defaultSoundtrack: "JOYFUL_CHIMES",
    recommendedThemeSlugs: [
      "graduation-honors",
      "diriyah-najdi",
      "pearl-zafaf",
      "silk-ribbon",
      "palace-gates",
    ],
    flair: {
      kind: "GRADUATION_CAP_CONFETTI",
      labelAr: "قبعة التخرج وقصاصات الذهب",
      labelEn: "Floating Cap & Gold Confetti",
      tapHintAr: "اضغط لتتطاير قبعات التخرج والقصاصات الذهبية",
      tapHintEn: "Tap to launch graduation cap & gold confetti",
      openedToastAr: "تهانينا بالتفوق! انطلقت قبعة التخرج والقصاصات",
      openedToastEn: "Honors unlocked with floating cap & gold confetti",
      primaryHex: "#F5C451",
      secondaryHex: "#34D399",
      glowRgba: "rgba(245, 196, 81, 0.36)",
    },
    recommendedPlanCode: "B2C_BASIC",
    aiQuickPromptsAr: [
      "أبي دعوة تخرج فخمة لأخوي مهندس البرمجيات عبدالله السبيعي في الرياض",
      "صمّم كرت حفل تخرج للدكتورة روان — كلية الطب دفعة 2026 مع فيديو احتفالي",
    ],
    aiQuickPromptsEn: [
      "Create a prestigious computer engineering graduation invite for Abdullah in Riyadh",
      "Make a Class of 2026 medical school honors video card for Dr. Rawan",
    ],
    cards: [
      {
        id: "grad-honors",
        templateSlug: "graduation-honors",
        titleAr: "تتويج الإنجاز الملكي",
        titleEn: "Royal Honors Crest",
        subtitleAr: "أزرق ملكي مع قصاصات التخرج الذهبية ووسام التفوق",
        subtitleEn: "Midnight navy & gold foil crest bursting with honors confetti",
        badgeAr: "قصاصات ذهبية",
        badgeEn: "Gold Confetti",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "GOLD_CONFETTI",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "مراسم Pacewalk",
        inspirationTagEn: "Pacewalk Honors",
        sampleTitleAr: "تخرج المهندس فيصل الحربي",
        sampleTitleEn: "Eng. Faisal Honors Gala",
        sampleVerseAr: "«بهمة تعانق السحاب نحتفي بثمرة الجد والاجتهاد وتفوق السنين»",
        sampleVerseEn: "Celebrating years of dedication, excellence, and bright horizons.",
        sampleHostsAr: "عائلة الأستاذ محمد الحربي تدعوكم لمشاركة الفرحة",
        sampleHostsEn: "Hosted with pride by the Al-Harbi Family",
        sampleVenueAr: "قاعة الاحتفالات الكبرى — جامعة الملك سعود",
        sampleVenueEn: "Grand Honors Auditorium",
        sampleDateStr: "١٠ يونيو ٢٠٢٧ · ٦:٣٠ م",
        videoEffectLabelAr: "فتح ٣D لوسام التخرج + قصاصات ذهبية",
        videoEffectLabelEn: "3D Honors Unseal + Confetti",
        accentColor: "#F5C451",
        secondaryColor: "#14223B",
        backgroundColor: "#0A111F",
      },
      {
        id: "grad-crown",
        templateSlug: "silk-ribbon",
        titleAr: "تخرج الخريجات الأنيق",
        titleEn: "Pearl Honors Ribbon",
        subtitleAr: "تصميم عاجي ذهبي ناعم لتخرج الخريجات والمناسبات الراقية",
        subtitleEn: "Luminous pearl ivory aesthetic designed for honors celebrations",
        badgeAr: "شريط التميز",
        badgeEn: "Pearl Seal",
        openerVariant: "SILK_RIBBON",
        particleMood: "GOLD_CONFETTI",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "بريق Dream",
        inspirationTagEn: "Dream Pearl",
        sampleTitleAr: "تخرج الدكتورة سارة العتيبي",
        sampleTitleEn: "Dr. Sarah Class of 2026",
        sampleVerseAr: "«الحمد لله على التمام، ويسرنا لقاؤكم في أمسية فرحنا بتخرجها»",
        sampleVerseEn: "A milestone of pride shared with everyone who cheered along.",
        sampleHostsAr: "عائلة آل عتيبة الكرام",
        sampleHostsEn: "Al-Otaibi Family",
        sampleVenueAr: "فندق هيلتون الرياض",
        sampleVenueEn: "Hilton Riyadh Ballroom",
        sampleDateStr: "١٥ مايو ٢٠٢٧ · ٧:٠٠ م",
        videoEffectLabelAr: "أشعة التميز اللؤلؤية + أجراس الفرح",
        videoEffectLabelEn: "Dream Light Rays + Chimes",
        accentColor: "#E4D3C4",
        secondaryColor: "#262320",
        backgroundColor: "#151311",
      },
      {
        id: "grad-architect",
        templateSlug: "palace-gates",
        titleAr: "منصة الفخر والامتياز",
        titleEn: "Distinction Archway",
        subtitleAr: "قوس معماري مذهب يفتح على إنجازات الخريج وتاريخه",
        subtitleEn: "Grand golden archway reveal honoring the Class of 2026",
        badgeAr: "عرض 3D",
        badgeEn: "3D Archway",
        openerVariant: "PALACE_DOORS",
        particleMood: "GOLD_CONFETTI",
        cinemaTheme: "ZAFAF_GOLDEN_ARCH",
        soundtrackMood: "ROYAL_ZAFFA",
        inspirationTagAr: "بوابة المجد",
        inspirationTagEn: "Zafaf Arch",
        sampleTitleAr: "تخرج دفعة 2026",
        sampleTitleEn: "Class of 2026 Gala",
        sampleVerseAr: "«إلى القمة دائماً — يشرفنا حضوركم ومشاركتنا لحظة التتويج»",
        sampleVerseEn: "Cheers to the next chapter — join our celebration tonight.",
        sampleHostsAr: "لجنة الخريجين والعائلات الكريمة",
        sampleHostsEn: "Graduates & Families",
        sampleVenueAr: "مركز الملك عبدالعزيز الثقافي",
        sampleVenueEn: "Cultural Center Hall",
        sampleDateStr: "٢٢ يونيو ٢٠٢٧ · ٨:٠٠ م",
        videoEffectLabelAr: "بوابة القوس الذهبي + موسيقى ملكية",
        videoEffectLabelEn: "Golden Archway Celebration",
        accentColor: "#BC9368",
        secondaryColor: "#1D1B18",
        backgroundColor: "#0D0C0A",
      },
      {
        id: "grad-diriyah",
        templateSlug: "diriyah-najdi",
        titleAr: "تتويج الدرعية للتفوق",
        titleEn: "Diriyah Honors Arch",
        subtitleAr: "تصميم تراثي مذهب يمزج الأصالة السعودية ببهجة التخرج والتفوق",
        subtitleEn: "Saudi Najdi gold filigree paired with celebratory honors confetti",
        badgeAr: "تراث وفخر 3D",
        badgeEn: "Heritage Honors",
        openerVariant: "PALACE_DOORS",
        particleMood: "GOLD_CONFETTI",
        cinemaTheme: "ZAFAF_GOLDEN_ARCH",
        soundtrackMood: "OUD_MAQAM",
        inspirationTagAr: "أصالة زفّة",
        inspirationTagEn: "Zafaf Heritage",
        sampleTitleAr: "تخرج المهندس عبدالله السبيعي",
        sampleTitleEn: "Eng. Abdullah Honors Night",
        sampleVerseAr: "«بالعزيمة صنعنا المجد، وبحضوركم يزداد يوم تخرجنا فخراً وابتهاجاً»",
        sampleVerseEn: "Honoring dedication, family pride, and bright new horizons.",
        sampleHostsAr: "عائلة آل سبيعي الكرام",
        sampleHostsEn: "Al-Subaie Family",
        sampleVenueAr: "قصر الاحتفالات — الدرعية",
        sampleVenueEn: "Diriyah Heritage Hall",
        sampleDateStr: "٢٨ يونيو ٢٠٢٧ · ٧:٣٠ م",
        videoEffectLabelAr: "بوابة الدرعية الذهبية + عود شرقي",
        videoEffectLabelEn: "Zafaf Gold Arch + Oud",
        accentColor: "#F5C451",
        secondaryColor: "#2D1E12",
        backgroundColor: "#14100B",
      },
    ],
  },
  {
    slug: "birthdays",
    eventType: "BIRTHDAY",
    nameAr: "حفلات أعياد الميلاد",
    nameEn: "Birthday Galas",
    taglineAr: "ألعاب نارية ذهبية وشرارات مضيئة وفيديو عيد ميلاد ناري",
    taglineEn: "Sparkling fireworks, confetti countdowns, and glowing reel cards",
    descriptionAr:
      "بطاقات أعياد ميلاد تفاعلية تضج بالحياة والألعاب النارية المتحركة مع موسيقى احتفالية، عدّاد تنازلي للحفلة، وتصدير فيديو مذهل للواتساب والإنستغرام.",
    descriptionEn:
      "High-energy luxury birthday realms with animated fireworks, countdown tickers, customizable themes, and instant social video reels.",
    heroImage: "/images/homepage/card_anime_eid_v4.jpg",
    accentColor: "#C084FC",
    glowColor: "rgba(192, 132, 252, 0.4)",
    gradientFrom: "#221336",
    gradientTo: "#0B0714",
    particleMood: "FIREWORKS_SPARKS",
    defaultOpener: "ROYAL_ENVELOPE",
    defaultCinemaTheme: "ROYAL_FIREWORKS",
    defaultSoundtrack: "JOYFUL_CHIMES",
    recommendedThemeSlugs: [
      "celebration-joy",
      "anime-eid-lanterns",
      "saffron-mehfil",
      "pearl-zafaf",
      "emerald-ekran",
      "ward-rose",
    ],
    flair: {
      kind: "BIRTHDAY_FIREWORKS",
      labelAr: "توهج الألعاب النارية",
      labelEn: "Fireworks Glow Burst",
      tapHintAr: "اضغط لإطلاق شرارات الألعاب النارية المضيئة",
      tapHintEn: "Tap to ignite luminous birthday fireworks",
      openedToastAr: "انطلقت شرارات الألعاب النارية احتفالاً بالعيد",
      openedToastEn: "Birthday fireworks glow ignited!",
      primaryHex: "#C084FC",
      secondaryHex: "#FBBF24",
      glowRgba: "rgba(192, 132, 252, 0.4)",
    },
    recommendedPlanCode: "B2C_BASIC",
    aiQuickPromptsAr: [
      "سوي لي دعوة عيد ميلاد ليان الـ ٢١ في دبي مع ألعاب نارية وأسلوب بنفسجي فاخر",
      "دعوة عيد ميلاد شبابية حماسية لـ طارق في لاونج ذا فيو يوم السبت الساعة ٩",
    ],
    aiQuickPromptsEn: [
      "Design a glamorous 21st birthday gala invite for Layan in Dubai with fireworks",
      "Create an energetic golden rooftop birthday video invite for Tariq this Saturday",
    ],
    cards: [
      {
        id: "bday-fireworks",
        templateSlug: "celebration-joy",
        titleAr: "ألعاب نارية وبريق الليل",
        titleEn: "Midnight Fireworks Gala",
        subtitleAr: "انفجار شرارات ذهبية وبنفسجية عند فتح البطاقة",
        subtitleEn: "Amethyst & gold fireworks sparkle across the interactive stage",
        badgeAr: "ألعاب نارية",
        badgeEn: "Fireworks FX",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "FIREWORKS_SPARKS",
        cinemaTheme: "ROYAL_FIREWORKS",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "شرارات Pacewalk",
        inspirationTagEn: "Pacewalk Spark",
        sampleTitleAr: "عيد ميلاد ليان",
        sampleTitleEn: "Layan Birthday Night",
        sampleVerseAr: "«سنة جديدة مليئة بالبهجة والأحلام المتحققة — ليلتنا ما تحلى إلا بكم»",
        sampleVerseEn: "Another radiant year to celebrate under bright lights together.",
        sampleHostsAr: "مع أطيب أمنيات الأهل والأصدقاء",
        sampleHostsEn: "With love from family and friends",
        sampleVenueAr: "منتجع النرجس الخاص — الرياض",
        sampleVenueEn: "Al-Narjis Private Villa",
        sampleDateStr: "٧ شوال · الساعة ٩:٠٠ م",
        videoEffectLabelAr: "ألعاب نارية ملكية + أجراس احتفالية",
        videoEffectLabelEn: "Royal Fireworks Burst Reel",
        accentColor: "#C084FC",
        secondaryColor: "#25153B",
        backgroundColor: "#0E0718",
      },
      {
        id: "bday-gold-noir",
        templateSlug: "ekran",
        titleAr: "الليلة الذهبية VIP",
        titleEn: "Obsidian Gold Soiree",
        subtitleAr: "ستايل سهرات راقية مع تذكرة دخول رقمية وإحصاء الحضور",
        subtitleEn: "Chic midnight celebration suite with VIP pass & smart guest RSVP",
        badgeAr: "سهرات VIP",
        badgeEn: "VIP Soiree",
        openerVariant: "VELVET_POCKET",
        particleMood: "FIREWORKS_SPARKS",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "DREAM_STRINGS",
        inspirationTagAr: "إصدار VIP",
        inspirationTagEn: "Écrin VIP",
        sampleTitleAr: "ليلة ميلاد عمر",
        sampleTitleEn: "Omar Golden Night",
        sampleVerseAr: "«لحظات لا تُنسى ومفاجآت تسرّ الخاطر — حضوركم هو الهدية الأجمل»",
        sampleVerseEn: "Good music, warm company, and a golden toast ahead.",
        sampleHostsAr: "بدعوة خاصة من عمر",
        sampleHostsEn: "Hosted by Omar",
        sampleVenueAr: "تراس بوليفارد سكاي — الرياض",
        sampleVenueEn: "Boulevard Sky Terrace",
        sampleDateStr: "السبت القادم · ٩:٣٠ م",
        videoEffectLabelAr: "بطاقة ٣D ليلية + أوتار الحلم",
        videoEffectLabelEn: "3D Soiree Unseal Reel",
        accentColor: "#F5C451",
        secondaryColor: "#1F1A14",
        backgroundColor: "#0D0B08",
      },
      {
        id: "bday-blush",
        templateSlug: "ward",
        titleAr: "زهور وبريق عيد الميلاد",
        titleEn: "Rose Gold Birthday",
        subtitleAr: "تدرج روز قولد ناعم مع موسيقى هادئة وبطاقة تهنئة",
        subtitleEn: "Soft champagne blush aesthetic with greeting wall & RSVP",
        badgeAr: "روز قولد",
        badgeEn: "Rose Gold",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "ROSE_PETALS",
        cinemaTheme: "DREAM_LIGHT_RAYS",
        soundtrackMood: "ROMANTIC_HARP",
        inspirationTagAr: "أشعة Dream",
        inspirationTagEn: "Dream Blush",
        sampleTitleAr: "عيد ميلاد نورة",
        sampleTitleEn: "Noura's Birthday",
        sampleVerseAr: "«عام جديد من السعادة والتألق — أهلاً بكم في أمسيتنا اللطيفة»",
        sampleVerseEn: "Celebrating sunshine, laughter, and another glowing year.",
        sampleHostsAr: "دعوة من صديقات نورة والعائلة",
        sampleHostsEn: "From Noura & Loved Ones",
        sampleVenueAr: "كافيه ومطعم فيلا ماري",
        sampleVenueEn: "Villa Garden Conservatory",
        sampleDateStr: "الجمعة ٢٥ ديسمبر · ٦:٠٠ م",
        videoEffectLabelAr: "أشعة ضوئية حالمة + هارب رومانسي",
        videoEffectLabelEn: "Dream Light Rays Reel",
        accentColor: "#F472B6",
        secondaryColor: "#2E1522",
        backgroundColor: "#14080E",
      },
      {
        id: "bday-saffron",
        templateSlug: "saffron-mehfil",
        titleAr: "مهرجان إشراقة الميلاد",
        titleEn: "Saffron Fireworks Gala",
        subtitleAr: "بطاقة زعفران ذهبية متلألئة مستوحاة من احتفالات Pacewalk",
        subtitleEn: "Warm saffron & amber sparkler suite inspired by Pacewalk festive cards",
        badgeAr: "إشراقة Pacewalk",
        badgeEn: "Pacewalk Spark",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "FIREWORKS_SPARKS",
        cinemaTheme: "ROYAL_FIREWORKS",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "إبداع Pacewalk",
        inspirationTagEn: "Pacewalk Gala",
        sampleTitleAr: "عيد ميلاد ريم الذهبي",
        sampleTitleEn: "Reem's Saffron Gala",
        sampleVerseAr: "«أضواء وفوانيس ذهبية ترحب بكم في أمسية ميلاد دافئة ومليئة بالمفاجآت»",
        sampleVerseEn: "Lantern glow, fireworks sparks, and sweet wishes await you tonight.",
        sampleHostsAr: "بدعوة دافئة من عائلة ريم",
        sampleHostsEn: "Warmly hosted by Reem & Family",
        sampleVenueAr: "حديقة الفانوس الذهبي — جدة",
        sampleVenueEn: "Golden Lantern Garden, Jeddah",
        sampleDateStr: "الخميس ١٢ مارس · ٨:٣٠ م",
        videoEffectLabelAr: "ألعاب نارية متوهجة + أجراس الفرح",
        videoEffectLabelEn: "Golden Fireworks + Chimes",
        accentColor: "#F59E0B",
        secondaryColor: "#2A1914",
        backgroundColor: "#140B09",
      },
      {
        id: "bday-anime-eid",
        templateSlug: "anime-eid-lanterns",
        titleAr: "أفراح العيد أنمي — هلال وفوانيس",
        titleEn: "Anime Eid Crescent & Lanterns",
        subtitleAr: "لوحة أنمي بألوان الشفق وهلال العيد والفوانيس مع نجوم وشرارات مبهجة",
        subtitleEn: "Warm twilight anime Eid lanterns card with festive starlight & chimes",
        badgeAr: "أنمي العيد",
        badgeEn: "Anime Eid",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "FIREWORKS_SPARKS",
        cinemaTheme: "ROYAL_FIREWORKS",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "شفق وفوانيس أنمي",
        inspirationTagEn: "Anime Lanterns",
        sampleTitleAr: "أمسية عيد الفطر السعيد",
        sampleTitleEn: "Eid Mubarak Family Gathering",
        sampleVerseAr: "«تقبل الله منا ومنكم — عيدكم مبارك وعساكم من عواده بالخير والمسرات»",
        sampleVerseEn: "Eid Mubarak! Wishing you and your loved ones radiant joy and blessings.",
        sampleHostsAr: "عائلة الفهد وعائلة المنصور الكرام",
        sampleHostsEn: "Al-Fahad & Al-Mansour Families",
        sampleVenueAr: "استراحة الديوان العائلية — الرياض",
        sampleVenueEn: "Al-Diwan Family Courtyard, Riyadh",
        sampleDateStr: "١ شوال ١٤٤٨ هـ · ٧:٠٠ م",
        videoEffectLabelAr: "تألّق الفوانيس والنجوم + أجراس العيد",
        videoEffectLabelEn: "Lantern Sparkles + Joyful Chimes",
        accentColor: "#F59E0B",
        secondaryColor: "#1E1B3A",
        backgroundColor: "#120F24",
        cardImage: "/images/homepage/card_anime_eid_v4.jpg",
      },
    ],
  },
  {
    slug: "kids",
    eventType: "NEWBORN",
    nameAr: "حفلات الأولاد والأطفال",
    nameEn: "Kids & Newborn Parties",
    taglineAr: "بالونات تطفو تفاعلياً وغيوم مضيئة وفيديو مبهج للأولاد",
    taglineEn: "Floating balloons, fairy lights & joyful animated kids reels",
    descriptionAr:
      "عالم مرح ومبهج مصمم لحفلات الأطفال واستقبال المواليد والتمايم: بالونات تتطاير باللمس، ألوان دافئة، تفاصيل الأنشطة للعائلات، وفيديو كرتوني راقٍ للمشاركة.",
    descriptionEn:
      "Whimsical animated worlds crafted for children's parties, baby welcomes, and family fun days with floating balloons and video cards.",
    heroImage: "/images/homepage/card_anime_kids_v4.jpg",
    accentColor: "#38BDF8",
    glowColor: "rgba(56, 189, 248, 0.35)",
    gradientFrom: "#0E2333",
    gradientTo: "#08121B",
    particleMood: "FLOATING_BALLOONS",
    defaultOpener: "FLORAL_ENVELOPE",
    defaultCinemaTheme: "PACEWALK_3D_UNSEAL",
    defaultSoundtrack: "JOYFUL_CHIMES",
    recommendedThemeSlugs: [
      "newborn-royal-blue-reception",
      "newborn-blush-pram-reception",
      "newborn-pastel-table-welcome",
      "newborn-sage-cart-reception",
      "newborn-prince-cradle",
      "newborn-princess-blossom",
      "newborn-celestial-moon",
      "anime-soccer-striker",
      "anime-sea-captain",
      "anime-royal-princess",
      "anime-ocean-coral",
      "anime-sky-hero",
      "anime-ninja-scroll",
      "anime-sakura-party",
      "anime-kids-balloons",
      "anime-eid-lanterns",
      "bustan-floral",
      "saffron-mehfil",
      "celebration-joy",
    ],
    flair: {
      kind: "KIDS_PASTEL_BALLOONS",
      labelAr: "بالونات باستيل طافية",
      labelEn: "Floating Pastel Balloons",
      tapHintAr: "المس البطاقة لتطير البالونات الملونة للأعلى",
      tapHintEn: "Tap to release floating pastel balloons",
      openedToastAr: "حلّقت بالونات الباستيل المبهجة مع أجراس الفرح",
      openedToastEn: "Pastel balloons floating upward with joy!",
      primaryHex: "#38BDF8",
      secondaryHex: "#F472B6",
      glowRgba: "rgba(56, 189, 248, 0.36)",
    },
    recommendedPlanCode: "B2C_BASIC",
    aiQuickPromptsAr: [
      "اعمل دعوة حفل عيد ميلاد ولدي ياسر عمره 5 سنوات بأسلوب فضائي مبهج وبالونات",
      "صمّم كرت استقبال مولود جديد اسمه تيم يوم السبت في استراحة العائلة",
    ],
    aiQuickPromptsEn: [
      "Create a joyful 5th birthday party invite for Yasser with floating balloons",
      "Design a warm baby boy welcome invitation for Taim with starry clouds",
    ],
    cards: [
      {
        id: "kids-wonderland",
        templateSlug: "bustan",
        titleAr: "عالم البالونات والبهجة",
        titleEn: "Sky Balloons Wonderland",
        subtitleAr: "بالونات ملونة تطفو للأعلى ونجوم لامعة عند الفتح",
        subtitleEn: "Floating pastel balloons & golden stars dancing upward",
        badgeAr: "بالونات حية",
        badgeEn: "Live Balloons",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "FLOATING_BALLOONS",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "بطاقة ٣D مرحة",
        inspirationTagEn: "Pacewalk Kids",
        sampleTitleAr: "حفلة الأمير الصغير تيم",
        sampleTitleEn: "Little Prince Taim's Party",
        sampleVerseAr: "«ألعاب وهدايا وضحكات تملأ المكان — تعالوا نفرح مع تيم وأصحابه»",
        sampleVerseEn: "Games, treats, balloons, and giggles await our favorite little stars!",
        sampleHostsAr: "بابا وماما يدعونكم لقضاء يوم لا يُنسى",
        sampleHostsEn: "Mom & Dad invite you for fun & laughter",
        sampleVenueAr: "عالم المغامرات والترفيه — الرياض",
        sampleVenueEn: "Wonderland Family Pavilion",
        sampleDateStr: "السبت · ٤:٠٠ عصراً",
        videoEffectLabelAr: "صعود البالونات المضيئة + فيديو ٣D",
        videoEffectLabelEn: "3D Unseal + Floating Balloons",
        accentColor: "#38BDF8",
        secondaryColor: "#13293D",
        backgroundColor: "#08131E",
      },
      {
        id: "kids-newborn",
        templateSlug: "newborn-celestial-moon",
        titleAr: "قدوم المولود الملكي",
        titleEn: "Starlight Newborn Welcome",
        subtitleAr: "بشارة مولود بختم الهلال الذهبي و9 مشاهد تفاعلية للاستقبال",
        subtitleEn: "Gentle celestial welcome card for newborn receptions & family gatherings",
        badgeAr: "بشارة مولود",
        badgeEn: "Newborn Joy",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "FLOATING_BALLOONS",
        cinemaTheme: "ANIME_STORY_ART",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "مهد الهلال الذهبي",
        inspirationTagEn: "Celestial Cradle",
        sampleTitleAr: "بشارة قدوم غيث",
        sampleTitleEn: "Welcome Baby Ghaith",
        sampleVerseAr: "«الحمد لله على تمام النعمة — أنار عالمنا قدوم أميرنا الصغير غيث»",
        sampleVerseEn: "Blessed beyond measure — come meet our newest little star!",
        sampleHostsAr: "عائلة التميمي تدعوكم لحفل الاستقبال",
        sampleHostsEn: "Warmly hosted by Al-Tamimi Family",
        sampleVenueAr: "مجلس العائلة الكريم — جدة",
        sampleVenueEn: "Family Reception Lounge",
        sampleDateStr: "الجمعة · ٥:٠٠ مساءً",
        videoEffectLabelAr: "قصة بشارة المولود + موسيقى دافئة",
        videoEffectLabelEn: "Newborn Storyboard + Chimes",
        accentColor: "#D97706",
        secondaryColor: "#422006",
        backgroundColor: "#1B140C",
        cardImage: "/images/newborn/newborn_celestial_moon.jpg",
      },
      {
        id: "kids-stars",
        templateSlug: "celebration-joy",
        titleAr: "مهرجان الأبطال الصغار",
        titleEn: "Junior Champions Party",
        subtitleAr: "ألوان مبهجة ومسابقات أطفال مع خريطة وتأكيد عدد الصغار",
        subtitleEn: "Festive gold & sky celebration with kid count RSVP support",
        badgeAr: "أنشطة ومسابقات",
        badgeEn: "Fun & Games",
        openerVariant: "ROYAL_ENVELOPE",
        particleMood: "GOLD_CONFETTI",
        cinemaTheme: "ROYAL_FIREWORKS",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "مهرجان الأبطال",
        inspirationTagEn: "Festive Sparks",
        sampleTitleAr: "بطولة عيد ميلاد راكان",
        sampleTitleEn: "Rakan's Big Day",
        sampleVerseAr: "«يوم مليء باللعب والحلويات والمسابقات — وجودكم يضاعف بهجتنا»",
        sampleVerseEn: "Grab your party hat for games, magic tricks, and sweet treats!",
        sampleHostsAr: "عائلة راكان ترحب بكل الأصدقاء",
        sampleHostsEn: "Rakan & Family",
        sampleVenueAr: "حديقة المرح — حي حطين",
        sampleVenueEn: "Hittin Kids Garden Club",
        sampleDateStr: "الخميس · ٤:٣٠ عصراً",
        videoEffectLabelAr: "قصاصات مبهجة وأجراس مرحة",
        videoEffectLabelEn: "Party Confetti + Chimes",
        accentColor: "#FBBF24",
        secondaryColor: "#1B2432",
        backgroundColor: "#0B111A",
      },
      {
        id: "kids-saffron-joy",
        templateSlug: "saffron-mehfil",
        titleAr: "بهجة الزهور والبالونات",
        titleEn: "Saffron Balloon Fiesta",
        subtitleAr: "أزهار ذهبية وبالونات باستيل طافية بأسلوب بطاقات Pacewalk المبهجة",
        subtitleEn: "Sunny saffron blossoms & floating pastel balloons crafted for family joy",
        badgeAr: "بطاقة Pacewalk",
        badgeEn: "Festive 3D",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "FLOATING_BALLOONS",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "إبداع Pacewalk",
        inspirationTagEn: "Pacewalk Fiesta",
        sampleTitleAr: "احتفالية سلمى وياسر",
        sampleTitleEn: "Salma & Yasser Fiesta",
        sampleVerseAr: "«بالونات ملونة وضحكات صغيرة تجمع العائلة والأحباب في يوم لا يُنسى»",
        sampleVerseEn: "Colorful balloons, games, and sweet family moments together!",
        sampleHostsAr: "عائلة آل منصور ترحب بالأطفال والعائلات",
        sampleHostsEn: "Hosted with joy by Al-Mansour Family",
        sampleVenueAr: "حديقة البستان العائلية — الدمام",
        sampleVenueEn: "Bustan Family Garden, Dammam",
        sampleDateStr: "السبت · ٤:٣٠ عصراً",
        videoEffectLabelAr: "فتح ٣D مبهج + بالونات وأجراس",
        videoEffectLabelEn: "3D Unseal + Balloons",
        accentColor: "#38BDF8",
        secondaryColor: "#172536",
        backgroundColor: "#0A141E",
      },
      {
        id: "kids-anime-balloons",
        templateSlug: "anime-kids-balloons",
        titleAr: "مغامرة الأطفال أنمي — بالونات وتخرج صغار",
        titleEn: "Anime Kids Balloons & Junior Stars",
        subtitleAr: "بالونات أنمي طافية وقصاصات ونجوم تتلألأ عند فتح البطاقة",
        subtitleEn: "Dreamy anime balloons, star confetti & joyful motion on unseal",
        badgeAr: "أنمي بالونات",
        badgeEn: "Anime Motion",
        openerVariant: "FLORAL_ENVELOPE",
        particleMood: "FLOATING_BALLOONS",
        cinemaTheme: "PACEWALK_3D_UNSEAL",
        soundtrackMood: "JOYFUL_CHIMES",
        inspirationTagAr: "أنمي مرح للأطفال",
        inspirationTagEn: "Anime Balloons",
        sampleTitleAr: "حفل بالونات وتخرج الصغار",
        sampleTitleEn: "Kids Balloons & Junior Stars",
        sampleVerseAr: "«تمنياتنا لكم بأيامٍ سعيدة تفيض بالبهجة والضحكات والنجاح المشرق»",
        sampleVerseEn: "Balloons, sparkles, and joyful memories — come celebrate our little stars!",
        sampleHostsAr: "أفراح طارق وسارة وعائلتهم الكريمة",
        sampleHostsEn: "Tariq & Sara Family",
        sampleVenueAr: "حديقة المغامرات السعيدة — جدة",
        sampleVenueEn: "Happy Adventure Garden, Jeddah",
        sampleDateStr: "السبت · ٤:٣٠ عصراً",
        videoEffectLabelAr: "بالونات أنمي متحركة + نجوم وقصاصات",
        videoEffectLabelEn: "Anime Balloons + Star Confetti",
        accentColor: "#38BDF8",
        secondaryColor: "#1E293B",
        backgroundColor: "#0F172A",
        cardImage: "/images/homepage/card_anime_kids_v4.jpg",
      },
    ],
  },
];

export const CONFERENCE_OCCASION_WORLD: ExtendedOccasionWorldDefinition = {
  slug: "conferences",
  eventType: "CORPORATE",
  nameAr: "المؤتمرات والقمم",
  nameEn: "Conferences & Executive Summits",
  taglineAr: "دعوات تنفيذية بجدول الجلسات وهوية الجهة وتصريح VIP",
  taglineEn: "Executive summits with agenda timeline, brand crest & VIP passes",
  descriptionAr:
    "عالم متخصص للمؤتمرات والمنتديات والقمم المؤسسية: كشف منصة الشعار الذهبي، جدول المتحدثين والجلسات، تخصيص شعار المؤسسة، وتأكيد حضور كبار الشخصيات عبر QR.",
  descriptionEn:
    "Dedicated realm for leadership conferences, corporate summits, and forums featuring executive podium reveals, speaker agenda cards, brand crests, and instant QR accreditation.",
  heroImage: "/images/homepage/card_conferences_v3.jpg",
  accentColor: "#D4AF37",
  glowColor: "rgba(212, 175, 55, 0.36)",
  gradientFrom: "#141B29",
  gradientTo: "#090D14",
  particleMood: "GOLD_CONFETTI",
  defaultOpener: "ROYAL_ENVELOPE",
  defaultCinemaTheme: "PACEWALK_3D_UNSEAL",
  defaultSoundtrack: "JOYFUL_CHIMES",
  recommendedThemeSlugs: [
    "executive-summit",
    "pearl-zafaf",
    "signature-elegance",
    "graduation-honors",
  ],
  flair: {
    kind: "CONFERENCE_EXECUTIVE_SUMMIT",
    labelAr: "منصة القمة وجدول الجلسات",
    labelEn: "Executive Summit Crest",
    tapHintAr: "اضغط لكشف بطاقة القمة وجدول الأعمال والـ RSVP",
    tapHintEn: "Tap to reveal summit podium, agenda & VIP RSVP",
    openedToastAr: "تم كشف دعوة القمة التنفيذية وجدول الجلسات",
    openedToastEn: "Executive summit podium & agenda unlocked",
    primaryHex: "#D4AF37",
    secondaryHex: "#38BDF8",
    glowRgba: "rgba(212, 175, 55, 0.36)",
  },
  recommendedPlanCode: "B2C_PRO",
  aiQuickPromptsAr: [
    "صمّم دعوة مؤتمر قمة الابتكار الرقمي ٢٠٢٧ في مركز الملك عبدالله المالي بالرياض",
    "أبي دعوة ملتقى تنفيذي مع جدول جلسات وتأكيد حضور VIP لكبار الشخصيات",
  ],
  aiQuickPromptsEn: [
    "Design an executive summit invitation for Future Innovation Forum 2027 in Riyadh",
    "Create a corporate leadership conference card with agenda and VIP QR pass",
  ],
  cards: [
    {
      id: "conf-executive-summit",
      templateSlug: "executive-summit",
      titleAr: "قمة النخبة للمؤتمرات — المنصة الذهبية",
      titleEn: "Executive Summit Gold Podium",
      subtitleAr: "غلاف تنفيذي داكن بختم ذهبي يفتح على جدول الجلسات وتأكيد مقعد VIP",
      subtitleEn: "Obsidian & gold executive seal opening to summit agenda and VIP RSVP",
      badgeAr: "مؤتمرات VIP",
      badgeEn: "Executive VIP",
      openerVariant: "ROYAL_ENVELOPE",
      particleMood: "GOLD_CONFETTI",
      cinemaTheme: "PACEWALK_3D_UNSEAL",
      soundtrackMood: "JOYFUL_CHIMES",
      inspirationTagAr: "قمة تنفيذية",
      inspirationTagEn: "Summit Pro",
      sampleTitleAr: "قمة مستقبل الابتكار ٢٠٢٧",
      sampleTitleEn: "Future Innovation Summit 2027",
      sampleVerseAr: "«تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه — للتسجيل واستعراض جدول الجلسات»",
      sampleVerseEn: "Your distinguished presence enriches our executive dialogue — view agenda & confirm VIP seat.",
      sampleHostsAr: "الهيئة العليا للمؤتمر ومجلس الشركاء",
      sampleHostsEn: "Executive Organizing Committee & Partners",
      sampleVenueAr: "مركز الملك عبدالعزيز الدولي للمؤتمرات — الرياض",
      sampleVenueEn: "International Conference Center, Riyadh",
      sampleDateStr: "١٨ أكتوبر ٢٠٢٦ · ٩:٠٠ ص",
      videoEffectLabelAr: "منصة ٣D ذهبية + جدول أعمال القمة",
      videoEffectLabelEn: "3D Executive Reveal + Agenda",
      accentColor: "#D4AF37",
      secondaryColor: "#141A24",
      backgroundColor: "#0B0E14",
      cardImage: "/images/homepage/card_conferences_v3.jpg",
    },
    {
      id: "conf-tech-forum",
      templateSlug: "pearl-zafaf",
      titleAr: "منتدى التقنية والقيادة اللؤلؤي",
      titleEn: "Tech & Leadership Noir Forum",
      subtitleAr: "بطاقة ليلية فاخرة للمنتديات التقنية وحلقات النقاش التنفيذية",
      subtitleEn: "Midnight pearl stationery tailored for executive forums and keynotes",
      badgeAr: "منتدى قيادي",
      badgeEn: "Leadership Forum",
      openerVariant: "ROYAL_ENVELOPE",
      particleMood: "GOLD_CONFETTI",
      cinemaTheme: "DREAM_LIGHT_RAYS",
      soundtrackMood: "DREAM_STRINGS",
      inspirationTagAr: "أشعة احترافية",
      inspirationTagEn: "Forum Noir",
      sampleTitleAr: "ملتقى التحول الرقمي والأعمال",
      sampleTitleEn: "Digital Transformation Forum",
      sampleVerseAr: "«ندعوكم لحضور الجلسة الافتتاحية وورش العمل الاستراتيجية وتأكيد مقعدكم»",
      sampleVerseEn: "Join keynote sessions, executive panels, and strategic networking — confirm RSVP.",
      sampleHostsAr: "مجموعة الشركاء الاستراتيجيين",
      sampleHostsEn: "Strategic Partners Council",
      sampleVenueAr: "مركز الملك عبدالله المالي (KAFD) — الرياض",
      sampleVenueEn: "KAFD Conference Auditorium, Riyadh",
      sampleDateStr: "١٥ نوفمبر ٢٠٢٦ · ٩:٣٠ ص",
      videoEffectLabelAr: "إضاءة مسرحية + جدول المتحدثين",
      videoEffectLabelEn: "Stage Rays + Speaker Agenda",
      accentColor: "#E5C794",
      secondaryColor: "#1D1B22",
      backgroundColor: "#0E0D11",
    },
    {
      id: "conf-gala-awards",
      templateSlug: "graduation-honors",
      titleAr: "حفل تكريم الشركاء والتميز المؤسسي",
      titleEn: "Corporate Excellence Awards Gala",
      subtitleAr: "بطاقة تكريم رسمية للشركات والهيئات مع تصريح دخول البوابات",
      subtitleEn: "Institutional awards ceremony suite with VIP accreditation pass",
      badgeAr: "تكريم مؤسسي",
      badgeEn: "Awards Gala",
      openerVariant: "ROYAL_ENVELOPE",
      particleMood: "GOLD_CONFETTI",
      cinemaTheme: "PACEWALK_3D_UNSEAL",
      soundtrackMood: "JOYFUL_CHIMES",
      inspirationTagAr: "تميز مؤسسي",
      inspirationTagEn: "Excellence Crest",
      sampleTitleAr: "حفل جوائز التميز المؤسسي ٢٠٢٧",
      sampleTitleEn: "Corporate Excellence Awards 2027",
      sampleVerseAr: "«نحتفي معاً بالإنجازات والابتكارات الرائدة — نتطلع لتشريفكم في حفل التكريم»",
      sampleVerseEn: "Honoring pioneering leadership and institutional excellence — confirm attendance.",
      sampleHostsAr: "لجنة الجائزة ومجلس الإدارة",
      sampleHostsEn: "Awards Committee & Executive Board",
      sampleVenueAr: "فندق فورسيزونز — قاعة المملكة",
      sampleVenueEn: "Four Seasons Kingdom Ballroom",
      sampleDateStr: "٢٤ يناير ٢٠٢٧ · ٧:٠٠ م",
      videoEffectLabelAr: "فتح وسام التميز + قصاصات ذهبية",
      videoEffectLabelEn: "Crest Unseal + Gold Confetti",
      accentColor: "#BC9368",
      secondaryColor: "#192231",
      backgroundColor: "#0F1520",
    },
  ],
};

export const ALL_OCCASION_WORLDS: ExtendedOccasionWorldDefinition[] = [
  ...OCCASION_WORLDS,
  CONFERENCE_OCCASION_WORLD,
];

export function resolveExtendedOccasionWorld(
  slugOrType?: string | null
): ExtendedOccasionWorldDefinition {
  if (!slugOrType) return ALL_OCCASION_WORLDS[0]!;
  const norm = slugOrType.trim().toLowerCase();
  const bySlug = ALL_OCCASION_WORLDS.find((w) => w.slug === norm);
  if (bySlug) return bySlug;

  if (
    norm.includes("conf") ||
    norm.includes("corp") ||
    norm.includes("summit") ||
    norm.includes("business") ||
    norm.includes("forum") ||
    norm.includes("مؤتمر") ||
    norm.includes("قمم") ||
    norm.includes("قمة") ||
    norm.includes("ملتقى") ||
    norm.includes("شرك")
  ) {
    return CONFERENCE_OCCASION_WORLD;
  }
  return resolveOccasionWorld(slugOrType);
}

export function resolveOccasionWorld(slugOrType?: string | null): OccasionWorldDefinition {
  if (!slugOrType) return OCCASION_WORLDS[0]!;
  const norm = slugOrType.trim().toLowerCase();
  if (
    norm === "conferences" ||
    norm.includes("conf") ||
    norm.includes("corp") ||
    norm.includes("summit") ||
    norm.includes("business") ||
    norm.includes("مؤتمر") ||
    norm.includes("قمم") ||
    norm.includes("قمة") ||
    norm.includes("شرك")
  ) {
    return CONFERENCE_OCCASION_WORLD as unknown as OccasionWorldDefinition;
  }
  const bySlug = OCCASION_WORLDS.find((w) => w.slug === norm);
  if (bySlug) return bySlug;

  if (norm.includes("engag") || norm.includes("خطوب") || norm.includes("ملك")) {
    return OCCASION_WORLDS.find((w) => w.slug === "engagements")!;
  }
  if (norm.includes("grad") || norm.includes("تخرج")) {
    return OCCASION_WORLDS.find((w) => w.slug === "graduations")!;
  }
  if (norm.includes("birth") || norm.includes("ميلاد")) {
    return OCCASION_WORLDS.find((w) => w.slug === "birthdays")!;
  }
  if (
    norm.includes("kid") ||
    norm.includes("child") ||
    norm.includes("newborn") ||
    norm.includes("طفل") ||
    norm.includes("اولاد") ||
    norm.includes("أولاد") ||
    norm.includes("مولود")
  ) {
    return OCCASION_WORLDS.find((w) => w.slug === "kids")!;
  }
  return OCCASION_WORLDS[0]!;
}

/**
 * Resolves the matched Wave-1 cinema reel preset and soundtrack for an Occasion World + Card.
 */
export function resolveOccasionReelPreset(
  world: ExtendedOccasionWorldDefinition,
  card?: OccasionCardPreset | null
): {
  cinemaTheme: OccasionCinemaThemeId;
  soundtrackMood: OccasionSoundtrackMood;
} {
  if (card?.cinemaTheme && card?.soundtrackMood) {
    return {
      cinemaTheme: card.cinemaTheme,
      soundtrackMood: card.soundtrackMood,
    };
  }
  return {
    cinemaTheme: card?.cinemaTheme ?? world.defaultCinemaTheme,
    soundtrackMood: card?.soundtrackMood ?? world.defaultSoundtrack,
  };
}

/**
 * Returns the synced curated & Wave-1 luxury themes recommended for this Occasion World.
 */
export function getOccasionRecommendedThemes(
  world: ExtendedOccasionWorldDefinition
): CanonicalWeddingTheme[] {
  const seen = new Set<string>();
  const resolved: CanonicalWeddingTheme[] = [];
  for (const slug of world.recommendedThemeSlugs) {
    const theme = findWeddingThemeOrNull(slug);
    if (theme && !seen.has(theme.slug)) {
      seen.add(theme.slug);
      resolved.push(theme);
    }
  }
  return resolved;
}
