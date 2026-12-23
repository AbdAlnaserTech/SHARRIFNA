import { resolveOccasionWorld, type OccasionWorldSlug } from "./occasion-worlds";

export type OccasionBlessingCategory =
  | "wedding"
  | "engagement"
  | "graduation"
  | "conference"
  | "eid"
  | "birthday";

export interface OccasionBlessingSpec {
  category: OccasionBlessingCategory;
  isMarriage: boolean;
  bismillahAr: string;
  quoteAr: string;
  subAr: string;
  subShortAr: string;
  toastAr: string;
  quoteEn: string;
  subEn: string;
  toastEn: string;
}

const OCCASION_BLESSING_TABLE: Record<OccasionBlessingCategory, OccasionBlessingSpec> = {
  wedding: {
    category: "wedding",
    isMarriage: true,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "«وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً»",
    subAr: "سورة الروم · آية ٢١ — بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    subShortAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    toastAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    quoteEn: "“And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.”",
    subEn: "Surah Ar-Rum · Verse 21",
    toastEn: "May God bless them & unite them in eternal joy",
  },
  engagement: {
    category: "engagement",
    isMarriage: true,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "«وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً»",
    subAr: "سورة الروم · آية ٢١ — بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    subShortAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    toastAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير",
    quoteEn: "“And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.”",
    subEn: "Surah Ar-Rum · Verse 21",
    toastEn: "May God bless their engagement & unite them in joy",
  },
  graduation: {
    category: "graduation",
    isMarriage: false,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "«وَقُل رَّبِّ زِدْنِي عِلْمًا»",
    subAr: "مباركٌ هذا الإنجاز المشرّف وعقبال أعلى المراتب",
    subShortAr: "«وَقُل رَّبِّ زِدْنِي عِلْمًا» — مباركٌ هذا الإنجاز المشرّف وعقبال أعلى المراتب",
    toastAr: "«وَقُل رَّبِّ زِدْنِي عِلْمًا» — مباركٌ هذا الإنجاز المشرّف وعقبال أعلى المراتب",
    quoteEn: "“And say, My Lord, increase me in knowledge.”",
    subEn: "Congratulations on this proud achievement and wishing you the highest honors",
    toastEn: "Congratulations on this proud achievement and highest honors!",
  },
  conference: {
    category: "conference",
    isMarriage: false,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "«وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ»",
    subAr: "تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه",
    subShortAr: "«وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ» — تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه",
    toastAr: "«وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ» — تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه",
    quoteEn: "“And cooperate in righteousness and piety.”",
    subEn: "Your distinguished presence enriches our summit dialogues and drives its success",
    toastEn: "Your distinguished presence enriches our summit and drives its success",
  },
  eid: {
    category: "eid",
    isMarriage: false,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ — عيدكم مبارك وعساكم من عواده",
    subAr: "كل عام وأنتم بخير، أدام الله أفراحكم وبارك في أوقاتكم",
    subShortAr: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ — عيدكم مبارك وعساكم من عواده",
    toastAr: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ — عيدكم مبارك وعساكم من عواده",
    quoteEn: "May God accept good deeds from us and from you — Blessed Celebration!",
    subEn: "Wishing you joyful gatherings filled with warmth, light, and blessings",
    toastEn: "May your celebration be blessed and filled with endless joy",
  },
  birthday: {
    category: "birthday",
    isMarriage: false,
    bismillahAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteAr: "تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة",
    subAr: "أطيب الأمنيات بأوقاتٍ مشرقةٍ مليئةٍ بالسرور والتوفيق",
    subShortAr: "تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة",
    toastAr: "تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة",
    quoteEn: "Wishing you joyful days overflowing with laughter, light, and blessings",
    subEn: "Warmest wishes for bright moments filled with happiness and grace",
    toastEn: "Wishing you joyful days overflowing with laughter and blessings!",
  },
};

