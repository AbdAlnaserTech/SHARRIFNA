"use client";

import React, { useState, useEffect, useMemo, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { DEFAULT_PLANS, resolveWeddingTheme, GALLERY_WEDDING_THEMES, resolveOccasionWorld } from "@sharrifna/shared";
import { RoyalPhoneEnvelopeShowcase } from "@/components/invitation/RoyalPhoneEnvelopeShowcase";
import {
  CheckCircle2,
  Smartphone,
  Tablet,
  ArrowRight,
  ArrowLeft,
  X,
  Film,
} from "lucide-react";
import { ScratchDateReveal } from "@/components/invitation/ScratchDateReveal";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";

// Curated Template Catalog Metadata
const TEMPLATE_CATALOG: Record<
  string,
  {
    id: string;
    slug: string;
    titleAr: string;
    titleEn: string;
    category: "WEDDING" | "CELEBRATION" | "GRADUATION" | "NEWBORN" | "CORPORATE" | "PRIVATE";
    categoryTitleAr: string;
    categoryTitleEn: string;
    badgeAr: string;
    badgeEn: string;
    taglineAr: string;
    taglineEn: string;
    poemAr: string;
    poemEn: string;
    descAr: string;
    descEn: string;
    groomNameAr: string;
    brideNameAr: string;
    groomNameEn: string;
    brideNameEn: string;
    hostsAr: string;
    hostsEn: string;
    venueAr: string;
    venueEn: string;
    cityAr: string;
    cityEn: string;
    eventDate: string;
    hijriDateAr: string;
    openerType: "ROYAL_ENVELOPE" | "PALACE_DOORS" | "SILK_RIBBON";
    themeColor: string;
    accentColor: string;
    secondaryColor: string;
    bgImage?: string;
    coverPreviewImg?: string;
    openedPreviewImg?: string;
    suitePreviewImg?: string;
    isFullySupported: boolean;
  }
> = {
  "silk-ribbon": {
    id: "tpl-silk",
    slug: "silk-ribbon",
    titleAr: "شريط الحرير",
    titleEn: "Royal Silk Ribbon",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • شريط حريري عاجي",
    categoryTitleEn: "Sealed with Love • Royal Silk Ribbon",
    badgeAr: "الأكثر طلباً للأعراس",
    badgeEn: "Signature Luxury",
    taglineAr: "ظرف أبيض فاخر مع شريط حريري عاجي وختم شمعي عاجي ينحل بلمسة ناعمة",
    taglineEn: "Ivory card enveloped with a satin silk ribbon bow and wax seal opening smoothly",
    poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
    poemEn: "Honored by your distinguished presence as our joy becomes complete.",
    descAr:
      "تصميم ملكي فائق النعومة: شريط حريري عاجي يحيط بظرف منقوش بنعومة، ينحل بلمسة تفاعلية متزامنة مع نغمات صوتية وجسيمات ذهبية، كاشفاً عن بهو القصر والثريات الكريستالية وتفاصيل الزفاف.",
    descEn:
      "Supreme royal elegance: ivory card wrapped with a satin silk ribbon and custom wax seal, opening with audio chimes and gold stardust to reveal crystal chandeliers and wedding details.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "عائلة آل خالد وعائلة آل منصور الكرام",
    hostsEn: "The Al-Khalid & Al-Mansour Families",
    venueAr: "قاعة الخزامى الكبرى — فندق الريتز كارلتون",
    venueEn: "Al-Khozama Grand Ballroom — The Ritz-Carlton",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-29T19:30:00",
    hijriDateAr: "السبت، 29 مايو 2027 م",
    openerType: "SILK_RIBBON",
    themeColor: "#D8AE7F",
    accentColor: "#F4E8DB",
    secondaryColor: "#111827",
    bgImage: "/branding/wedding_templates/theme_art_silk_ribbon.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_silk.svg",
    isFullySupported: true,
  },
  "bustan-floral": {
    id: "tpl-bustan",
    slug: "bustan-floral",
    titleAr: "بستان",
    titleEn: "Bustan Botanical Arch",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • نقش الورود",
    categoryTitleEn: "Sealed with Love • Botanical Florals",
    badgeAr: "طبيعة وزهور",
    badgeEn: "Botanical Florals",
    taglineAr: "غلاف عاجي مزخرف بنقوش الأزهار البارزة مع ختم شمعي قرمزي بوردة جورية",
    taglineEn: "Textured ivory envelope with embossed roses and a crimson rose wax seal",
    poemAr: "«فرحتنا تكتمل بلقياكم، شرفونا بحضوركم في بستان الفرح والبهجة»",
    poemEn: "Our celebration blossoms in your presence in our botanical garden.",
    descAr:
      "تصميم بستاني شاعري مستوحى من حدائق القصور الأوروبية: ورود جورية محفورة على الورق الفاخر مع ختم شمعي قرمزي عميق، تفتح على ممشى حجري بين أقواس الورد الأبيض والزهري.",
    descEn:
      "Romantic botanical invitation featuring embossed roses, a crimson wax crest, and an illustrated garden archway with white and pink roses.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "عائلة آل خالد وعائلة آل منصور الكرام",
    hostsEn: "The Al-Khalid & Al-Mansour Families",
    venueAr: "منتجع وفيلات بستان الياسمين",
    venueEn: "Bustan Al-Yasmin Resort & Villas",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-05-08T20:00:00",
    hijriDateAr: "السبت، 2 ذو الحجة 1448 هـ",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#065F46",
    accentColor: "#851E2E",
    secondaryColor: "#0B0B0F",
    bgImage: "/branding/wedding_templates/theme_art_bustan.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_bustan.svg",
    isFullySupported: true,
  },
  "ward-rose": {
    id: "tpl-ward",
    slug: "ward-rose",
    titleAr: "ورد",
    titleEn: "Ward & Rose Garden",
    category: "WEDDING",
    categoryTitleAr: "تصاميم إسلامية • تلال وورود",
    categoryTitleEn: "Islamic Heritage • Rose Hills",
    badgeAr: "رومانسي فاخر",
    badgeEn: "Rose Sunset",
    taglineAr: "ظرف وردي بودري ناعم مع خيط ذهبي وختم زهرة ذهبية دقيقة",
    taglineEn: "Dusty rose envelope fastened with fine golden cord and blossom seal",
    poemAr: "«بارك الله لهما وجمع بينهما في خير، مرحباً بكم في ليلة الورد والمسرات»",
    poemEn: "May blessings grace this union, welcome to a night of fragrant blossoms.",
    descAr:
      "طابع دافئ وهادئ يجمع بين ألوان الغروب الذهبية وبساتين الورد الطبيعية، مع نافورة رخامية كلاسيكية وأبيات شعرية مذهبة.",
    descEn:
      "Warm sunset aesthetic blending oriental arches with romantic Tuscan garden terraces, marble fountain, and golden calligraphy.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "أسرتا العروسين الكريمتان",
    hostsEn: "The Bride & Groom Families",
    venueAr: "قصر فيلا ماري للمناسبات الخاصة",
    venueEn: "Villa Mare Grand Estate",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-16T19:30:00",
    hijriDateAr: "الأحد، 10 ذو الحجة 1448 هـ",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#BE185D",
    accentColor: "#FBCFE8",
    secondaryColor: "#181926",
    bgImage: "/branding/wedding_templates/theme_art_ward.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_ward.svg",
    isFullySupported: true,
  },
  "velvet-atelier": {
    id: "tpl-velvet",
    slug: "velvet-atelier",
    titleAr: "مخمل أتليه",
    titleEn: "Velvet Atelier & Polaroid",
    category: "WEDDING",
    categoryTitleAr: "عوالم مرسومة • جيب المخمل",
    categoryTitleEn: "Painted Worlds • Velvet Pocket",
    badgeAr: "صورة بولارويد",
    badgeEn: "Velvet Polaroid",
    taglineAr: "جيب مخملي عنابي ملكي مع بطاقة بولارويد لصورة العروسين ومشبك مذهب",
    taglineEn: "Burgundy velvet pocket with couple polaroid photo tuck and gold clasp",
    poemAr: "«حكايتنا بدأت وحضوركم يزين فصولها، شرفونا في ليلة لا تُنسى»",
    poemEn: "Our story begins, honored by your presence on an unforgettable night.",
    descAr:
      "فخامة المخمل العنابي الملكي مع إمكانية وضع صورة شخصية للعروسين في جيب بولارويد أنيق ينزلق عند الفتح، مع قبة مضيئة بالشموع.",
    descEn:
      "Opulent burgundy velvet pocket featuring a sliding polaroid card for couple photos, opening to an enchanted fairy-lit gazebo.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "عائلة آل فهد وعائلة آل منصور",
    hostsEn: "The Al-Fahad & Al-Mansour Families",
    venueAr: "قاعة نيشان للاحتفالات الخاصة",
    venueEn: "Nishan Luxury Banquet Hall",
    cityAr: "الخبر، المملكة العربية السعودية",
    cityEn: "Al Khobar, Saudi Arabia",
    eventDate: "2027-06-18T20:00:00",
    hijriDateAr: "الجمعة، 18 يونيو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#851E2E",
    accentColor: "#D8AE7F",
    secondaryColor: "#171825",
    bgImage: "/branding/wedding_templates/theme_art_velvet.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_velvet.svg",
    isFullySupported: true,
  },
  "liwan-olive": {
    id: "tpl-liwan",
    slug: "liwan-olive",
    titleAr: "ليوان",
    titleEn: "Liwan Tuscan Olive",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • طابع زيتوني ريفي",
    categoryTitleEn: "Sealed with Love • Tuscan Olive",
    badgeAr: "زيتوني هادئ",
    badgeEn: "Tuscan Olive",
    taglineAr: "ظرف أخضر حكيم منقوش بنقش الفاونيا مع ختم شمعي عنابي عميق",
    taglineEn: "Sage green peony embossed envelope with deep wine wax seal",
    poemAr: "«بقلوب تغمرها البهجة والسرور نتشرف بدعوتكم لمشاركتنا فرحة الزفاف»",
    poemEn: "With joyful hearts we invite you to share the blessing of our wedding.",
    descAr:
      "هدوء الطبيعة وجمال الريف الإيطالي والتوسكاني: درجات الأخضر الزيتوني والباستيل مع فيلا حجرية وباحات محاطة بأشجار السرو والزيتون.",
    descEn:
      "Tranquil Tuscan villa aesthetic: sage green textured paper, deep wine wax seal, and stone villa courtyards with cypress trees.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "أسرتا العروسين الكريمتان",
    hostsEn: "The Bride & Groom Families",
    venueAr: "قصر الليوان للمناسبات الخاصة",
    venueEn: "Al-Liwan Royal Estate",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-04-16T19:30:00",
    hijriDateAr: "الجمعة، 16 أبريل 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#166534",
    accentColor: "#991B1B",
    secondaryColor: "#0F172A",
    bgImage: "/branding/wedding_templates/theme_art_liwan.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_liwan.svg",
    isFullySupported: true,
  },
  "lilac-lavender": {
    id: "tpl-lilac",
    slug: "lilac-lavender",
    titleAr: "ليلك",
    titleEn: "Lilac Lavender Fields",
    category: "WEDDING",
    categoryTitleAr: "عوالم مرسومة • حقول الخزامى",
    categoryTitleEn: "Painted Worlds • Lavender Fields",
    badgeAr: "طابع بروفنسال",
    badgeEn: "Lavender Provence",
    taglineAr: "نوافذ ريفية بروفنسالية بلون اللافندر مع باقة زهور مربوطة تنفتح للخارج",
    taglineEn: "Rustic French lilac shutters tied with fresh lavender sprigs opening outward",
    poemAr: "«عطر الفرح يفوح بحضوركم، ونسائم اللافندر ترحب بكم في ليلتنا الغالية»",
    poemEn: "Fragrant lavender breezes welcome you to our unforgettable night of joy.",
    descAr:
      "شرفات خشبية ريفية تنفتح سينمائياً كاشفة عن ممشى حجري بين حقول اللافندر البنفسجية وفيلا بروفنسالية رومانسية تحت سماء وردية.",
    descEn:
      "Wooden French shutters that swing open to reveal a picturesque lavender walkway and stone villa beneath a pastel sunset sky.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "عائلة آل خالد وعائلة آل منصور الكرام",
    hostsEn: "The Al-Khalid & Al-Mansour Families",
    venueAr: "قاعة الخزامى للاحتفالات",
    venueEn: "Lavender Royal Hall",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-28T20:00:00",
    hijriDateAr: "الجمعة، 22 ذو الحجة 1448 هـ",
    openerType: "PALACE_DOORS",
    themeColor: "#7E22CE",
    accentColor: "#D8B4FE",
    secondaryColor: "#1E1B4B",
    bgImage: "/branding/wedding_templates/theme_art_lilac.svg",
    isFullySupported: true,
  },
  "emerald-ekran": {
    id: "tpl-ekran",
    slug: "emerald-ekran",
    titleAr: "إكران",
    titleEn: "Emerald Ekran Garden",
    category: "WEDDING",
    categoryTitleAr: "عوالم مرسومة • مخمل زمردي",
    categoryTitleEn: "Painted Worlds • Emerald Garden",
    badgeAr: "سهرة الحديقة",
    badgeEn: "Emerald Gazebo",
    taglineAr: "علبة مخملية زمردية مع قفل أفقي مذهب وزهرة جاردينيا بيضاء",
    taglineEn: "Deep emerald velvet box with horizontal gold clasp and white gardenia",
    poemAr: "«في ليلة تزهو بوجودكم ويزينها حضوركم الغالي، يسعدنا لقاؤكم»",
    poemEn: "In a night made radiant by your presence, we rejoice in your company.",
    descAr:
      "صندوق المجوهرات المخملي بلون الزمرد الملكي ينفتح ليكشف عن عروسين تحت قبة حديقة مزدانة بالأزهار والإضاءات الليلية المبهرة.",
    descEn:
      "Royal emerald jewel case opening to reveal a glowing garden pergola with the bride and groom under fairy lights.",
    groomNameAr: "عمر بن خالد",
    brideNameAr: "ليلى بنت منصور",
    groomNameEn: "Omar bin Khalid",
    brideNameEn: "Layla bint Mansour",
    hostsAr: "عائلة آل فهد وعائلة آل منصور",
    hostsEn: "The Al-Fahad & Al-Mansour Families",
    venueAr: "قصر الثريا للمناسبات الكبرى",
    venueEn: "Al-Thuraya Grand Royal Palace",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-03-19T20:30:00",
    hijriDateAr: "الجمعة، 19 مارس 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#065F46",
    accentColor: "#D8AE7F",
    secondaryColor: "#022C22",
    bgImage: "/branding/wedding_templates/theme_art_ekran.svg",
    isFullySupported: true,
  },
  "signature-elegance": {
    id: "tpl-1",
    slug: "signature-elegance",
    titleAr: "ليوان الأنس الفاخر — زفاف ملكي",
    titleEn: "Layali Al-Uns Royal Luxury Wedding",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • أختام ملكية",
    categoryTitleEn: "Sealed with Love • Royal Wax Seal",
    badgeAr: "الأكثر تميزاً وطلباً",
    badgeEn: "Signature Luxury",
    taglineAr: "الظرف الملكي المغلق مع ختم شمعي ثلاثي الأبعاد ينفتح بلمسة تفاعلية",
    taglineEn: "Royal sealed envelope with 3D wax seal that breaks open with interactive touch",
    poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
    poemEn: "Honored by your distinguished presence as our joy becomes complete.",
    descAr:
      "تصميم مستوحى من فخامة القصور الملكية: ظرف فاخر بختم شمعي أحمر مذهب ينكسر تفاعلياً ليكشف عن بطاقة الزفاف المزخرفة بنقوش هندسية دقيقة، مع أبيات الترحيب وعداد تنازلي حي وتأكيد حضور ذكي وإصدار فوري لتصريح الدخول الرقمي.",
    descEn:
      "Inspired by royal palaces: an opulent envelope sealed with custom gold-dusted wax, revealing a masterfully crafted wedding invitation with live countdown, map coordinates, and instant QR gate passes.",
    groomNameAr: "عبد الله بن فهد",
    brideNameAr: "نورة بنت عبد العزيز",
    groomNameEn: "Abdullah bin Fahad",
    brideNameEn: "Noura bint Abdulaziz",
    hostsAr: "عائلة آل فهد وعائلة آل عبدالعزيز الكرام",
    hostsEn: "The Al-Fahad & Al-Abdulaziz Families",
    venueAr: "قاعة الخزامى الكبرى — فندق الريتز كارلتون",
    venueEn: "Al-Khozama Grand Ballroom — The Ritz-Carlton",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-21T19:30:00",
    hijriDateAr: "الجمعة، 21 مايو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#BC9368",
    accentColor: "#D5B490",
    secondaryColor: "#252322",
    suitePreviewImg: "/branding/wedding_templates/template_1_envelope_suite.png",
    bgImage: "/branding/wedding_templates/theme_art_silk_ribbon.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_silk.svg",
    isFullySupported: true,
  },
  "palace-gates": {
    id: "tpl-2",
    slug: "palace-gates",
    titleAr: "محراب القصر الملكي — بوابات أندلسية",
    titleEn: "Mihrab Palace Royal Wedding Gates",
    category: "WEDDING",
    categoryTitleAr: "قصور وتراث إسلامي",
    categoryTitleEn: "Islamic Palaces & Heritage Gates",
    badgeAr: "طابع تراثي مهيب",
    badgeEn: "Palatial Heritage",
    taglineAr: "بوابات قصر ذهبية مطروقة تنفتح بحركة سينمائية ثلاثية الأبعاد",
    taglineEn: "Gilded ornamental palace gates swinging open with cinematic 3D motion",
    poemAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير ومسرة»",
    poemEn: "May Allah bless their sacred union with everlasting joy and prosperity.",
    descAr:
      "تحفة بصرية تستحضر مهابة القصور العربية: بوابات قصر ذهبية ذات نقوش إسلامية وزخارف هندسية بديعة تنفتح لتكشف عن بهو القصر ونافورة المياه الرخامية، مع خطوط عربية فاخرة وجدول منظم لمراسم الزفة والاحتفال.",
    descEn:
      "A palatial masterpiece: massive handcrafted golden gates with arabesque carvings swinging open to reveal the wedding courtyard fountain and grand ballroom itinerary.",
    groomNameAr: "سلطان بن عبد الرحمن",
    brideNameAr: "ريم بنت عبد الله",
    groomNameEn: "Sultan bin Abdulrahman",
    brideNameEn: "Reem bint Abdullah",
    hostsAr: "أسرتا العروسين الكريمتان",
    hostsEn: "The Bride & Groom Families",
    venueAr: "قصر الثريا للمناسبات الكبرى",
    venueEn: "Al-Thuraya Grand Royal Palace",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-07-09T20:00:00",
    hijriDateAr: "الجمعة، 9 يوليو 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#E5C396",
    accentColor: "#C28D4E",
    secondaryColor: "#181926",
    suitePreviewImg: "/branding/wedding_templates/template_2_gate_suite.png",
    bgImage: "/branding/wedding_templates/theme_art_mihrab.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_doors.svg",
    isFullySupported: true,
  },
  "classic-luxe": {
    id: "tpl-3",
    slug: "classic-luxe",
    titleAr: "الكلاسيك الهادئ وشريط الحرير",
    titleEn: "Calm Classic Luxe & Silk Ribbon",
    category: "WEDDING",
    categoryTitleAr: "كلاسيك وشريط حريري",
    categoryTitleEn: "Classic Monogram & Silk",
    badgeAr: "مينيمال راقٍ",
    badgeEn: "Minimalist Luxe",
    taglineAr: "تصميم أنيق هادئ مع شريط حريري ذهبي ينحل بسلاسة",
    taglineEn: "Understated luxury featuring a golden silk ribbon that unfurls smoothly",
    poemAr: "«فرحتنا تكتمل بلقياكم، شرفونا بحضوركم الغالي»",
    poemEn: "Our celebration is elevated by your esteemed presence.",
    descAr:
      "تصميم مينيمالي هادئ يركز على نقاء الخطوط والتايبوجرافي الملكي، شريط حريري ذهبي ينحل بلمسة ناعمة كاشفاً عن تفاصيل الأمسية بمحاذاة خلفيات عاجية متدرجة وتذهيب رقمي متقن.",
    descEn:
      "Clean, modern minimalism focused on exquisite Arabic calligraphy, soft ivory backgrounds, and delicate gold typography with an animated ribbon reveal.",
    groomNameAr: "فيصل بن خالد",
    brideNameAr: "دلال بنت منصور",
    groomNameEn: "Faisal bin Khalid",
    brideNameEn: "Dalal bint Mansour",
    hostsAr: "عائلة آل خالد وعائلة آل منصور",
    hostsEn: "The Al-Khalid & Al-Mansour Families",
    venueAr: "قاعة نيشان للاحتفالات الخاصة",
    venueEn: "Nishan Luxury Banquet Hall",
    cityAr: "الخبر، المملكة العربية السعودية",
    cityEn: "Al Khobar, Saudi Arabia",
    eventDate: "2027-04-23T19:00:00",
    hijriDateAr: "الجمعة، 23 أبريل 2027 م",
    openerType: "SILK_RIBBON",
    themeColor: "#D8AE7F",
    accentColor: "#F4E8DB",
    secondaryColor: "#141520",
    suitePreviewImg: "/branding/wedding_templates/template_3_classic_suite.png",
    isFullySupported: true,
  },
  "celebration-joy": {
    id: "tpl-celebration",
    slug: "celebration-joy",
    titleAr: "إكليل الفرح والبهجة — احتفالات ومناسبات خاصة",
    titleEn: "Celebration Joy & Family Banquets",
    category: "CELEBRATION",
    categoryTitleAr: "عوالم مرسومة واحتفالات",
    categoryTitleEn: "Vibrant Celebrations & Galas",
    badgeAr: "احتفالات مميزة",
    badgeEn: "Joyous Milestone",
    taglineAr: "طابع بهيج مفعم بالحياة والإضاءات الساطعة للمناسبات العائلية",
    taglineEn: "Vibrant design filled with celebratory spotlights and joyful graphics",
    poemAr: "«أهلاً بكم في ليلة الفرح والمسرات، تزدان بكم محافلنا وتكتمل أوقاتنا»",
    poemEn: "Welcome to a night of joy and celebration, honored by your presence.",
    descAr:
      "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية واللقاءات الخاصة، مجهز ببطاقات دخول رقمية وجدول للفعاليات ورسائل تهنئة تفاعلية.",
    descEn:
      "Vibrant and celebratory design for family anniversaries, milestones, and private parties with digital passes.",
    groomNameAr: "عائلة آل فهد",
    brideNameAr: "ضيوف الحفل الكرام",
    groomNameEn: "The Al-Fahad Family",
    brideNameEn: "Distinguished Guests",
    hostsAr: "مجلس العائلة الكريمة",
    hostsEn: "The Honorable Family Council",
    venueAr: "منتجع الواحة للاحتفالات الخاصة",
    venueEn: "Al-Waha Private Celebrations Resort",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-02-26T19:00:00",
    hijriDateAr: "الجمعة، 26 فبراير 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#F3C77D",
    accentColor: "#6366F1",
    secondaryColor: "#171825",
    suitePreviewImg: "/branding/wedding_templates/template_4_celebration_suite.png",
    isFullySupported: true,
  },
  "graduation-honors": {
    id: "tpl-graduation",
    slug: "graduation-honors",
    titleAr: "تتويج الإنجاز والتميز — حفل تخرج ومرتبة شرف",
    titleEn: "Graduation Honors & Academic Excellence",
    category: "GRADUATION",
    categoryTitleAr: "التخرج والتميز الأكاديمي",
    categoryTitleEn: "Academic Honors & Commencements",
    badgeAr: "حفل تخرج رسمي",
    badgeEn: "Academic Honor",
    taglineAr: "قبعة تخرج ذهبية تتطاير مع شرائط الاحتفال وتذكرة دخول رسمية",
    taglineEn: "Soaring academic caps and confetti with an official VIP commencement pass",
    poemAr: "«حصاد السنين وفرحة الإنجاز تكتمل بوجودكم معنا في يوم التتويج»",
    poemEn: "Years of dedication crowned with honor, celebrated in your presence.",
    descAr:
      "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير، مسارات دخول للضيوف، ومسح فوري عند البوابات.",
    descEn:
      "Prestigious academic commencement template with graduate honor roll, ceremony itinerary, and gate QR passes.",
    groomNameAr: "المهندس فيصل بن عبد العزيز",
    brideNameAr: "خريجو دفعة 2026",
    groomNameEn: "Eng. Faisal bin Abdulaziz",
    brideNameEn: "Class of 2026 Graduates",
    hostsAr: "عمادة الكلية ومجلس الخريجين",
    hostsEn: "Faculty Deanship & Alumni Council",
    venueAr: "مركز الملك فهد الثقافي للمؤتمرات",
    venueEn: "King Fahd Cultural Convention Center",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-06-04T18:00:00",
    hijriDateAr: "الجمعة، 4 يونيو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#D8AE7F",
    accentColor: "#3B82F6",
    secondaryColor: "#090A10",
    suitePreviewImg: "/branding/wedding_templates/template_5_graduation_suite.png",
    isFullySupported: true,
  },
};

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function TemplateDetailPage({ params }: TemplateDetailPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { locale, setLocale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  // Resolve curated theme dynamically first so every gallery slug renders accurate couple/art/cover
  const curatedTheme = useMemo(() => resolveWeddingTheme(slug), [slug]);

  const template = useMemo(() => {
    const legacy = TEMPLATE_CATALOG[slug] || TEMPLATE_CATALOG[curatedTheme.slug];
    if (legacy && legacy.slug === slug) return legacy;

    return {
      id: curatedTheme.slug,
      slug: curatedTheme.slug,
      titleAr: curatedTheme.nameAr,
      titleEn: curatedTheme.nameEn,
      category: (curatedTheme.category as "WEDDING") || "WEDDING",
      categoryTitleAr: curatedTheme.categoryLabelAr,
      categoryTitleEn: curatedTheme.categoryLabelEn,
      badgeAr: curatedTheme.badgeAr || "تصميم فاخر",
      badgeEn: curatedTheme.badgeEn || "Luxury Theme",
      taglineAr: curatedTheme.descAr,
      taglineEn: curatedTheme.descEn,
      poemAr: legacy?.poemAr || "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      poemEn: legacy?.poemEn || "Honored by your distinguished presence as our joy becomes complete.",
      descAr: curatedTheme.descAr,
      descEn: curatedTheme.descEn,
      groomNameAr: curatedTheme.sampleGroomAr,
      brideNameAr: curatedTheme.sampleBrideAr,
      groomNameEn: curatedTheme.sampleGroomEn,
      brideNameEn: curatedTheme.sampleBrideEn,
      hostsAr: curatedTheme.sampleHostsAr,
      hostsEn: curatedTheme.sampleHostsEn,
      venueAr: curatedTheme.sampleVenueAr,
      venueEn: curatedTheme.sampleVenueEn,
      cityAr: "المملكة العربية السعودية",
      cityEn: "Saudi Arabia",
      eventDate: legacy?.eventDate || "2027-05-29T20:00:00",
      hijriDateAr: legacy?.hijriDateAr || curatedTheme.sampleDateStr,
      openerType: (curatedTheme.openerVariant === "PALACE_DOORS"
        ? "PALACE_DOORS"
        : curatedTheme.openerVariant === "SILK_RIBBON"
        ? "SILK_RIBBON"
        : "ROYAL_ENVELOPE") as "ROYAL_ENVELOPE" | "PALACE_DOORS" | "SILK_RIBBON",
      themeColor: curatedTheme.palette.primary,
      accentColor: curatedTheme.palette.accent,
      secondaryColor: curatedTheme.palette.secondary,
      bgImage: curatedTheme.artSvg || legacy?.bgImage,
      coverPreviewImg: curatedTheme.coverSvg || legacy?.coverPreviewImg,
      openedPreviewImg: curatedTheme.artSvg || legacy?.openedPreviewImg,
      suitePreviewImg: legacy?.suitePreviewImg,
      isFullySupported: true,
    };
  }, [slug, curatedTheme]);

  const relatedThemes = useMemo(
    () => GALLERY_WEDDING_THEMES.filter((t) => t.slug !== template.slug).slice(0, 4),
    [template.slug]
  );

  const [selectedPlanCode, setSelectedPlanCode] = useState<"B2C_PRO" | "B2C_LUXURY">("B2C_PRO");
  const proPlan = useMemo(() => DEFAULT_PLANS.find((p) => p.code === "B2C_PRO"), []);
  const luxuryPlan = useMemo(() => DEFAULT_PLANS.find((p) => p.code === "B2C_LUXURY"), []);
  const proPriceSar = ((proPlan?.priceMinor ?? 44900) / 100).toFixed(2);
  const luxuryPriceSar = ((luxuryPlan?.priceMinor ?? 89900) / 100).toFixed(2);
  const selectedPriceSar = selectedPlanCode === "B2C_LUXURY" ? luxuryPriceSar : proPriceSar;

  // Interactive Viewport State: "mobile" (390px) or "tablet" (768px) & Simulator Mode
  const [viewportMode, setViewportMode] = useState<"mobile" | "tablet">("mobile");
  const [simulatorMode, setSimulatorMode] = useState<"device" | "video">("device");
  const templateWorld = useMemo(
    () => resolveOccasionWorld(template.category),
    [template.category]
  );

  // Interactive RSVP toast state
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  // "Use this template" action with state preservation (Wizard)
  const handleSelectTemplate = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("invailix_selected_template", template.slug);
        localStorage.setItem("invailix_selected_plan", selectedPlanCode);
      } catch {}
    }
    router.push(
      `/events/new?templateId=${encodeURIComponent(template.slug)}&eventType=${template.category}&plan=${selectedPlanCode}`
    );
  };

  // Purchase approved bundle containing template
  const handleCheckoutWithTemplate = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("invailix_selected_template", template.slug);
        localStorage.setItem("invailix_selected_plan", selectedPlanCode);
      } catch {}
    }
    router.push(`/checkout?templateId=${encodeURIComponent(template.slug)}&plan=${selectedPlanCode}`);
  };

  return (
    <div className="min-h-screen bg-[#0C0A0A] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 font-sans" dir={direction}>
      <Navigation />

      {/* Breadcrumb Navigation & Top Summary Bar */}
      <div className="w-full border-b border-[#5A5759]/25 bg-[#1B1B1B]/95 backdrop-blur-md sticky top-16 sm:top-18 lg:top-20 mt-16 sm:mt-18 lg:mt-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#D4D0CD]">
            <Link href="/templates" className="hover:text-[#BC9368] transition-colors flex items-center gap-1 font-medium">
              <BackArrowIcon className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "معرض القوالب" : "Templates"}</span>
            </Link>
            <span className="text-[#5A5759]">/</span>
            <span className="text-[#BC9368] font-semibold">{locale === "ar" ? template.categoryTitleAr : template.categoryTitleEn}</span>
            <span className="text-[#5A5759]">/</span>
            <span className="text-[#FFFFFF] font-bold truncate max-w-[200px] sm:max-w-none">
              {locale === "ar" ? template.titleAr : template.titleEn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[11px] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>{locale === "ar" ? "تصميم أصلي ومعتمد 100%" : "100% Authentic Design"}</span>
            </span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ======================================================== */}
          {/* COLUMN 1: INTERACTIVE MOBILE & TABLET SIMULATOR (7 COLS) */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 flex flex-col items-center space-y-5">
            {/* Viewport & Controls Bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#1B1B1B] border border-[#5A5759]/30 rounded-2xl p-2.5 shadow-lg">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "mobile"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "موبايل (390px)" : "Mobile"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("tablet")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "tablet"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "تابلت (768px)" : "Tablet"}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSimulatorMode(simulatorMode === "video" ? "device" : "video")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    simulatorMode === "video"
                      ? "bg-[#BC9368] text-[#0C0A0A] border-[#BC9368] shadow-[0_2px_12px_rgba(188,147,104,0.35)]"
                      : "bg-[#252322] text-[#D5B490] border-[#BC9368]/40 hover:border-[#BC9368] hover:text-[#FFFFFF]"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>
                    {simulatorMode === "video"
                      ? (locale === "ar" ? "عرض المحاكي التفاعلي" : "Back to Device")
                      : (locale === "ar" ? "فيديو القالب المتحرك" : "Animated Video Reel")}
                  </span>
                </button>
                <span className="text-[11px] text-[#5A5759] hidden sm:inline">
                  {simulatorMode === "video"
                    ? (locale === "ar" ? "استوديو الريلز المتحرك" : "Motion Video Reel Studio")
                    : (locale === "ar" ? "انقروا على الختم لفتح الدعوة" : "Click seal to open")}
                </span>
              </div>
            </div>

            {simulatorMode === "video" && (
              <div className="w-full max-w-[660px] rounded-3xl bg-[#1B1B1B] border border-[#BC9368]/35 p-4 sm:p-6 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#5A5759]/25">
                  <div>
                    <h3 className="text-sm font-bold text-[#FFFFFF]">
                      {locale === "ar" ? "استوديو توليد فيديو القالب بالذكاء الرسومي" : "Animated Template Video Studio"}
                    </h3>
                    <p className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar"
                        ? "شاهد بطاقة الدعوة وهي تتحول لفيديو قصصي متحرك بدقة عالية وقابل للتنزيل مباشرة"
                        : "Preview and download this invitation template as an animated storyboard video reel"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimulatorMode("device")}
                    className="px-3 py-1.5 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40 text-xs text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-colors cursor-pointer"
                  >
                    {locale === "ar" ? "العودة للمحاكي التفاعلي" : "Back to Simulator"}
                  </button>
                </div>
                <VideoReelGenerator
                  title={locale === "ar" ? `${template.groomNameAr} & ${template.brideNameAr}` : `${template.groomNameEn || template.groomNameAr} & ${template.brideNameEn || template.brideNameAr}`}
                  subtitle={locale === "ar" ? template.titleAr : template.titleEn}
                  verse={locale === "ar" ? template.poemAr : template.poemEn || template.poemAr}
                  venue={locale === "ar" ? template.venueAr : template.venueEn || template.venueAr}
                  dateStr={locale === "ar" ? (template.hijriDateAr || template.eventDate.split("T")[0]) : new Date(template.eventDate).toLocaleDateString("en-US", { dateStyle: "long" })}
                  hostsText={locale === "ar" ? template.hostsAr : template.hostsEn || template.hostsAr}
                  particleMood={templateWorld.particleMood}
                  accentColor={template.themeColor}
                  secondaryColor={template.accentColor || "#F4E8DB"}
                  backgroundColor={template.secondaryColor || "#0B0B0F"}
                  coverImageUrl={template.coverPreviewImg || template.bgImage || null}
                  locale={locale === "en" ? "en" : "ar"}
                />
              </div>
            )}

            {/* Mobile / Tablet Tactile Phone Envelope Experience (Zaffa Flow) */}
            <div
              className={`relative transition-all duration-500 ease-out justify-center w-full ${
                simulatorMode === "video" ? "hidden" : "flex"
              }`}
            >
              <RoyalPhoneEnvelopeShowcase
                slug={template.slug}
                titleAr={template.titleAr}
                titleEn={template.titleEn}
                coupleAr={`${template.groomNameAr} & ${template.brideNameAr}`}
                coupleEn={`${template.groomNameEn || template.groomNameAr} & ${template.brideNameEn || template.brideNameAr}`}
                hostsAr={template.hostsAr}
                hostsEn={template.hostsEn || template.hostsAr}
                poemAr={template.poemAr}
                poemEn={template.poemEn || template.poemAr}
                venueAr={template.venueAr}
                venueEn={template.venueEn || template.venueAr}
                cityAr={template.cityAr || "المملكة العربية السعودية"}
                cityEn={template.cityEn || "Saudi Arabia"}
                eventDate={template.eventDate}
                hijriDateAr={template.hijriDateAr}
                dateStrAr={template.hijriDateAr || curatedTheme.sampleDateStr}
                dateStrEn={new Date(template.eventDate).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                openerVariant={curatedTheme.openerVariant}
                accentColor={template.themeColor || "#BC9368"}
                secondaryColor={template.secondaryColor || "#252322"}
                artImageUrl={template.bgImage || curatedTheme.artSvg}
                coverImageUrl={template.coverPreviewImg || curatedTheme.coverSvg}
                defaultPaperMode="ivory"
                locale={locale === "en" ? "en" : "ar"}
                viewportMode={viewportMode}
                onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                onRsvpConfirm={() => {
                  setRsvpToast(
                    locale === "ar"
                      ? "تمت محاكاة تأكيد الحضور وإصدار تصريح الدخول بنجاح!"
                      : "Simulated RSVP confirmation!"
                  );
                }}
              />
            </div>

            {/* Simulated RSVP Toast */}
            {rsvpToast && (
              <div className="w-full max-w-md p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-xs text-emerald-200 flex items-center justify-between shadow-xl animate-fadeIn">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{rsvpToast}</span>
                </div>
                <button onClick={() => setRsvpToast(null)} className="text-emerald-400 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* COLUMN 2: TEMPLATE DETAILS, PRICING & ACTIONS (5 COLS)   */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 space-y-6 text-[#FFFFFF]">
            
            {/* Title & Official INVAILIX Package Panel */}
            <div className="p-6 rounded-3xl bg-[#252322] border border-[#BC9368]/35 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#D5B490]">
                  {locale === "ar" ? template.categoryTitleAr : template.categoryTitleEn}
                </span>
                <span className="text-xs text-[#D4D0CD]/70 font-mono">ID: {template.slug}</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? template.titleAr : template.titleEn}
                </h1>
                <p className="text-sm text-[#D4D0CD] mt-2 leading-relaxed">
                  {locale === "ar" ? template.descAr : template.descEn}
                </p>
              </div>

              {/* Approved Bundle Inclusion Banner */}
              <div className="bg-[#1B1B1B] border border-[#BC9368]/35 rounded-2xl p-4 text-xs text-[#D4D0CD] leading-relaxed">
                <strong className="block text-[#D5B490] font-bold text-sm mb-1">
                  {locale === "ar"
                    ? "✓ دفعة واحدة لكل مناسبة تفتح جميع القوالب الملكية الثمانية"
                    : "✓ One payment per event unlocks all 8 luxury themes"}
                </strong>
                {locale === "ar"
                  ? "اختاروا الباقة المعتمدة بالريال السعودي، خصّصوا الأسماء والصور في استوديو إنفايليكس، وتابعوا الردود وتفويج الضيوف في مكان واحد."
                  : "Pick an approved SAR plan, customize names and portraits inside INVAILIX Studio, and manage RSVPs and seating in one hub."}
              </div>

              {/* Official Approved Pricing Selector Cards (B2C_PRO vs B2C_LUXURY) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Plan 1: B2C Pro (449 SAR) */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanCode("B2C_PRO")}
                  className={`relative p-4 rounded-2xl text-start transition-all cursor-pointer ${
                    selectedPlanCode === "B2C_PRO"
                      ? "border-2 border-[#BC9368] bg-[#1B1B1B] shadow-md ring-1 ring-[#BC9368]/30"
                      : "border border-[#5A5759]/40 bg-[#1B1B1B]/60 hover:border-[#BC9368]/60"
                  }`}
                >
                  <div className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[10px] font-extrabold">
                    {locale === "ar" ? "الموصى بها" : "Recommended"}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selectedPlanCode === "B2C_PRO" ? "border-[#BC9368]" : "border-[#5A5759]"
                      }`}
                    >
                      {selectedPlanCode === "B2C_PRO" && (
                        <div className="w-2 h-2 rounded-full bg-[#BC9368]" />
                      )}
                    </div>
                    <span className="font-bold text-sm text-[#FFFFFF]">
                      {locale === "ar" ? "باقة إنفايليكس برو" : "INVAILIX Pro"}
                    </span>
                  </div>
                  <div className="text-sm text-[#D4D0CD]">
                    <span className="text-lg font-black text-[#FFFFFF]">
                      {proPriceSar} {locale === "ar" ? "ر.س" : "SAR"}
                    </span>
                    <span className="text-[10px] text-[#BC9368] font-bold ms-1.5">
                      {locale === "ar" ? "شاملة 15% الضريبة" : "VAT incl."}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D4D0CD]/85 mt-2 leading-relaxed">
                    {locale === "ar"
                      ? "تفتح جميع القوالب الفاخرة الثمانية، حتى 400 ضيف، دعوات واتساب، وتنسيق الجلوس."
                      : "Unlocks all 8 luxury themes, up to 400 guests, WhatsApp invites & smart seating."}
                  </p>
                </button>

                {/* Plan 2: B2C Luxury (899 SAR) */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanCode("B2C_LUXURY")}
                  className={`relative p-4 rounded-2xl text-start transition-all cursor-pointer ${
                    selectedPlanCode === "B2C_LUXURY"
                      ? "border-2 border-[#BC9368] bg-[#1B1B1B] shadow-md ring-1 ring-[#BC9368]/30"
                      : "border border-[#5A5759]/40 bg-[#1B1B1B]/60 hover:border-[#BC9368]/60"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selectedPlanCode === "B2C_LUXURY" ? "border-[#BC9368]" : "border-[#5A5759]"
                      }`}
                    >
                      {selectedPlanCode === "B2C_LUXURY" && (
                        <div className="w-2 h-2 rounded-full bg-[#BC9368]" />
                      )}
                    </div>
                    <span className="font-bold text-sm text-[#FFFFFF]">
                      {locale === "ar" ? "الباقة الملكية الفاخرة" : "Royal Luxury"}
                    </span>
                  </div>
                  <div className="text-sm text-[#D4D0CD]">
                    <span className="text-lg font-black text-[#FFFFFF]">
                      {luxuryPriceSar} {locale === "ar" ? "ر.س" : "SAR"}
                    </span>
                    <span className="text-[10px] text-[#BC9368] font-bold ms-1.5">
                      {locale === "ar" ? "شاملة 15% الضريبة" : "VAT incl."}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D4D0CD]/85 mt-2 leading-relaxed">
                    {locale === "ar"
                      ? "حتى 1500 ضيف، نطاق مخصص، تخصيص هوية كامل ورصيد ذكاء اصطناعي موسّع."
                      : "Up to 1500 guests, custom domain, full branding & extended AI suite."}
                  </p>
                </button>
              </div>

              {/* Standalone Template Commercial Status Notice */}
              <div className="rounded-xl bg-[#0C0A0A] border border-amber-500/35 px-3.5 py-2.5 text-[11px] text-amber-200 leading-relaxed">
                {locale === "ar"
                  ? "الشراء الفردي لقالب مستقل بانتظار اعتماد التسعير التجاري الموحّد (PENDING_COMMERCIAL_APPROVAL) — يمكنكم التفعيل الآن مباشرة ضمن باقة برو المعتمدة."
                  : "Standalone template unit pricing is pending commercial approval; bundle activation via B2C Pro / Luxury unlocks this template immediately."}
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleCheckoutWithTemplate}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#BC9368] to-[#977351] hover:opacity-95 text-[#0C0A0A] font-extrabold text-sm sm:text-base shadow-lg shadow-[#BC9368]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>
                    {locale === "ar"
                      ? `متابعة شراء الباقة وتفعيل القالب · ${selectedPriceSar} ر.س`
                      : `Proceed to Checkout with Theme · ${selectedPriceSar} SAR`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSelectTemplate}
                  className="w-full py-3 rounded-xl border border-[#5A5759]/60 hover:border-[#BC9368] text-[#D4D0CD] hover:text-[#FFFFFF] font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 bg-[#1B1B1B]"
                >
                  <span>
                    {locale === "ar"
                      ? "استخدام القالب مباشرة في معالج المناسبة"
                      : "Use Theme Directly in Event Wizard"}
                  </span>
                </button>
              </div>

              {/* Trust Copy */}
              <div className="text-center text-xs text-[#D4D0CD]/80 space-y-1">
                <div>{locale === "ar" ? "دفعة واحدة لكل مناسبة · بدون اشتراك متكرر" : "One-time payment per event · No recurring subscription"}</div>
                <div className="font-bold text-[#D5B490]">
                  {locale === "ar"
                    ? "يتم التفعيل الفوري بعد إتمام الدفع التجريبي أو المعتمد مع حفظ اختيار التصميم."
                    : "Activates immediately on checkout with your chosen design preserved."}
                </div>
              </div>

              {/* Inclusions 2-Column Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <div className="p-3 rounded-xl border border-[#5A5759]/35 bg-[#1B1B1B] text-xs font-bold text-[#D4D0CD] flex items-center gap-2">
                  <span className="text-[#BC9368] font-black">✓</span>
                  <span>{locale === "ar" ? "جميع القوالب الملكية الثمانية مشمولة" : "All 8 curated luxury themes included"}</span>
                </div>
                <div className="p-3 rounded-xl border border-[#5A5759]/35 bg-[#1B1B1B] text-xs font-bold text-[#D4D0CD] flex items-center gap-2">
                  <span className="text-[#BC9368] font-black">✓</span>
                  <span>{locale === "ar" ? "رابط ضيف مشفّر وفريد لكل مدعو" : "Unique secure invite link per guest"}</span>
                </div>
                <div className="p-3 rounded-xl border border-[#5A5759]/35 bg-[#1B1B1B] text-xs font-bold text-[#D4D0CD] flex items-center gap-2">
                  <span className="text-[#BC9368] font-black">✓</span>
                  <span>{locale === "ar" ? "تخصيص النصوص والصور من الاستوديو" : "Full text, couple photo & layout studio"}</span>
                </div>
                <div className="p-3 rounded-xl border border-[#5A5759]/35 bg-[#1B1B1B] text-xs font-bold text-[#D4D0CD] flex items-center gap-2">
                  <span className="text-[#BC9368] font-black">✓</span>
                  <span>{locale === "ar" ? "تأكيد الحضور والجلوس والبوابات في مكان واحد" : "RSVP, seating & QR gates in one place"}</span>
                </div>
              </div>
            </div>

            {/* How It Works (3-Step Zaffa Clarity Guide) */}
            <div className="p-5 rounded-3xl bg-[#1B1B1B] border border-[#5A5759]/35 space-y-3">
              <h3 className="text-sm font-extrabold text-[#FFFFFF] font-arabic">
                {locale === "ar" ? "كيف تعمل دعوتك الرقمية في ٣ خطوات" : "How It Works in 3 Steps"}
              </h3>
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    step: "01",
                    titleAr: "اختاروا التصميم وصمّموه فوراً",
                    titleEn: "Pick & Preview Live Theme",
                    descAr: "افتحوا الظرف باللون العاجي أو الليلي أو حوّلوه لفيديو ريلز بالصوت.",
                    descEn: "Open the seal in Ivory or Night mode, or render a cinema video reel.",
                  },
                  {
                    step: "02",
                    titleAr: "خصّصوا الأسماء والتاريخ والموسيقى",
                    titleEn: "Personalize Names, Map & Music",
                    descAr: "أدخلوا تفاصيل القاعة، الخريطة، والعد التنازلي بالعربية أو الإنجليزية.",
                    descEn: "Customize couple names, Google Maps route & calendar in AR or EN.",
                  },
                  {
                    step: "03",
                    titleAr: "أرسلوا رابط الواتساب ورمز QR لكل ضيف",
                    titleEn: "Send WhatsApp Invites & QR Passes",
                    descAr: "يتلقى كل ضيف بطاقته الشخصية مع تصريح الدخول وتأكيد الحضور المباشر.",
                    descEn: "Every guest receives a personal URL, instant RSVP & smart gate pass.",
                  },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3 p-3 rounded-2xl bg-[#141211] border border-[#5A5759]/25">
                    <span className="w-7 h-7 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#D5B490] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {s.step}
                    </span>
                    <div>
                      <div className="font-bold text-[#FFFFFF]">{locale === "ar" ? s.titleAr : s.titleEn}</div>
                      <div className="text-[11px] text-[#D4D0CD]/80 mt-0.5">{locale === "ar" ? s.descAr : s.descEn}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Scratch Date VIP Widget Preview */}
            <ScratchDateReveal
              eventDate={template.eventDate}
              accentColor={template.themeColor}
              locale={locale === "en" ? "en" : "ar"}
            />

            {/* Related Themes Showcase ("قد يعجبك أيضاً") */}
            <div className="p-5 rounded-3xl bg-[#1B1B1B] border border-[#5A5759]/35 space-y-3" data-testid="related-themes-strip">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? "قد يعجبك أيضاً" : "You May Also Like"}
                </h3>
                <Link href="/templates" className="text-[11px] font-bold text-[#BC9368] hover:underline">
                  {locale === "ar" ? "عرض الكل ←" : "View All →"}
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {relatedThemes.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/templates/${rel.slug}`}
                    className="group rounded-2xl bg-[#141211] border border-[#5A5759]/35 hover:border-[#BC9368] p-2 text-center space-y-1.5 transition"
                  >
                    <div className="h-24 rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#D8C7AE]/50 relative">
                      {rel.coverSvg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rel.coverSvg}
                          alt={locale === "ar" ? rel.nameAr : rel.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="text-[11px] font-bold text-[#FFFFFF] group-hover:text-[#D5B490] truncate font-arabic">
                      {locale === "ar" ? rel.nameAr : rel.nameEn}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
