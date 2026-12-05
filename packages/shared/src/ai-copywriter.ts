import { resolveOccasionWorld, type OccasionWorldSlug } from "./occasion-worlds";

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
      `✨ *${params.blessing}* ✨`,
      ``,
      params.hosts,
      `🌹 *${params.headline}* 🌹`,
      ``,
      `«${params.verse}»`,
      ``,
      `📅 *التاريخ:* ${params.dateStr}`,
      `🕰️ *الوقت:* ${params.timeStr}`,
      `📍 *المكان:* ${params.venue}`,
      ``,
      `💌 لتأكيد الحضور واستلام تصريح الدخول (QR):`,
      `[رابط_الدعوة_الخاص]`,
      ``,
      `🤍 *${params.etiquette}*`,
    ].join("\n");
  }
  return [
    `✨ *${params.blessing}* ✨`,
    ``,
    params.hosts,
    `🌹 *${params.headline}* 🌹`,
    ``,
    `"${params.verse}"`,
    ``,
    `📅 *Date:* ${params.dateStr}`,
    `🕰️ *Time:* ${params.timeStr}`,
    `📍 *Venue:* ${params.venue}`,
    ``,
    `💌 Confirm RSVP & unlock your digital Gate Pass:`,
    `[INVITATION_LINK]`,
    ``,
    `🤍 *${params.etiquette}*`,
  ].join("\n");
}

function resolveDefaultNames(worldSlug: OccasionWorldSlug, isAr: boolean, raw?: string): string {
  if (raw && raw.trim().length > 0) return raw.trim();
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
  }
}

function resolveDefaultHosts(worldSlug: OccasionWorldSlug, isAr: boolean, raw?: string): string {
  if (raw && raw.trim().length > 0) return raw.trim();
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
  }
}

