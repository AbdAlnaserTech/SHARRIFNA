"use client";

import React, { useState, useEffect, useMemo, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button, Badge } from "@sharrifna/ui";
import { DEFAULT_PLANS, resolveWeddingTheme } from "@sharrifna/shared";
import {
  Sparkles,
  Heart,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Share2,
  RotateCcw,
  Smartphone,
  Tablet,
  ArrowRight,
  ArrowLeft,
  Eye,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  X,
  Volume2,
  VolumeX,
  Check,
  Copy,
  QrCode,
  Film,
} from "lucide-react";
import { AddToCalendar } from "@/components/invitation/AddToCalendar";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ScrollRevealSection } from "@/components/invitation/ScrollRevealSection";
import { ScratchDateReveal } from "@/components/invitation/ScratchDateReveal";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import { resolveOccasionWorld } from "@sharrifna/shared";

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
    eventDate: "2026-10-17T19:30:00",
    hijriDateAr: "السبت، 6 ربيع الآخر 1448 هـ",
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
    eventDate: "2026-11-22T20:00:00",
    hijriDateAr: "الأحد، 13 جمادى الأولى 1448 هـ",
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
    eventDate: "2026-09-15T19:30:00",
    hijriDateAr: "الثلاثاء، 4 ربيع الأول 1448 هـ",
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
    eventDate: "2026-12-12T20:30:00",
    hijriDateAr: "السبت، 3 رجب 1448 هـ",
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
    eventDate: "2026-11-28T19:30:00",
    hijriDateAr: "السبت، 19 جمادى الأولى 1448 هـ",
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
    eventDate: "2026-12-15T20:00:00",
    hijriDateAr: "الخميس، 6 رجب 1448 هـ",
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
    eventDate: "2026-12-25T19:00:00",
    hijriDateAr: "الجمعة، 16 رجب 1448 هـ",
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
    eventDate: "2026-11-30T19:00:00",
    hijriDateAr: "الاثنين، 21 جمادى الأولى 1448 هـ",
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
    eventDate: "2026-12-05T18:00:00",
    hijriDateAr: "السبت، 26 جمادى الأولى 1448 هـ",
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
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  // Resolve template by slug or alias or fallback to signature-elegance
  const template = useMemo(() => {
    const resolvedAlias = resolveWeddingTheme(slug).slug;
    return (
      TEMPLATE_CATALOG[slug] ||
      TEMPLATE_CATALOG[resolvedAlias] ||
      TEMPLATE_CATALOG["signature-elegance"]
    )!;
  }, [slug]);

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

  // Opener State: Closed (Cover) vs Opening vs Opened (Inside Invitation)
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [waxBroken, setWaxBroken] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Guest RSVP Interactive Demo State
  const [rsvpStatus, setRsvpStatus] = useState<"PENDING" | "CONFIRMED" | "DECLINED">("PENDING");
  const [companionCount, setCompanionCount] = useState(1);
  const [showRsvpModal, setShowRsvpModal] = useState(false);
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  // Live Real-Time Countdown State
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const targetDate = new Date(template.eventDate).getTime();
    function tick() {
      const now = Date.now();
      const diff = targetDate - now;
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, minutes, seconds, isPast: false });
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [template.eventDate]);

  // Synthesized Luxury Celestial Chime (Web Audio API)
  const playLuxuryChime = () => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();

      const freqs = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);

        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.08 / (i + 1), ctx.currentTime + i * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.06 + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + i * 0.06);
        osc.stop(ctx.currentTime + i * 0.06 + 0.75);
      });
    } catch (e) {
      // Safe fallback
    }
  };

  const [sparkles, setSparkles] = useState<
    Array<{ id: number; destX: number; destY: number; size: number; color: string; duration: number }>
  >([]);

  const burstSparkles = () => {
    const colors = ["#D8AE7F", "#FDE68A", "#FFFFFF", "#F59E0B", "#F4E8DB"];
    const newSparkles = Array.from({ length: 32 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 35 + Math.random() * 110;
      return {
        id: Date.now() + i,
        destX: Math.cos(angle) * distance,
        destY: Math.sin(angle) * distance - (15 + Math.random() * 35),
        size: 3 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)] || "#D8AE7F",
        duration: 0.6 + Math.random() * 0.5,
      };
    });
    setSparkles(newSparkles);
    setTimeout(() => setSparkles([]), 1200);
  };

  // Trigger Interactive Opener
  const handleOpenInvitation = () => {
    if (isOpened || isOpening) return;
    playLuxuryChime();
    burstSparkles();
    setWaxBroken(true);
    setIsOpening(true);
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 950);
  };

  // Replay Animation
  const handleResetOpener = () => {
    setIsOpened(false);
    setIsOpening(false);
    setWaxBroken(false);
  };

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
      <div className="w-full border-b border-[#5A5759]/25 bg-[#1B1B1B]/95 backdrop-blur-md sticky top-16 sm:top-18 lg:top-20 mt-16 sm:mt-18 lg:mt-20 z-30">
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
                {simulatorMode === "device" && isOpened && (
                  <button
                    type="button"
                    onClick={handleResetOpener}
                    className="px-2.5 py-1 rounded-lg border border-[#BC9368]/40 text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{locale === "ar" ? "إعادة إغلاق الغلاف" : "Replay"}</span>
                  </button>
                )}
                <span className="text-[11px] text-[#5A5759] hidden sm:inline">
                  {simulatorMode === "video"
                    ? (locale === "ar" ? "استوديو الريلز المتحرك" : "Motion Video Reel Studio")
                    : isOpened
                    ? (locale === "ar" ? "الدعوة مفتوحة • اسحب للتمرير" : "Opened • Scroll down")
                    : (locale === "ar" ? "انقر على الختم لفتح الدعوة" : "Click seal to open")}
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

            {/* Mobile / Tablet Device Mockup Container */}
            <div
              className={`relative transition-all duration-500 ease-out justify-center w-full ${
                simulatorMode === "video" ? "hidden" : "flex"
              } ${
                viewportMode === "mobile" ? "max-w-[400px]" : "max-w-[720px]"
              }`}
            >
              {/* Device Physical Bezel Frame */}
              <div className="w-full bg-[#111218] border-[6px] border-[#2A2D3E] rounded-[48px] shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col relative ring-1 ring-[#BC9368]/20">
                
                {/* Device Speaker & Dynamic Island Top Header */}
                <div className="w-full bg-[#0B0B0F] pt-3 pb-2 px-6 flex items-center justify-between z-20 border-b border-[#232638]">
                  <span className="text-[11px] font-mono text-[#D4D0CD]/70">09:41</span>
                  {/* Dynamic Island */}
                  <div className="w-24 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 border border-white/5">
                    <div className="w-2 h-2 rounded-full bg-[#BC9368]/40" />
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-[#D4D0CD]/70 font-mono">
                    <span>5G</span>
                    <span className="w-3 h-2 bg-[#D4D0CD]/70 rounded-[1px] inline-block" />
                  </div>
                </div>

                {/* Device Screen Body */}
                <div className="relative w-full max-h-[700px] min-h-[640px] overflow-y-auto bg-[#0B0B0F] text-[#FFFFFF] select-none scrollbar-thin scrollbar-thumb-[#BC9368]/30">
                  
                  {/* ======================================================== */}
                  {/* STATE A: UNOPENED COVER (ROYAL ENVELOPE / PALACE DOORS)   */}
                  {/* ======================================================== */}
                  {!isOpened ? (
                    <div className="min-h-[640px] flex flex-col items-center justify-between p-6 relative overflow-hidden bg-gradient-to-b from-[#141520] via-[#0B0B0F] to-[#141520]">
                      {/* Ambient Golden Glow */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#BC9368]/15 rounded-full blur-3xl pointer-events-none" />

                      {/* Header Crest */}
                      <div className="text-center pt-4 z-10 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#BC9368]/10 border border-[#BC9368]/30 text-[#D5B490] text-[10px] font-bold">
                          <Sparkles className="w-3 h-3 text-[#BC9368]" />
                          <span>{locale === "ar" ? "دعوة زفاف ملكية مشفرة" : "Royal Tokenized Invitation"}</span>
                        </div>
                        <h4 className="text-xs text-[#D4D0CD]">
                          {locale === "ar" ? "دعوة خاصة ومميزة موجهة إلى:" : "Personalized Invitation for:"}
                        </h4>
                        <div className="text-base font-bold text-[#FFFFFF] font-arabic">
                          {locale === "ar" ? "سعادة الدكتور أحمد المنصور" : "H.E. Dr. Ahmed Al-Mansoor"}
                        </div>
                        <div className="text-[11px] font-semibold text-[#D5B490] font-arabic pt-0.5">
                          {locale === "ar" ? template.hostsAr : template.hostsEn}
                        </div>
                      </div>

                      {/* Central Animated Envelope / Wax Seal Card */}
                      <div className="my-auto relative flex flex-col items-center justify-center cursor-pointer group z-10" onClick={handleOpenInvitation}>
                        {template.coverPreviewImg ? (
                          <div className="w-[280px] sm:w-[310px] h-[390px] rounded-3xl overflow-hidden shadow-[0_22px_55px_rgba(0,0,0,0.75)] relative border-2 border-[#BC9368]/60 transition-all duration-500 group-hover:scale-[1.03]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={template.coverPreviewImg}
                              alt={template.titleAr}
                              className="w-full h-full object-cover"
                            />
                            {/* Subtle Shimmer Beam */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            {/* Animated Breathing Halo Ring */}
                            <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-amber-300/60 animate-ping pointer-events-none" />
                            {/* Tap Hint */}
                            <div className="absolute bottom-5 inset-x-0 mx-auto w-fit px-4 py-1.5 rounded-full bg-black/85 backdrop-blur-md border border-[#BC9368]/60 text-white font-bold text-[11px] shadow-lg flex items-center gap-1.5 animate-pulse">
                              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                              <span>{locale === "ar" ? "المسوا الختم لفتح الدعوة الملكية" : "Tap Seal to Open Royal Invitation"}</span>
                            </div>
                          </div>
                        ) : (
                          /* Fallback Realistic Envelope Body */
                          <div className="w-[280px] sm:w-[310px] h-[370px] rounded-3xl bg-gradient-to-b from-[#222436] to-[#151624] border-2 border-[#BC9368]/50 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-between p-5 overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]">
                            <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#2E3149] to-[#1C1E2E] [clip-path:polygon(0_0,100%_0,50%_100%)] border-b border-[#BC9368]/30 shadow-md" />
                            <div className="z-10 pt-2 flex flex-col items-center">
                              <span className="text-[10px] uppercase tracking-widest text-[#D5B490]/70 font-mono">INVAILIX LUXURY</span>
                            </div>
                            <div className="z-20 my-auto flex flex-col items-center">
                              <div className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-500 ${
                                waxBroken ? "scale-125 rotate-12 opacity-80" : "group-hover:scale-110 shadow-[0_0_35px_rgba(188,147,104,0.6)]"
                              }`}>
                                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#8A1C1C] via-[#630E0E] to-[#3B0707] border-2 border-[#D4AF37]/50 shadow-inner" />
                                <div className="absolute inset-1.5 rounded-full border border-[#D4AF37]/40 border-dashed" />
                                <div className="relative z-10 text-center">
                                  <span className="block text-lg font-bold font-serif text-[#F4E8DB] drop-shadow-md">ع & ن</span>
                                  <span className="block text-[8px] font-mono tracking-widest text-[#D5B490]">2026</span>
                                </div>
                              </div>
                              <span className="text-[11px] font-bold text-[#D5B490] mt-3 group-hover:text-white transition-colors flex items-center gap-1.5 animate-pulse">
                                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                                <span>{locale === "ar" ? "المس الختم لفتح الدعوة" : "Tap Seal to Open"}</span>
                              </span>
                            </div>
                            <div className="z-10 w-full pt-3 border-t border-[#BC9368]/20 flex items-center justify-between text-[11px] text-[#D4D0CD]">
                              <span>{locale === "ar" ? template.hostsAr : template.hostsEn}</span>
                              <span className="font-mono text-[#BC9368]">{countdown.days} {locale === "ar" ? "يوم متبقي" : "days left"}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom Quick Open Button */}
                      <div className="w-full text-center pb-2 z-10 space-y-2">
                        <Button
                          onClick={handleOpenInvitation}
                          disabled={isOpening}
                          className="w-full max-w-xs mx-auto bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-bold text-xs shadow-xl cursor-pointer"
                        >
                          {isOpening
                            ? (locale === "ar" ? "جاري كسر الختم وفتح الدعوة..." : "Breaking Seal & Opening...")
                            : (locale === "ar" ? "افتح الدعوة الملكية الآن" : "Open Royal Invitation")}
                          <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                        </Button>
                        <p className="text-[10px] text-[#D4D0CD]/60">
                          {locale === "ar" ? "تجربة تفاعلية متطابقة تماماً لما سيشاهده ضيوفك على هواتفهم" : "Exact guest-facing mobile experience"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* ======================================================== */
                    /* STATE B: OPENED INVITATION (FULL DETAILS, COUNTDOWN, MAP) */
                    /* ======================================================== */
                    <div className="p-5 sm:p-6 space-y-6 animate-fadeIn transition-opacity duration-700">
                      
                      {/* Top Scene Artwork Header */}
                      {template.bgImage && (
                        <div className="w-full h-44 rounded-2xl overflow-hidden shadow-lg border border-[#BC9368]/30 relative mb-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={template.bgImage}
                            alt={template.titleAr}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-black/10" />
                        </div>
                      )}

                      {/* Top Islamic Blessing */}
                      <ScrollRevealSection animation="fade-up" delayMs={50}>
                        <div className="text-center pt-2 space-y-2">
                          <p className="text-xs text-[#D5B490] font-arabic font-semibold">
                            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                          </p>
                          <div className="text-xs text-[#D4D0CD] font-arabic leading-relaxed italic px-2">
                            «وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً»
                          </div>
                          <div className="w-20 h-px bg-[#BC9368]/40 mx-auto mt-2" />
                        </div>
                      </ScrollRevealSection>

                      {/* Couple Names Hero */}
                      <ScrollRevealSection animation="scale-up" delayMs={100}>
                        <div className="text-center space-y-3 py-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#BC9368] px-3 py-1 rounded-full bg-[#BC9368]/10 border border-[#BC9368]/30 inline-block">
                            {locale === "ar" ? "دعوة حفل زفاف" : "Wedding Invitation"}
                          </span>
                          
                          <div className="space-y-1">
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] font-arabic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4E8DB] to-[#D5B490]">
                              {locale === "ar" ? `${template.groomNameAr} & ${template.brideNameAr}` : `${template.groomNameEn} & ${template.brideNameEn}`}
                            </h1>
                          </div>

                          <p className="text-xs text-[#D4D0CD] font-arabic max-w-sm mx-auto leading-relaxed">
                            {locale === "ar" ? template.poemAr : template.poemEn}
                          </p>
                        </div>
                      </ScrollRevealSection>

                      {/* Live Ticking Countdown Box */}
                      <ScrollRevealSection animation="fade-up" delayMs={120}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#BC9368]/40 text-center space-y-2.5 shadow-md">
                          <div className="flex items-center justify-center gap-1.5 text-xs text-[#D5B490] font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{locale === "ar" ? "المتبقي على انطلاق ليلة العمر" : "Countdown to Wedding Night"}</span>
                          </div>

                          <div className="grid grid-cols-4 gap-2">
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.days}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "يوم" : "Days"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.hours}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "ساعة" : "Hours"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.minutes}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "دقيقة" : "Mins"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.seconds}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "ثانية" : "Secs"}</span>
                            </div>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Interactive Gold Scratch-to-Reveal Date Card */}
                      <ScrollRevealSection animation="scale-up" delayMs={110}>
                        <ScratchDateReveal
                          eventDate={template.eventDate}
                          accentColor={template.themeColor}
                          locale={locale === "en" ? "en" : "ar"}
                        />
                      </ScrollRevealSection>

                      {/* Date, Time & Venue Card */}
                      <ScrollRevealSection animation="slide-left" delayMs={140}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#5A5759]/30 space-y-3.5 text-xs">
                          <div className="flex items-start gap-3">
                            <Calendar className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                            <div>
                              <span className="text-[#5A5759] block">{locale === "ar" ? "الموعد والتاريخ" : "Date & Day"}</span>
                              <span className="font-bold text-white block mt-0.5">{template.hijriDateAr}</span>
                              <span className="text-[11px] text-[#D4D0CD] block">الموافق 28 نوفمبر 2026 م • الساعة 07:30 مساءً</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 border-t border-[#232638] pt-3">
                            <MapPin className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <span className="text-[#5A5759] block">{locale === "ar" ? "المقر والقاعة" : "Venue Location"}</span>
                              <span className="font-bold text-white block mt-0.5">{locale === "ar" ? template.venueAr : template.venueEn}</span>
                              <span className="text-[11px] text-[#D4D0CD] block">{locale === "ar" ? template.cityAr : template.cityEn}</span>
                            </div>
                            <a
                              href={`https://maps.google.com/?q=${encodeURIComponent(template.venueAr)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-[#BC9368]/15 border border-[#BC9368]/30 text-[#D5B490] text-[11px] font-bold hover:bg-[#BC9368]/25 transition-colors shrink-0 flex items-center gap-1"
                            >
                              <span>{locale === "ar" ? "الخريطة" : "Map"}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Add to Calendar Section */}
                      <ScrollRevealSection animation="fade-up" delayMs={150}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#BC9368]/30 text-center space-y-2">
                          <span className="text-xs font-semibold text-[#D5B490] block">
                            {locale === "ar" ? "حفظ الموعد في تقويم هاتفك" : "Save Date to Calendar"}
                          </span>
                          <AddToCalendar
                            title={`حفل زفاف ${template.groomNameAr} & ${template.brideNameAr}`}
                            description={template.poemAr}
                            location={template.venueAr}
                            startDateTime={template.eventDate}
                            primaryColor="#BC9368"
                          />
                        </div>
                      </ScrollRevealSection>

                      {/* Wedding Timeline & Schedule */}
                      <ScrollRevealSection animation="slide-right" delayMs={160}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#5A5759]/30 space-y-3">
                          <span className="text-xs font-bold text-[#BC9368] block">
                            {locale === "ar" ? "برنامج ليلة العمر" : "Wedding Program Agenda"}
                          </span>
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "استقبال الضيوف والترحيب" : "Guest Reception & Welcome"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">07:30 م</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "مراسم الزفة والاحتفال" : "Royal Wedding March"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">09:30 م</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "مأدبة العشاء الفاخرة" : "Gourmet Dinner Buffet"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">11:00 م</span>
                            </div>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Dedicated RSVP Interactive Action */}
                      <ScrollRevealSection animation="scale-up" delayMs={180}>
                        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#1C1E2E] to-[#141520] border border-[#BC9368]/50 space-y-3 text-center">
                          <div>
                            <span className="text-xs font-bold text-white block">
                              {locale === "ar" ? "تأكيد حضور الضيف (RSVP)" : "Guest RSVP Response"}
                            </span>
                            <p className="text-[11px] text-[#D4D0CD] mt-0.5">
                              {locale === "ar"
                                ? "يسعدنا تأكيد حضوركم لمساعدتنا في ترتيب مقاعدكم والضيافة"
                                : "Please confirm your attendance to secure your assigned seating"}
                            </p>
                          </div>

                          {rsvpStatus === "CONFIRMED" ? (
                            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 space-y-1.5">
                              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-400">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{locale === "ar" ? "شَرَّفْتَنا! تم تأكيد حضورك بنجاح" : "RSVP Confirmed! Welcome"}</span>
                              </div>
                              <span className="text-[11px] text-[#D4D0CD] block">
                                {locale === "ar" ? `عدد المقاعد المحجوزة: ${companionCount + 1}` : `Reserved Seats: ${companionCount + 1}`}
                              </span>
                              {/* Gate Pass Badge */}
                              <div className="mt-2 p-2 rounded-lg bg-[#0C0A0A] border border-[#BC9368]/40 flex items-center justify-between text-[11px]">
                                <span className="font-mono text-[#D5B490]">GATE-PASS: CRED-9CD842</span>
                                <QrCode className="w-4 h-4 text-[#BC9368]" />
                              </div>
                            </div>
                          ) : rsvpStatus === "DECLINED" ? (
                            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-300">
                              {locale === "ar" ? "شكراً لتواصلك، نأسف لعدم تمكنك من الحضور." : "Thank you for letting us know."}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <Button
                                onClick={() => {
                                  setRsvpStatus("CONFIRMED");
                                  setRsvpToast(locale === "ar" ? "تمت محاكاة تأكيد الحضور وإصدار تصريح الدخول بنجاح!" : "Simulated RSVP confirmation!");
                                }}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2"
                              >
                                {locale === "ar" ? "أؤكد الحضور" : "Confirm Attendance"}
                              </Button>
                              <Button
                                onClick={() => {
                                  setRsvpStatus("DECLINED");
                                  setRsvpToast(locale === "ar" ? "تم تسجيل اعتذارك بلطف." : "RSVP declined.");
                                }}
                                variant="outline"
                                className="border-[#5A5759] text-[#D4D0CD] hover:text-white text-xs py-2"
                              >
                                {locale === "ar" ? "أعتذر عن الحضور" : "Decline"}
                              </Button>
                            </div>
                          )}
                        </div>
                      </ScrollRevealSection>

                    </div>
                  )}

                </div>

                {/* Device Home Bar */}
                <div className="w-full bg-[#0B0B0F] py-2 flex items-center justify-center border-t border-[#232638]">
                  <div className="w-32 h-1 bg-white/20 rounded-full" />
                </div>

              </div>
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

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