/**
 * Resolves context-aware Quranic verses & Arabic/English blessings by occasion type
 * so non-marital events (graduation, conference, Eid, birthday, kids) never show marriage verses.
 */
export function resolveOccasionBlessing(occasionType?: string): OccasionBlessingSpec {
  const norm = (occasionType || "").trim().toLowerCase();
  if (!norm) return OCCASION_BLESSING_TABLE.wedding;

  if (/(grad|تخرج|تفوق|academic|honors|commencement)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.graduation;
  }
  if (/(conf|corp|business|summit|forum|expo|gala_exec|مؤتمر|شرك|أعمال|اعمال|ملتقى|ندوة)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.conference;
  }
  if (/(eid|عيد|أعياد|اعياد)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.eid;
  }
  if (/(saffron|engag|خطوب|ملك)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.engagement;
  }
  if (/(celebrat|general_gala|festive|احتفال|بهجة|عامة)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.birthday;
  }
  if (/(birth|kid|child|newborn|anime|ميلاد|طفل|اطفال|أطفال|اولاد|أولاد|مولود|مواليد|قدوم|بشارة|تمايم)/.test(norm)) {
    return OCCASION_BLESSING_TABLE.birthday;
  }
  return OCCASION_BLESSING_TABLE.wedding;
}

export type CopywritingStyle =
  | "PRINCESS_FAIRY"
  | "POETIC_GULF"
  | "CLASSIC_ROYAL"
  | "WARM_FAMILY"
  | "MODERN_CHIC"
  | "EXECUTIVE_PRO";

export type KidsPolicy = "NO_KIDS" | "KIDS_WELCOME" | "NONE";

export interface ProCopywriterInput {
  occasionWorld?: OccasionWorldSlug | string;
  style?: CopywritingStyle;
  language?: "ar" | "en";
  honoreeNames?: string;
  hostsText?: string;
  venue?: string;
  dateStr?: string;
  timeStr?: string;
  kidsPolicy?: KidsPolicy;
  customNote?: string;
}

export interface CinemaReelScript {
  act1Blessing: string;
  act1Hosts: string;
  act2Headline: string;
  act2Subline: string;
  act3PreDate: string;
  act3Closing: string;
  act3Note: string;
}

export interface ProCopyVariation {
  id: string;
  style: CopywritingStyle;
  badgeAr: string;
  badgeEn: string;
  openingBlessing: string;
  hostsDeclaration: string;
  headline: string;
  poeticVerse: string;
  formalBody: string;
  whatsappInvite: string;
  etiquetteLine: string;
  reelScript: CinemaReelScript;
}

export interface ProCopySuiteResult {
  worldSlug: OccasionWorldSlug;
  language: "ar" | "en";
  primaryStyle: CopywritingStyle;
  variations: ProCopyVariation[];
  source: "LITERARY_ENGINE" | "GEMINI_ENHANCED";
}

function resolveEtiquette(kidsPolicy: KidsPolicy | undefined, isAr: boolean, customNote?: string): string {
  if (customNote && customNote.trim().length > 0) return customNote.trim();
  if (kidsPolicy === "NO_KIDS") {
    return isAr
      ? "لطفاً: جنة الأطفال منازلهم، ونرجو عدم اصطحاب الأطفال"
      : "Kindly an adults-only evening — thank you for understanding";
  }
  if (kidsPolicy === "KIDS_WELCOME") {
    return isAr
      ? "بوجودكم ووجود أطفالكم تكتمل بهجة المساء"
      : "Families and little ones are warmly welcomed";
  }
  return isAr
    ? "نرجو تأكيد حضوركم عبر الرابط ليصلَكم رمز الدخول الشخصي"
    : "Please RSVP via your private link to receive your Gate Pass";
}