export function generateProInvitationCopySuite(input: ProCopywriterInput): ProCopySuiteResult {
  const isAr = (input.language || "ar") === "ar";
  const world = resolveOccasionWorld(input.occasionWorld);
  const worldSlug = world.slug;
  const primaryStyle: CopywritingStyle = input.style || "PRINCESS_FAIRY";

  const names = resolveDefaultNames(worldSlug, isAr, input.honoreeNames);
  const hosts = resolveDefaultHosts(worldSlug, isAr, input.hostsText);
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
      badgeAr: "عالم الأميرات الملكي (فيديو فيلور)",
      badgeEn: "Princess Fairytale Cinema",
      blessing:
        worldSlug === "weddings" || worldSlug === "engagements"
          ? "بارك الله لهما وبارك عليهما وجمع بينهما في خير"
          : worldSlug === "graduations"
          ? "بسم الله ما شاء الله · وما توفيقي إلا بالله"
          : "بسم الله الرحمن الرحيم · اللهم بارك وزد",
      hostsLine: hosts,
      headline: names,
      verse:
        worldSlug === "weddings"
          ? `أفراح تتهادى على بساط من النور والورد، وبحضوركم يا أحبّتنا يزهو حفل ${names} وتكتمل المسرات.`
          : worldSlug === "engagements"
          ? `وعدٌ على المودة يُكتب بحروف من ذهب، نسعد بأن تشهدوا معنا فرحة ارتباط ${names}.`
          : worldSlug === "graduations"
          ? `بعد ليالٍ من الجد والطموح، آن أوان التتويج والفخر بنجاح ${names} وسط من يحبهم.`
          : worldSlug === "birthdays"
          ? `شموع تُضاء ومحبة تتجدد، تعالوا نحتفل بعامٍ مشرق يليق بـ ${names}.`
          : `أجمل البدايات وأصدق الضحكات نجتمع عليها احتفاءً بـ ${names} في أمسية مبهجة للقلوب.`,
      body: `${hosts} (${names})، وذلك بمشيئة الله تعالى مساء ${dateStr} في تمام ${timeStr}، في ${venue}. ${
        worldSlug === "weddings"
          ? "تواجدكم بيننا هو أجمل ما يُزيّن ليلتنا، وبحضوركم يتم لنا الفرح والسرور."
          : "حضوركم ومشاركتكم لنا هذه اللحظات السعيدة هو مصدر بهجتنا وفخرنا."
      }`,
      closing: worldSlug === "weddings" ? "وبحضوركم يتم لنا الفرح والسرور" : "حضوركم يزيد فرحتنا نوراً وبهاءً",
    },
    {
      id: "poetic-gulf",
      style: "POETIC_GULF",
      badgeAr: "شعر عربي وخليجي موزُون",
      badgeEn: "Gulf Poetic Verse",
      blessing: "يا مرحباً ترحيبةٍ ترفع الراس · في ليلةٍ يضوي بها كل غالي",
      hostsLine: `${hosts}`,
      headline: `${names}`,
      verse:
        worldSlug === "weddings"
          ? `ليلة عمرٍ ما مثلها بالليالي · تزدان بـ ${names} وحضور الغوالي\nفي ${venue} الوعد والقدر عالي · شرفوا مجلس الفرح يا أعز الناس`
          : worldSlug === "graduations"
          ? `حقّ الفخر يوم التخرج وطاريه · و${names} تاج المعالي يزهّيه\nسعد الليالي بجمعتكم تهنّيه · والفرح يكبر يوم تشرفون دارنا`
          : `زانت ليالي الفرح وأشرقت أنوارها · يوم اجمعَتْكم محبةٍ ما يغيّرها زمان\nلـ ${names} في ${venue} ميعادها · وبشوفتكم تكتمل لوحة الألحان`,
      body: `بعبقِ الهيلِ والعودِ وأسمى معاني الوفاء، نُجدّد لكم الدعوة الكريمة لمشاركتنا فرحة ${names} بدعوةٍ صادقة من ${hosts}، يوم ${dateStr} عند ${timeStr} في رحاب ${venue}. دامت دياركم عامرةً بالأفراح والمسرات.`,
      closing: "دامت أفراحكم وشرّفتونا بالحضور",
    },
    {
      id: "classic-modern",
      style: "MODERN_CHIC",
      badgeAr: "صياغة سينمائية عصرية أنيقة",
      badgeEn: "Modern Editorial Chic",
      blessing: "الليلة تُكتب ذكرى لا تُنسى",
      hostsLine: hosts,
      headline: names,
      verse: `تفاصيلٌ رقيقة صُمّمت بعناية، ولحظة واحدة تجمعنا بـ ${names} في ${venue}. كل الأضواء تنتظر حضوركم.`,
      body: `يسرنا دعوتكم لحضور أمسيتنا الخاصة احتفالاً بـ ${names}. نلتقي يوم ${dateStr} الساعة ${timeStr} في ${venue}. تم إعداد بطاقة دخول رقمية مخصصة لضيوفنا الكرام عبر الرابط المرفق.`,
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
      badgeEn: "Princess Fairytale Cinema",
      blessing: "With Blessings, Grace & Eternal Joy",
      hostsLine: hosts,
      headline: names,
      verse: `Under chandeliers and golden arches, every moment comes alive as we celebrate ${names} with everyone who holds a special place in our hearts.`,
      body: `${hosts} ${names} on ${dateStr} at ${timeStr} at ${venue}. Your cherished presence turns an extraordinary night into an unforgettable memory.`,
      closing: "With your presence, our joy is truly complete",
    },
    {
      id: "poetic-gulf",
      style: "POETIC_GULF",
      badgeAr: "شعر عاطفي فاخر",
      badgeEn: "Lyrical Heritage Verse",
      blessing: "A Timeless Promise Written in Light",
      hostsLine: hosts,
      headline: names,
      verse: `Where laughter meets stardust and heartfelt vows shine bright,\nJoin ${names} at ${venue} on this enchanted night.`,
      body: `With warmth, honor, and heartfelt hospitality, we invite you to celebrate ${names} at ${venue} on ${dateStr} at ${timeStr}.`,
      closing: "Honored to celebrate together under one roof",
    },
    {
      id: "classic-modern",
      style: "MODERN_CHIC",
      badgeAr: "عصري مختصر",
      badgeEn: "Editorial Minimalist",
      blessing: "SAVE THE MOMENT",
      hostsLine: hosts,
      headline: names,
      verse: `One unforgettable evening dedicated to ${names} — refined details, warm hospitality, and timeless music await.`,
      body: `We are delighted to invite you to celebrate ${names} on ${dateStr} at ${timeStr}, hosted at ${venue}. Confirm your attendance via the private link to receive your personal QR Gate Pass.`,
      closing: "Your presence is the finest highlight of the night",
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
