import type { ThemeOpenerVariant } from "./wedding-themes";

export type OccasionWorldSlug =
  | "weddings"
  | "engagements"
  | "graduations"
  | "birthdays"
  | "kids";

export type ParticleMood =
  | "GOLD_DUST"
  | "ROSE_PETALS"
  | "GOLD_CONFETTI"
  | "FIREWORKS_SPARKS"
  | "FLOATING_BALLOONS";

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
  recommendedPlanCode: "B2C_PRO" | "B2C_BASIC";
  aiQuickPromptsAr: string[];
  aiQuickPromptsEn: string[];
  cards: OccasionCardPreset[];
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
    heroImage: "/images/homepage/card_weddings_v2.jpg",
    accentColor: "#D5B490",
    glowColor: "rgba(213, 180, 144, 0.35)",
    gradientFrom: "#241911",
    gradientTo: "#0C0A09",
    particleMood: "GOLD_DUST",
    defaultOpener: "SILK_RIBBON",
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
        sampleTitleAr: "زفاف ليلى وعمر",
        sampleTitleEn: "Layla & Omar Wedding",
        sampleVerseAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة العمر نلتقي بكم»",
        sampleVerseEn: "Honored by your presence as two hearts unite in joy.",
        sampleHostsAr: "عائلة آل فهد وعائلة آل منصور الكرام",
        sampleHostsEn: "Al-Fahad & Al-Mansour Families",
        sampleVenueAr: "قاعة الخزامى الكبرى — الرياض",
        sampleVenueEn: "Al-Khozama Grand Ballroom, Riyadh",
        sampleDateStr: "٢٠ نوفمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "وميض ذهبي + شريط متحرك",
        videoEffectLabelEn: "Gold Dust + Silk Sweep",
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
        sampleTitleAr: "أفراح آل سعود وآل سعودية",
        sampleTitleEn: "Saud & Al-Anoud Wedding",
        sampleVerseAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير»",
        sampleVerseEn: "Joined in grace, love, and everlasting blessing.",
        sampleHostsAr: "بدعوة كريمة من الوالدين الكريمين",
        sampleHostsEn: "With the blessing of both families",
        sampleVenueAr: "فندق قصر الإمارات — أبوظبي",
        sampleVenueEn: "Emirates Palace Ballroom",
        sampleDateStr: "١٢ ديسمبر ٢٠٢٦ · ٧:٣٠ م",
        videoEffectLabelAr: "بوابات القصر الذهبية",
        videoEffectLabelEn: "Palatial Gold Reveal",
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
        sampleTitleAr: "سلطان ومها",
        sampleTitleEn: "Sultan & Maha",
        sampleVerseAr: "«معاً نخطو أولى خطواتنا نحو أجمل ليالي العمر»",
        sampleVerseEn: "Stepping together into a lifetime of unforgettable nights.",
        sampleHostsAr: "عائلة آل عبدالعزيز الكرام",
        sampleHostsEn: "Al-Abdulaziz Family",
        sampleVenueAr: "قاعة الفيصلية الكبرى — الرياض",
        sampleVenueEn: "Al Faisaliah Grand Hall, Riyadh",
        sampleDateStr: "١٨ يناير ٢٠٢٧ · ٨:٣٠ م",
        videoEffectLabelAr: "انتقال سينمائي لصورة العروسين",
        videoEffectLabelEn: "Velvet Photo Zoom Reel",
        accentColor: "#F2D2A9",
        secondaryColor: "#3D1119",
        backgroundColor: "#17070A",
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
        sampleTitleAr: "خطوبة يارا وخالد",
        sampleTitleEn: "Yara & Khalid Engagement",
        sampleVerseAr: "«وبدأت أجمل حكاياتنا بوعدٍ يضيء العمر محبةً ووداً»",
        sampleVerseEn: "Here begins our forever story bathed in grace and promise.",
        sampleHostsAr: "يسر أسرتي الخالد والمنصور دعوتكم لمشاركتهما الفرحة",
        sampleHostsEn: "Hosted with love by our families",
        sampleVenueAr: "لاونج الحديقة الملكية — جدة",
        sampleVenueEn: "Royal Garden Lounge, Jeddah",
        sampleDateStr: "الجمعة ٢٧ نوفمبر ٢٠٢٦ · ٧:٣٠ م",
        videoEffectLabelAr: "تطاير بتلات الورد الذهبية",
        videoEffectLabelEn: "Rose Petals Slow-Mo Reel",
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
        sampleTitleAr: "ملكة لمى وتركي",
        sampleTitleEn: "Lama & Turki Celebration",
        sampleVerseAr: "«عقدنا العزم على الفرح ويزدان مساؤنا بحضوركم البهي»",
        sampleVerseEn: "Celebrating our pledge under golden lights with loved ones.",
        sampleHostsAr: "عائلة التميمي وعائلة القحطاني",
        sampleHostsEn: "The Al-Tamimi & Al-Qahtani Families",
        sampleVenueAr: "فندق سانت ريجيس — الرياض",
        sampleVenueEn: "St. Regis Riyadh",
        sampleDateStr: "٤ ديسمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "هالة ضوء ليلكية + فيديو HD",
        videoEffectLabelEn: "Lilac Aurora Motion",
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
        sampleTitleAr: "خطوبة شهد وعبدالرحمن",
        sampleTitleEn: "Shahad & Abdulrahman",
        sampleVerseAr: "«تكتمل سعادة ليلتنا بحضور الأحبة والأقارب»",
        sampleVerseEn: "Your warmth completes our celebration tonight.",
        sampleHostsAr: "بدعوة كريمة من العائلتين",
        sampleHostsEn: "Warmly invited by both families",
        sampleVenueAr: "قاعة نيارا — الرياض",
        sampleVenueEn: "Niyara Grand Venue, Riyadh",
        sampleDateStr: "١٨ ديسمبر ٢٠٢٦ · ٨:٠٠ م",
        videoEffectLabelAr: "بريق شراري ذهبي",
        videoEffectLabelEn: "Champagne Spark Reel",
        accentColor: "#F5C451",
        secondaryColor: "#2B2111",
        backgroundColor: "#120D06",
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
        sampleTitleAr: "تخرج المهندس فيصل الحربي",
        sampleTitleEn: "Eng. Faisal Honors Gala",
        sampleVerseAr: "«بهمة تعانق السحاب نحتفي بثمرة الجد والاجتهاد وتفوق السنين»",
        sampleVerseEn: "Celebrating years of dedication, excellence, and bright horizons.",
        sampleHostsAr: "عائلة الأستاذ محمد الحربي تدعوكم لمشاركة الفرحة",
        sampleHostsEn: "Hosted with pride by the Al-Harbi Family",
        sampleVenueAr: "قاعة الاحتفالات الكبرى — جامعة الملك سعود",
        sampleVenueEn: "Grand Honors Auditorium",
        sampleDateStr: "١٠ يونيو ٢٠٢٧ · ٦:٣٠ م",
        videoEffectLabelAr: "تطاير قبعات التخرج والقصاصات",
        videoEffectLabelEn: "Honors Confetti Reel",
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
        sampleTitleAr: "تخرج الدكتورة سارة العتيبي",
        sampleTitleEn: "Dr. Sarah Class of 2026",
        sampleVerseAr: "«الحمد لله على التمام، ويسرنا لقاؤكم في أمسية فرحنا بتخرجها»",
        sampleVerseEn: "A milestone of pride shared with everyone who cheered along.",
        sampleHostsAr: "عائلة آل عتيبة الكرام",
        sampleHostsEn: "Al-Otaibi Family",
        sampleVenueAr: "فندق هيلتون الرياض",
        sampleVenueEn: "Hilton Riyadh Ballroom",
        sampleDateStr: "١٥ مايو ٢٠٢٧ · ٧:٠٠ م",
        videoEffectLabelAr: "انسياب شريط التميز + موسيقى",
        videoEffectLabelEn: "Pearl Silk Motion Reel",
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
        sampleTitleAr: "تخرج دفعة 2026",
        sampleTitleEn: "Class of 2026 Gala",
        sampleVerseAr: "«إلى القمة دائماً — يشرفنا حضوركم ومشاركتنا لحظة التتويج»",
        sampleVerseEn: "Cheers to the next chapter — join our celebration tonight.",
        sampleHostsAr: "لجنة الخريجين والعائلات الكريمة",
        sampleHostsEn: "Graduates & Families",
        sampleVenueAr: "مركز الملك عبدالعزيز الثقافي",
        sampleVenueEn: "Cultural Center Hall",
        sampleDateStr: "٢٢ يونيو ٢٠٢٧ · ٨:٠٠ م",
        videoEffectLabelAr: "بوابة المجد المتلألئة",
        videoEffectLabelEn: "Golden Doors Celebration",
        accentColor: "#BC9368",
        secondaryColor: "#1D1B18",
        backgroundColor: "#0D0C0A",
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
    heroImage: "/templates/birthday.jpg",
    accentColor: "#C084FC",
    glowColor: "rgba(192, 132, 252, 0.4)",
    gradientFrom: "#221336",
    gradientTo: "#0B0714",
    particleMood: "FIREWORKS_SPARKS",
    defaultOpener: "ROYAL_ENVELOPE",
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
        sampleTitleAr: "عيد ميلاد ليان",
        sampleTitleEn: "Layan Birthday Night",
        sampleVerseAr: "«سنة جديدة مليئة بالبهجة والأحلام المتحققة — ليلتنا ما تحلى إلا بكم»",
        sampleVerseEn: "Another radiant year to celebrate under bright lights together.",
        sampleHostsAr: "مع أطيب أمنيات الأهل والأصدقاء",
        sampleHostsEn: "With love from family and friends",
        sampleVenueAr: "منتجع النرجس الخاص — الرياض",
        sampleVenueEn: "Al-Narjis Private Villa",
        sampleDateStr: "٧ شوال · الساعة ٩:٠٠ م",
        videoEffectLabelAr: "فيديو شرارات وألعاب نارية 15 ثانية",
        videoEffectLabelEn: "Fireworks Burst Reel",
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
        sampleTitleAr: "ليلة ميلاد عمر",
        sampleTitleEn: "Omar Golden Night",
        sampleVerseAr: "«لحظات لا تُنسى ومفاجآت تسرّ الخاطر — حضوركم هو الهدية الأجمل»",
        sampleVerseEn: "Good music, warm company, and a golden toast ahead.",
        sampleHostsAr: "بدعوة خاصة من عمر",
        sampleHostsEn: "Hosted by Omar",
        sampleVenueAr: "تراس بوليفارد سكاي — الرياض",
        sampleVenueEn: "Boulevard Sky Terrace",
        sampleDateStr: "السبت القادم · ٩:٣٠ م",
        videoEffectLabelAr: "نجوم متلألئة وإيقاع احتفالي",
        videoEffectLabelEn: "Starlight Soiree Reel",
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
        sampleTitleAr: "عيد ميلاد نورة",
        sampleTitleEn: "Noura's Birthday",
        sampleVerseAr: "«عام جديد من السعادة والتألق — أهلاً بكم في أمسيتنا اللطيفة»",
        sampleVerseEn: "Celebrating sunshine, laughter, and another glowing year.",
        sampleHostsAr: "دعوة من صديقات نورة والعائلة",
        sampleHostsEn: "From Noura & Loved Ones",
        sampleVenueAr: "كافيه ومطعم فيلا ماري",
        sampleVenueEn: "Villa Garden Conservatory",
        sampleDateStr: "الجمعة ٢٥ ديسمبر · ٦:٠٠ م",
        videoEffectLabelAr: "تفتح الزهور + نغمات احتفالية",
        videoEffectLabelEn: "Rose Sparkle Reel",
        accentColor: "#F472B6",
        secondaryColor: "#2E1522",
        backgroundColor: "#14080E",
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
    heroImage: "/images/homepage/card_kids_v2.jpg",
    accentColor: "#38BDF8",
    glowColor: "rgba(56, 189, 248, 0.35)",
    gradientFrom: "#0E2333",
    gradientTo: "#08121B",
    particleMood: "FLOATING_BALLOONS",
    defaultOpener: "FLORAL_ENVELOPE",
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
        sampleTitleAr: "حفلة الأمير الصغير تيم",
        sampleTitleEn: "Little Prince Taim's Party",
        sampleVerseAr: "«ألعاب وهدايا وضحكات تملأ المكان — تعالوا نفرح مع تيم وأصحابه»",
        sampleVerseEn: "Games, treats, balloons, and giggles await our favorite little stars!",
        sampleHostsAr: "بابا وماما يدعونكم لقضاء يوم لا يُنسى",
        sampleHostsEn: "Mom & Dad invite you for fun & laughter",
        sampleVenueAr: "عالم المغامرات والترفيه — الرياض",
        sampleVenueEn: "Wonderland Family Pavilion",
        sampleDateStr: "السبت · ٤:٠٠ عصراً",
        videoEffectLabelAr: "صعود البالونات المضيئة + فيديو",
        videoEffectLabelEn: "Floating Balloons Reel",
        accentColor: "#38BDF8",
        secondaryColor: "#13293D",
        backgroundColor: "#08131E",
      },
      {
        id: "kids-newborn",
        templateSlug: "silk-ribbon",
        titleAr: "قدوم المولود الملكي",
        titleEn: "Starlight Newborn Welcome",
        subtitleAr: "توزيعات لطيفة وبشارة مولود بختم سماوي مذهب",
        subtitleEn: "Gentle celestial welcome card for newborn receptions & family gatherings",
        badgeAr: "بشارة مولود",
        badgeEn: "Newborn Joy",
        openerVariant: "SILK_RIBBON",
        particleMood: "FLOATING_BALLOONS",
        sampleTitleAr: "بشارة قدوم غيث",
        sampleTitleEn: "Welcome Baby Ghaith",
        sampleVerseAr: "«الحمد لله على تمام النعمة — أنار عالمنا قدوم أميرنا الصغير غيث»",
        sampleVerseEn: "Blessed beyond measure — come meet our newest little star!",
        sampleHostsAr: "عائلة آل ناصر تدعوكم لحفل الاستقبال",
        sampleHostsEn: "Warmly hosted by the Al-Nasser Family",
        sampleVenueAr: "مجلس العائلة الكريم — جدة",
        sampleVenueEn: "Family Reception Lounge",
        sampleDateStr: "الجمعة · ٥:٠٠ مساءً",
        videoEffectLabelAr: "غيوم وبريق ملائكي ناعم",
        videoEffectLabelEn: "Starry Clouds Motion",
        accentColor: "#7DD3FC",
        secondaryColor: "#1B2838",
        backgroundColor: "#0C1520",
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
        sampleTitleAr: "بطولة عيد ميلاد راكان",
        sampleTitleEn: "Rakan's Big Day",
        sampleVerseAr: "«يوم مليء باللعب والحلويات والمسابقات — وجودكم يضاعف بهجتنا»",
        sampleVerseEn: "Grab your party hat for games, magic tricks, and sweet treats!",
        sampleHostsAr: "عائلة راكان ترحب بكل الأصدقاء",
        sampleHostsEn: "Rakan & Family",
        sampleVenueAr: "حديقة المرح — حي حطين",
        sampleVenueEn: "Hittin Kids Garden Club",
        sampleDateStr: "الخميس · ٤:٣٠ عصراً",
        videoEffectLabelAr: "قصاصات مبهجة وموسيقى مرحة",
        videoEffectLabelEn: "Party Confetti Video",
        accentColor: "#FBBF24",
        secondaryColor: "#1B2432",
        backgroundColor: "#0B111A",
      },
    ],
  },
];

export function resolveOccasionWorld(slugOrType?: string | null): OccasionWorldDefinition {
  if (!slugOrType) return OCCASION_WORLDS[0]!;
  const norm = slugOrType.trim().toLowerCase();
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
  if (norm.includes("kid") || norm.includes("child") || norm.includes("newborn") || norm.includes("طفل") || norm.includes("اولاد") || norm.includes("أولاد") || norm.includes("مولود")) {
    return OCCASION_WORLDS.find((w) => w.slug === "kids")!;
  }
  return OCCASION_WORLDS[0]!;
}