function buildWhatsappTemplate(params: {
  isAr: boolean;
  blessing: string;
  hosts: string;
  headline: string;
  verse: string;
  dateStr: string;
  timeStr: string;
  venue: string;
  etiquette: string;
}): string {
  if (params.isAr) {
    return [
      `*${params.blessing}*`,
      ``,
      params.hosts,
      `*${params.headline}*`,
      ``,
      `«${params.verse}»`,
      ``,
      `— *التاريخ:* ${params.dateStr}`,
      `— *الوقت:* ${params.timeStr}`,
      `— *المكان:* ${params.venue}`,
      ``,
      `لتأكيد الحضور واستلام تصريح الدخول (QR):`,
      `[رابط_الدعوة_الخاص]`,
      ``,
      `*${params.etiquette}*`,
    ].join("\n");
  }
  return [
    `*${params.blessing}*`,
    ``,
    params.hosts,
    `*${params.headline}*`,
    ``,
    `"${params.verse}"`,
    ``,
    `— *Date:* ${params.dateStr}`,
    `— *Time:* ${params.timeStr}`,
    `— *Venue:* ${params.venue}`,
    ``,
    `Confirm RSVP & unlock your digital Gate Pass:`,
    `[INVITATION_LINK]`,
    ``,
    `*${params.etiquette}*`,
  ].join("\n");
}

function resolveDefaultNames(
  worldSlug: OccasionWorldSlug,
  blessingCategory: OccasionBlessingCategory,
  isAr: boolean,
  raw?: string
): string {
  if (raw && raw.trim().length > 0) return raw.trim();
  if (blessingCategory === "conference") {
    return isAr ? "ملتقى الابتكار والريادة" : "Leadership & Innovation Summit";
  }
  if (blessingCategory === "eid") {
    return isAr ? "احتفالية العيد والبهجة" : "Eid & Celebration Gathering";
  }
  switch (worldSlug) {
    case "weddings":
      return isAr ? "فيصل & نورة" : "Faisal & Noura";
    case "engagements":
      return isAr ? "سامر & عبير" : "Samer & Abeer";
    case "graduations":
      return isAr ? "الدكتورة سارة العتيبي" : "Dr. Sarah Al-Otaibi";
    case "birthdays":
      return isAr ? "ليان بنت محمد" : "Layan Mohammed";
    case "kids":
      return isAr ? "الأمير الصغير تيم" : "Little Prince Taim";
    default:
      return isAr ? "ملتقى النخبة والريادة" : "Distinguished Gathering";
  }
}

function resolveDefaultHosts(
  worldSlug: OccasionWorldSlug,
  blessingCategory: OccasionBlessingCategory,
  isAr: boolean,
  raw?: string
): string {
  if (raw && raw.trim().length > 0) return raw.trim();
  if (blessingCategory === "conference") {
    return isAr ? "تتشرف الجهة المنظمة بدعوتكم لحضور" : "The Organizing Committee cordially invites you to";
  }
  if (blessingCategory === "eid") {
    return isAr ? "بقلوب عامرة بالود، يسعدنا دعوتكم لحضور" : "With warm hearts, we joyfully invite you to";
  }
  switch (worldSlug) {
    case "weddings":
      return isAr ? "تتشرف عائلتا آل فهد وآل عبدالعزيز بدعوتكم لحضور حفل زفاف نجليهما" : "The Al-Fahad & Al-Abdulaziz Families joyfully invite you to celebrate the wedding of";
    case "engagements":
      return isAr ? "بقلوب يغمرها الفرح، تتشرف العائلتان بدعوتكم لحضور حفل خطوبة" : "With joyful hearts, our families warmly invite you to the engagement celebration of";
    case "graduations":
      return isAr ? "بكل فخر واعتزاز، يسعدنا مشاركتكم حفل التتويج والتخرّج" : "With immense pride, we invite you to celebrate the graduation milestone of";
    case "birthdays":
      return isAr ? "تسرّنا مشاركتكم أجمل الليالي وأسعد الذكريات احتفاءً بـ" : "Join us for an unforgettable evening of light and celebration for";
    case "kids":
      return isAr ? "بشرى فرح وسرور، ندعوكم لمشاركتنا احتفالية" : "With endless joy, we invite you to celebrate the special day of";
    default:
      return isAr ? "يسعدنا دعوتكم لحضور هذه المناسبة المميزة" : "We are pleased to invite you to this distinguished occasion";
  }
}

