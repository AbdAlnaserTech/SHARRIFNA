"use client";

import React, { useState, useEffect, useMemo, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import {
  DEFAULT_PLANS,
  resolveWeddingTheme,
  GALLERY_WEDDING_THEMES,
  resolveTemplateOccasionSection,
  getTemplateOccasionSectionSpec,
  resolveOccasionWorld,
  resolveThemeReelPreset,
  resolveAnimeStoryboard,
  SUPPORTED_TYPOGRAPHY_FONTS,
} from "@sharrifna/shared";
import { RoyalPhoneEnvelopeShowcase, type CoutureMusicTrack } from "@/components/invitation/RoyalPhoneEnvelopeShowcase";
import { GraduationHonorsShowcase } from "@/components/invitation/GraduationHonorsShowcase";
import { ExecutiveSummitShowcase } from "@/components/invitation/ExecutiveSummitShowcase";
import { LeadershipMajlisShowcase } from "@/components/invitation/LeadershipMajlisShowcase";
import { FutureHorizonShowcase } from "@/components/invitation/FutureHorizonShowcase";
import { RoyalCelebrationNightShowcase } from "@/components/invitation/RoyalCelebrationNightShowcase";
import { JoyGardenShowcase } from "@/components/invitation/JoyGardenShowcase";
import { AnimeKidsAdventureShowcase } from "@/components/invitation/AnimeKidsAdventureShowcase";
import { AnimeSakuraFestivalShowcase } from "@/components/invitation/AnimeSakuraFestivalShowcase";
import { RoyalBabyOasisShowcase } from "@/components/invitation/RoyalBabyOasisShowcase";
import { RosePearlPrincessShowcase } from "@/components/invitation/RosePearlPrincessShowcase";
import { RoyalRosePalaceShowcase } from "@/components/invitation/RoyalRosePalaceShowcase";
import { CelestialBluePrinceShowcase } from "@/components/invitation/CelestialBluePrinceShowcase";
import { PearlPalaceWeddingShowcase } from "@/components/invitation/PearlPalaceWeddingShowcase";
import { SpringGardenWeddingShowcase } from "@/components/invitation/SpringGardenWeddingShowcase";
import { SpringGardenStoryShowcase } from "@/components/invitation/SpringGardenStoryShowcase";
import { SilkRibbonAtelierShowcase } from "@/components/invitation/SilkRibbonAtelierShowcase";
import { BustanFloralStoryShowcase } from "@/components/invitation/BustanFloralStoryShowcase";
import { WardRoseEditorialShowcase } from "@/components/invitation/WardRoseEditorialShowcase";
import { VelvetAtelierNoirShowcase } from "@/components/invitation/VelvetAtelierNoirShowcase";
import { LiwanOliveHeritageShowcase } from "@/components/invitation/LiwanOliveHeritageShowcase";
import { MihrabPalaceCeremonyShowcase } from "@/components/invitation/MihrabPalaceCeremonyShowcase";
import { LilacDreamPavilionShowcase } from "@/components/invitation/LilacDreamPavilionShowcase";
import { EmeraldEkranShowcase } from "@/components/invitation/EmeraldEkranShowcase";
import { DiriyahNajdiHeritageShowcase } from "@/components/invitation/DiriyahNajdiHeritageShowcase";
import { PearlZafafNoirShowcase } from "@/components/invitation/PearlZafafNoirShowcase";
import { CrimsonOperaCurtainsShowcase } from "@/components/invitation/CrimsonOperaCurtainsShowcase";
import { MoonlitCoastWeddingShowcase } from "@/components/invitation/MoonlitCoastWeddingShowcase";
import { LuxuryUnboxingWeddingShowcase } from "@/components/invitation/LuxuryUnboxingWeddingShowcase";
import { NeonCityWeddingShowcase } from "@/components/invitation/NeonCityWeddingShowcase";
import { VenueStoryWeddingShowcase } from "@/components/invitation/VenueStoryWeddingShowcase";
import { NajdiHeritageWeddingShowcase } from "@/components/invitation/NajdiHeritageWeddingShowcase";
import { SaudiPearlPalaceWeddingShowcase } from "@/components/invitation/SaudiPearlPalaceWeddingShowcase";
import { ChateaucorePrincessShowcase } from "@/components/invitation/ChateaucorePrincessShowcase";
import { StarlitFashionBirthdayShowcase } from "@/components/invitation/StarlitFashionBirthdayShowcase";
import { MidnightBlackTieShowcase } from "@/components/invitation/MidnightBlackTieShowcase";
import { RooftopAfterDarkShowcase } from "@/components/invitation/RooftopAfterDarkShowcase";
import { PastelSpaceMissionShowcase } from "@/components/invitation/PastelSpaceMissionShowcase";
import { SafariStorybookShowcase } from "@/components/invitation/SafariStorybookShowcase";
import { WinterOperaGalaShowcase } from "@/components/invitation/WinterOperaGalaShowcase";
import { AnimeStoryInvitation } from "@/components/invitation/AnimeStoryInvitation";
import {
  CheckCircle2,
  Smartphone,
  Tablet,
  ArrowRight,
  ArrowLeft,
  X,
  Film,
  RotateCcw,
  Wand2,
  Palette,
  Sparkles,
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
    openerType: "ROYAL_ENVELOPE" | "PALACE_DOORS" | "SILK_RIBBON" | "FLORAL_ENVELOPE" | "VELVET_POCKET" | "SILK_CURTAINS";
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
    titleEn: "Silk Ribbon Atelier",
    category: "WEDDING",
    categoryTitleAr: "أتيلييه أزياء • شريط الحرير واللؤلؤ",
    categoryTitleEn: "Couture Atelier • Silk Ribbon & Pearl",
    badgeAr: "إصدار الأتيلييه",
    badgeEn: "Atelier Edition",
    taglineAr: "شريط حريري ينفتح بلؤلؤة وسط إضاءة ذهبية ليكشف عن فصول قصة العروسين وبطاقة دخول الأتيلييه",
    taglineEn: "A champagne silk ribbon unties from a pearl clasp to reveal atelier chapters, lookbook drapes, and a couture pass",
    poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
    poemEn: "Honored by your distinguished presence as our joy becomes complete.",
    descAr:
      "تجربة أتيلييه أزياء فاخرة: افتتاحية شريط حريري يتحرك وينفتح، فيلم سينمائي، إطار حريري للعروسين، عد تنازلي داخل شريط مطوي، إطارات قماشية متحركة، خريطة داكنة بخطوط ذهبية وبطاقة دخول RSVP.",
    descEn:
      "Couture fashion atelier experience with parting silk ribbons, cinema opener, draped couple frame, folded ribbon countdown, lookbook plates, dark golden map, and atelier pass RSVP.",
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
    themeColor: "#C8A878",
    accentColor: "#DFC498",
    secondaryColor: "#141210",
    bgImage: "/images/templates/silk-ribbon/atelier-chandelier-couple.webp",
    coverPreviewImg: "/images/templates/silk-ribbon/atelier-silk-corridor.webp",
    isFullySupported: true,
  },
  "bustan-floral": {
    id: "tpl-bustan",
    slug: "bustan-floral",
    titleAr: "بستان",
    titleEn: "Bustan Floral Story",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • بوابة البستان والختم",
    categoryTitleEn: "Sealed with Love • Estate Garden Story",
    badgeAr: "رحلة البستان",
    badgeEn: "Estate Story",
    taglineAr: "بوابة حديدية مختومة بالشمع القرمزي تنفتح على قوس حجري ونافورة وعشاء بالشموع",
    taglineEn: "Crimson wax-sealed iron gate opening to a stone arch, fountain, olive pergola, and candlelit dinner",
    poemAr: "«فرحتنا تكتمل بلقياكم، شرفونا بحضوركم في بستان الفرح والبهجة»",
    poemEn: "Our celebration blossoms in your presence in our botanical garden.",
    descAr:
      "رحلة زفاف نباتية حجرية: بوابة حديدية تفتح بالختم الشمعي الأحمر، فيلم سينمائي 10 ثوانٍ، أسماء العروسين داخل القوس الحجري، لوحة حديقة للعد التنازلي، خريطة مسار حجري ورسالة RSVP مختومة.",
    descEn:
      "Botanical stone estate journey with a wax-sealed iron gate, 10s cinema film, stone arch centerpiece, garden plaque countdown, stepping-stone trail map, and sealed parchment RSVP.",
    groomNameAr: "خالد",
    brideNameAr: "سارة",
    groomNameEn: "Khalid",
    brideNameEn: "Sara",
    hostsAr: "عائلة البستان وعائلة الراشد",
    hostsEn: "Al-Bustan & Al-Rashed Families",
    venueAr: "حدائق بستان القصر",
    venueEn: "Bustan Palace Gardens",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-05-08T20:00:00",
    hijriDateAr: "السبت، 8 مايو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#1F3021",
    accentColor: "#8B1E2B",
    secondaryColor: "#E6DCCB",
    bgImage: "/images/templates/bustan-floral/bustan-olive-couple.webp",
    coverPreviewImg: "/images/templates/bustan-floral/bustan-gate-wax.webp",
    isFullySupported: true,
  },
  "ward-rose": {
    id: "tpl-ward",
    slug: "ward-rose",
    titleAr: "ورد",
    titleEn: "Ward Rose Editorial",
    category: "WEDDING",
    categoryTitleAr: "معرض فني • مجلة ورد",
    categoryTitleEn: "Art Gallery • Ward Rose Editorial",
    badgeAr: "إصدار المجلة",
    badgeEn: "Editorial",
    taglineAr: "غلاف مجلة أزياء داخل معرض فني للورد، صفحات تحريرية غير متماثلة، مخطط معماري وختام تحت هالة الورد",
    taglineEn: "Fashion-magazine wedding editorial inside a rose art gallery with asymmetric spreads, blueprint map, and rooftop halo finale",
    poemAr: "«بارك الله لهما وجمع بينهما في خير، مرحباً بكم في ليلة الورد والمسرات»",
    poemEn: "May blessings grace this union, welcome to a night of fragrant blossoms.",
    descAr:
      "تصميم تحريري معاصر مستوحى من مجلات الأزياء ومعارض الفن المتوسطية: غلاف للعروس، صفحة مستقلة للعريس، عد تنازلي تحريري كبير، مخطط معماري وبطاقة RSVP قابلة للفتح.",
    descEn:
      "Modern Mediterranean art-gallery editorial invitation featuring a magazine cover, groom monograph, oversized countdown card, architectural plan, and fold-open RSVP card.",
    groomNameAr: "فيصل",
    brideNameAr: "نورة",
    groomNameEn: "Faisal",
    brideNameEn: "Noura",
    hostsAr: "أسرة السديري وآل منصور",
    hostsEn: "Al-Sudairi & Al-Mansour Families",
    venueAr: "قاعة روز تيراس",
    venueEn: "Rose Terrace Hall",
    cityAr: "الخبر، المملكة العربية السعودية",
    cityEn: "Khobar, Saudi Arabia",
    eventDate: "2027-05-15T19:30:00",
    hijriDateAr: "السبت، 15 مايو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#5A1826",
    accentColor: "#B86F5B",
    secondaryColor: "#FAF5F0",
    bgImage: "/images/templates/ward-rose/ward-rooftop-halo.webp",
    coverPreviewImg: "/images/templates/ward-rose/ward-bride-cover.webp",
    isFullySupported: true,
  },
  "velvet-atelier": {
    id: "tpl-velvet",
    slug: "velvet-atelier",
    titleAr: "مخمل أتيلييه",
    titleEn: "Velvet Atelier Noir",
    category: "WEDDING",
    categoryTitleAr: "دار أزياء ليلية • صالون المخمل",
    categoryTitleEn: "Noir Couture House • Velvet Salon",
    badgeAr: "دار المخمل",
    badgeEn: "Noir Couture",
    taglineAr: "ستائر مخملية عنابية تفتح على صالون مظلم بالمرايا والذهب والشموع وفصول مسرحية فاخرة",
    taglineEn: "Burgundy velvet curtains parting into a gilded nocturnal salon with theatrical acts, playbill countdown, and VIP salon ticket",
    poemAr: "«حكايتنا بدأت وحضوركم يزين فصولها، شرفونا في ليلة لا تُنسى»",
    poemEn: "Our story begins, honored by your presence on an unforgettable night.",
    descAr:
      "تجربة دار أزياء ليلية فاخرة: ستائر مخملية تفتح مع فيلم سينمائي، فصول مسرحية بإطارات ذهبية ثقيلة، بطاقة عد تنازلي مسرحية، خريطة داكنة بخط ذهبي مضيء وتذكرة دخول RSVP.",
    descEn:
      "Nocturnal couture salon invitation featuring parting velvet curtains, 10s cinema prologue, heavy gold frames, theatrical playbill countdown, glowing gold route map, and VIP ticket RSVP.",
    groomNameAr: "سلطان",
    brideNameAr: "مها",
    groomNameEn: "Sultan",
    brideNameEn: "Maha",
    hostsAr: "عائلة آل الشيخ وعائلة العتيبي",
    hostsEn: "Al-Sheikh & Al-Otaibi Families",
    venueAr: "أوبرا فور سيزونز",
    venueEn: "Four Seasons Opera",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-22T20:00:00",
    hijriDateAr: "السبت، 22 مايو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#3E0B16",
    accentColor: "#C9A45C",
    secondaryColor: "#0B0709",
    bgImage: "/images/templates/velvet-atelier/velvet-couple-hall.webp",
    coverPreviewImg: "/images/templates/velvet-atelier/velvet-salon-curtains.webp",
    isFullySupported: true,
  },
  "liwan-olive": {
    id: "tpl-liwan",
    slug: "liwan-olive",
    titleAr: "ليوان الزيتون",
    titleEn: "Liwan Olive Heritage",
    category: "WEDDING",
    categoryTitleAr: "قرية حجرية معاصرة • تراسات الزيتون",
    categoryTitleEn: "Stone Village • Olive Heritage",
    badgeAr: "قرية الحجر",
    badgeEn: "Olive Heritage",
    taglineAr: "افتتاحية جوية فوق قرية حجرية وتراسات زيتون، قرص فخاري للعد التنازلي وبطاقة ضيف بختم نحاسي",
    taglineEn: "Aerial stone-village overflight over olive terraces with terracotta sundial countdown, contour trail map, and copper-sealed guest card",
    poemAr: "«بقلوب تغمرها البهجة والسرور نتشرف بدعوتكم لمشاركتنا فرحة الزفاف»",
    poemEn: "With joyful hearts we invite you to share the blessing of our wedding.",
    descAr:
      "دعوة زفاف متوسطية معاصرة بين الحجر الجيري والفخار والتيراكوتا والزيتون: فيلم جوي 10 ثوانٍ، قرص عد تنازلي فخاري، خريطة كنتورية للتراسات وختم نحاسي.",
    descEn:
      "Contemporary Mediterranean stone-village wedding suite featuring an aerial olive terrace film, terracotta sundial countdown, contour map, and copper-sealed cream RSVP card.",
    groomNameAr: "طلال",
    brideNameAr: "دانا",
    groomNameEn: "Talal",
    brideNameEn: "Dana",
    hostsAr: "عائلة الليوان وعائلة الشعلان",
    hostsEn: "Al-Liwan & Al-Shaalan Families",
    venueAr: "منتجع الدرعية التراثي",
    venueEn: "Diriyah Heritage Resort",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-06-12T18:30:00",
    hijriDateAr: "السبت، 12 يونيو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#A64B2A",
    accentColor: "#9C6B43",
    secondaryColor: "#FAF4EB",
    bgImage: "/images/templates/liwan-olive/liwan-terrace-ceremony.webp",
    coverPreviewImg: "/images/templates/liwan-olive/liwan-village-sunset.webp",
    isFullySupported: true,
  },
  "lilac-lavender": {
    id: "tpl-lilac",
    slug: "lilac-lavender",
    titleAr: "ليلك",
    titleEn: "Lilac Dream Pavilion",
    category: "WEDDING",
    categoryTitleAr: "جناح حالم • ضباب البنفسجي والزجاج",
    categoryTitleEn: "Dream Pavilion • Lilac Mist & Glass",
    badgeAr: "جناح ليلك",
    badgeEn: "Lilac Pavilion",
    taglineAr: "جناح زجاجي عائم وسط الضباب البنفسجي بحلقات ضوئية وبطاقة زجاجية مضيئة",
    taglineEn: "Floating glass pavilion in lilac mist with luminous violet rings, glowing light-trail map, and frosted glass RSVP",
    poemAr: "«عطر الفرح يفوح بحضوركم، ونسائم الخزامى ترحب بكم في ليلتنا الغالية»",
    poemEn: "Fragrant lavender breezes welcome you to our unforgettable night of joy.",
    descAr:
      "تجربة زفاف حالمة داخل جناح زجاجي عائم: فيلم 10 ثوانٍ، طبقة زجاجية شفافة للأسماء، حلقات ضوئية بنفسجية للعد التنازلي، مسار ضوء وبطاقة RSVP زجاجية مضيئة.",
    descEn:
      "Dreamlike floating glass pavilion wedding featuring a 10s film, frosted glass centerpiece, glowing violet countdown rings, light-trail map, and luminous glass RSVP.",
    groomNameAr: "سعد",
    brideNameAr: "ريم",
    groomNameEn: "Saad",
    brideNameEn: "Reem",
    hostsAr: "عائلة التركي وعائلة السليمان",
    hostsEn: "Al-Turki & Al-Sulaiman Families",
    venueAr: "فيلات البحيرة",
    venueEn: "Lakeview Pavilion",
    cityAr: "أبو ظبي، الإمارات",
    cityEn: "Abu Dhabi, UAE",
    eventDate: "2027-05-11T19:30:00",
    hijriDateAr: "الثلاثاء، 11 مايو 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#B49CE0",
    accentColor: "#DDD0F5",
    secondaryColor: "#101226",
    bgImage: "/images/templates/lilac-lavender/lilac-couple-rings-chandelier.webp",
    coverPreviewImg: "/images/templates/lilac-lavender/lilac-pavilion-night.webp",
    isFullySupported: true,
  },
  "emerald-ekran": {
    id: "tpl-ekran",
    slug: "emerald-ekran",
    titleAr: "إكران الزمرد",
    titleEn: "Emerald Ekran",
    category: "WEDDING",
    categoryTitleAr: "دار مجوهرات • صندوق الزمرد",
    categoryTitleEn: "High Jewelry • Emerald Vault",
    badgeAr: "دار الزمرد",
    badgeEn: "High Jewelry",
    taglineAr: "صندوق مجوهرات زمردي يفتح على صالون زجاجي داكن مع قرص حجر زمرد وبطاقة VIP",
    taglineEn: "Emerald velvet keepsake box opening to a mirrored jewelry salon with emerald-cut countdown, dark glass map, and VIP box RSVP",
    poemAr: "«في ليلة تزهو بوجودكم ويزينها حضوركم الغالي، يسعدنا لقاؤكم»",
    poemEn: "In a night made radiant by your presence, we rejoice in your company.",
    descAr:
      "دعوة زفاف بأسلوب دار المجوهرات الراقية: صندوق زمردي يفتح مع فيلم 10 ثوانٍ، لوحة مجوهرات ذهبية، خزائن عرض زجاجية، قرص عد تنازلي بشكل حجر الزمرد وبطاقة VIP داخل علبة.",
    descEn:
      "High-jewelry house wedding suite with an opening emerald velvet case, 10s vault film, gold nameplate, glass vitrines, emerald-cut countdown, and VIP keepsake RSVP.",
    groomNameAr: "طارق",
    brideNameAr: "ياسمين",
    groomNameEn: "Tariq",
    brideNameEn: "Yasmine",
    hostsAr: "عائلة الزمرد وعائلة النعيم",
    hostsEn: "Al-Zumorrod & Al-Naeem Families",
    venueAr: "رويال بافيليون",
    venueEn: "Royal Emerald Pavilion",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2026-12-18T20:00:00",
    hijriDateAr: "الجمعة، 18 ديسمبر 2026 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#0D523E",
    accentColor: "#C8A252",
    secondaryColor: "#070B09",
    bgImage: "/images/templates/emerald-ekran/ekran-salon-finale.webp",
    coverPreviewImg: "/images/templates/emerald-ekran/ekran-box-open.webp",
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
    titleAr: "محراب القصر",
    titleEn: "Mihrab Palace Ceremony",
    category: "WEDDING",
    categoryTitleAr: "قصر شرقي ملكي • قاعة المحراب",
    categoryTitleEn: "Royal Palace • Mihrab Ceremony",
    badgeAr: "محراب القصر",
    badgeEn: "Mihrab Palace",
    taglineAr: "أبواب مذهّبة تفتح على قاعة محراب رخامية بالمشربيات والقرص الذهبي وتذكرة الحضور الملكية",
    taglineEn: "Gilded palace doors opening to an emerald marble mihrab hall with mashrabiya frames, golden medallion countdown, and royal ticket RSVP",
    poemAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير ومسرة»",
    poemEn: "May Allah bless their sacred union with everlasting joy and prosperity.",
    descAr:
      "دعوة زفاف ملكية شرقية: أبواب مذهّبة تفتح مع فيلم سينمائي 10 ثوانٍ، أسماء داخل إطار محراب هندسي، إطارات مشربيات، قرص عد تنازلي ذهبي، مخطط قصر وتذكرة حضور ملكية.",
    descEn:
      "Oriental royal palace experience with swinging gilded doors, 10s cinema film, mihrab arch centerpiece, mashrabiya frames, golden countdown medallion, palace floorplan, and royal ticket RSVP.",
    groomNameAr: "محمد",
    brideNameAr: "سارة",
    groomNameEn: "Mohammed",
    brideNameEn: "Sara",
    hostsAr: "عائلة آل خليفة وعائلة الفوزان",
    hostsEn: "Al-Khalifa & Al-Fozan Families",
    venueAr: "قاعة القصر الذهبي",
    venueEn: "Golden Palace Hall",
    cityAr: "الدوحة، قطر",
    cityEn: "Doha, Qatar",
    eventDate: "2026-11-20T20:00:00",
    hijriDateAr: "الجمعة، 20 نوفمبر 2026 م",
    openerType: "PALACE_DOORS",
    themeColor: "#D4AF37",
    accentColor: "#F0D57C",
    secondaryColor: "#0B1526",
    suitePreviewImg: "/branding/wedding_templates/template_2_gate_suite.png",
    bgImage: "/images/templates/palace-gates/mihrab-grand-finale.webp",
    coverPreviewImg: "/images/templates/palace-gates/mihrab-doors-closed.webp",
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
    titleAr: "وشاح التخرج — حفل تخرج ومرتبة شرف",
    titleEn: "Graduation Honors & Academic Excellence",
    category: "GRADUATION",
    categoryTitleAr: "التخرج والتميز الأكاديمي",
    categoryTitleEn: "Academic Honors & Commencements",
    badgeAr: "تتويج التخرج",
    badgeEn: "Honors Crest",
    taglineAr: "تصميم سينمائي فاخر بالأسود المخملي والذهبي الشامبانيا والعاجي",
    taglineEn: "Cinematic graduation edition in black velvet, champagne gold, and warm ivory",
    poemAr: "«حصاد السنين وفرحة الإنجاز تكتمل بوجودكم معنا في يوم التتويج»",
    poemEn: "Years of dedication crowned with honor, celebrated in your presence.",
    descAr:
      "تجربة تخرج سينمائية فاخرة تجمع بين القبعة المخملية، أوشحة الشرف الذهبية، معرض صور تفاعلي، عد تنازلي حي، وتأكيد حضور فوري.",
    descEn:
      "Prestigious academic honors experience featuring a velvet cap cover, interactive portrait gallery, live countdown, and instant RSVP pass.",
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
    eventDate: "2027-06-10T19:00:00",
    hijriDateAr: "10 يونيو 2027",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#C9A463",
    accentColor: "#F4ECE0",
    secondaryColor: "#15120F",
    suitePreviewImg: "/images/templates/graduation-honors/cover.webp",
    isFullySupported: true,
  },
  "diriyah-najdi": {
    id: "tpl-diriyah-najdi",
    slug: "diriyah-najdi",
    titleAr: "ليالي الدرعية — التراث النجدي",
    titleEn: "Diriyah Najdi Heritage",
    category: "WEDDING",
    categoryTitleAr: "تصاميم إسلامية • التراث النجدي",
    categoryTitleEn: "Islamic Heritage • Diriyah Najdi",
    badgeAr: "تراث الدرعية",
    badgeEn: "Najdi Heritage",
    taglineAr: "بوابة طينية نجدية تفتح على جولة جوية فوق الدرعية ومجلس القهوة والفناء المضاء بالفوانيس",
    taglineEn: "Authentic mud-brick Diriyah gate opening to an aerial overflight, Najdi coffee majlis, palm courtyard & sealed guest card",
    poemAr: "«على أصالة نجد وكرم الضيافة نلتقي بكم، لتكتمل ليلة العمر فرحاً وسروراً»",
    poemEn: "Rooted in Najdi grace and timeless hospitality, we welcome you to our joyous evening.",
    descAr:
      "دعوة زفاف سعودية أصيلة مستوحاة من ليالي الدرعية: بوابة طينية، فيلم جوي 10 ثوانٍ، نقش نجدي دائري للعد التنازلي، دلة وبخور، مخطط الحي التراثي وبطاقة ضيف مختومة.",
    descEn:
      "Authentic Saudi Diriyah Najdi wedding invitation featuring a mud-brick gate, 10s aerial film, circular Najdi countdown motif, dallah & bakhoor details, alley map, and sealed heritage RSVP.",
    groomNameAr: "بدر بن فهد",
    brideNameAr: "سارة بنت منصور",
    groomNameEn: "Badr bin Fahad",
    brideNameEn: "Sara bint Mansour",
    hostsAr: "عائلة الفهد وعائلة المنصور الكرام",
    hostsEn: "The Al-Fahad & Al-Mansour Families",
    venueAr: "قصر البجيري التراثي — الدرعية",
    venueEn: "Al-Bujairi Heritage Pavilion — Diriyah",
    cityAr: "الدرعية، الرياض",
    cityEn: "Diriyah, Riyadh",
    eventDate: "2027-01-14T19:30:00",
    hijriDateAr: "الخميس، 14 يناير 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#6E472C",
    accentColor: "#C8A04A",
    secondaryColor: "#2A1C12",
    bgImage: "/images/templates/diriyah-najdi/diriyah-aerial-sunset.webp",
    coverPreviewImg: "/images/templates/diriyah-najdi/diriyah-mud-gate.webp",
    isFullySupported: true,
  },
  "pearl-zafaf": {
    id: "tpl-pearl-zafaf",
    slug: "pearl-zafaf",
    titleAr: "لؤلؤة الزفة — الفخامة اللؤلؤية الداكنة",
    titleEn: "Pearl Zafaf Noir",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • بريق اللؤلؤ والألعاب النارية",
    categoryTitleEn: "Sealed with Love • Pearl & Fireworks Noir",
    badgeAr: "بريق اللؤلؤ",
    badgeEn: "Pearl Noir",
    taglineAr: "أمسية ليلية تبدأ بوميض الألعاب النارية وإطار لؤلؤي دائري وتذكرة حضور مختومة",
    taglineEn: "Midnight fireworks opening, circular pearl couple frame, and sealed gala pass",
    poemAr: "«بين سحر اللؤلؤ وبريق الليل ننسج فرحة العمر، وبحضوركم تضيء القلوب»",
    poemEn: "Woven in pearl light and midnight radiance, our celebration shines brightest with you.",
    descAr:
      "دعوة زفاف ليلية فاخرة تبدأ بوميض الألعاب النارية، مع إطار لؤلؤي دائري للعروسين، وفصول ليلية متتابعة داخل إطارات لؤلؤية متحركة، وساعة لؤلؤية مضيئة، وخريطة كحلية بخطوط ذهبية، وتذكرة حضور RSVP مختومة.",
    descEn:
      "A luxury midnight fireworks wedding suite with a circular pearl frame, floating pearl-rimmed nocturnal chapters, luminous pearl chronograph dial, navy-and-gold route map, and a sealed gala RSVP pass.",
    groomNameAr: "تركي بن خالد",
    brideNameAr: "لمى بنت منصور",
    groomNameEn: "Turki bin Khalid",
    brideNameEn: "Lama bint Mansour",
    hostsAr: "أسرتا التميمي والمنصور الكريمتان",
    hostsEn: "The Al-Tamimi & Al-Mansour Families",
    venueAr: "فندق سانت ريجيس — قاعة النخيل",
    venueEn: "The St. Regis — Al-Nakheel Grand Ballroom",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-02-04T20:00:00",
    hijriDateAr: "الخميس، 4 فبراير 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#E6C992",
    accentColor: "#F6F3EC",
    secondaryColor: "#0B1226",
    bgImage: "/images/templates/pearl-zafaf/zafaf-fireworks-finale.webp",
    coverPreviewImg: "/images/templates/pearl-zafaf/zafaf-fireworks-facade.webp",
    isFullySupported: true,
  },
  "moonlit-coast-wedding": {
    id: "tpl-moonlit-coast-wedding",
    slug: "moonlit-coast-wedding",
    titleAr: "الساحل المقمر — زفاف البحر الليلي",
    titleEn: "Moonlit Coast Wedding",
    category: "WEDDING",
    categoryTitleAr: "ساحلي فاخر • ضوء القمر والموج",
    categoryTitleEn: "Coastal Luxury • Moonlit Tide",
    badgeAr: "ساحلي مقمر",
    badgeEn: "Moonlit Coast",
    taglineAr: "أمسية شاطئية تحت ضوء القمر وبوصلة فضية وبطاقة بريد ساحلية",
    taglineEn: "Midnight shoreline editorial with silver compass countdown and RSVP postcard",
    poemAr: "«على همس الموج وضوء القمر، نكتب فصلنا الأجمل ونزداد بهجة بتشريفكم»",
    poemEn: "Beneath the silver moon and gentle tide, our forever begins with you beside us.",
    descAr:
      "دعوة زفاف ساحلية فاخرة تبدأ بفيديو البحر المقمر مع حركة موج ناعمة، ورحلة مصورة على طول الشاطئ، وبوصلة فضية للعد التنازلي، وخريطة طريق للشاطئ الخاص، وبطاقة بريد ساحلية لتأكيد الحضور.",
    descEn:
      "A luxury midnight-ocean wedding invitation featuring a wave-reveal video opener, shoreline journey chapters, silver nautical compass countdown, private coastal chart, and postcard RSVP.",
    groomNameAr: "كريم",
    brideNameAr: "ليان",
    groomNameEn: "Karim",
    brideNameEn: "Lian",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Karim & Lian",
    venueAr: "شاطئ القمر الخاص",
    venueEn: "Moonlit Private Shore",
    cityAr: "جدة، ساحل البحر الأحمر",
    cityEn: "Jeddah, Red Sea Coast",
    eventDate: "2027-07-15T19:30:00",
    hijriDateAr: "الخميس، 15 يوليو 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#7FB3C8",
    accentColor: "#DFCBB2",
    secondaryColor: "#081426",
    bgImage: "/images/templates/moonlit-coast-wedding/coast-couple-finale.webp",
    coverPreviewImg: "/images/templates/moonlit-coast-wedding/coast-ceremony-beach.webp",
    isFullySupported: true,
  },
  "luxury-unboxing-wedding": {
    id: "tpl-luxury-unboxing-wedding",
    slug: "luxury-unboxing-wedding",
    titleAr: "صندوق الدعوة الملكي",
    titleEn: "Luxury Unboxing Wedding",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • صندوق فاخر",
    categoryTitleEn: "Sealed with Love • Luxury Unboxing",
    badgeAr: "صندوق فاخر",
    badgeEn: "Unboxing",
    taglineAr: "افتح الشريط الحريري واكسر الختم الشمعي لكشف تفاصيل الزفاف",
    taglineEn: "Untie the satin ribbon and break the wax seal to unveil every keepsake card",
    poemAr: "«لكل حكاية جميلة صندوق يحفظ سرّها، وفي هذه الليلة نفتح معكم أجمل فصول العمر»",
    poemEn: "Every timeless story begins with a keepsake box — tonight we open our forever with you.",
    descAr:
      "تجربة زفاف تفاعلية تحاكي فتح صندوق دعوة فاخر من الكتان والرخام، مع شريط ساتان شامباني، وبطاقات قصة داخل الصندوق، وساعة جيب ذهبية للعد التنازلي، وبطاقة موقع مختومة تفتح عند النقر.",
    descEn:
      "An interactive luxury invitation-box wedding experience with satin ribbon reveal, keepsake cards nestled inside the box, pocket-watch countdown, unsealable location card, and detachable reply card.",
    groomNameAr: "زياد",
    brideNameAr: "ندى",
    groomNameEn: "Ziyad",
    brideNameEn: "Nada",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Ziyad & Nada",
    venueAr: "قاعة الرخام الملكية",
    venueEn: "Royal Marble Pavilion",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-09-09T20:00:00",
    hijriDateAr: "الخميس، 9 سبتمبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#C5A265",
    accentColor: "#DDD0BE",
    secondaryColor: "#181512",
    bgImage: "/images/templates/luxury-unboxing-wedding/unbox-suite-flatlay.webp",
    coverPreviewImg: "/images/templates/luxury-unboxing-wedding/unbox-box-closed.webp",
    isFullySupported: true,
  },
  "neon-city-wedding": {
    id: "tpl-neon-city-wedding",
    slug: "neon-city-wedding",
    titleAr: "مدينة النيون — زفاف الأفق الليلي",
    titleEn: "Neon City Wedding",
    category: "WEDDING",
    categoryTitleAr: "مستقبلي • أفق المدينة النيون",
    categoryTitleEn: "Futuristic • Neon Skyline",
    badgeAr: "مدينة النيون",
    badgeEn: "Neon City",
    taglineAr: "أمسية مستقبلية بألوان الأزرق الكهربائي والماجنتا فوق سطح المدينة",
    taglineEn: "Electric blue and neon magenta rooftop experience above the city skyline",
    poemAr: "«تحت أضواء المدينة ووهج الليل، تبدأ حكايتنا الجديدة فوق السحاب»",
    poemEn: "Above the electric skyline and midnight reflections, our forever goes live.",
    descAr:
      "دعوة زفاف مستقبلية فاخرة بألوان الأزرق الكهربائي والماجنتا والكروم الفضي، تضم افتتاحية فيديو للأفق الليلي، ومشاهد سينمائية أفقية، وشاشة عد تنازلي رقمية، وخريطة مسار نيون، وبطاقة دخول رقمية مضيئة.",
    descEn:
      "A futuristic city-night wedding campaign featuring glowing neon intro, horizontal scene selector, LED countdown board, city route map, and digital access pass RSVP.",
    groomNameAr: "راكان",
    brideNameAr: "مي",
    groomNameEn: "Rakan",
    brideNameEn: "Mai",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Rakan & Mai",
    venueAr: "تراس البرج الزجاجي",
    venueEn: "Glass Tower Rooftop",
    cityAr: "الرياض، مركز الملك عبدالله المالي",
    cityEn: "Riyadh, KAFD Skyline",
    eventDate: "2027-10-16T21:00:00",
    hijriDateAr: "السبت، 16 أكتوبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#00D4FF",
    accentColor: "#FF2E93",
    secondaryColor: "#07090F",
    bgImage: "/images/templates/neon-city-wedding/neon-rooftop-couple.webp",
    coverPreviewImg: "/images/templates/neon-city-wedding/neon-arch-skyline.webp",
    isFullySupported: true,
  },
  "venue-story-wedding": {
    id: "tpl-venue-story-wedding",
    slug: "venue-story-wedding",
    titleAr: "حكاية المكان — البيت الزجاجي",
    titleEn: "Venue Story Wedding",
    category: "WEDDING",
    categoryTitleAr: "معماري • البيت الزجاجي النباتي",
    categoryTitleEn: "Architectural • Glass Conservatory",
    badgeAr: "البيت الزجاجي",
    badgeEn: "Venue Story",
    taglineAr: "دعوة يروي فيها البيت الزجاجي الحكاية بأربع فصول طبيعية",
    taglineEn: "A glasshouse conservatory tells the story across four natural-light chapters",
    poemAr: "«تحت سقف الزجاج وضوء الطبيعة، يجمعنا هذا المكان لنبدأ فصلنا الأجمل معاً»",
    poemEn: "Beneath glass rafters and natural daylight, this conservatory holds the opening chapter of our forever.",
    descAr:
      "تجربة زفاف معمارية داخل دفيئة زجاجية محاطة بالأشجار، تضم أربع فصول بتخطيطات مختلفة (الوصول، الحفل، الاحتفال، المساء)، ولوحة عد تنازلي نحاسية، وخريطة مسار مرسومة، وبطاقة حجز مقعد.",
    descEn:
      "An architectural glass greenhouse wedding experience with four distinct venue chapters, botanical brass countdown plaque, illustrated route map, and reservation card RSVP.",
    groomNameAr: "طلال",
    brideNameAr: "دانة",
    groomNameEn: "Talal",
    brideNameEn: "Dana",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Talal & Dana",
    venueAr: "البيت الزجاجي النباتي",
    venueEn: "Glasshouse Conservatory",
    cityAr: "وادي حنيفة، الرياض",
    cityEn: "Wadi Hanifah, Riyadh",
    eventDate: "2027-10-29T16:30:00",
    hijriDateAr: "الجمعة، 29 أكتوبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#6F8068",
    accentColor: "#B49456",
    secondaryColor: "#2C3629",
    bgImage: "/images/templates/venue-story-wedding/venue-couple-exterior.webp",
    coverPreviewImg: "/images/templates/venue-story-wedding/venue-exterior-hero.webp",
    isFullySupported: true,
  },
  "najdi-heritage-wedding": {
    id: "tpl-najdi-heritage-wedding",
    slug: "najdi-heritage-wedding",
    titleAr: "التراث النجدي الفاخر",
    titleEn: "Najdi Heritage Wedding",
    category: "WEDDING",
    categoryTitleAr: "تراث سعودي • العمارة النجدية",
    categoryTitleEn: "Saudi Heritage • Najdi Palace",
    badgeAr: "تراث نجدي",
    badgeEn: "Najdi Heritage",
    taglineAr: "افتح الباب النجدي لرحلة فاخرة بين الطين والسدو والفوانيس",
    taglineEn: "Open the carved Najdi doorway into mud-brick arches, Sadu & lanterns",
    poemAr: "«بين أصالة نجد وكرم الضيافة، تكتمل فرحتنا بحضوركم وتشريفكم في قصرنا العامر»",
    poemEn: "Within timeless Najdi mud-brick walls and warm lantern glow, we welcome you to celebrate our union.",
    descAr:
      "دعوة زفاف سعودية فاخرة مستوحاة من العمارة النجدية، تضم افتتاحية القصر مع زر الباب النجدي، وأربع فصول متميزة، وساعة نحاسية للعد التنازلي، ولوحة قصر طينية، وخريطة طريق وبطاقة RSVP بحدود السدو.",
    descEn:
      "A luxury Saudi Najdi heritage wedding invitation featuring a doorway video opener, four unique chapters, antique brass clock countdown, clay palace plaque, and Sadu-bordered RSVP card.",
    groomNameAr: "عبدالله",
    brideNameAr: "نورة",
    groomNameEn: "Abdullah",
    brideNameEn: "Noura",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Abdullah & Noura",
    venueAr: "قصر نجد التراثي",
    venueEn: "Najdi Heritage Palace",
    cityAr: "الدرعية، الرياض",
    cityEn: "Diriyah, Riyadh",
    eventDate: "2027-11-11T19:00:00",
    hijriDateAr: "الخميس، 11 نوفمبر 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#C59B43",
    accentColor: "#9E724C",
    secondaryColor: "#4A2C1B",
    bgImage: "/images/templates/najdi-heritage-wedding/najdi-courtyard-finale.webp",
    coverPreviewImg: "/images/templates/najdi-heritage-wedding/najdi-palace-exterior.webp",
    isFullySupported: true,
  },
  "saudi-pearl-palace-wedding": {
    id: "tpl-saudi-pearl-palace-wedding",
    slug: "saudi-pearl-palace-wedding",
    titleAr: "قصر اللؤلؤ السعودي",
    titleEn: "Saudi Pearl Palace Wedding",
    category: "WEDDING",
    categoryTitleAr: "ملكي • قصر اللؤلؤ والزمرد",
    categoryTitleEn: "Royal • Pearl & Emerald Palace",
    badgeAr: "قصر اللؤلؤ",
    badgeEn: "Pearl Palace",
    taglineAr: "أناقة اللؤلؤ الأبيض والزمردي الداكن وذهب الشامبانيا داخل قصر ملكي",
    taglineEn: "Mother-of-pearl white, deep emerald, and champagne gold palace invitation",
    poemAr: "«ببريق اللؤلؤ وهيبة القصر الملكي، تكتمل فرحتنا بحضوركم وتشريفكم ليلة العمر»",
    poemEn: "Adorned in mother-of-pearl light and emerald grandeur, our royal celebration begins with you.",
    descAr:
      "دعوة زفاف سعودية ملكية بهوية اللؤلؤ والكريستال والزمردي الداكن، تبدأ بفيديو القاعة الملكية، وأربع فصول متميزة، وساعة لؤلؤية ذهبية للعد التنازلي، وبرنامج قصر رسمي، وبطاقة RSVP بعرق اللؤلؤ.",
    descEn:
      "A grand pearl-palace wedding experience with pearl video opener, four distinct chapters, pearl-and-gold clock countdown, formal palace program, and mother-of-pearl RSVP card.",
    groomNameAr: "فيصل",
    brideNameAr: "جوهرة",
    groomNameEn: "Faisal",
    brideNameEn: "Jawhara",
    hostsAr: "عائلة العريس وعائلة العروس الكريمتين",
    hostsEn: "The Families of Faisal & Jawhara",
    venueAr: "قاعة قصر اللؤلؤ الملكية",
    venueEn: "Pearl Palace Grand Ballroom",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-11-26T20:30:00",
    hijriDateAr: "الجمعة، 26 نوفمبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#C8AE74",
    accentColor: "#0F3D31",
    secondaryColor: "#E4D9C7",
    bgImage: "/images/templates/saudi-pearl-palace-wedding/spp-ballroom-finale.webp",
    coverPreviewImg: "/images/templates/saudi-pearl-palace-wedding/spp-ballroom-hall.webp",
    isFullySupported: true,
  },
  "chateaucore-princess": {
    id: "tpl-chateaucore-princess",
    slug: "chateaucore-princess",
    titleAr: "أميرة القصر الفرنسي",
    titleEn: "Chateaucore Princess",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد الميلاد • قصر خيالي",
    categoryTitleEn: "Birthdays • Fairytale Château",
    badgeAr: "عيد ميلاد أميري",
    badgeEn: "Birthday",
    taglineAr: "دعوة ميلاد ملكية للفتيات داخل قصر فرنسي وردي وعاجي",
    taglineEn: "A fairytale château birthday celebration in dusty rose, ivory & antique gold",
    poemAr: "«بأجواء القصور الحالمة وبسمة أميرة اليوم، ندعوكم لمشاركتنا فرحة عيد الميلاد السعيد»",
    poemEn: "Step through the château doors for an enchanting afternoon of cake, ribbons, and birthday magic.",
    descAr:
      "تجربة عيد ميلاد تفاعلية للفتيات داخل قصر فرنسي فاخر، تضم افتتاحية الأبواب والفيديو السينمائي، وأربع فصول متميزة (القصر، أميرة اليوم، الاحتفال، كعكة الميلاد)، وساعة ملكية ذهبية للعد التنازلي، وخريطة وصول وبطاقة RSVP.",
    descEn:
      "An interactive fairytale château birthday experience featuring parting doors video opener, four distinct chapters, antique-gold royal clock countdown, palace program, functional map route card, and RSVP card.",
    groomNameAr: "أميرة اليوم",
    brideNameAr: "عيد ميلاد سعيد",
    groomNameEn: "Birthday Girl",
    brideNameEn: "Happy Birthday",
    hostsAr: "بعناية ومحبة العائلة الكريمة",
    hostsEn: "Hosted with love by family",
    venueAr: "قاعة القصر الحالم",
    venueEn: "Château Garden Salon",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    eventDate: "2027-12-18T16:00:00",
    hijriDateAr: "السبت، 18 ديسمبر 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#C89AA2",
    accentColor: "#C29B59",
    secondaryColor: "#3A262B",
    bgImage: "/images/templates/chateaucore-princess/chateau-ballroom-finale.webp",
    coverPreviewImg: "/images/templates/chateaucore-princess/chateau-exterior-hero.webp",
    isFullySupported: true,
  },
  "starlit-fashion-birthday": {
    id: "tpl-starlit-fashion-birthday",
    slug: "starlit-fashion-birthday",
    titleAr: "ليلة النجوم للأزياء",
    titleEn: "Starlit Fashion Birthday",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد الميلاد • سطح المدينة للأزياء",
    categoryTitleEn: "Birthdays • Rooftop Fashion Editorial",
    badgeAr: "عيد ميلاد فاخر",
    badgeEn: "Fashion Birthday",
    taglineAr: "دعوة عيد ميلاد نسائية فاخرة بطابع مجلة أزياء على سطح المدينة",
    taglineEn: "A sophisticated rooftop fashion-editorial birthday celebration under the stars",
    poemAr: "«تحت أضواء المدينة وسماء النجوم، ندعوكم لمشاركتنا أمسية احتفاء لا تُنسى»",
    poemEn: "Under the starry skyline and silver reflections, join us for an unforgettable rooftop birthday soirée.",
    descAr:
      "تجربة عيد ميلاد نسائية راقية بطابع مجلة أزياء على سطح المدينة، تشمل افتتاحية فيديو وزر توهّج فضي، وحقولاً ديناميكية قابلة للتعديل (الاسم، العمر، التاريخ، الوقت، المكان، الرسالة)، وساعة رقمية للعد التنازلي وتذكرة VIP للرد وخريطة تفاعلية ومعرض صور.",
    descEn:
      "A sophisticated adult woman's rooftop fashion-editorial birthday invitation featuring a video opener with silver-glow reveal, dynamic editable fields, digital fashion clock countdown, VIP guest pass RSVP, functional map link, and curated gallery.",
    groomNameAr: "[اسم صاحبة الميلاد]",
    brideNameAr: "[العمر]",
    groomNameEn: "[Birthday Name]",
    brideNameEn: "[Age]",
    hostsAr: "بدعوة خاصة من الأهل والأصدقاء",
    hostsEn: "Hosted with love by family & friends",
    venueAr: "[المكان]",
    venueEn: "[Venue]",
    cityAr: "دبي",
    cityEn: "Dubai",
    eventDate: "2027-12-26T20:00:00",
    hijriDateAr: "الأحد، 26 ديسمبر 2027 م",
    openerType: "SILK_CURTAINS",
    themeColor: "#C5B3DF",
    accentColor: "#C8D1DF",
    secondaryColor: "#0B1020",
    bgImage: "/images/templates/starlit-fashion-birthday/starlit-rooftop-finale.webp",
    coverPreviewImg: "/images/templates/starlit-fashion-birthday/starlit-rooftop-hero.webp",
    isFullySupported: true,
  },
  "midnight-black-tie": {
    id: "tpl-midnight-black-tie",
    slug: "midnight-black-tie",
    titleAr: "أمسية البلاك تاي الفاخرة",
    titleEn: "Midnight Black Tie",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد الميلاد • نادي خاص بلاك تاي",
    categoryTitleEn: "Birthdays • Black-Tie Private Club",
    badgeAr: "بلاك تاي خاص",
    badgeEn: "Black Tie",
    taglineAr: "دعوة عيد ميلاد رجالية فاخرة داخل نادي خاص بألوان الأسود والذهب المعتّق",
    taglineEn: "A luxury adult men's black-tie private-club birthday invitation in matte black and antique gold",
    poemAr: "«ليلة استثنائية تجمع النخبة في أجواء كلاسيكية راقية، نحتفي فيها بعام جديد من التميّز»",
    poemEn: "An intimate black-tie evening in our private lounge celebrating a defining new chapter.",
    descAr:
      "تجربة عيد ميلاد رجالية فاخرة بهوية النادي الخاص: افتتاحية فيديو وبوابة نحاسية، حقول قابلة للتعديل (الاسم، العمر، التاريخ، الوقت، المكان، قواعد اللبس، الرسالة)، رحلة من ثلاثة فصول داخل اللاونج، عد تنازلي بتصميم ساعة كرونوغراف ذهبية، برنامج أمسية، خريطة وصول وبطاقة VIP للرد.",
    descEn:
      "Luxury private-club black-tie birthday experience featuring a cinematic entrance video, editable dynamic fields, three-chapter lounge story, antique-gold chronograph countdown, program card, functional route map, editorial gallery, and VIP black-and-gold access pass RSVP.",
    groomNameAr: "[اسم صاحب الميلاد]",
    brideNameAr: "[العمر]",
    groomNameEn: "[Birthday Name]",
    brideNameEn: "[Age]",
    hostsAr: "بدعوة خاصة من الأهل والأصدقاء",
    hostsEn: "By private invitation",
    venueAr: "[المكان]",
    venueEn: "[Venue]",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    eventDate: "2027-12-30T21:00:00",
    hijriDateAr: "الخميس، 30 ديسمبر 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#C5A25D",
    accentColor: "#DFC285",
    secondaryColor: "#0B0B0D",
    bgImage: "/images/templates/midnight-black-tie/mbt-toast-finale.webp",
    coverPreviewImg: "/images/templates/midnight-black-tie/mbt-entrance-doors.webp",
    isFullySupported: true,
  },
  "rooftop-after-dark": {
    id: "tpl-rooftop-after-dark",
    slug: "rooftop-after-dark",
    titleAr: "روفتوب بعد الغروب",
    titleEn: "Rooftop After Dark",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد الميلاد • سطح مدينة عصري",
    categoryTitleEn: "Birthdays • Urban Rooftop",
    badgeAr: "سطح المدينة",
    badgeEn: "Rooftop",
    taglineAr: "دعوة عيد ميلاد حضرية على سطح المدينة بالأزرق الكهربائي والبرتقالي المحروق",
    taglineEn: "A modern urban rooftop birthday invitation with electric blue and burnt orange city lighting",
    poemAr: "«فوق أضواء المدينة وسماء الليل المفتوحة، نلتقي للاحتفاء بعام جديد على السطح»",
    poemEn: "Above the wet city streets and glowing skyline, join us on the rooftop after dark.",
    descAr:
      "تجربة عيد ميلاد حضرية على سطح مدينة حديث: افتتاحية فيديو المدينة وانتقال مصعد زجاجي (G ← PH)، وحقول ديناميكية قابلة للتعديل، ورحلة من الشارع إلى السطح، وشاشة LED للعد التنازلي، وبطاقة فعالية حديثة، وخريطة وصول وبطاقة دخول رقمية.",
    descEn:
      "Urban rooftop birthday experience featuring a city video opener, animated glass-elevator transition, dynamic editable variables, street-to-skyline story, futuristic LED countdown display, event card, real route map, varied urban gallery, and digital rooftop access pass RSVP.",
    groomNameAr: "[اسم صاحب الميلاد]",
    brideNameAr: "[العمر]",
    groomNameEn: "[Birthday Name]",
    brideNameEn: "[Age]",
    hostsAr: "بدعوة خاصة من الأهل والأصدقاء",
    hostsEn: "Hosted with friends",
    venueAr: "[المكان]",
    venueEn: "[Venue]",
    cityAr: "دبي",
    cityEn: "Dubai",
    eventDate: "2027-12-31T21:30:00",
    hijriDateAr: "الجمعة، 31 ديسمبر 2027 م",
    openerType: "SILK_CURTAINS",
    themeColor: "#1E90FF",
    accentColor: "#E86A2C",
    secondaryColor: "#0B0D11",
    bgImage: "/images/templates/rooftop-after-dark/rad-party-finale.webp",
    coverPreviewImg: "/images/templates/rooftop-after-dark/rad-street-tower.webp",
    isFullySupported: true,
  },
  "pastel-space-mission": {
    id: "tpl-pastel-space-mission",
    slug: "pastel-space-mission",
    titleAr: "مهمة الفضاء الباستيل",
    titleEn: "Pastel Space Mission",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد ميلاد الأطفال • مغامرة الفضاء",
    categoryTitleEn: "Kids Birthdays • Pastel Space",
    badgeAr: "مغامرة فضاء",
    badgeEn: "Kids Space",
    taglineAr: "دعوة عيد ميلاد أطفال لطيفة في مغامرة فضائية بألوان الباستيل",
    taglineEn: "A friendly pastel space adventure birthday invitation for kids",
    poemAr: "«انضموا إلى كابتن الرحلة في مغامرة لطيفة نحو الكواكب الملونة وقاعدة القمر»",
    poemEn: "Join our little captain for a friendly pastel voyage across planets and twinkling stars.",
    descAr:
      "تجربة عيد ميلاد أطفال تفاعلية: فيديو إطلاق الصاروخ، زر ابدأ المهمة مع عد تنازلي للإطلاق، متغيرات قابلة للتعديل، أربع فصول للقصة (انطلاق المهمة، تعرّف على الكابتن، استكشاف الكواكب، الاحتفال)، لوحة تحكم للعد التنازلي، خريطة قاعدة القمر وبطاقة رائد الفضاء لتأكيد الحضور.",
    descEn:
      "Interactive kids space adventure birthday experience featuring a rocket video opener, launch countdown button, editable variables, four story chapters, mission-control countdown, moon-base route map, gallery, and astronaut mission pass RSVP.",
    groomNameAr: "[اسم الطفل]",
    brideNameAr: "[العمر]",
    groomNameEn: "[Child Name]",
    brideNameEn: "[Age]",
    hostsAr: "بدعوة محبة من العائلة",
    hostsEn: "Hosted with love by family",
    venueAr: "[المكان]",
    venueEn: "[Venue]",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    eventDate: "2028-01-08T16:00:00",
    hijriDateAr: "السبت، 8 يناير 2028 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#8A74C9",
    accentColor: "#67A7D6",
    secondaryColor: "#EAF4FC",
    bgImage: "/images/templates/pastel-space-mission/psm-celebration-party.webp",
    coverPreviewImg: "/images/templates/pastel-space-mission/psm-rocket-launch.webp",
    isFullySupported: true,
  },
  "safari-storybook": {
    id: "tpl-safari-storybook",
    slug: "safari-storybook",
    titleAr: "حكاية السفاري",
    titleEn: "Safari Storybook",
    category: "CELEBRATION",
    categoryTitleAr: "أعياد ميلاد الأطفال • كتاب قصص السفاري",
    categoryTitleEn: "Kids Birthdays • Safari Storybook",
    badgeAr: "كتاب قصص",
    badgeEn: "Storybook",
    taglineAr: "دعوة عيد ميلاد أطفال على شكل كتاب قصص سفاري دافئ",
    taglineEn: "A magical safari storybook adventure birthday invitation for kids",
    poemAr: "«افتحوا صفحات كتاب السفاري لتشاركونا أجمل مغامرة عيد ميلاد مع الأصدقاء»",
    poemEn: "Open the pages of our safari storybook to join a joyful birthday adventure.",
    descAr:
      "تجربة عيد ميلاد أطفال تفاعلية: فيديو كتاب القصص، زر فتح الكتاب بحركة تقليب الصفحات، متغيرات قابلة للتعديل، أربعة فصول للحكاية (بداية القصة، مسار السفاري، لقاء الحيوانات، مخيم عيد الميلاد)، عد تنازلي بشكل بوصلة، صفحة تفاصيل المخيم، خريطة الوصول وبطاقة المستكشف لتأكيد الحضور.",
    descEn:
      "Interactive safari storybook birthday experience featuring a storybook video opener, page-turn reveal, editable variables, four illustrated chapters, safari compass countdown, storybook event page, route map, gallery, explorer RSVP card, and gentle book-closing finale.",
    groomNameAr: "[اسم الطفل]",
    brideNameAr: "[العمر]",
    groomNameEn: "[Child Name]",
    brideNameEn: "[Age]",
    hostsAr: "بدعوة محبة من العائلة",
    hostsEn: "Hosted with love by family",
    venueAr: "[المكان]",
    venueEn: "[Venue]",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    eventDate: "2028-01-15T16:00:00",
    hijriDateAr: "السبت، 15 يناير 2028 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#6F8668",
    accentColor: "#C67048",
    secondaryColor: "#FAF5EB",
    bgImage: "/images/templates/safari-storybook/ssb-camp-finale.webp",
    coverPreviewImg: "/images/templates/safari-storybook/ssb-book-cover.webp",
    isFullySupported: true,
  },
  "winter-opera-gala": {
    id: "tpl-winter-opera-gala",
    slug: "winter-opera-gala",
    titleAr: "ليلة الأوبرا الملكية الشتوية",
    titleEn: "Winter Opera Gala",
    category: "CELEBRATION",
    categoryTitleAr: "حفلات ملكية • أوبرا شتوية",
    categoryTitleEn: "Royal Galas • Winter Opera",
    badgeAr: "إصدار ملكي",
    badgeEn: "Royal Opera",
    taglineAr: "تجربة قصر أوبرا شتوي بستائر مخملية قرمزية وإضاءة ذهبية",
    taglineEn: "A cinematic winter royal opera palace invitation with crimson velvet curtains",
    poemAr: "«تحت تساقط الثلج وتوهّج الثريات الملكية، نتشرّف بدعوتكم إلى أمسية لا تُنسى»",
    poemEn: "Beneath gently falling snow and crystal chandeliers, we invite you to a timeless winter opera evening.",
    descAr:
      "دعوة سينمائية فاخرة: مقدمة فيديو مع أدوات التحكم الكاملة، ستائر مخملية قرمزية تفتح وتغلق تفاعلياً، أربع فصول مسرحية، تخصيص ديناميكي كامل مع حفظ تلقائي (localStorage)، رفع/استبدال/قص الصور والفيديو، ساعة أوبرا ذهبية، خريطة وتذكرة دخول مسرح RSVP.",
    descEn:
      "Cinematic royal winter opera invitation with multi-clip video intro controls, interactive crimson velvet curtains, four theatrical chapters, persistent personalization and media uploads, antique-gold opera clock countdown, theatrical program, real map navigation, and theatre admission ticket RSVP.",
    groomNameAr: "[اسم ضيف الشرف]",
    brideNameAr: "[المناسبة]",
    groomNameEn: "[Guest of Honor]",
    brideNameEn: "[Occasion]",
    hostsAr: "بدعوة كريمة من المضيفين",
    hostsEn: "Hosted with honor",
    venueAr: "قصر الأوبرا الملكي",
    venueEn: "Royal Opera Palace",
    cityAr: "فيينا / الرياض",
    cityEn: "Riyadh",
    eventDate: "2028-01-22T20:00:00",
    hijriDateAr: "السبت، 22 يناير 2028 م",
    openerType: "SILK_CURTAINS",
    themeColor: "#C9A45C",
    accentColor: "#5C0D1B",
    secondaryColor: "#0A0D16",
    bgImage: "/images/templates/winter-opera-gala/wog-grand-banquet.webp",
    coverPreviewImg: "/images/templates/winter-opera-gala/wog-palace-snow.webp",
    isFullySupported: true,
  },
  "saffron-mehfil": {
    id: "tpl-saffron-mehfil",
    slug: "saffron-mehfil",
    titleAr: "إشراقة الفرح — حفلات الخطوبة والبهجة",
    titleEn: "Saffron Gala & Festive E-Card",
    category: "CELEBRATION",
    categoryTitleAr: "مناسبات واحتفالات • طابع Pacewalk",
    categoryTitleEn: "Galas & Occasions • Pacewalk Festive",
    badgeAr: "ليلة بهجة",
    badgeEn: "Festive Gala",
    taglineAr: "مظروف زعفران دافئ مزين بالياسمين الذهبي لحفلات الخطوبة والغمرة والسهرات العائلية",
    taglineEn: "Warm saffron-gold floral card inspired by Pacewalk festive e-cards for engagements and galas",
    poemAr: "«أشرقت أنوار الفرح وتفتّحت أزهار الأنس، أهلاً بكم في أمسية تفيض بهجةً ووداً»",
    poemEn: "Golden lanterns and saffron blossoms glow as we welcome loved ones to celebrate together.",
    descAr:
      "بطاقة احتفالية نابضة بالحياة بألوان الزعفران والعنبر وزهور الياسمين، مصممة لليالي الخطوبة والملكة والغمرة واللقاءات العائلية مع فيديو ريلز احتفالي جاهز.",
    descEn:
      "Vibrant saffron-and-amber floral invitation crafted for engagements, henna nights, and milestone galas with instant animated video reel support.",
    groomNameAr: "نايف بن سعد",
    brideNameAr: "الجوري بنت فهد",
    groomNameEn: "Naif bin Saad",
    brideNameEn: "Al-Jouri bint Fahad",
    hostsAr: "عائلة القحطاني وعائلة السبيعي الكرام",
    hostsEn: "The Al-Qahtani & Al-Subaie Families",
    venueAr: "تراس قصر الياسمين — جدة",
    venueEn: "Yasmin Palace Terrace — Jeddah",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-03-19T19:30:00",
    hijriDateAr: "الجمعة، 19 مارس 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#E6A845",
    accentColor: "#FDE68A",
    secondaryColor: "#2A1914",
    bgImage: "/branding/wedding_templates/theme_art_bustan.svg",
    coverPreviewImg: "/branding/wedding_templates/theme_cover_bustan.svg",
    isFullySupported: true,
  },
  "executive-summit": {
    id: "tpl-executive-summit",
    slug: "executive-summit",
    titleAr: "قمة النخبة للمؤتمرات — الملتقى التنفيذي",
    titleEn: "Executive Summit & Leadership Forum",
    category: "CORPORATE",
    categoryTitleAr: "المؤتمرات والقمم • تصميم تنفيذي",
    categoryTitleEn: "Conferences & Summits • Executive VIP",
    badgeAr: "مؤتمرات وقمم",
    badgeEn: "Executive VIP",
    taglineAr: "ظرف تنفيذي داكن بختم ذهبي يفتح على جدول الجلسات والمنصة وتأكيد مقعد VIP",
    taglineEn: "Executive obsidian-gold envelope unveiling summit agenda, keynote podium, and VIP RSVP pass",
    poemAr: "«تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه — أهلاً بكم في قمة النخبة للمؤتمرات»",
    poemEn: "Your distinguished presence enriches our executive dialogue and shapes the future of innovation.",
    descAr:
      "بطاقة رسمية رفيعة المستوى للمؤتمرات والمنتديات والقمم المؤسسية: جدول متحدثين، تسجيل حضور كبار الشخصيات، وتصريح دخول QR فوري.",
    descEn:
      "Refined institutional invitation built for executive summits, leadership conferences, and corporate forums with agenda highlights and QR passes.",
    groomNameAr: "قمة الابتكار",
    brideNameAr: "الملتقى التنفيذي",
    groomNameEn: "Innovation Summit",
    brideNameEn: "Executive Forum",
    hostsAr: "الهيئة العليا للمؤتمر ومجلس الشركاء",
    hostsEn: "Executive Organizing Committee & Partners",
    venueAr: "مركز الملك عبدالعزيز الدولي للمؤتمرات",
    venueEn: "King Abdulaziz International Conference Center",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-10-18T09:00:00",
    hijriDateAr: "الاثنين، 18 أكتوبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#D4AF37",
    accentColor: "#F5DFB0",
    secondaryColor: "#141A24",
    bgImage: "/images/templates/executive-summit/vip-networking.webp",
    coverPreviewImg: "/images/templates/executive-summit/cover.webp",
    isFullySupported: true,
  },
  "leadership-majlis": {
    id: "tpl-leadership-majlis",
    slug: "leadership-majlis",
    titleAr: "مجلس الريادة — القمة التنفيذية السعودية",
    titleEn: "Leadership Majlis — Royal Executive Council",
    category: "CORPORATE",
    categoryTitleAr: "المؤتمرات والأعمال • هوية نجدية معاصرة",
    categoryTitleEn: "Conferences & Business • Najdi Royal",
    badgeAr: "مجلس الريادة",
    badgeEn: "Royal Majlis",
    taglineAr: "بوابة نجدية زمردية مذهّبة تنفتح بتأثيرات Parallax على القاعة الرئيسية والضيافة السعودية وتصريح QR",
    taglineEn: "Emerald-gold Najdi palace gate opening with parallax choreography to plenary halls, hospitality, and QR pass",
    poemAr: "«تشريفكم يثري حوارات هذا المجلس المبارك، ويسعدنا الترحيب بكم في رحاب الريادة والضيافة الأصيلة»",
    poemEn: "Your distinguished presence enriches our executive council in the spirit of authentic Saudi hospitality.",
    descAr:
      "قالب فاخر بهوية سعودية معاصرة للمؤتمرات والمجالس التنفيذية: زخارف نجدية هندسية، عد تنازلي، متحدثون، معرض صور متكامل، وتأكيد حضور VIP.",
    descEn:
      "Contemporary Saudi royal conference invitation featuring Najdi geometric craftsmanship, keynote leaders, parallax galleries, and instant VIP QR pass.",
    groomNameAr: "مجلس الريادة",
    brideNameAr: "الملتقى التنفيذي",
    groomNameEn: "Leadership Majlis",
    brideNameEn: "Executive Council",
    hostsAr: "الأمانة العامة لمجلس الريادة والشركاء",
    hostsEn: "Leadership Majlis Secretariat & Partners",
    venueAr: "قصر مجلس الريادة للمؤتمرات",
    venueEn: "Leadership Majlis Conference Palace",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-11-14T18:00:00",
    hijriDateAr: "الأحد، 14 نوفمبر 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#C9A24D",
    accentColor: "#E8CE82",
    secondaryColor: "#0B3B2E",
    bgImage: "/images/templates/leadership-majlis/majlis-hall.webp",
    coverPreviewImg: "/images/templates/leadership-majlis/palace-arrival.webp",
    isFullySupported: true,
  },
  "future-horizon": {
    id: "tpl-future-horizon",
    slug: "future-horizon",
    titleAr: "آفاق المستقبل — قمة الابتكار والتقنية",
    titleEn: "Future Horizon — Global Innovation Summit",
    category: "CORPORATE",
    categoryTitleAr: "المؤتمرات والأعمال • هوية مستقبلية",
    categoryTitleEn: "Conferences & Business • Futuristic",
    badgeAr: "آفاق المستقبل",
    badgeEn: "Future Tech",
    taglineAr: "بوابة أفق ضوئية بالأزرق الكهربائي والبنفسجي تنفتح على قاعة بانورامية للذكاء الاصطناعي والتنقل المستقبلي",
    taglineEn: "Electric-blue and violet optical aperture opening to AI, robotics, and autonomous mobility showcases",
    poemAr: "نجمع روّاد الذكاء الاصطناعي والتنقل المستقبلي وصنّاع القرار لرسم ملامح العقود القادمة من الابتكار والشراكات الدولية.",
    poemEn: "Uniting AI pioneers, mobility architects, and global investors to shape the next decades of innovation and strategic alliances.",
    descAr:
      "قالب مؤتمرات وتقنية مستقبلي فاخر باللون الكحلي الليلي والأزرق الكهربائي والبنفسجي والفضي: جدول جلسات بفلتر مسارات، متحدثون، معرض تفاعلي، خريطة، وتأكيد حضور بشارة QR.",
    descEn:
      "Futuristic conference suite in midnight navy, electric blue, cyan, violet, and metallic silver with track-filtered agenda, keynote roster, interactive gallery, map, and holographic QR pass.",
    groomNameAr: "آفاق المستقبل",
    brideNameAr: "قمة الابتكار العالمي",
    groomNameEn: "Future Horizon",
    brideNameEn: "Global Innovation Summit",
    hostsAr: "الاتحاد الدولي لتقنيات المستقبل والشركاء",
    hostsEn: "Global Future Technologies Alliance & Partners",
    venueAr: "مركز آفاق المستقبل للمؤتمرات والابتكار",
    venueEn: "Future Horizon Innovation Pavilion",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-12-08T09:00:00",
    hijriDateAr: "الأربعاء، 8 ديسمبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#2E8BFF",
    accentColor: "#38E8FF",
    secondaryColor: "#0B1226",
    bgImage: "/images/templates/future-horizon/horizon-auditorium.webp",
    coverPreviewImg: "/images/templates/future-horizon/pavilion-arrival.webp",
    isFullySupported: true,
  },
  "royal-celebration-night": {
    id: "tpl-royal-celebration-night",
    slug: "royal-celebration-night",
    titleAr: "ليلة الاحتفال الملكية — سهرة الكريستال والذهب",
    titleEn: "Royal Celebration Night — Crystal & Gold Gala",
    category: "CELEBRATION",
    categoryTitleAr: "الاحتفالات والتخرج • سهرة ملكية",
    categoryTitleEn: "Galas & Graduation • Royal Night",
    badgeAr: "سهرة ملكية",
    badgeEn: "Royal Gala",
    taglineAr: "بوابة ملكية بالسجاد القرمزي والبنفسجي تنفتح على قاعة الثريات الكريستالية وكعكة الشامبانيا المذهّبة وتأكيد الحضور",
    taglineEn: "Royal velvet palace entrance opening to crystal chandeliers, champagne-gold cake, gallery, and VIP pass",
    poemAr: "«تزدان ليلتنا بحضوركم الكريم، وتكتمل بهجة الاحتفال تحت أضواء الثريات الكريستالية في أمسية لا تُنسى»",
    poemEn: "Our royal evening glows brightest in your presence beneath crystal chandeliers and timeless elegance.",
    descAr:
      "قالب احتفالات ملكية فاخر بالذهب الشامبانيا والأسود المطفي والعاجي والبنفسجي الملكي: عد تنازلي، برنامج الأمسية، موسيقى هادئة، معرض صور، خريطة، وتأكيد حضور ببطاقة QR.",
    descEn:
      "Opulent celebration template in champagne gold, matte black, warm ivory, royal purple, and crystal highlights with timeline, ambient audio, gallery, map, and QR pass.",
    groomNameAr: "ليلة الاحتفال الملكية",
    brideNameAr: "أمسية التتويج",
    groomNameEn: "Royal Celebration Night",
    brideNameEn: "Grand Gala",
    hostsAr: "لجنة الاحتفال الملكية",
    hostsEn: "Royal Gala Hosting Committee",
    venueAr: "قاعة الكريستال الملكية",
    venueEn: "Royal Crystal Grand Ballroom",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-09-24T20:00:00",
    hijriDateAr: "الجمعة، 24 سبتمبر 2027 م",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#DFC082",
    accentColor: "#9F67FF",
    secondaryColor: "#14101A",
    bgImage: "/images/templates/royal-celebration-night/grand-hall.webp",
    coverPreviewImg: "/images/templates/royal-celebration-night/palace-entrance.webp",
    isFullySupported: true,
  },
  "joy-garden": {
    id: "tpl-joy-garden",
    slug: "joy-garden",
    titleAr: "حديقة البهجة — احتفال الربيع النهاري",
    titleEn: "Joy Garden — Daylight Celebration",
    category: "CELEBRATION",
    categoryTitleAr: "الاحتفالات والتخرج • حديقة نهارية",
    categoryTitleEn: "Galas & Graduation • Daylight Garden",
    badgeAr: "حديقة البهجة",
    badgeEn: "Joy Garden",
    taglineAr: "بوابة ورود نهارية بألوان الوردي الناعم والخوخي والنعناعي تنفتح على فيلم الحديقة والبرنامج وتأكيد الحضور",
    taglineEn: "Soft-pink and mint floral garden archway opening to a sunlit celebration film, cake timeline, and RSVP",
    poemAr: "«بين أزهار الحديقة ونسيم النهار الجميل، نسعد بمشاركتكم فرحتنا في يومٍ تفيض لحظاته بالود والبهجة»",
    poemEn: "Beneath sunlit floral arches and gentle garden breezes, we warmly invite you to share in our joyful celebration.",
    descAr:
      "قالب احتفالات نهاري فاخر بألوان الوردي الناعم والخوخي والنعناعي والعاجي: فيلم افتتاحي 9:16، عد تنازلي، برنامج اليوم، معرض صور، خريطة، وتأكيد حضور ببطاقة QR.",
    descEn:
      "Daylight garden invitation in soft pink, peach, mint green, warm ivory, and light champagne gold with 9:16 film, timeline, gallery, map, and QR pass.",
    groomNameAr: "حديقة البهجة",
    brideNameAr: "احتفال الربيع",
    groomNameEn: "Joy Garden",
    brideNameEn: "Daylight Gala",
    hostsAr: "عائلة آل منصور الكرام",
    hostsEn: "Al-Mansour Family",
    venueAr: "حديقة الياسمين للاحتفالات",
    venueEn: "Yasmin Garden Pavilion",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-04-16T16:00:00",
    hijriDateAr: "الجمعة، 16 أبريل 2027 م",
    openerType: "FLORAL_ENVELOPE",
    themeColor: "#F2BCC9",
    accentColor: "#C7A66B",
    secondaryColor: "#A9CBB7",
    bgImage: "/images/templates/joy-garden/garden-panorama.webp",
    coverPreviewImg: "/images/templates/joy-garden/garden-entrance.webp",
    isFullySupported: true,
  },
  "anime-kids-adventure": {
    id: "tpl-anime-kids-adventure",
    slug: "anime-kids-adventure",
    titleAr: "مغامرة الأطفال الأنمي — رحلة قوس قزح",
    titleEn: "Anime Kids Adventure — Rainbow Quest",
    category: "CELEBRATION",
    categoryTitleAr: "أنمي الأعياد والأطفال • مغامرة أصلية",
    categoryTitleEn: "Anime Eid & Kids • Original Fantasy",
    badgeAr: "مغامرة أنمي",
    badgeEn: "Anime Quest",
    taglineAr: "بوابة الغابة السحرية بشخصيات أنمي أصلية تنفتح على فيلم المغامرة، كعكة قوس قزح، وخريطة المحطات التفاعلية",
    taglineEn: "Original anime fantasy arch opening to a 9:16 adventure video, rainbow cake, and interactive quest map",
    poemAr: "«أهلاً بأبطالنا الصغار في رحلة مليئة بالضحكات والبالونات وكعكة قوس قزح والمفاجآت السعيدة!»",
    poemEn: "Welcome young explorers to a magical day filled with balloons, rainbow cake, quests, and joyful surprises!",
    descAr:
      "قالب أنمي أطفال أصلي بالأزرق السماوي والأصفر المشرق والمرجاني والوردي واللافندر: فيلم 9:16، عد تنازلي، خريطة محطات تفاعلية، معرض، خريطة مكان، وبطاقة RSVP.",
    descEn:
      "Original anime fantasy party suite in sky blue, bright yellow, coral orange, pink, and lavender with 9:16 video, interactive quest map, gallery, and QR badge.",
    groomNameAr: "أبطال المغامرة",
    brideNameAr: "قلعة الأحلام",
    groomNameEn: "Adventure Crew",
    brideNameEn: "Dream Castle",
    hostsAr: "عائلة أبطال المغامرة",
    hostsEn: "Adventure Party Hosts",
    venueAr: "حديقة المغامرات السحرية",
    venueEn: "Magic Adventure Garden",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-21T16:30:00",
    hijriDateAr: "الجمعة، 21 مايو 2027 م",
    openerType: "FLORAL_ENVELOPE",
    themeColor: "#38BDF8",
    accentColor: "#FACC15",
    secondaryColor: "#A78BFA",
    bgImage: "/images/templates/anime-kids-adventure/party-celebration.webp",
    coverPreviewImg: "/images/templates/anime-kids-adventure/adventure-entrance.webp",
    isFullySupported: true,
  },
  "pearl-palace-wedding": {
    id: "tpl-pearl-palace-wedding",
    slug: "pearl-palace-wedding",
    titleAr: "ليلة اللؤلؤ الملكية — زفاف زمردي",
    titleEn: "Pearl Palace Wedding — Emerald Suite",
    category: "WEDDING",
    categoryTitleAr: "زفاف ملكي كلاسيكي • ليلة اللؤلؤ",
    categoryTitleEn: "Royal Classic Wedding • Pearl Palace",
    badgeAr: "ليلة اللؤلؤ",
    badgeEn: "Pearl Palace",
    taglineAr: "قصر اللؤلؤ والزمرد ينفتح على إطار القوس الملكي وفيلم زفاف 9:16 وتفاصيل الخواتم وقاعة الثريات",
    taglineEn: "Emerald pearl palace opening to a royal arched dome 9:16 wedding film, ring details, and grand ballroom",
    poemAr: "«في ليلة تضيؤها الثريات ويملؤها عبير الورد الأبيض واللؤلؤ، نتشرف بدعوتكم لمشاركتنا فرحة العمر.»",
    poemEn: "Beneath emerald velvet drapes and glowing chandeliers, we warmly invite you to celebrate our timeless wedding evening.",
    descAr:
      "قالب زفاف ملكي بالعاجي اللؤلؤي والذهبي الشامبانيا والأخضر الزمردي العميق مع 5 مشاهد حصرية، قوس ملكي للفيديو 9:16، عد تنازلي، خريطة، وRSVP.",
    descEn:
      "Opulent palace wedding suite in pearl ivory, champagne gold, deep emerald green, white roses, and warm beige with royal arch video, map, and RSVP pass.",
    groomNameAr: "راشد",
    brideNameAr: "نورة",
    groomNameEn: "Rashed",
    brideNameEn: "Noura",
    hostsAr: "عائلة آل فهد وعائلة آل منصور الكرام",
    hostsEn: "The Fahad & Mansour Families",
    venueAr: "قصر اللؤلؤ الملكي للاحتفالات",
    venueEn: "Pearl Palace Ballroom",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-06-25T20:00:00",
    hijriDateAr: "الجمعة، 25 يونيو 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#0F3D31",
    accentColor: "#C6A25E",
    secondaryColor: "#EFE6D8",
    bgImage: "/images/templates/pearl-palace-wedding/pearl-couple.webp",
    coverPreviewImg: "/images/templates/pearl-palace-wedding/pearl-exterior.webp",
    isFullySupported: true,
  },
  "spring-garden-wedding": {
    id: "tpl-spring-garden-wedding",
    slug: "spring-garden-wedding",
    titleAr: "حدائق الربيع — زفاف رومانسي",
    titleEn: "Spring Garden Wedding — Olive & Rose",
    category: "WEDDING",
    categoryTitleAr: "زفاف حديقة ربيعية • زيتون وورود",
    categoryTitleEn: "Spring Garden Wedding • Olive & Rose",
    badgeAr: "حدائق الربيع",
    badgeEn: "Spring Garden",
    taglineAr: "حديقة الزيتون تنفتح على إطار القوس الملكي وفيلم زفاف 9:16، نزهة البستان، تفاصيل الخواتم ومأدبة الغروب",
    taglineEn: "Olive garden opening to a royal arched dome 9:16 wedding film, sunlit stroll, wax seal rings, and sunset banquet",
    poemAr: "«تحت أشجار الزيتون وعبق أزهار الربيع، ندعوكم لمشاركتنا بداية رحلتنا معاً في أمسية دافئة يغمرها الفرح.»",
    poemEn: "Beneath sunlit olive trees and spring blossoms, we warmly invite you to celebrate the beginning of our forever.",
    descAr:
      "قالب زفاف ربيعي بالوردي الباودر والأخضر الزيتوني والعاجي الدافئ والذهبي الخفيف والخوخي مع 5 مشاهد حصرية، قوس ملكي للفيديو 9:16، عد تنازلي، خريطة، وRSVP.",
    descEn:
      "Romantic spring garden wedding suite in powder pink, olive green, warm ivory, light gold, peach, and soft beige with royal arch video, map, and RSVP pass.",
    groomNameAr: "كريم",
    brideNameAr: "تالا",
    groomNameEn: "Kareem",
    brideNameEn: "Tala",
    hostsAr: "عائلة آل منصور وعائلة آل خالد الكرام",
    hostsEn: "The Mansour & Khalid Families",
    venueAr: "حديقة الزيتون للاحتفالات",
    venueEn: "Olive Spring Garden",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-04-30T17:00:00",
    hijriDateAr: "الجمعة، 30 أبريل 2027 م",
    openerType: "FLORAL_ENVELOPE",
    themeColor: "#7E8F72",
    accentColor: "#C9AE74",
    secondaryColor: "#EBC3C5",
    bgImage: "/images/templates/spring-garden-wedding/spring-arch.webp",
    coverPreviewImg: "/images/templates/spring-garden-wedding/spring-banquet.webp",
    isFullySupported: true,
  },
  "spring-garden-story": {
    id: "tpl-spring-garden-story",
    slug: "spring-garden-story",
    titleAr: "حدائق الربيع التفاعلية — رحلة زفاف",
    titleEn: "Spring Garden Story — Interactive Wedding",
    category: "WEDDING",
    categoryTitleAr: "زفاف حديقة تفاعلي • رحلة نباتية",
    categoryTitleEn: "Interactive Garden Wedding • Story",
    badgeAr: "رحلة تفاعلية",
    badgeEn: "Garden Story",
    taglineAr: "بوابة البيت الزجاجي تفتح على رحلة من 8 فصول: محطات نباتية غير متشابهة، انعكاس الماء، تكبير الخواتم، وخريطة مرسومة",
    taglineEn: "Conservatory gate opening to an 8-chapter botanical journey with varied frames, water reflection, macro ring zoom & clipboard RSVP",
    poemAr: "«هنا تبدأ حكايتنا بين أشجار الزيتون وورود الربيع، ندعوكم لمشاركتنا هذه الرحلة الجميلة حتى غروب الفرح.»",
    poemEn: "Walk with us from the sunlit conservatory gate through olive arches and rose walls to our sunset celebration.",
    descAr:
      "قالب زفاف تفاعلي فريد بالزيتوني والوردي المغبر والعاجي والخوخي والذهبي المعتق: 7 مشاهد فريدة، فيديو بوابة، خريطة مرسومة وRSVP على لوحة خشبية.",
    descEn:
      "Unique interactive garden wedding journey with 7 curated scenes, conservatory gate video, macro ring zoom, hand-drawn trail map & wooden clipboard RSVP.",
    groomNameAr: "زياد",
    brideNameAr: "مريم",
    groomNameEn: "Ziad",
    brideNameEn: "Mariam",
    hostsAr: "عائلة آل فهد وعائلة آل منصور الكرام",
    hostsEn: "The Fahad & Mansour Families",
    venueAr: "حديقة البيت الزجاجي للاحتفالات",
    venueEn: "Glass Conservatory Gardens",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-07T17:30:00",
    hijriDateAr: "الجمعة، 7 مايو 2027 م",
    openerType: "FLORAL_ENVELOPE",
    themeColor: "#6D7F61",
    accentColor: "#B89A62",
    secondaryColor: "#D8A9A8",
    bgImage: "/images/templates/spring-garden-story/story-meadow.webp",
    coverPreviewImg: "/images/templates/spring-garden-story/story-greenhouse.webp",
    isFullySupported: true,
  },
  "celestial-blue-prince": {
    id: "tpl-celestial-blue-prince",
    slug: "celestial-blue-prince",
    titleAr: "أمير القمر الأزرق — بشارة مولود",
    titleEn: "Celestial Blue Prince — Baby Boy",
    category: "NEWBORN",
    categoryTitleAr: "قدوم مولود • أمير القمر الأزرق",
    categoryTitleEn: "Newborn Arrival • Celestial Prince",
    badgeAr: "القمر الأزرق",
    badgeEn: "Celestial Prince",
    taglineAr: "بوابة القمر الأزرق تنفتح على فيلم استقبال 9:16، المهد الملكي، كعكة الهلال، وتفاصيل الأمير الصغير",
    taglineEn: "Celestial arch opening to a 9:16 reception film, golden crescent cradle, four-tier cake, and royal details",
    poemAr: "«بورك لكم في الموهوب وشكرتم الواهب، أشرقت سمانا بقدوم أميرنا الصغير ويسعدنا تشريفكم لمشاركتنا فرحتنا.»",
    poemEn: "Beneath a sky of golden stars and crescent light, we joyfully invite you to welcome our little prince.",
    descAr:
      "قالب قدوم مولود ذكر فاخر بالكحلي العميق والأزرق السماوي والعاجي الناعم والذهبي الشامبانيا مع 6 مشاهد حصرية، فيلم 9:16، عد تنازلي، خريطة، وRSVP.",
    descEn:
      "Royal baby boy arrival suite in deep navy blue, sky blue, soft ivory, champagne gold, and pearl white with 6 scenes, 9:16 video, map, and RSVP pass.",
    groomNameAr: "أميرنا الصغير",
    brideNameAr: "أمير القمر الأزرق",
    groomNameEn: "Little Prince",
    brideNameEn: "Celestial Blue Prince",
    hostsAr: "عائلة آل خالد الكرام",
    hostsEn: "The Khalid Family",
    venueAr: "قاعة القمر الأزرق الملكية",
    venueEn: "Celestial Blue Ballroom",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-06-11T16:00:00",
    hijriDateAr: "الجمعة، 11 يونيو 2027 م",
    openerType: "SILK_RIBBON",
    themeColor: "#102341",
    accentColor: "#C8A563",
    secondaryColor: "#7FAED4",
    bgImage: "/images/templates/celestial-blue-prince/prince-crib.webp",
    coverPreviewImg: "/images/templates/celestial-blue-prince/prince-entrance.webp",
    isFullySupported: true,
  },
  "royal-baby-oasis": {
    id: "tpl-royal-baby-oasis",
    slug: "royal-baby-oasis",
    titleAr: "واحة المولود الملكية — بشارة مولود",
    titleEn: "Royal Baby Oasis — Newborn Arrival",
    category: "NEWBORN",
    categoryTitleAr: "قدوم مولود • استقبال ملكي",
    categoryTitleEn: "Newborn Arrival • Royal Oasis",
    badgeAr: "واحة المولود",
    badgeEn: "Baby Oasis",
    taglineAr: "مهد التاج الذهبي ينفتح على فيلم استقبال 9:16، معرض الصور الملكية، وتخصيص كامل لمولود ذكر أو أنثى",
    taglineEn: "Golden crown canopy opening to a 9:16 reception film, royal gallery, and boy/girl/neutral presets",
    poemAr: "«بورك لكم في الموهوب وشكرتم الواهب، نسعد بدعوتكم لمشاركتنا فرحة قدوم مولودنا الغالي في واحة من السكينة والجمال.»",
    poemEn: "Welcome our precious little blessing! Join us in celebrating this joyful arrival in an oasis of ivory, sky blue, and champagne gold.",
    descAr:
      "قالب قدوم مولود فاخر بالعاجي الدافئ والذهبي الشامبانيا والأزرق السماوي وأخضر الساج والأبيض اللؤلؤي، يدعم مولود ذكر/أنثى/محايد مع فيديو 9:16، عد تنازلي، خريطة، وRSVP.",
    descEn:
      "Luxury newborn arrival suite in warm ivory, champagne gold, sky blue, sage green, and pearl white with gender presets, 9:16 video, countdown, map, and RSVP pass.",
    groomNameAr: "مولودنا الغالي",
    brideNameAr: "واحة المولود الملكية",
    groomNameEn: "Little Prince",
    brideNameEn: "Royal Baby Oasis",
    hostsAr: "عائلة آل خالد الكرام",
    hostsEn: "The Khalid Family",
    venueAr: "قاعة واحة القصر للاستقبال",
    venueEn: "Royal Oasis Reception Hall",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-14T16:00:00",
    hijriDateAr: "الجمعة، 14 مايو 2027 م",
    openerType: "SILK_RIBBON",
    themeColor: "#C9A461",
    accentColor: "#8EB8D8",
    secondaryColor: "#98B09A",
    bgImage: "/images/templates/royal-baby-oasis/oasis-nursery.webp",
    coverPreviewImg: "/images/templates/royal-baby-oasis/oasis-canopy.webp",
    isFullySupported: true,
  },
  "rose-pearl-princess": {
    id: "tpl-rose-pearl-princess",
    slug: "rose-pearl-princess",
    titleAr: "أميرة الورد واللؤلؤ — بشارة مولودة",
    titleEn: "Rose Pearl Princess — Baby Girl",
    category: "NEWBORN",
    categoryTitleAr: "قدوم مولود • أميرة الورد واللؤلؤ",
    categoryTitleEn: "Newborn Arrival • Rose Pearl",
    badgeAr: "أميرة اللؤلؤ",
    badgeEn: "Rose Pearl",
    taglineAr: "قاعة الورد واللؤلؤ تنفتح على فيلم استقبال 9:16، المهد الملكي، كعكة اللؤلؤ، وتفاصيل الأحذية والهدايا",
    taglineEn: "Rose & pearl hall opening to a 9:16 reception film, royal canopy crib, four-tier cake, and pearl keepsake details",
    poemAr: "«بكل حب وفرح نستقبل أميرتنا الصغيرة التي أنارت دنيانا، ويسعدنا تشريفكم لمشاركتنا هذه اللحظات الدافئة.»",
    poemEn: "With endless love and grace, we welcome our little princess! Join us in celebrating her arrival amid roses and pearls.",
    descAr:
      "قالب قدوم مولودة أنثوي فاخر بالوردي البلاش والأبيض اللؤلؤي والعاجي والذهبي الشامبانيا واللافندر مع فيديو 9:16، عد تنازلي، خريطة، معرض، وRSVP.",
    descEn:
      "Soft luxury baby girl suite in blush pink, pearl white, warm ivory, champagne gold, and light lavender with 9:16 video, gallery, map, and RSVP pass.",
    groomNameAr: "أميرتنا الصغيرة",
    brideNameAr: "أميرة الورد واللؤلؤ",
    groomNameEn: "Little Princess",
    brideNameEn: "Rose Pearl Princess",
    hostsAr: "عائلة آل منصور الكرام",
    hostsEn: "The Mansour Family",
    venueAr: "قاعة اللؤلؤ للاستقبال",
    venueEn: "Pearl Reception Hall",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-05-28T16:30:00",
    hijriDateAr: "الجمعة، 28 مايو 2027 م",
    openerType: "SILK_RIBBON",
    themeColor: "#EFAFC1",
    accentColor: "#C8A26A",
    secondaryColor: "#D4C4E6",
    bgImage: "/images/templates/rose-pearl-princess/princess-crib.webp",
    coverPreviewImg: "/images/templates/rose-pearl-princess/princess-hall.webp",
    isFullySupported: true,
  },
  "royal-rose-palace": {
    id: "tpl-royal-rose-palace",
    slug: "royal-rose-palace",
    titleAr: "قصر الورد الملكي — زفاف فاخر",
    titleEn: "Royal Rose Palace — Wedding Suite",
    category: "WEDDING",
    categoryTitleAr: "زفاف ملكي كلاسيكي • قصر الورد",
    categoryTitleEn: "Royal Classic Wedding • Palace",
    badgeAr: "قصر ملكي",
    badgeEn: "Royal Palace",
    taglineAr: "سلالم القصر الملكي تنفتح على فيلم زفاف 9:16، بورتريه العروسين، أبواب القصر الذهبية، ومأدبة المساء",
    taglineEn: "Grand palace staircase opening to a 9:16 wedding film, couple portrait, gilded doors, and twilight banquet",
    poemAr: "«وبارك الله لهما وبارك عليهما وجمع بينهما في خير… نتشرف بدعوتكم لحضور حفل زفافنا في ليلة يملؤها الورد والسكينة.»",
    poemEn: "Two hearts, one timeless palace evening. We joyfully invite you to celebrate our wedding beneath olive arches and white roses.",
    descAr:
      "قالب زفاف ملكي بالعاجي والوردي البلاش والذهبي الشامبانيا والأخضر الزيتوني مع 6 مشاهد حصرية، فيلم 9:16، عد تنازلي، خريطة، معرض، وRSVP.",
    descEn:
      "Royal palace wedding suite in ivory white, blush pink, champagne gold, soft olive green, and warm beige with 6 scenes, 9:16 video, map, and RSVP pass.",
    groomNameAr: "فيصل",
    brideNameAr: "لمى",
    groomNameEn: "Faisal",
    brideNameEn: "Lama",
    hostsAr: "عائلة آل فهد وعائلة آل منصور الكرام",
    hostsEn: "The Fahad & Mansour Families",
    venueAr: "قصر الورد الملكي للاحتفالات",
    venueEn: "Royal Rose Palace",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-06-18T19:30:00",
    hijriDateAr: "الجمعة، 18 يونيو 2027 م",
    openerType: "PALACE_DOORS",
    themeColor: "#C5A059",
    accentColor: "#EBC3C9",
    secondaryColor: "#8B9A7E",
    bgImage: "/images/templates/royal-rose-palace/palace-couple.webp",
    coverPreviewImg: "/images/templates/royal-rose-palace/palace-stairs.webp",
    isFullySupported: true,
  },
  "anime-sakura-festival": {
    id: "tpl-anime-sakura-festival",
    slug: "anime-sakura-festival",
    titleAr: "مهرجان الساكورا الأنمي — ليالي الفوانيس",
    titleEn: "Anime Sakura Festival — Lantern Nights",
    category: "CELEBRATION",
    categoryTitleAr: "أنمي الأعياد والأطفال • مهرجان أصلي",
    categoryTitleEn: "Anime Eid & Kids • Original Fantasy",
    badgeAr: "مهرجان الساكورا",
    badgeEn: "Sakura Festival",
    taglineAr: "بوابة الساكورا تنفتح على عالم أنمي أصلي بـ 6 مشاهد، كعكة وردية، جسر الفوانيس، وإطلالة القرية تحت القمر",
    taglineEn: "Sakura torii gate opening to 6 original anime scenes, three-tier cake, lantern bridge, and moonlight village vista",
    poemAr: "«أهلاً بكم تحت أزهار الساكورا وفوانيس الربيع المضيئة في أمسية مليئة بالضحكات والكعكة الوردية والأمنيات الجميلة!»",
    poemEn: "Welcome beneath blooming sakura and glowing spring lanterns for an evening filled with cake, laughter, and moonlight wishes!",
    descAr:
      "قالب مهرجان ساكورا أنمي أصلي بالوردي الساكورا والأزرق السماوي واللافندر والذهبي والنعناعي: 6 مشاهد فنية، عد تنازلي، محطات تفاعلية، معرض، خريطة، وبطاقة RSVP.",
    descEn:
      "Original anime sakura festival suite in sakura pink, sky blue, soft lavender, warm gold, mint green, and pearl white with 6 scenes, interactive stops, gallery, map, and RSVP pass.",
    groomNameAr: "أصدقاء الساكورا",
    brideNameAr: "قرية الفوانيس",
    groomNameEn: "Sakura Friends",
    brideNameEn: "Lantern Village",
    hostsAr: "مضيفو مهرجان الساكورا",
    hostsEn: "Sakura Festival Hosts",
    venueAr: "حديقة الساكورا والفوانيس",
    venueEn: "Sakura Lantern Garden",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-04-09T17:00:00",
    hijriDateAr: "الجمعة، 9 أبريل 2027 م",
    openerType: "FLORAL_ENVELOPE",
    themeColor: "#F9A8C9",
    accentColor: "#E6C073",
    secondaryColor: "#C4B5FD",
    bgImage: "/images/templates/anime-sakura-festival/sakura-characters.webp",
    coverPreviewImg: "/images/templates/anime-sakura-festival/sakura-entrance.webp",
    isFullySupported: true,
  },
  "anime-eid-lanterns": {
    id: "tpl-anime-eid-lanterns",
    slug: "anime-eid-lanterns",
    titleAr: "أفراح العيد أنمي — هلال وفوانيس",
    titleEn: "Anime Eid Crescent & Lanterns",
    category: "CELEBRATION",
    categoryTitleAr: "أنمي الأعياد والأطفال • شفق وفوانيس",
    categoryTitleEn: "Anime Eid & Kids • Twilight Lanterns",
    badgeAr: "أنمي العيد",
    badgeEn: "Anime Eid",
    taglineAr: "لوحة أنمي دافئة لهلال العيد والفوانيس المضيئة مع بطاقة تهنئة ومباركة عائلية",
    taglineEn: "Warm twilight anime artwork featuring glowing Eid lanterns, crescent sky, and festive family welcome",
    poemAr: "«تقبل الله منا ومنكم — عيدكم مبارك وعساكم من عواده بالخير والمسرات»",
    poemEn: "Eid Mubarak! Wishing you and your loved ones radiant joy, peace, and endless blessings.",
    descAr:
      "تصميم أنمي ساحر مخصص لأفراح العيد واللقاءات العائلية في أمسيات العيد، مع نغمات احتفالية وإهداءات وبطاقة دخول للضيوف.",
    descEn:
      "Luminous anime illustration crafted for Eid gatherings and family celebrations with joyful chimes, guest greetings, and instant RSVP.",
    groomNameAr: "عيدكم مبارك",
    brideNameAr: "ليلة الهلال والفوانيس",
    groomNameEn: "Eid Mubarak",
    brideNameEn: "Lanterns Night",
    hostsAr: "عائلة الفهد وعائلة المنصور الكرام",
    hostsEn: "The Al-Fahad & Al-Mansour Families",
    venueAr: "استراحة الديوان العائلية — الرياض",
    venueEn: "Al-Diwan Family Courtyard — Riyadh",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2027-03-10T19:00:00",
    hijriDateAr: "١ شوال ١٤٤٨ هـ · ٧:٠٠ مساءً",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#F59E0B",
    accentColor: "#FDE68A",
    secondaryColor: "#1E1B3A",
    bgImage: "/images/homepage/card_anime_eid_v3.jpg",
    coverPreviewImg: "/images/homepage/card_anime_eid_v3.jpg",
    isFullySupported: true,
  },
  "anime-kids-balloons": {
    id: "tpl-anime-kids-balloons",
    slug: "anime-kids-balloons",
    titleAr: "مغامرة الأطفال أنمي — بالونات وتخرج صغار",
    titleEn: "Anime Kids Balloons & Junior Stars",
    category: "NEWBORN",
    categoryTitleAr: "أنمي الأعياد والأطفال • بالونات مبهجة",
    categoryTitleEn: "Anime Eid & Kids • Floating Balloons",
    badgeAr: "أنمي أطفال",
    badgeEn: "Anime Kids",
    taglineAr: "تصميم أنمي حالم ببالونات باستيل طافية ونجوم لامعة لحفلات الأطفال وتخرج الصغار",
    taglineEn: "Dreamy anime card with floating pastel balloons and sparkles for kids parties and junior graduations",
    poemAr: "«تمنياتنا لكم بأيامٍ سعيدة تفيض بالبهجة والضحكات والنجاح المشرق»",
    poemEn: "Balloons, sparkles, and joyful memories — come celebrate our little stars!",
    descAr:
      "عالم أنمي مرح ومبهج للأطفال، مع حركة بالونات طافية ونجوم تتلألأ عند الفتح، ومثالي لأعياد الميلاد وتخرج رياض الأطفال.",
    descEn:
      "Playful anime suite filled with bouncing pastel balloons and star confetti, crafted for kids parties and kindergarten graduations.",
    groomNameAr: "أبطال الصغار",
    brideNameAr: "عالم البالونات",
    groomNameEn: "Little Stars",
    brideNameEn: "Balloon Fiesta",
    hostsAr: "أفراح طارق وسارة وعائلتهم الكريمة",
    hostsEn: "The Tariq & Sara Family",
    venueAr: "حديقة المغامرات السعيدة — جدة",
    venueEn: "Happy Adventure Garden — Jeddah",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2027-04-10T16:30:00",
    hijriDateAr: "السبت، 10 أبريل 2027 · 4:30 عصراً",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#38BDF8",
    accentColor: "#F472B6",
    secondaryColor: "#1E293B",
    bgImage: "/images/homepage/card_anime_kids_v3.jpg",
    coverPreviewImg: "/images/homepage/card_anime_kids_v3.jpg",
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
    if (legacy && legacy.slug === slug) {
      return {
        ...legacy,
        bgImage: curatedTheme.artSvg || legacy.bgImage,
        coverPreviewImg: curatedTheme.coverSvg || legacy.coverPreviewImg,
      };
    }

    const THEME_DEFAULT_EVENT_DATES: Record<string, string> = {
      "crimson-opera-curtains": "2027-05-21T20:00:00",
      "moonlit-coast-wedding": "2027-07-15T19:30:00",
      "luxury-unboxing-wedding": "2027-09-09T20:00:00",
      "neon-city-wedding": "2027-10-16T21:00:00",
      "venue-story-wedding": "2027-10-29T16:30:00",
      "najdi-heritage-wedding": "2027-11-11T19:00:00",
      "saudi-pearl-palace-wedding": "2027-11-26T20:30:00",
      "chateaucore-princess": "2027-12-18T16:00:00",
      "starlit-fashion-birthday": "2027-12-26T20:00:00",
      "midnight-black-tie": "2027-12-30T21:00:00",
      "rooftop-after-dark": "2027-12-31T21:30:00",
      "pastel-space-mission": "2028-01-08T16:00:00",
      "safari-storybook": "2028-01-15T16:00:00",
      "winter-opera-gala": "2028-01-22T20:00:00",
      "diriyah-najdi": "2027-01-14T20:00:00",
      "pearl-zafaf": "2027-02-04T20:00:00",
      "saffron-mehfil": "2027-03-19T20:00:00",
      "executive-summit": "2027-10-18T09:00:00",
      "leadership-majlis": "2027-11-14T18:00:00",
      "future-horizon": "2027-12-08T09:00:00",
      "royal-celebration-night": "2027-09-24T20:00:00",
      "joy-garden": "2027-04-16T16:00:00",
      "anime-kids-adventure": "2027-05-21T16:30:00",
      "anime-sakura-festival": "2027-04-09T17:00:00",
      "royal-baby-oasis": "2027-05-14T16:00:00",
      "rose-pearl-princess": "2027-05-28T16:30:00",
      "royal-rose-palace": "2027-06-18T19:30:00",
      "celestial-blue-prince": "2027-06-11T16:00:00",
      "pearl-palace-wedding": "2027-06-25T20:00:00",
      "spring-garden-wedding": "2027-04-30T17:00:00",
      "spring-garden-story": "2027-05-07T17:30:00",
      "graduation-honors": "2027-06-10T19:00:00",
    };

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
      poemAr: curatedTheme.poemAr || legacy?.poemAr || "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      poemEn: curatedTheme.poemEn || legacy?.poemEn || "Honored by your distinguished presence as our joy becomes complete.",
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
      eventDate: THEME_DEFAULT_EVENT_DATES[curatedTheme.slug] || legacy?.eventDate || "2027-05-29T20:00:00",
      hijriDateAr: "",
      openerType: curatedTheme.openerVariant,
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

  const currentOccasionSectionId = useMemo(
    () => resolveTemplateOccasionSection(curatedTheme),
    [curatedTheme]
  );
  const currentOccasionSection = useMemo(
    () => getTemplateOccasionSectionSpec(currentOccasionSectionId),
    [currentOccasionSectionId]
  );

  const relatedThemes = useMemo(() => {
    const others = GALLERY_WEDDING_THEMES.filter((t) => t.slug !== template.slug);
    const sameSection = others.filter(
      (t) => resolveTemplateOccasionSection(t) === currentOccasionSectionId
    );
    const sameCategory = others.filter(
      (t) =>
        resolveTemplateOccasionSection(t) !== currentOccasionSectionId &&
        t.galleryCategory === curatedTheme.galleryCategory
    );
    const remaining = others.filter(
      (t) =>
        resolveTemplateOccasionSection(t) !== currentOccasionSectionId &&
        t.galleryCategory !== curatedTheme.galleryCategory
    );
    return [...sameSection, ...sameCategory, ...remaining].slice(0, 4);
  }, [template.slug, curatedTheme.galleryCategory, currentOccasionSectionId]);

  const [selectedPlanCode, setSelectedPlanCode] = useState<"B2C_PRO" | "B2C_LUXURY">("B2C_PRO");
  const proPlan = useMemo(() => DEFAULT_PLANS.find((p) => p.code === "B2C_PRO"), []);
  const luxuryPlan = useMemo(() => DEFAULT_PLANS.find((p) => p.code === "B2C_LUXURY"), []);
  const proPriceSar = ((proPlan?.priceMinor ?? 44900) / 100).toFixed(2);
  const luxuryPriceSar = ((luxuryPlan?.priceMinor ?? 89900) / 100).toFixed(2);
  const selectedPriceSar = selectedPlanCode === "B2C_LUXURY" ? luxuryPriceSar : proPriceSar;

  const animeStoryboard = useMemo(() => resolveAnimeStoryboard(template.slug), [template.slug]);
  // Interactive Viewport State: "mobile" (390px) or "tablet" (768px+) & Simulator Mode
  const [viewportMode, setViewportMode] = useState<"mobile" | "tablet">(
    () => (resolveAnimeStoryboard(template.slug) ? "tablet" : "mobile")
  );
  const [simulatorMode, setSimulatorMode] = useState<"device" | "video">("device");
  const [simulatorResetKey, setSimulatorResetKey] = useState(0);
  const [showCustomReelInVideoTab, setShowCustomReelInVideoTab] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mode = new URLSearchParams(window.location.search).get("mode");
    if (mode === "video") {
      setSimulatorMode("video");
    }
  }, [slug]);
  const templateWorld = useMemo(
    () => resolveOccasionWorld(template.category),
    [template.category]
  );
  const reelPreset = useMemo(() => resolveThemeReelPreset(curatedTheme), [curatedTheme]);
  const [customAnimeCharacterUrl, setCustomAnimeCharacterUrl] = useState<string | null>(null);
  const defaultCoupleText = useMemo(
    () =>
      template.category === "WEDDING"
        ? locale === "ar"
          ? `${template.groomNameAr} & ${template.brideNameAr}`
          : `${template.groomNameEn || template.groomNameAr} & ${template.brideNameEn || template.brideNameAr}`
        : locale === "ar"
        ? curatedTheme.sampleCoupleAr || template.titleAr
        : curatedTheme.sampleCoupleEn || template.titleEn,
    [template, curatedTheme, locale]
  );
  const [customCouple, setCustomCouple] = useState<string>("");
  const [customHosts, setCustomHosts] = useState<string>("");
  const [customPoem, setCustomPoem] = useState<string>("");
  const [customCity, setCustomCity] = useState<string>("");
  const [customTime, setCustomTime] = useState<string>(() => {
    const part = template.eventDate.split("T")[1];
    return part ? part.slice(0, 5) : "20:00";
  });
  const [showContentEditor, setShowContentEditor] = useState<boolean>(false);
  const [customSchedule, setCustomSchedule] = useState<Array<{ time: string; title: string; sub: string }>>([
    { time: "05:00 م", title: "", sub: "" },
    { time: "06:00 م", title: "", sub: "" },
    { time: "07:00 م", title: "", sub: "" },
    { time: "08:00 م", title: "", sub: "" },
  ]);
  const [customDate, setCustomDate] = useState<string>(() => template.eventDate.split("T")[0] || "2027-05-29");
  const [customVenue, setCustomVenue] = useState<string>("");
  const [customAccentColor, setCustomAccentColor] = useState<string>(() => curatedTheme.palette.primary);
  const [customFontId, setCustomFontId] = useState<string>(() => curatedTheme.defaultFontId || "Amiri");
  const [customMusicTrack, setCustomMusicTrack] = useState<CoutureMusicTrack>(
    () => curatedTheme.defaultMusicTrack || "ROMANTIC_HARP"
  );
  const [customOpenerVariant, setCustomOpenerVariant] = useState<
    "SILK_RIBBON" | "FLORAL_ENVELOPE" | "PALACE_DOORS" | "VELVET_POCKET" | "ROYAL_ENVELOPE" | "SILK_CURTAINS"
  >(() => curatedTheme.openerVariant);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [customAge, setCustomAge] = useState<string>("");
  const isBirthdayTemplate = [
    "chateaucore-princess",
    "starlit-fashion-birthday",
    "midnight-black-tie",
    "rooftop-after-dark",
    "pastel-space-mission",
    "safari-storybook",
  ].includes(template.slug);

  useEffect(() => {
    setCustomAnimeCharacterUrl(null);
    setCustomCouple("");
    setCustomHosts("");
    setCustomPoem("");
    setCustomCity("");
    const initialTime = template.eventDate.split("T")[1]?.slice(0, 5) || "20:00";
    setCustomTime(initialTime);
    setCustomSchedule([
      { time: "05:00 م", title: "", sub: "" },
      { time: "06:00 م", title: "", sub: "" },
      { time: "07:00 م", title: "", sub: "" },
      { time: "08:00 م", title: "", sub: "" },
    ]);
    setCustomDate(template.eventDate.split("T")[0] || "2027-05-29");
    setCustomVenue("");
    setCustomAccentColor(curatedTheme.palette.primary);
    setCustomFontId(curatedTheme.defaultFontId || "Amiri");
    setCustomMusicTrack(curatedTheme.defaultMusicTrack || "ROMANTIC_HARP");
    setCustomOpenerVariant(curatedTheme.openerVariant);
    setCustomPhotoUrl(null);
    setPhotoUploadError(null);
    setCustomAge("");
  }, [template.slug, template.eventDate, curatedTheme]);

  const effectiveCouple = customCouple.trim() || defaultCoupleText;
  const effectiveHostsAr = customHosts.trim() || template.hostsAr;
  const effectiveHostsEn = customHosts.trim() || template.hostsEn || template.hostsAr;
  const effectivePoemAr = customPoem.trim() || template.poemAr;
  const effectivePoemEn = customPoem.trim() || template.poemEn || template.poemAr;
  const effectiveCityAr = customCity.trim() || template.cityAr || "الرياض، المملكة العربية السعودية";
  const effectiveCityEn = customCity.trim() || template.cityEn || "Riyadh, Saudi Arabia";
  const effectiveVenueAr = customVenue.trim() || template.venueAr;
  const effectiveVenueEn = customVenue.trim() || template.venueEn || template.venueAr;
  const effectiveTimePart = customTime && /^\d{2}:\d{2}$/.test(customTime) ? customTime : "20:00";
  const effectiveEventDateIso = customDate ? `${customDate}T${effectiveTimePart}:00` : template.eventDate;
  const effectiveTimeStrAr = useMemo(() => {
    const [hhRaw = "20", mm = "00"] = effectiveTimePart.split(":");
    const hh = Number(hhRaw);
    const period = hh >= 12 ? "مساءً" : "صباحاً";
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(h12).padStart(2, "0")}:${mm} ${period}`;
  }, [effectiveTimePart]);
  const effectiveTimeStrEn = useMemo(() => {
    const [hhRaw = "20", mm = "00"] = effectiveTimePart.split(":");
    const hh = Number(hhRaw);
    const period = hh >= 12 ? "PM" : "AM";
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(h12).padStart(2, "0")}:${mm} ${period}`;
  }, [effectiveTimePart]);
  const effectiveFontCss = useMemo(() => {
    const matched = SUPPORTED_TYPOGRAPHY_FONTS.find((f) => f.id === customFontId);
    return matched ? `"${matched.id}", sans-serif` : `"Amiri", serif`;
  }, [customFontId]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploadError(null);
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setPhotoUploadError(
        locale === "ar"
          ? "صيغة غير مدعومة. يرجى اختيار صورة JPG أو PNG أو WebP."
          : "Unsupported format. Please select a JPG, PNG, or WebP image."
      );
      return;
    }
    const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoUploadError(
        locale === "ar"
          ? "حجم الصورة يتجاوز الحد الأقصى (5 ميجابايت)."
          : "Image size exceeds the 5 MB limit."
      );
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => {
      setPhotoUploadError(
        locale === "ar"
          ? "تعذر قراءة الملف. يرجى المحاولة مرة أخرى."
          : "Could not read the selected image. Please try again."
      );
    };
    reader.onload = () => {
      if (typeof reader.result === "string") setCustomPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const coutureSlugs = [
    "crimson-opera-curtains",
  ];
  const isCoutureTheme = coutureSlugs.includes(template.slug);

  const quickCompareThemes = useMemo(() => {
    if (animeStoryboard?.occasionKind === "NEWBORN") {
      return GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === "newborn");
    }
    if (currentOccasionSectionId === "birthdays") {
      return GALLERY_WEDDING_THEMES.filter(
        (t) => resolveTemplateOccasionSection(t) === "birthdays"
      );
    }
    if (currentOccasionSectionId === "engagements") {
      return GALLERY_WEDDING_THEMES.filter(
        (t) => resolveTemplateOccasionSection(t) === "engagements"
      );
    }
    if (currentOccasionSectionId === "joy-celebrations") {
      return GALLERY_WEDDING_THEMES.filter(
        (t) => resolveTemplateOccasionSection(t) === "joy-celebrations"
      );
    }
    if (currentOccasionSectionId === "conferences") {
      return GALLERY_WEDDING_THEMES.filter(
        (t) => resolveTemplateOccasionSection(t) === "conferences"
      );
    }
    if (currentOccasionSectionId === "graduations") {
      return GALLERY_WEDDING_THEMES.filter((t) =>
        ["graduation-honors", "royal-celebration-night", "leadership-majlis", "winter-opera-gala"].includes(t.slug)
      );
    }
    if (isCoutureTheme) {
      return GALLERY_WEDDING_THEMES.filter((t) => coutureSlugs.includes(t.slug));
    }
    return animeStoryboard
      ? GALLERY_WEDDING_THEMES.filter((t) =>
          ["anime-sea-captain", "anime-soccer-striker", "anime-sky-hero", "anime-ninja-scroll", "anime-ocean-coral"].includes(t.slug)
        ).slice(0, 5)
      : GALLERY_WEDDING_THEMES.filter((t) =>
          resolveTemplateOccasionSection(t) === currentOccasionSectionId
        ).slice(0, 6);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animeStoryboard, isCoutureTheme, template.slug, currentOccasionSectionId]);

  // Interactive RSVP toast state
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  // "Use this template" action with state preservation (Wizard)
  const handleSelectTemplate = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("invailix_selected_template", template.slug);
        localStorage.setItem("invailix_selected_plan", selectedPlanCode);
        localStorage.setItem(
          "invailix_template_draft_prefs",
          JSON.stringify({
            templateId: template.slug,
            title: effectiveCouple,
            hosts: effectiveHostsAr,
            poem: effectivePoemAr,
            city: effectiveCityAr,
            venue: effectiveVenueAr,
            date: customDate,
            time: effectiveTimePart,
            color: customAccentColor,
            font: customFontId,
            music: customMusicTrack,
            opener: customOpenerVariant,
            schedule: customSchedule.filter((s) => s.title.trim() || s.sub.trim()),
          })
        );
      } catch {}
    }
    const qs = new URLSearchParams({
      templateId: template.slug,
      eventType: template.category,
      plan: selectedPlanCode,
      title: effectiveCouple,
      venue: locale === "ar" ? effectiveVenueAr : effectiveVenueEn,
      date: customDate,
      time: effectiveTimePart,
      color: customAccentColor,
      font: customFontId,
      music: customMusicTrack,
      opener: customOpenerVariant,
    });
    router.push(`/events/new?${qs.toString()}`);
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
    <div className="min-h-screen bg-[#0C0A0A] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 font-sans overflow-x-clip" dir={direction}>
      <Navigation />

      {/* Breadcrumb Navigation & Top Summary Bar (non-sticky on mobile so controls never overlap) */}
      <div className="w-full border-b border-[#5A5759]/25 bg-[#1B1B1B]/95 backdrop-blur-md relative lg:sticky lg:top-20 mt-16 sm:mt-18 lg:mt-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#D4D0CD] min-w-0 overflow-hidden whitespace-nowrap">
            <Link href="/templates" className="hover:text-[#BC9368] transition-colors flex items-center gap-1 font-medium shrink-0">
              <BackArrowIcon className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "معرض القوالب" : "Templates"}</span>
            </Link>
            <span className="text-[#ABA49D] hidden sm:inline shrink-0">/</span>
            <Link
              href={`/templates?category=${currentOccasionSection.id}`}
              className="text-[#BC9368] hover:text-[#FDE68A] font-semibold hidden sm:inline truncate transition-colors"
            >
              {locale === "ar" ? currentOccasionSection.tabLabelAr : currentOccasionSection.tabLabelEn}
            </Link>
            <span className="text-[#ABA49D] shrink-0">/</span>
            <span className="text-[#FFFFFF] font-bold truncate">
              {locale === "ar" ? template.titleAr : template.titleEn}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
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
          <div className="lg:col-span-7 flex flex-col items-center space-y-5 min-w-0 w-full max-w-full">
            {/* Viewport & Controls Bar */}
            <div className="w-full min-w-0 flex flex-wrap items-center justify-between gap-2 bg-[#1B1B1B] border border-[#5A5759]/30 rounded-2xl p-2 sm:p-2.5 shadow-lg">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  className={`min-h-[44px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "mobile"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "موبايل" : "Mobile"}</span>
                  <span className="hidden sm:inline opacity-80">(390px)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("tablet")}
                  className={`min-h-[44px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "tablet"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "تابلت" : "Tablet"}</span>
                  <span className="hidden sm:inline opacity-80">(768px)</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {simulatorMode === "device" && (
                  <button
                    type="button"
                    onClick={() => setSimulatorResetKey((k) => k + 1)}
                    data-testid="replay-template-simulator-btn"
                    className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border bg-[#141211] text-[#D4D0CD] border-[#5A5759]/45 hover:border-[#BC9368] hover:text-[#FFFFFF]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "إعادة الختم" : "Replay Seal"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSimulatorMode(simulatorMode === "video" ? "device" : "video")}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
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
                <span className="text-[11px] text-[#ABA49D] hidden sm:inline">
                  {simulatorMode === "video"
                    ? (locale === "ar" ? "استوديو الريلز المتحرك" : "Motion Video Reel Studio")
                    : (locale === "ar" ? "انقروا على الختم لفتح الدعوة" : "Click seal to open")}
                </span>
              </div>
            </div>

            {/* Tactile Quick Theme Switcher Strip */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#141211] border border-[#5A5759]/25">
              <span className="text-[11px] font-bold text-[#ABA49D] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "معاينة سريعة لقوالب فاخرة:" : "Quick Theme Switch:"}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {quickCompareThemes.map((qt) => {
                  const isCurrent = qt.slug === template.slug;
                  return (
                    <Link
                      key={qt.slug}
                      href={`/templates/${qt.slug}`}
                      className={`min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border transition-colors ${
                        isCurrent
                          ? "bg-[#BC9368]/20 border-[#BC9368] text-[#F5DFB0]"
                          : "bg-[#1B1B1B] border-[#5A5759]/35 text-[#D4D0CD] hover:border-[#BC9368]/60 hover:text-white"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: qt.palette.primary }}
                      />
                      <span className="font-arabic">{locale === "ar" ? qt.nameAr : qt.nameEn}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {simulatorMode === "video" && (
              <div className="w-full max-w-[660px] rounded-3xl bg-[#1B1B1B] border border-[#BC9368]/35 p-4 sm:p-6 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#5A5759]/25">
                  <div>
                    <h3 className="text-sm font-bold text-[#FFFFFF]">
                      {locale === "ar" ? "الفيديو الاستفتاحي السينمائي للقالب" : "Official Template Opening Cinema Video"}
                    </h3>
                    <p className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar"
                        ? "شاهد الفيديو السينمائي الخاص بالقالب بدقة عالية، أو ولّد ريلز إضافياً بالأسماء"
                        : "Watch the template's official opening cinema video or generate a custom name reel"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimulatorMode("device")}
                    className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40 text-xs text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-colors cursor-pointer"
                  >
                    {locale === "ar" ? "العودة للمحاكي التفاعلي" : "Back to Simulator"}
                  </button>
                </div>

                {curatedTheme.heroVideoUrl && (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-3xl overflow-hidden border-2 border-[#BC9368]/60 bg-[#090808] shadow-2xl">
                      <video
                        key={`detail-opener-${template.slug}`}
                        src={curatedTheme.heroVideoUrl}
                        poster={template.coverPreviewImg || template.bgImage || undefined}
                        autoPlay
                        loop
                        controls
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCustomReelInVideoTab((v) => !v)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#12100F] border border-[#5A5759]/45 hover:border-[#BC9368] text-[11px] font-bold text-[#D5B490] cursor-pointer"
                    >
                      {showCustomReelInVideoTab
                        ? locale === "ar"
                          ? "إخفاء استوديو توليد ريلز الأسماء"
                          : "Hide Custom Storyboard Studio"
                        : locale === "ar"
                        ? "فتح استوديو توليد فيديو إضافي بالأسماء"
                        : "Open Custom Name Storyboard Generator"}
                    </button>
                  </div>
                )}

                {(!curatedTheme.heroVideoUrl || showCustomReelInVideoTab) && (
                  <VideoReelGenerator
                    title={effectiveCouple}
                    subtitle={locale === "ar" ? template.titleAr : template.titleEn}
                    verse={locale === "ar" ? template.poemAr : template.poemEn || template.poemAr}
                    venue={locale === "ar" ? effectiveVenueAr : effectiveVenueEn}
                    dateStr={
                      locale === "ar"
                        ? customDate || template.hijriDateAr
                        : new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                            dateStyle: "long",
                            timeZone: "UTC",
                          })
                    }
                    hostsText={locale === "ar" ? effectiveHostsAr : effectiveHostsEn}
                    particleMood={
                      template.slug === "anime-kids-balloons"
                        ? "FLOATING_BALLOONS"
                        : template.slug === "anime-eid-lanterns"
                        ? "FIREWORKS_SPARKS"
                        : template.slug === "executive-summit"
                        ? "GOLD_CONFETTI"
                        : templateWorld.particleMood
                    }
                    defaultCinemaTheme={reelPreset.cinemaTheme}
                    defaultSoundtrack={reelPreset.soundtrack}
                    accentColor={customAccentColor}
                    secondaryColor={template.accentColor || "#F4E8DB"}
                    backgroundColor={template.secondaryColor || "#0B0B0F"}
                    coverImageUrl={
                      customPhotoUrl ||
                      customAnimeCharacterUrl ||
                      template.coverPreviewImg ||
                      template.bgImage ||
                      null
                    }
                    locale={locale === "en" ? "en" : "ar"}
                  />
                )}
              </div>
            )}

            {/* Mobile / Tablet Tactile Phone Envelope Experience (Zaffa Flow) OR 9-Scene Anime Storyboard */}
            <div
              className={`relative transition-all duration-500 ease-out justify-center w-full ${
                simulatorMode === "video" ? "hidden" : "flex"
              }`}
            >
              {template.slug === "silk-ribbon" ? (
                <SilkRibbonAtelierShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "29 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة أتيلييه شريط الحرير!"
                        : "Silk Ribbon Atelier pass issued!"
                    );
                  }}
                />
              ) : template.slug === "bustan-floral" ? (
                <BustanFloralStoryShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "8 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة ختم رسالة الحضور لدعوة بستان!"
                        : "Bustan Floral Story letter sealed!"
                    );
                  }}
                />
              ) : template.slug === "ward-rose" ? (
                <WardRoseEditorialShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "15 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور لعدد مجلة ورد الفني!"
                        : "Ward Rose Editorial RSVP confirmed!"
                    );
                  }}
                />
              ) : template.slug === "velvet-atelier" ? (
                <VelvetAtelierNoirShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "22 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار تذكرة صالون مخمل أتيلييه!"
                        : "Velvet Atelier Noir VIP ticket issued!"
                    );
                  }}
                />
              ) : template.slug === "liwan-olive" ? (
                <LiwanOliveHeritageShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "12 يونيو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة اعتماد بطاقة الضيف لليوان الزيتون!"
                        : "Liwan Olive Heritage guest card sealed!"
                    );
                  }}
                />
              ) : template.slug === "palace-gates" ? (
                <MihrabPalaceCeremonyShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "20 نوفمبر 2026"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار تذكرة الحضور الملكية لمحراب القصر!"
                        : "Mihrab Palace Ceremony royal ticket issued!"
                    );
                  }}
                />
              ) : template.slug === "lilac-lavender" ? (
                <LilacDreamPavilionShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "11 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار البطاقة الزجاجية لجناح ليلك!"
                        : "Lilac Dream Pavilion glass pass issued!"
                    );
                  }}
                />
              ) : template.slug === "emerald-ekran" ? (
                <EmeraldEkranShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "18 ديسمبر 2026"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة حفظ بطاقة VIP داخل علبة إكران الزمرد!"
                        : "Emerald Ekran VIP keepsake pass issued!"
                    );
                  }}
                />
              ) : template.slug === "diriyah-najdi" ? (
                <DiriyahNajdiHeritageShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "14 يناير 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة حفظ بطاقة الضيف في ليالي الدرعية!"
                        : "Diriyah Najdi Heritage card sealed!"
                    );
                  }}
                />
              ) : template.slug === "pearl-zafaf" ? (
                <PearlZafafNoirShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "4 فبراير 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة ختم تذكرة الحضور في لؤلؤة الزفة!"
                        : "Pearl Zafaf Noir pass sealed!"
                    );
                  }}
                />
              ) : template.slug === "crimson-opera-curtains" ? (
                <CrimsonOperaCurtainsShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الجمعة · 21 مايو 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار تذكرة الأوبرا بنجاح!"
                        : "Opera admission ticket issued!"
                    );
                  }}
                />
              ) : template.slug === "moonlit-coast-wedding" ? (
                <MoonlitCoastWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الخميس · 15 يوليو 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إرسال بطاقة البريد الساحلية!"
                        : "Coastal RSVP postcard stamped!"
                    );
                  }}
                />
              ) : template.slug === "luxury-unboxing-wedding" ? (
                <LuxuryUnboxingWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الخميس · 9 سبتمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إرسال بطاقة الرد الفاخرة!"
                        : "Luxury reply card sealed!"
                    );
                  }}
                />
              ) : template.slug === "neon-city-wedding" ? (
                <NeonCityWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "السبت · 16 أكتوبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تفعيل بطاقة الدخول الرقمية!"
                        : "Neon City access pass activated!"
                    );
                  }}
                />
              ) : template.slug === "venue-story-wedding" ? (
                <VenueStoryWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الجمعة · 29 أكتوبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد حجز مقعد البيت الزجاجي!"
                        : "Venue reservation confirmed!"
                    );
                  }}
                />
              ) : template.slug === "najdi-heritage-wedding" ? (
                <NajdiHeritageWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الخميس · 11 نوفمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد حضور قصر التراث النجدي!"
                        : "Najdi Heritage RSVP confirmed!"
                    );
                  }}
                />
              ) : template.slug === "saudi-pearl-palace-wedding" ? (
                <SaudiPearlPalaceWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الجمعة · 26 نوفمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد حضور قصر اللؤلؤ الملكي!"
                        : "Saudi Pearl Palace RSVP confirmed!"
                    );
                  }}
                />
              ) : template.slug === "chateaucore-princess" ? (
                <ChateaucorePrincessShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "السبت · 18 ديسمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة استلام بطاقة الرد الملكية!"
                        : "Chateaucore birthday RSVP received!"
                    );
                  }}
                />
              ) : template.slug === "starlit-fashion-birthday" ? (
                <StarlitFashionBirthdayShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الأحد · 26 ديسمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار تذكرة VIP لليلة النجوم!"
                        : "Starlit VIP guest pass confirmed!"
                    );
                  }}
                />
              ) : template.slug === "midnight-black-tie" ? (
                <MidnightBlackTieShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الخميس · 30 ديسمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار بطاقة VIP لنادي ميدنايت!"
                        : "Midnight Black Tie VIP pass confirmed!"
                    );
                  }}
                />
              ) : template.slug === "rooftop-after-dark" ? (
                <RooftopAfterDarkShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "الجمعة · 31 ديسمبر 2027 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تفعيل بطاقة الدخول للسطح!"
                        : "Rooftop After Dark pass activated!"
                    );
                  }}
                />
              ) : template.slug === "pastel-space-mission" ? (
                <PastelSpaceMissionShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "السبت · 8 يناير 2028 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار بطاقة رائد الفضاء!"
                        : "Pastel Space Mission pass confirmed!"
                    );
                  }}
                />
              ) : template.slug === "safari-storybook" ? (
                <SafariStorybookShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  ageLabelAr={customAge.trim() || undefined}
                  ageLabelEn={customAge.trim() || undefined}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "السبت · 15 يناير 2028 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد بطاقة المستكشف!"
                        : "Safari Storybook explorer card confirmed!"
                    );
                  }}
                />
              ) : template.slug === "winter-opera-gala" ? (
                <WinterOperaGalaShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "السبت · 22 يناير 2028 م"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة إصدار تذكرة الأوبرا الملكية!"
                        : "Winter Opera Gala ticket confirmed!"
                    );
                  }}
                />
              ) : template.slug === "spring-garden-story" ? (
                <SpringGardenStoryShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "7 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وتثبيت بطاقة حدائق الربيع التفاعلية!"
                        : "Spring Garden Story pass pinned!"
                    );
                  }}
                />
              ) : template.slug === "spring-garden-wedding" ? (
                <SpringGardenWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "30 أبريل 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة حدائق الربيع!"
                        : "Spring Garden Wedding pass issued!"
                    );
                  }}
                />
              ) : template.slug === "pearl-palace-wedding" ? (
                <PearlPalaceWeddingShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "25 يونيو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة ليلة اللؤلؤ الملكية!"
                        : "Pearl Palace Wedding pass issued!"
                    );
                  }}
                />
              ) : template.slug === "celestial-blue-prince" ? (
                <CelestialBluePrinceShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "11 يونيو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة أمير القمر الأزرق!"
                        : "Celestial Blue Prince pass issued!"
                    );
                  }}
                />
              ) : template.slug === "royal-rose-palace" ? (
                <RoyalRosePalaceShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "18 يونيو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة قصر الورد الملكي!"
                        : "Royal Rose Palace pass issued!"
                    );
                  }}
                />
              ) : template.slug === "rose-pearl-princess" ? (
                <RosePearlPrincessShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "28 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة أميرة الورد واللؤلؤ!"
                        : "Rose Pearl Princess pass issued!"
                    );
                  }}
                />
              ) : template.slug === "royal-baby-oasis" ? (
                <RoyalBabyOasisShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "14 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة واحة المولود الملكية!"
                        : "Royal Baby Oasis pass issued!"
                    );
                  }}
                />
              ) : template.slug === "anime-sakura-festival" ? (
                <AnimeSakuraFestivalShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "9 أبريل 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  timeStrAr={effectiveTimeStrAr}
                  timeStrEn={effectiveTimeStrEn}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  customSchedule={customSchedule}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="sakura"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة مهرجان الساكورا!"
                        : "Anime Sakura Festival pass issued!"
                    );
                  }}
                />
              ) : template.slug === "anime-kids-adventure" ? (
                <AnimeKidsAdventureShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "21 مايو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="sky"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة مغامرة الأطفال!"
                        : "Anime Kids Adventure explorer badge issued!"
                    );
                  }}
                />
              ) : animeStoryboard ? (
                <div className={viewportMode === "tablet" ? "w-full max-w-3xl" : "w-full max-w-[440px]"}>
                  <AnimeStoryInvitation
                    key={`${template.slug}-${simulatorResetKey}`}
                    storyboard={animeStoryboard}
                    honoreeName={locale === "ar" ? curatedTheme.sampleGroomAr : curatedTheme.sampleGroomEn}
                    dateStr={locale === "ar" ? (template.hijriDateAr || curatedTheme.sampleDateStr) : template.eventDate.split("T")[0]}
                    venue={locale === "ar" ? template.venueAr : template.venueEn || template.venueAr}
                    hostsText={locale === "ar" ? effectiveHostsAr : effectiveHostsEn}
                    customCharacterImageUrl={customAnimeCharacterUrl}
                    onCustomCharacterUpload={setCustomAnimeCharacterUrl}
                    onRsvpClick={() =>
                      setRsvpToast(
                        locale === "ar"
                          ? "تمت محاكاة تأكيد الحضور لبطاقة الأنمي التفاعلية!"
                          : "Anime birthday RSVP simulated!"
                      )
                    }
                    onGenerateVideoClick={() => setSimulatorMode("video")}
                    locale={locale === "en" ? "en" : "ar"}
                  />
                </div>
              ) : template.slug === "graduation-honors" ? (
                <GraduationHonorsShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "10 يونيو 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="dark"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد حضور حفل التخرج وإصدار تصريح الدخول!"
                        : "Graduation RSVP confirmation simulated!"
                    );
                  }}
                />
              ) : template.slug === "executive-summit" ? (
                <ExecutiveSummitShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "18 أكتوبر 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="dark"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تسجيل VIP وإصدار الشارة الرقمية بنجاح!"
                        : "VIP summit pass issued successfully!"
                    );
                  }}
                />
              ) : template.slug === "leadership-majlis" ? (
                <LeadershipMajlisShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "14 نوفمبر 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="dark"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة مجلس الريادة!"
                        : "Leadership Majlis RSVP pass issued!"
                    );
                  }}
                />
              ) : template.slug === "future-horizon" ? (
                <FutureHorizonShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  descAr={template.poemAr}
                  descEn={template.poemEn || template.poemAr}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "8 ديسمبر 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="dark"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار شارة آفاق المستقبل!"
                        : "Future Horizon RSVP pass issued!"
                    );
                  }}
                />
              ) : template.slug === "royal-celebration-night" ? (
                <RoyalCelebrationNightShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "24 سبتمبر 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="dark"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة ليلة الاحتفال الملكية!"
                        : "Royal Celebration Night RSVP pass issued!"
                    );
                  }}
                />
              ) : template.slug === "joy-garden" ? (
                <JoyGardenShowcase
                  key={`${template.slug}-${simulatorResetKey}`}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  headlineAr={customCouple.trim() || curatedTheme.sampleCoupleAr || template.titleAr}
                  headlineEn={customCouple.trim() || curatedTheme.sampleCoupleEn || template.titleEn}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || "16 أبريل 2027"
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  accentColor={customAccentColor}
                  customPhotoUrl={customPhotoUrl}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  fontFamilyCss={effectiveFontCss}
                  defaultPaperMode="ivory"
                  locale={locale === "en" ? "en" : "ar"}
                  viewportMode={viewportMode}
                  onToggleLocale={(nextLoc) => setLocale(nextLoc)}
                  onRsvpConfirm={() => {
                    setRsvpToast(
                      locale === "ar"
                        ? "تمت محاكاة تأكيد الحضور وإصدار بطاقة حديقة البهجة!"
                        : "Joy Garden RSVP pass issued!"
                    );
                  }}
                />
              ) : (
                <RoyalPhoneEnvelopeShowcase
                  key={`${template.slug}-${customOpenerVariant}-${simulatorResetKey}`}
                  slug={template.slug}
                  titleAr={template.titleAr}
                  titleEn={template.titleEn}
                  coupleAr={customCouple.trim() || (template.category === "WEDDING"
                    ? `${template.groomNameAr} & ${template.brideNameAr}`
                    : curatedTheme.sampleCoupleAr || template.titleAr)}
                  coupleEn={customCouple.trim() || (template.category === "WEDDING"
                    ? `${template.groomNameEn || template.groomNameAr} & ${template.brideNameEn || template.brideNameAr}`
                    : curatedTheme.sampleCoupleEn || template.titleEn)}
                  hostsAr={effectiveHostsAr}
                  hostsEn={effectiveHostsEn}
                  poemAr={effectivePoemAr}
                  poemEn={effectivePoemEn}
                  venueAr={effectiveVenueAr}
                  venueEn={effectiveVenueEn}
                  cityAr={effectiveCityAr}
                  cityEn={effectiveCityEn}
                  eventDate={effectiveEventDateIso}
                  hijriDateAr={template.hijriDateAr}
                  dateStrAr={
                    customDate && customDate !== template.eventDate.split("T")[0]
                      ? new Date(effectiveEventDateIso).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : curatedTheme.sampleDateStr || template.hijriDateAr
                  }
                  dateStrEn={new Date(effectiveEventDateIso).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  openerVariant={customOpenerVariant}
                  motifKey={curatedTheme.motifKey}
                  category={template.category}
                  accentColor={customAccentColor}
                  secondaryColor={template.secondaryColor || "#252322"}
                  artImageUrl={curatedTheme.artSvg || template.bgImage}
                  coverImageUrl={curatedTheme.coverSvg || template.coverPreviewImg}
                  heroVideoUrl={curatedTheme.heroVideoUrl}
                  customPhotoUrl={customPhotoUrl}
                  fontFamilyCss={effectiveFontCss}
                  musicTrack={customMusicTrack}
                  dressCodeSwatches={curatedTheme.dressCodeSwatches}
                  defaultPaperMode={curatedTheme.palette.isLightBackground ? "ivory" : "dark"}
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
              )}
            </div>

            {/* Simulated RSVP Toast */}
            {rsvpToast && (
              <div className="w-full max-w-md p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-xs text-emerald-200 flex items-center justify-between shadow-xl animate-fadeIn">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{rsvpToast}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRsvpToast(null)}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-lg text-emerald-400 hover:text-white cursor-pointer"
                  aria-label="Close RSVP notification"
                >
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
                <span dir="ltr" className="text-xs text-[#D4D0CD]/70 font-mono">ID: {template.slug}</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? template.titleAr : template.titleEn}
                </h1>
                <p className="text-sm text-[#D4D0CD] mt-2 leading-relaxed">
                  {locale === "ar" ? template.descAr : template.descEn}
                </p>
              </div>

              {/* Palette & Opener Choreography Craft Strip */}
              <div
                className="rounded-2xl bg-[#181615] border border-[#5A5759]/35 p-3.5 space-y-2.5"
                data-testid="theme-design-dna"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D5B490]">
                    <Palette className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "لوحة الألوان وأسلوب الافتتاح" : "Palette & Opener Craft"}</span>
                  </div>
                  {(curatedTheme.inspirationTagAr || curatedTheme.inspirationTagEn) && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/35 text-[#F5DFB0]">
                      {locale === "ar" ? curatedTheme.inspirationTagAr : curatedTheme.inspirationTagEn}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {[
                      { label: locale === "ar" ? "أساسي" : "Primary", hex: curatedTheme.palette.primary },
                      { label: locale === "ar" ? "ثانوي" : "Secondary", hex: curatedTheme.palette.secondary },
                      { label: locale === "ar" ? "بريق" : "Accent", hex: curatedTheme.palette.accent },
                    ].map((sw) => (
                      <div
                        key={sw.label}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#11100F] border border-white/10 text-[10px]"
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span dir="ltr" className="font-mono text-[#D4D0CD]">{sw.hex}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    data-testid="open-couture-video-studio-btn"
                    onClick={() => {
                      setSimulatorMode("video");
                      if (typeof window !== "undefined") {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className="min-h-[44px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] border border-[#BC9368] text-[11px] font-extrabold transition-colors cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>
                      {locale === "ar" ? "فيديو الدعوة (MP4)" : "Watch & Export MP4"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimulatorMode("device");
                      setSimulatorResetKey((k) => k + 1);
                    }}
                    className="min-h-[44px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#252322] hover:bg-[#BC9368] text-[#D5B490] hover:text-[#0C0A0A] border border-[#BC9368]/40 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>
                      {locale === "ar"
                        ? (curatedTheme.openerStyleLabelAr || "معاينة الختم")
                        : (curatedTheme.openerStyleLabelEn || "Test Opener")}
                    </span>
                  </button>
                </div>
              </div>

              {/* Live Template Personalizer Panel (Names, Date, Venue, Photo, Color, Font, Music, Opener) */}
              <div
                data-testid="live-template-personalizer"
                className="rounded-2xl bg-[#141211] border border-[#BC9368]/35 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#F5DFB0]">
                    <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>
                      {locale === "ar" ? "تخصيص القالب مباشرة" : "Live Template Customizer"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomCouple("");
                      setCustomHosts("");
                      setCustomPoem("");
                      setCustomCity("");
                      setCustomTime(template.eventDate.split("T")[1]?.slice(0, 5) || "20:00");
                      setCustomSchedule([
                        { time: "05:00 م", title: "", sub: "" },
                        { time: "06:00 م", title: "", sub: "" },
                        { time: "07:00 م", title: "", sub: "" },
                        { time: "08:00 م", title: "", sub: "" },
                      ]);
                      setCustomDate(template.eventDate.split("T")[0] || "2027-05-29");
                      setCustomVenue("");
                      setCustomAccentColor(curatedTheme.palette.primary);
                      setCustomFontId(curatedTheme.defaultFontId || "Amiri");
                      setCustomMusicTrack(curatedTheme.defaultMusicTrack || "ROMANTIC_HARP");
                      setCustomOpenerVariant(curatedTheme.openerVariant);
                      setCustomPhotoUrl(null);
                    }}
                    className="text-[11px] font-semibold text-[#D5B490] hover:text-white cursor-pointer"
                  >
                    {locale === "ar" ? "استعادة الافتراضي" : "Reset"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "الأسماء على البطاقة" : "Names"}
                    </span>
                    <input
                      type="text"
                      data-testid="personalizer-couple-input"
                      value={customCouple}
                      onChange={(e) => setCustomCouple(e.target.value)}
                      placeholder={defaultCoupleText}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "التاريخ" : "Date"}
                    </span>
                    <input
                      type="date"
                      data-testid="personalizer-date-input"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white focus:border-[#BC9368] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "المكان / القاعة" : "Venue"}
                    </span>
                    <input
                      type="text"
                      data-testid="personalizer-venue-input"
                      value={customVenue}
                      onChange={(e) => setCustomVenue(e.target.value)}
                      placeholder={locale === "ar" ? template.venueAr : template.venueEn}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "الوقت" : "Time"}
                    </span>
                    <input
                      type="time"
                      data-testid="personalizer-time-input"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white focus:border-[#BC9368] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "المدينة" : "City"}
                    </span>
                    <input
                      type="text"
                      data-testid="personalizer-city-input"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder={locale === "ar" ? template.cityAr || "الرياض" : template.cityEn || "Riyadh"}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                    />
                  </label>

                  <div className="sm:col-span-2 pt-1">
                    <button
                      type="button"
                      data-testid="toggle-content-editor"
                      onClick={() => setShowContentEditor((v) => !v)}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1D1B1A]/90 border border-[#BC9368]/35 text-[11px] font-bold text-[#E6C9A5] hover:border-[#BC9368]/70 transition-colors cursor-pointer"
                    >
                      <span>
                        {locale === "ar"
                          ? "تخصيص النصوص الداخلية (المضيفون، الشعر، البرنامج)"
                          : "Edit Invitation Text (Hosts, Poem, Program)"}
                      </span>
                      <span>{showContentEditor ? "−" : "+"}</span>
                    </button>

                    {showContentEditor && (
                      <div className="mt-2.5 space-y-2.5 p-3 rounded-xl bg-[#181615] border border-[#5A5759]/35">
                        <label className="block space-y-1">
                          <span className="text-[11px] text-[#D4D0CD]">
                            {locale === "ar" ? "أسماء المضيفين / الجهة المنظمة" : "Hosts / Organizer"}
                          </span>
                          <input
                            type="text"
                            data-testid="personalizer-hosts-input"
                            value={customHosts}
                            onChange={(e) => setCustomHosts(e.target.value)}
                            placeholder={locale === "ar" ? template.hostsAr : template.hostsEn || template.hostsAr}
                            className="w-full min-h-[38px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] text-[#D4D0CD]">
                            {locale === "ar" ? "نص الشعر / عبارة الدعوة" : "Poem / Invitation Message"}
                          </span>
                          <textarea
                            rows={2}
                            data-testid="personalizer-poem-input"
                            value={customPoem}
                            onChange={(e) => setCustomPoem(e.target.value)}
                            placeholder={locale === "ar" ? template.poemAr : template.poemEn || template.poemAr}
                            className="w-full px-3 py-2 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none resize-none"
                          />
                        </label>

                        {template.slug === "anime-sakura-festival" && (
                          <div className="space-y-2 pt-1">
                            <div className="text-[11px] font-bold text-[#D5B490]">
                              {locale === "ar" ? "فقرات البرنامج (اختياري)" : "Program Items (Optional)"}
                            </div>
                            {customSchedule.map((item, idx) => (
                              <div key={idx} className="grid grid-cols-12 gap-1.5">
                                <input
                                  type="text"
                                  value={item.time}
                                  onChange={(e) =>
                                    setCustomSchedule((prev) =>
                                      prev.map((row, i) => (i === idx ? { ...row, time: e.target.value } : row))
                                    )
                                  }
                                  placeholder={locale === "ar" ? "الوقت" : "Time"}
                                  className="col-span-3 min-h-[34px] px-2 rounded-lg bg-[#1D1B1A] border border-[#5A5759]/40 text-[11px] text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) =>
                                    setCustomSchedule((prev) =>
                                      prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row))
                                    )
                                  }
                                  placeholder={locale === "ar" ? `عنوان الفقرة ${idx + 1}` : `Session ${idx + 1} title`}
                                  className="col-span-4 min-h-[34px] px-2 rounded-lg bg-[#1D1B1A] border border-[#5A5759]/40 text-[11px] text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={item.sub}
                                  onChange={(e) =>
                                    setCustomSchedule((prev) =>
                                      prev.map((row, i) => (i === idx ? { ...row, sub: e.target.value } : row))
                                    )
                                  }
                                  placeholder={locale === "ar" ? "وصف مختصر" : "Details"}
                                  className="col-span-5 min-h-[34px] px-2 rounded-lg bg-[#1D1B1A] border border-[#5A5759]/40 text-[11px] text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "الخط" : "Font"}
                    </span>
                    <select
                      data-testid="personalizer-font-select"
                      value={customFontId}
                      onChange={(e) => setCustomFontId(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white focus:border-[#BC9368] focus:outline-none"
                    >
                      {SUPPORTED_TYPOGRAPHY_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {locale === "ar" ? f.nameAr : f.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "الموسيقى التفاعلية" : "Music Mood"}
                    </span>
                    <select
                      data-testid="personalizer-music-select"
                      value={customMusicTrack}
                      onChange={(e) => setCustomMusicTrack(e.target.value as CoutureMusicTrack)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white focus:border-[#BC9368] focus:outline-none"
                    >
                      <option value="WALTZ_STRINGS">{locale === "ar" ? "فالس وتري كلاسيكي" : "Waltz Strings"}</option>
                      <option value="OPERA_VIOLIN">{locale === "ar" ? "كمان الأوبرا السينمائي" : "Opera Violin"}</option>
                      <option value="ROMANTIC_HARP">{locale === "ar" ? "هارب رومانسي هادئ" : "Romantic Harp"}</option>
                      <option value="CELLO_AMBIENT">{locale === "ar" ? "تشيلو مخملي دافئ" : "Cello Ambient"}</option>
                      <option value="ROYAL_ZAFFA">{locale === "ar" ? "نغمة الزفة الملكية" : "Royal Zaffa"}</option>
                    </select>
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-[11px] text-[#D4D0CD]">
                      {locale === "ar" ? "أسلوب الافتتاح" : "Opening Style"}
                    </span>
                    <select
                      data-testid="personalizer-opener-select"
                      value={customOpenerVariant}
                      onChange={(e) =>
                        setCustomOpenerVariant(
                          e.target.value as
                            | "SILK_RIBBON"
                            | "FLORAL_ENVELOPE"
                            | "PALACE_DOORS"
                            | "VELVET_POCKET"
                            | "ROYAL_ENVELOPE"
                            | "SILK_CURTAINS"
                        )
                      }
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white focus:border-[#BC9368] focus:outline-none"
                    >
                      <option value="SILK_CURTAINS">{locale === "ar" ? "ستائر الأوبرا المخملية" : "Crimson Opera Curtains"}</option>
                      <option value="SILK_RIBBON">{locale === "ar" ? "شريط حريري وختم" : "Silk Ribbon & Bow"}</option>
                      <option value="FLORAL_ENVELOPE">{locale === "ar" ? "ظرف الزهور والختم" : "Floral Wax Seal"}</option>
                      <option value="ROYAL_ENVELOPE">{locale === "ar" ? "الظرف الملكي المذهب" : "Royal Gold Seal"}</option>
                      <option value="PALACE_DOORS">{locale === "ar" ? "بوابات القصر 3D" : "3D Palace Doors"}</option>
                      <option value="VELVET_POCKET">{locale === "ar" ? "الجيب المخملي الفاخر" : "Velvet Pocket"}</option>
                    </select>
                  </label>

                  <div className="space-y-1 sm:col-span-2">
                    <span className="text-[11px] text-[#D4D0CD] block">
                      {locale === "ar" ? "لون الهوية" : "Accent Color"}
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        type="color"
                        data-testid="personalizer-color-input"
                        value={customAccentColor}
                        onChange={(e) => setCustomAccentColor(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-[#5A5759]/45 bg-transparent cursor-pointer"
                      />
                      {(curatedTheme.dressCodeSwatches || [
                        curatedTheme.palette.primary,
                        "#C9A463",
                        "#5C0710",
                        "#4A512A",
                        "#3B1024",
                      ]).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setCustomAccentColor(hex)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition ${
                            customAccentColor === hex ? "border-white scale-110" : "border-white/30"
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={hex}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    {isBirthdayTemplate && (
                      <label className="block space-y-1 mb-2.5">
                        <span className="text-[11px] text-[#D4D0CD]">
                          {locale === "ar" ? "العمر (مثال: 7 سنوات / 30)" : "Age (e.g. 7 Years / 30)"}
                        </span>
                        <input
                          type="text"
                          data-testid="personalizer-age-input"
                          value={customAge}
                          onChange={(e) => setCustomAge(e.target.value)}
                          placeholder={locale === "ar" ? "أدخل العمر هنا" : "Enter age here"}
                          className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D1B1A] border border-[#5A5759]/45 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                        />
                      </label>
                    )}
                    <span className="text-[11px] text-[#D4D0CD] block">
                      {locale === "ar" ? "صورة اختيارية داخل البطاقة (بحد أقصى 5 ميجابايت)" : "Optional Portrait Photo (max 5 MB)"}
                    </span>
                    <div className="flex items-center gap-3 flex-wrap">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        data-testid="personalizer-photo-input"
                        onChange={handlePhotoUpload}
                        className="text-[11px] text-[#D4D0CD] file:me-2 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#BC9368] file:text-[#0C0A0A] file:font-bold file:cursor-pointer"
                      />
                      {customPhotoUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={customPhotoUrl}
                            alt={locale === "ar" ? "معاينة الصورة المرفوعة" : "Uploaded photo preview"}
                            className="w-10 h-10 rounded-lg object-cover border border-[#BC9368]/60"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setCustomPhotoUrl(null);
                              setPhotoUploadError(null);
                            }}
                            className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            {locale === "ar" ? "إزالة" : "Remove"}
                          </button>
                        </div>
                      )}
                    </div>
                    {photoUploadError && (
                      <p role="alert" className="text-[11px] text-rose-400 mt-1">
                        {photoUploadError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Approved Bundle Inclusion Banner */}
              <div className="bg-[#1B1B1B] border border-[#BC9368]/35 rounded-2xl p-4 text-xs text-[#D4D0CD] leading-relaxed">
                <strong className="block text-[#D5B490] font-bold text-sm mb-1">
                  {locale === "ar"
                    ? `✓ دفعة واحدة لكل مناسبة تفتح جميع القوالب الفاخرة (${GALLERY_WEDDING_THEMES.length} تصميماً)`
                    : `✓ One payment per event unlocks all ${GALLERY_WEDDING_THEMES.length} curated themes`}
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
                      ? `تفتح كافة القوالب الفاخرة (${GALLERY_WEDDING_THEMES.length} تصميماً)، حتى 400 ضيف، دعوات واتساب، وتنسيق الجلوس.`
                      : `Unlocks all ${GALLERY_WEDDING_THEMES.length} curated themes, up to 400 guests, WhatsApp invites & smart seating.`}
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
                  <span>
                    {locale === "ar"
                      ? `جميع القوالب المعتمدة (${GALLERY_WEDDING_THEMES.length} تصميماً) مشمولة`
                      : `All ${GALLERY_WEDDING_THEMES.length} curated luxury themes included`}
                  </span>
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
                <Link
                  href={`/templates?category=${currentOccasionSection.id}`}
                  className="text-[11px] font-bold text-[#BC9368] hover:underline"
                >
                  {locale === "ar"
                    ? `عرض قسم ${currentOccasionSection.tabLabelAr} ←`
                    : `View ${currentOccasionSection.tabLabelEn} →`}
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {relatedThemes.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/templates/${rel.slug}`}
                    className="group min-h-[44px] rounded-2xl bg-[#141211] border border-[#5A5759]/35 hover:border-[#BC9368] p-2 text-center space-y-1.5 transition relative overflow-hidden"
                  >
                    <div
                      className="h-24 rounded-xl overflow-hidden bg-[#FAF6EE] border relative"
                      style={{ borderColor: `${rel.palette.primary}66` }}
                    >
                      {rel.coverSvg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rel.coverSvg}
                          alt={locale === "ar" ? rel.nameAr : rel.nameEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FFF8E6]/40 to-transparent skew-x-[-20deg] -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700" />
                    </div>
                    <div className="text-[11px] font-bold text-[#FFFFFF] group-hover:text-[#D5B490] truncate font-arabic">
                      {locale === "ar" ? rel.nameAr : rel.nameEn}
                    </div>
                    {rel.openerStyleLabelAr && (
                      <div className="text-[9px] text-[#ABA49D] truncate">
                        {locale === "ar" ? rel.openerStyleLabelAr : rel.openerStyleLabelEn}
                      </div>
                    )}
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