export function generateProInvitationCopySuite(input: ProCopywriterInput): ProCopySuiteResult {
  const isAr = (input.language || "ar") === "ar";
  const world = resolveOccasionWorld(input.occasionWorld);
  const worldSlug = world.slug;
  const occasionBlessing = resolveOccasionBlessing(input.occasionWorld || worldSlug);
  const blessingCategory = occasionBlessing.category;
  const primaryStyle: CopywritingStyle = input.style || "PRINCESS_FAIRY";

  const names = resolveDefaultNames(worldSlug, blessingCategory, isAr, input.honoreeNames);
  const hosts = resolveDefaultHosts(worldSlug, blessingCategory, isAr, input.hostsText);
  const venue = input.venue?.trim() || world.cards[0]?.sampleVenueAr || (isAr ? "قاعة الاحتفالات الكبرى — الرياض" : "The Grand Ballroom, Riyadh");
  const dateStr = input.dateStr?.trim() || (isAr ? "الجمعة ٢٥ ديسمبر ٢٠٢٦" : "Friday, December 25, 2026");
  const timeStr = input.timeStr?.trim() || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM");
  const etiquette = resolveEtiquette(input.kidsPolicy, isAr, input.customNote);

  const presetsAr: Array<{
    id: string;
    style: CopywritingStyle;
    badgeAr: string;
    badgeEn: string;
    blessing: string;
    hostsLine: string;
    headline: string;
    verse: string;
    body: string;
    closing: string;
  }> = [
    {
      id: "princess-velours",
      style: "PRINCESS_FAIRY",
      badgeAr:
        blessingCategory === "conference"
          ? "صياغة رسمية للمؤتمرات والجهات"
          : "عالم الأميرات الملكي (فيديو فيلور)",
      badgeEn:
        blessingCategory === "conference"
          ? "Executive Summit Suite"
          : "Princess Fairytale Cinema",
      blessing: occasionBlessing.subShortAr,
      hostsLine: hosts,
      headline: names,
      verse:
        blessingCategory === "conference"
          ? `لقاءٌ يجمع القيادات والخبراء في ${names} لتبادل الرؤى وبناء أثرٍ مستدام في ${venue}.`
          : blessingCategory === "eid"
          ? `أنسٌ ومحبة ولقاءٌ دافئ يجمعنا في ${names} لتتجدد البهجة وتعم البركة.`
          : blessingCategory === "graduation"
          ? `بعد ليالٍ من الجد والطموح، آن أوان التتويج والفخر بنجاح ${names} وسط من يحبهم.`
          : blessingCategory === "engagement"
          ? `وعدٌ على المودة يُكتب بحروف من ذهب، نسعد بأن تشهدوا معنا فرحة ارتباط ${names}.`
          : blessingCategory === "wedding"
          ? `أفراح تتهادى على بساط من النور والورد، وبحضوركم يا أحبّتنا يزهو حفل ${names} وتكتمل المسرات.`
          : worldSlug === "birthdays"
          ? `شموع تُضاء ومحبة تتجدد، تعالوا نحتفل بعامٍ مشرق يليق بـ ${names}.`
          : `أجمل البدايات وأصدق الضحكات نجتمع عليها احتفاءً بـ ${names} في أمسية مبهجة للقلوب.`,
      body: `${hosts} (${names})، وذلك بمشيئة الله تعالى مساء ${dateStr} في تمام ${timeStr}، في ${venue}. ${
        blessingCategory === "conference"
          ? "تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه."
          : blessingCategory === "wedding"
          ? "تواجدكم بيننا هو أجمل ما يُزيّن ليلتنا، وبحضوركم يتم لنا الفرح والسرور."
          : "حضوركم ومشاركتكم لنا هذه اللحظات السعيدة هو مصدر بهجتنا وفخرنا."
      }`,
      closing:
        blessingCategory === "conference"
          ? "تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه"
          : blessingCategory === "wedding"
          ? "وبحضوركم يتم لنا الفرح والسرور"
          : "حضوركم يزيد فرحتنا نوراً وبهاءً",
    },
    {
      id: "poetic-gulf",
      style: "POETIC_GULF",
      badgeAr: "شعر عربي وخليجي موزُون",
      badgeEn: "Gulf Poetic Verse",
      blessing:
        blessingCategory === "conference"
          ? occasionBlessing.bismillahAr
          : "يا مرحباً ترحيبةٍ ترفع الراس · في ليلةٍ يضوي بها كل غالي",
      hostsLine: `${hosts}`,
      headline: `${names}`,
      verse:
        blessingCategory === "conference"
          ? `على رحاب الفكر والرؤية السديدة · نرحب بكم في ${names} ضيوفاً كراماً\nفي ${venue} تجتمع الخبرات الفريدة · وبمشاركتكم تتحقق الأهداف.`
          : blessingCategory === "graduation"
          ? `حقّ الفخر يوم التخرج وطاريه · و${names} تاج المعالي يزهّيه\nسعد الليالي بجمعتكم تهنّيه · والفرح يكبر يوم تشرفون دارنا`
          : blessingCategory === "wedding"
          ? `ليلة عمرٍ ما مثلها بالليالي · تزدان بـ ${names} وحضور الغوالي\nفي ${venue} الوعد والقدر عالي · شرفوا مجلس الفرح يا أعز الناس`
          : `زانت ليالي الفرح وأشرقت أنوارها · يوم اجمعَتْكم محبةٍ ما يغيّرها زمان\nلـ ${names} في ${venue} ميعادها · وبشوفتكم تكتمل لوحة الألحان`,
      body:
        blessingCategory === "conference"
          ? `${hosts} للمشاركة في ${names} يوم ${dateStr} عند ${timeStr} في ${venue}. نعتز بحضوركم الكريم.`
          : `بعبقِ الهيلِ والعودِ وأسمى معاني الوفاء، نُجدّد لكم الدعوة الكريمة لمشاركتنا فرحة ${names} بدعوةٍ صادقة من ${hosts}، يوم ${dateStr} عند ${timeStr} في رحاب ${venue}. دامت دياركم عامرةً بالأفراح والمسرات.`,
      closing: blessingCategory === "conference" ? "نعتز بتشريفكم وحضوركم الكريم" : "دامت أفراحكم وشرّفتونا بالحضور",
    },
    {
      id: "classic-modern",
      style: "MODERN_CHIC",
      badgeAr: "صياغة سينمائية عصرية أنيقة",
      badgeEn: "Modern Editorial Chic",
      blessing: occasionBlessing.bismillahAr,
      hostsLine: hosts,
      headline: names,
      verse:
        blessingCategory === "conference"
          ? `أجندة ملهمة وحوارات نوعية تجمعنا في ${names} بـ ${venue}. نتطلع لحضوركم.`
          : `تفاصيلٌ رقيقة صُمّمت بعناية، ولحظة واحدة تجمعنا بـ ${names} في ${venue}. كل الأضواء تنتظر حضوركم.`,
      body: `يسرنا دعوتكم لحضور ${names}. نلتقي يوم ${dateStr} الساعة ${timeStr} في ${venue}. تم إعداد بطاقة دخول رقمية مخصصة لضيوفنا الكرام عبر الرابط المرفق.`,
      closing: "لأن وجودكم يصنع الفارق · ننتظركم بكل شوق",
    },
  ];

  const presetsEn: Array<{
    id: string;
    style: CopywritingStyle;
    badgeAr: string;
    badgeEn: string;
    blessing: string;
    hostsLine: string;
    headline: string;
    verse: string;
    body: string;
    closing: string;
  }> = [
    {
      id: "princess-velours",
      style: "PRINCESS_FAIRY",
      badgeAr: "عالم الأميرات الملكي",
      badgeEn: blessingCategory === "conference" ? "Executive Summit Suite" : "Princess Fairytale Cinema",
      blessing: occasionBlessing.toastEn,
      hostsLine: hosts,
      headline: names,
      verse:
        blessingCategory === "conference"
          ? `Insightful dialogues, leadership, and meaningful connections await at ${names} in ${venue}.`
          : `Under chandeliers and golden arches, every moment comes alive as we celebrate ${names} with everyone who holds a special place in our hearts.`,
      body: `${hosts} ${names} on ${dateStr} at ${timeStr} at ${venue}. Your cherished presence turns this occasion into an unforgettable experience.`,
      closing: "With your presence, our gathering is truly complete",
    },
    {
      id: "poetic-gulf",
      style: "POETIC_GULF",
      badgeAr: "شعر عاطفي فاخر",
      badgeEn: "Lyrical Heritage Verse",
      blessing: occasionBlessing.quoteEn,
      hostsLine: hosts,
      headline: names,
      verse:
        blessingCategory === "conference"
          ? `Where visionaries gather and ideas shine bright,\nJoin ${names} at ${venue} for an inspiring summit.`
          : `Where laughter meets stardust and bright moments shine,\nJoin ${names} at ${venue} for a celebration divine.`,
      body: `With warmth, honor, and heartfelt hospitality, we invite you to join ${names} at ${venue} on ${dateStr} at ${timeStr}.`,
      closing: "Honored to gather together under one roof",
    },
    {
      id: "classic-modern",
      style: "MODERN_CHIC",
      badgeAr: "عصري مختصر",
      badgeEn: "Editorial Minimalist",
      blessing: "SAVE THE MOMENT",
      hostsLine: hosts,
      headline: names,
      verse: `One unforgettable occasion dedicated to ${names} — refined details, warm hospitality, and memorable moments await.`,
      body: `We are delighted to invite you to ${names} on ${dateStr} at ${timeStr}, hosted at ${venue}. Confirm your attendance via the private link to receive your personal QR Gate Pass.`,
      closing: "Your presence is the finest highlight of the occasion",
    },
  ];

  const chosenList = isAr ? presetsAr : presetsEn;

  // Put user-selected preferred style first so instant selection aligns with their mood choice
  const ordered = [
    ...chosenList.filter((item) => item.style === primaryStyle),
    ...chosenList.filter((item) => item.style !== primaryStyle),
  ];

  const variations: ProCopyVariation[] = ordered.map((item) => ({
    id: item.id,
    style: item.style,
    badgeAr: item.badgeAr,
    badgeEn: item.badgeEn,
    openingBlessing: item.blessing,
    hostsDeclaration: item.hostsLine,
    headline: item.headline,
    poeticVerse: item.verse,
    formalBody: item.body,
    whatsappInvite: buildWhatsappTemplate({
      isAr,
      blessing: item.blessing,
      hosts: item.hostsLine,
      headline: item.headline,
      verse: item.verse,
      dateStr,
      timeStr,
      venue,
      etiquette,
    }),
    etiquetteLine: etiquette,
    reelScript: {
      act1Blessing: item.blessing,
      act1Hosts: item.hostsLine,
      act2Headline: item.headline,
      act2Subline: item.verse.split("\n")[0] || item.verse,
      act3PreDate: isAr ? "وذلك بمشيئة الله تعالى" : "Save This Cherished Evening",
      act3Closing: item.closing,
      act3Note: etiquette,
    },
  }));

  return {
    worldSlug,
    language: isAr ? "ar" : "en",
    primaryStyle,
    variations,
    source: "LITERARY_ENGINE",
  };
}
