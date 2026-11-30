"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { InvailixEmblem } from "@/components/brand/InvailixEmblem";
import {
  DEFAULT_PLANS,
  ENTITLEMENT_KEYS,
} from "@sharrifna/shared";
import { InteractiveDemoModal } from "@/components/home/InteractiveDemoModal";
import { TemplatePreviewModal, type TemplateItem } from "@/components/home/TemplatePreviewModal";
import { Button, Badge } from "@sharrifna/ui";
import {
  Sparkles,
  Calendar,
  Users,
  QrCode,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Send,
  BarChart3,
  Award,
  Layers,
  Clock,
  Check,
  Star,
  Heart,
  MapPin,
  PartyPopper,
  GraduationCap,
  Cpu,
  Palette,
  Building2,
  Baby,
  Play,
  Zap,
  CheckCircle,
} from "lucide-react";

export default function HomePage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  // Active Category Filter
  const [activeTab, setActiveTab] = useState<
    "all" | "wedding" | "private" | "newborn" | "birthday" | "graduation" | "children" | "corporate" | "exhibition"
  >("all");

  // Experience Switcher
  const [heroPreviewType, setHeroPreviewType] = useState<"wedding" | "summit" | "private">("wedding");

  // Pricing Controls
  const [pricingAudience, setPricingAudience] = useState<"B2C" | "B2B">("B2C");

  // Interactive Seating Planner Selection
  const [selectedTable, setSelectedTable] = useState<"vip-1" | "vip-2" | "family-1" | "family-2">("vip-1");

  // Modals State
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);

  // Live Urgent Offer Countdown
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 42, seconds: 18 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 14, minutes: 42, seconds: 18 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const displayPlans = DEFAULT_PLANS.filter((p) => p.audienceType === pricingAudience).slice(0, 3);

  // Curated Luxury Templates Suite
  const templatesList: TemplateItem[] = [
    {
      id: "theme-silk",
      category: "wedding",
      badgeAr: "زفاف ملكي",
      badgeEn: "Royal Wedding",
      titleAr: "شريط الحرير الملكي — زفاف أحمد وسارة",
      titleEn: "Royal Silk Ribbon — Ahmed & Sarah",
      descAr: "تصميم ملكي فاخر بشريط حريري مذهب، أبيات شعرية ترحيبية، وختم شمعي ثلاثي الأبعاد ينبض بالفخامة.",
      descEn: "Signature royal wedding suite with gilded silk bow, poetic verses, companion RSVP, and 3D wax seal.",
      heroCalligraphy: "زفاف أحمد وسارة",
      taglineAr: "شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم",
      dateAr: "٢٠ نوفمبر ٢٠٢٦ م",
      venueAr: "قاعة الخزامى الكبرى — الرياض",
      sealLabel: "ختم ملكي",
      guestSpec: "دعوات فردية + مرافقين",
      imageSrc: "/branding/wedding_templates/theme_cover_silk.svg",
      icon: Heart,
      accentColor: "#065F46",
    },
    {
      id: "theme-bustan",
      category: "wedding",
      badgeAr: "طبيعة ملكية",
      badgeEn: "Emerald Garden",
      titleAr: "بستان الزهور الزمردي — عبد العزيز ولطيفة",
      titleEn: "Emerald Garden — Abdulaziz & Latifa",
      descAr: "ألوان الزمرد الملكي المستوحاة من حدائق الرياض الغنّاء مع توريق ذهبي رقائقي يحاكي أوراق الشجر.",
      descEn: "Deep emerald foliage with delicate gold vine filigree and botanical romance.",
      heroCalligraphy: "زفاف عبد العزيز ولطيفة",
      taglineAr: "فاح شذى اللقاء وازدانت رياض العمر بحضوركم الأبهى",
      dateAr: "١٥ ديسمبر ٢٠٢٦ م",
      venueAr: "منتجع الدرعية الفاخر — الرياض",
      sealLabel: "بستان ورد",
      guestSpec: "عائلي خاص + مرافقين",
      imageSrc: "/branding/wedding_templates/theme_cover_bustan.svg",
      icon: Sparkles,
      accentColor: "#065F46",
    },
    {
      id: "theme-ward",
      category: "wedding",
      badgeAr: "زهور وأوركيد",
      badgeEn: "Royal Ward & Orchid",
      titleAr: "ورد وأوركيد أتيلييه — راشد ونوف",
      titleEn: "Royal Ward Atelier — Rashid & Nouf",
      descAr: "أزهار الأوركيد الربيعية بألوان العاج والوردي مع إطارات هندسية دقيقة من الذهب الصافي.",
      descEn: "Ivory botanical blooms and rose gold filigree framing joyous matrimonial memories.",
      heroCalligraphy: "فرحة راشد ونوف",
      taglineAr: "وفي بساتين الفرح تفتّحت أزهار السعد باجتماع أحبتنا",
      dateAr: "٥ يناير ٢٠٢٧ م",
      venueAr: "فندق الفورسيزونز — برج المملكة",
      sealLabel: "ورد ملكي",
      guestSpec: "حضور مميز وتأكيد RSVP",
      imageSrc: "/branding/wedding_templates/theme_cover_ward.svg",
      icon: Star,
      accentColor: "#C9A77E",
    },
    {
      id: "theme-velvet",
      category: "wedding",
      badgeAr: "مخمل كلاسيكي",
      badgeEn: "Classical Velvet",
      titleAr: "مخمل أتيلييه الفاخر — فيصل وهند",
      titleEn: "Velvet Atelier — Faisal & Hind",
      descAr: "ملمس المخمل الإمبراطوري الكلاسيكي بتطريز ذهبي يدوي وتفاصيل دقيقة مستوحاة من فخامة القصور.",
      descEn: "Regal velvet textures with gilded Baroque scrollwork and ceremonial majesty.",
      heroCalligraphy: "ليلة فيصل وهند",
      taglineAr: "ليلة من أبهى ليالي العمر ننسج فيها خيوط السعادة معكم",
      dateAr: "١٢ فبراير ٢٠٢٧ م",
      venueAr: "قصر الثريا للمناسبات — جدة",
      sealLabel: "مخمل فاخر",
      guestSpec: "دعوات رسمية مقيدة",
      imageSrc: "/branding/wedding_templates/theme_cover_velvet.svg",
      icon: Award,
      accentColor: "#8C6436",
    },
    {
      id: "theme-liwan",
      category: "wedding",
      badgeAr: "تراث أندلسي",
      badgeEn: "Andalusian Liwan",
      titleAr: "ليوان الأندلس التراثي — زياد ومها",
      titleEn: "Andalusian Liwan — Ziad & Maha",
      descAr: "أقواس أندلسية وتطعيمات خشبية مذهبة تعبق بعبق التاريخ وتستحضر أصالة الضيافة العربية.",
      descEn: "Moorish arches and intricate geometric arabesques honoring noble traditions.",
      heroCalligraphy: "أفراح زياد ومها",
      taglineAr: "أشرقت أنوار المحبة بقدومكم في ليلة الوفاء والصفاء",
      dateAr: "٢٨ مارس ٢٠٢٧ م",
      venueAr: "قاعة ليوان الشرق — الخبر",
      sealLabel: "ليوان الأصالة",
      guestSpec: "عائلات وضيوف كرام",
      imageSrc: "/branding/wedding_templates/theme_cover_liwan.svg",
      icon: Layers,
      accentColor: "#065F46",
    },
    {
      id: "theme-doors",
      category: "wedding",
      badgeAr: "أبواب القصر",
      badgeEn: "Palace Doors",
      titleAr: "محراب القصر الذهبي — طارق ودانة",
      titleEn: "Palace Mihrab Doors — Tariq & Dana",
      descAr: "أبواب قصر ذهبية تفتح بتأثير سينمائي ثلاثي الأبعاد تكشف عن تفاصيل الدعوة الملكية.",
      descEn: "Majestic palace gates unlatching in 3D perspective to reveal celebratory details.",
      heroCalligraphy: "زفاف طارق ودانة",
      taglineAr: "تفتحت أبواب القصر فرحاً بلقائكم وتألقت سماؤنا ببهائكم",
      dateAr: "١٤ أبريل ٢٠٢٧ م",
      venueAr: "فندق الريتز كارلتون — الرياض",
      sealLabel: "أبواب الذهب",
      guestSpec: "VIP كبار الشخصيات",
      imageSrc: "/branding/wedding_templates/theme_cover_doors.svg",
      icon: Building2,
      accentColor: "#C9A77E",
    },
    {
      id: "theme-lilac",
      category: "wedding",
      badgeAr: "ليلك بنفسجي",
      badgeEn: "Lilac Romance",
      titleAr: "ليلك البنفسج الفاتن — فهد وريم",
      titleEn: "Lilac Dream — Fahad & Reem",
      descAr: "رومانسية أزهار الليلك اللافندر مع بريق الذهب الوردي وتوزيع المقاعد الذكي.",
      descEn: "Soft lavender hues adorned with rose-gold foil accents and VIP seating layout.",
      heroCalligraphy: "زفاف فهد وريم",
      taglineAr: "تراقصت أنسام الفرح على أوتار القلوب بمشاركتكم سرورنا",
      dateAr: "٢ مايو ٢٠٢٧ م",
      venueAr: "قاعة رويال بالاس — مكة المكرمة",
      sealLabel: "ليلك ملكي",
      guestSpec: "عائلي وتأكيد فوري",
      imageSrc: "/branding/wedding_templates/theme_cover_lilac.svg",
      icon: Sparkles,
      accentColor: "#A78BFA",
    },
    {
      id: "theme-ekran",
      category: "wedding",
      badgeAr: "هندسي معاصر",
      badgeEn: "Modern Ekran",
      titleAr: "إكران الهندسي المعاصر — خالد وسارة",
      titleEn: "Ekran Contemporary — Khalid & Sarah",
      descAr: "بساطة هندسية معاصرة بخطوط عصرية وزخارف مينيمالية تفيض بالأناقة الحديثة.",
      descEn: "Contemporary minimalist geometry blending understated elegance and prestige.",
      heroCalligraphy: "فرحة خالد وسارة",
      taglineAr: "بكل الحب نرحب بكم لتشاركونا أجمل بدايات العمر",
      dateAr: "٢٠ يونيو ٢٠٢٧ م",
      venueAr: "فندق سانت ريجيس — الرياض",
      sealLabel: "إكران مودرن",
      guestSpec: "دعوات فردية + مرافقين",
      imageSrc: "/branding/wedding_templates/theme_cover_ekran.svg",
      icon: Zap,
      accentColor: "#065F46",
    },
    {
      id: "engagement-1",
      category: "private",
      badgeAr: "عقد قران",
      badgeEn: "Nikah Ceremony",
      titleAr: "أمسية عقد قران مبارك — عمر ونور",
      titleEn: "Nikah Ceremony — Omar & Noor",
      descAr: "طابع إسلامي عريق بنقوش زمردية مذهبة وزخارف أندلسية دقيقة تعكس بهجة المناسبة.",
      descEn: "Intimate emerald and gold celebration with Arabic calligraphy and family seating.",
      heroCalligraphy: "عقد قران عمر ونور",
      taglineAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير ومحبة",
      dateAr: "٢٢ رجب ١٤٤٦ هـ",
      venueAr: "قاعة الضيافة الكبرى — جدة",
      sealLabel: "عقد مبارك",
      guestSpec: "عائلي خاص ومحدود",
      imageSrc: "/branding/wedding_templates/theme_cover_bustan.svg",
      icon: Sparkles,
      accentColor: "#065F46",
    },
    {
      id: "newborn-1",
      category: "newborn",
      badgeAr: "إعلان مولود",
      badgeEn: "Newborn Arrival",
      titleAr: "بشارة قدوم المولود — غيث وريما",
      titleEn: "Blessed Arrival — Ghaith & Reema",
      descAr: "تصميم فاخر رقيق بالذهب السماوي ونقوش الهلال للاحتفاء بالضيف الصغير واستقبال المهنئين.",
      descEn: "Celestial gold and navy newborn announcement celebrating the blessed arrival with guest RSVP.",
      heroCalligraphy: "بشارة قدوم مولود",
      taglineAr: "أهلاً بضيفٍ نوّر الدار بهجةً، بارك الله في الموهوب ورزقتم برّه",
      dateAr: "١٢ ربيع الأول ١٤٤٦ هـ",
      venueAr: "استقبال خاص — الرياض",
      sealLabel: "مبارك المولود",
      guestSpec: "عائلي وتبريكات خاصة",
      imageSrc: "/branding/wedding_templates/theme_cover_ward.svg",
      icon: Baby,
      accentColor: "#E0C097",
    },
    {
      id: "birthday-1",
      category: "birthday",
      badgeAr: "ذكرى ميلاد",
      badgeEn: "Birthday Gala",
      titleAr: "احتفال ذكرى ميلاد مميز — ليان",
      titleEn: "VIP Birthday Celebration — Layan",
      descAr: "أجواء احتفالية براقة بخلفية ياقوتية داكنة مع بريق نجوم ذهبية ولمسات فاخرة تناسب كافة الأعمار.",
      descEn: "Starry sapphire night with golden confetti, commemorative badges, and guest RSVP.",
      heroCalligraphy: "ذكرى ميلاد ليان",
      taglineAr: "سنة حلوة حافلة بالبهجة والنجاح وتحقيق أسمى الأمنيات",
      dateAr: "٧ شوال ١٤٤٦ هـ",
      venueAr: "منتجع النرجس الفاخر — الرياض",
      sealLabel: "سنة حلوة",
      guestSpec: "حضور مميز وتأكيد RSVP",
      imageSrc: "/branding/wedding_templates/theme_cover_lilac.svg",
      icon: PartyPopper,
      accentColor: "#A78BFA",
    },
    {
      id: "graduation-1",
      category: "graduation",
      badgeAr: "تخرج وامتياز",
      badgeEn: "Graduation Honors",
      titleAr: "حفل تخرج دفعة 2026",
      titleEn: "Class of 2026 Graduation",
      descAr: "تصميم أكاديمي رفيع بوشاح التخرج وخاتم التميز الذهبي للاحتفاء بمسيرة الإنجاز العلمي.",
      descEn: "Prestigious honors ceremony template with gold laurel wreath, credentials, and seats.",
      heroCalligraphy: "حفل تخرج دفعة 2026",
      taglineAr: "بهمة تعانق السحاب نحتفي بمسيرة العلم وثمار الجد والاجتهاد",
      dateAr: "٢٠ شوال ١٤٤٦ هـ",
      venueAr: "قاعة المؤتمرات والاحتفالات الكبرى",
      sealLabel: "دفعة 2026",
      guestSpec: "عائلات الخريجين والضيوف",
      imageSrc: "/branding/wedding_templates/theme_cover_silk.svg",
      icon: GraduationCap,
      accentColor: "#FB7185",
    },
    {
      id: "children-1",
      category: "children",
      badgeAr: "حفل أطفال",
      badgeEn: "Kids Wonderland",
      titleAr: "عالم البهجة — حفل أطفال استثنائي",
      titleEn: "Kids Wonderland Party",
      descAr: "تصميم مرح مبهج للأطفال والعائلات مع رسوم ذهبية وبطاقات أنشطة تفاعلية ومسابقات.",
      descEn: "Joyful whimsical universe with playful starry motifs, activities, and family passes.",
      heroCalligraphy: "عالم البهجة والمرح",
      taglineAr: "أهلاً بكم في يوم استثنائي حافل باللعب والحلويات والمفاجآت",
      dateAr: "١٤ ذو القعدة ١٤٤٦ هـ",
      venueAr: "مدينة الألعاب والاحتفالات — الرياض",
      sealLabel: "مرح وبهجة",
      guestSpec: "أطفال وعائلات مع أنشطة",
      imageSrc: "/branding/wedding_templates/theme_cover_ward.svg",
      icon: Star,
      accentColor: "#38BDF8",
    },
    {
      id: "conference-1",
      category: "corporate",
      badgeAr: "مؤتمر تقني",
      badgeEn: "Tech Summit",
      titleAr: "مؤتمر الابتكار والتقنية السنوي",
      titleEn: "Innovation & Tech Summit",
      descAr: "هوية مؤسسية رقمية مع بطاقات دخول ذكية مشفرة وجدول جلسات تفاعلي للمتحدثين.",
      descEn: "Executive keynote credentials, multi-track agendas, and cryptographic QR gate passes.",
      heroCalligraphy: "مؤتمر الابتكار 2026",
      taglineAr: "تمكين قادة التقنية والتحول الرقمي في مستقبل المملكة",
      dateAr: "١٠ مارس ٢٠٢٦ م",
      venueAr: "مركز المعارض والمؤتمرات الدولي",
      sealLabel: "مؤتمر 2026",
      guestSpec: "تذاكر VIP ومسار سريع",
      imageSrc: "/branding/wedding_templates/theme_cover_ekran.svg",
      icon: Cpu,
      accentColor: "#065F46",
    },
    {
      id: "exhibition-1",
      category: "exhibition",
      badgeAr: "معرض وتصميم",
      badgeEn: "Design Expo",
      titleAr: "معرض التصميم والإبداع المعاصر",
      titleEn: "Contemporary Design Expo",
      descAr: "طابع فني معاصر بهندسة بصرية مبسطة، وتنظيم فترات دخول الزوار وتفويج الأجنحة.",
      descEn: "Modern architectural gallery aesthetics with timed entry reservations and artist guides.",
      heroCalligraphy: "معرض التصميم 2026",
      taglineAr: "رحلة ملهمة تجمع بين أصالة التراث وحداثة الفنون التشكيلية",
      dateAr: "٥ مايو ٢٠٢٦ م",
      venueAr: "واجهة الرياض للمعارض والمؤتمرات",
      sealLabel: "جناح المعرض",
      guestSpec: "حجز مواعيد وتفويج ذكي",
      imageSrc: "/branding/wedding_templates/theme_cover_liwan.svg",
      icon: Palette,
      accentColor: "#C9A77E",
    },
    {
      id: "corporate-1",
      category: "corporate",
      badgeAr: "شركات وأعمال",
      badgeEn: "Corporate Gala",
      titleAr: "ملتقى قادة الأعمال السنوي — شركة أفق",
      titleEn: "Annual Leadership Gala — Ofuq",
      descAr: "دعوات رسمية حصرية لكبار التنفيذيين مع توثيق عبر الواتساب وتقارير حضور مباشرة.",
      descEn: "Executive board invitations with verified messaging and VIP arrival intelligence.",
      heroCalligraphy: "شركة أفق — ملتقى الشركاء",
      taglineAr: "نحتفي معاً بشركاء النجاح في مسيرة التميز والإنجاز المستمر",
      dateAr: "١٨ أبريل ٢٠٢٦ م",
      venueAr: "قاعة الاحتفالات الكبرى — الرياض",
      sealLabel: "ملتقى الشركاء",
      guestSpec: "دعوات رسمية مقيدة",
      imageSrc: "/branding/wedding_templates/theme_cover_velvet.svg",
      icon: Building2,
      accentColor: "#065F46",
    },
  ];

  const filteredTemplates = templatesList.filter(
    (tpl) => activeTab === "all" || tpl.category === activeTab
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111827] flex flex-col selection:bg-[#C9A77E]/25 selection:text-[#065F46] overflow-x-hidden font-sans">
      {/* 0. Top Official Brand Standard Bar */}
      <div className="bg-[#064E3B] text-[#ECFDF5] py-2 px-4 text-xs font-semibold flex items-center justify-center gap-3 border-b border-[#065F46]">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
          <span>
            {locale === "ar"
              ? "موسم المناسبات ۲۰۲٦ — دعوات تفاعلية ثلاثية الأبعاد وإدارة متكاملة بأسعار معتمدة بالريال السعودي"
              : "2026 Luxury Event Season — Interactive 3D Invitations & Full Guest Orchestration in SAR"}
          </span>
        </div>
      </div>

      {/* 1. Header Navigation */}
      <Navigation />

      {/* 2. Grand Enterprise Hero Mega-Banner */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden border-b border-[#EBDBC8]/70 bg-gradient-to-b from-[#FAF8F5] via-[#FFFDF9] to-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Royal Enterprise Monogram Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-6 shadow-sm">
            <InvailixEmblem size={20} theme="gold" />
            <span>
              {locale === "ar"
                ? "المنظومة السحابية الموحدة للمناسبات الفاخرة | INVAILIX ENTERPRISE"
                : "Unified Luxury EventTech Ecosystem | INVAILIX ENTERPRISE"}
            </span>
          </div>

          {/* Grand Headline in Royal Typography */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-serif text-[#111827] leading-[1.18] sm:leading-[1.12] mb-6 max-w-5xl mx-auto">
            {locale === "ar" ? (
              <>
                من أول دعوة متحركة ثلاثية الأبعاد...
                <span className="block text-[#065F46] font-arabic font-extrabold mt-2">
                  إلى إدارة الملايين من ضيوف المملكة
                </span>
              </>
            ) : (
              <>
                From 3D Motion Luxury Invitations...
                <span className="block text-[#065F46] font-serif font-extrabold mt-2">
                  To Orchestrating the Kingdom's Grandest Events
                </span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-[#4B5563] max-w-3xl mx-auto mb-10 leading-relaxed">
            {locale === "ar"
              ? "المنصة الأولى المعتمدة بالذكاء الاصطناعي لتصميم بطاقات الدعوة التفاعلية، أختام الشمع الرقمية، مخططات الصالات ثلاثية الأبعاد، وتفويج الضيوف الآمن عبر بوابات QR الذكية."
              : "The premier AI-native enterprise platform for bespoke 3D digital invitations, wax seals, interactive venue seating charts, and rapid QR gate access."}
          </p>

          {/* Grand CTA Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto mb-14">
            <Link href="/events/new" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-base shadow-[0_4px_20px_rgba(6,95,70,0.3)] hover:shadow-[0_6px_25px_rgba(6,95,70,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{locale === "ar" ? "خطط لمناسبتك الملكية" : "Plan Your Royal Event"}</span>
                <ArrowIcon className="w-5 h-5" />
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-[#F4E8DB] border-2 border-[#EBDBC8] text-[#111827] font-bold text-base transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4 text-[#065F46] fill-[#065F46]" />
              <span>{locale === "ar" ? "معاينة المنظومة الحية" : "Interactive Tour"}</span>
            </button>
          </div>

          {/* Real-time Enterprise Telemetry Counter Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
            {[
              {
                num: "850+",
                labelAr: "مناسبة ملكية ومؤتمر دولي",
                labelEn: "Royal Events & Summits",
                icon: Award,
              },
              {
                num: "250,000+",
                labelAr: "ضيف تم تفويجهم بدقة",
                labelEn: "VIP Guests Welcomed",
                icon: Users,
              },
              {
                num: "8+15",
                labelAr: "قالب زفاف فاخر ومناسبات",
                labelEn: "Curated & Luxury Themes",
                icon: Layers,
              },
              {
                num: "99.8%",
                labelAr: "سرعة ودقة مسح البوابات",
                labelEn: "Gate Verification Accuracy",
                icon: QrCode,
              },
            ].map((stat, sIdx) => {
              const StatIcon = stat.icon;
              return (
                <div
                  key={sIdx}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EBDBC8] shadow-sm flex flex-col items-center text-center hover:border-[#065F46]/50 transition-all"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#065F46] mb-2">
                    <StatIcon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#111827] font-serif tracking-tight">
                    {stat.num}
                  </div>
                  <div className="text-xs text-[#4B5563] mt-1 font-medium">
                    {locale === "ar" ? stat.labelAr : stat.labelEn}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive Multi-Occasion Experience Simulator */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#EBDBC8]/70 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#065F46]" />
            <span>
              {locale === "ar" ? "محاكاة حية لتجربة الضيوف والبطاقات" : "Live Guest Experience & Dynamic Pass Studio"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] mb-4">
            {locale === "ar"
              ? "تصاميم ذكية تتكيف مع أرفع مناسبات المملكة"
              : "Intelligent Formats Tailored to Every Royal & Corporate Occasion"}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] max-w-2xl mx-auto mb-10 leading-relaxed">
            {locale === "ar"
              ? "جرّب بنفسك التفاعل الحي: بدّل بين دعوة الزفاف بالمغلف والختم الشمعي، أو بطاقة المؤتمر الرقمية المزودة برمز QR مشفر."
              : "Experience the tactile interaction: toggle between wedding envelopes with 3D wax seals, or corporate executive credentials with encrypted QR validation."}
          </p>

          {/* Simulator Window Container */}
          <div className="w-full max-w-4xl mx-auto rounded-3xl bg-[#FAF8F5] border-2 border-[#EBDBC8] shadow-xl overflow-hidden">
            {/* Window Bar */}
            <div className="px-5 py-3.5 bg-[#FFFFFF] border-b border-[#EBDBC8] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#065F46]" />
                <div className="w-3 h-3 rounded-full bg-[#C9A77E]" />
                <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
                <span className="text-xs text-[#4B5563] ms-2 font-mono hidden sm:inline">
                  {heroPreviewType === "wedding"
                    ? "invailix.sa/e/ahmed-sarah"
                    : heroPreviewType === "summit"
                    ? "invailix.sa/e/saudi-tech-summit"
                    : "invailix.sa/e/royal-vip-banquet"}
                </span>
              </div>

              {/* Format Toggle Buttons */}
              <div className="inline-flex p-1 rounded-xl bg-[#FAF8F5] border border-[#EBDBC8]">
                <button
                  type="button"
                  onClick={() => setHeroPreviewType("wedding")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    heroPreviewType === "wedding"
                      ? "bg-[#065F46] text-white shadow-sm"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {locale === "ar" ? "دعوة زفاف ملكية" : "Wedding Suite"}
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPreviewType("summit")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    heroPreviewType === "summit"
                      ? "bg-[#065F46] text-white shadow-sm"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {locale === "ar" ? "بطاقة مؤتمر ذكية" : "Summit Pass"}
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPreviewType("private")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    heroPreviewType === "private"
                      ? "bg-[#065F46] text-white shadow-sm"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {locale === "ar" ? "مأدبة خاصة VIP" : "VIP Banquet"}
                </button>
              </div>
            </div>

            {/* Live Interactive Card Canvas */}
            <div className="p-8 sm:p-12 text-center bg-gradient-to-b from-[#FAF8F5] via-white to-[#FAF8F5] relative">
              <div className="mx-auto mb-4 flex justify-center">
                <InvailixEmblem size={44} theme="gold" />
              </div>

              {heroPreviewType === "wedding" ? (
                <div className="max-w-xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
                    <span>{locale === "ar" ? "دعوة خاصة لكبار الشخصيات" : "VIP Royal Invitation"}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827]">
                    {locale === "ar" ? "زفاف أحمد وسارة" : "Ahmed & Sarah Wedding Reception"}
                  </h3>

                  <p className="text-sm sm:text-base text-[#8C6436] font-arabic italic max-w-lg mx-auto">
                    {locale === "ar"
                      ? "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»"
                      : "Honored to invite you to celebrate this joyous and memorable occasion"}
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-[#4B5563] pt-2">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Calendar className="w-4 h-4 text-[#065F46]" /> 20 نوفمبر 2026
                    </span>
                    <span className="flex items-center gap-1.5 font-semibold">
                      <MapPin className="w-4 h-4 text-[#065F46]" /> قاعة الخزامى الكبرى، الرياض
                    </span>
                  </div>

                  {/* 3D Wax Seal Badge */}
                  <div className="pt-2 flex justify-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#D5B490] via-[#C9A77E] to-[#8C6436] p-[2px] shadow-lg flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-[#065F46] flex flex-col items-center justify-center text-white">
                        <InvailixEmblem size={18} theme="white" />
                        <span className="text-[8px] font-bold mt-0.5">ختم ملكي</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                    <span className="px-6 py-2.5 rounded-xl bg-[#065F46] text-white font-bold text-xs shadow-md">
                      {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Confirm RSVP"}
                    </span>
                    <span className="px-6 py-2.5 rounded-xl bg-white border border-[#EBDBC8] text-[#111827] text-xs font-semibold shadow-sm">
                      {locale === "ar" ? "إضافة مرافقين (+2)" : "+2 Companions"}
                    </span>
                  </div>
                </div>
              ) : heroPreviewType === "summit" ? (
                <div className="max-w-xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
                    <span>{locale === "ar" ? "بطاقة دخول رقمية معتمدة" : "Verified Digital Access Pass"}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827]">
                    {locale === "ar" ? "القمة السعودية للتقنية والابتكار" : "Saudi Tech Innovation Summit 2026"}
                  </h3>

                  <div className="p-4 rounded-2xl bg-white border-2 border-[#EBDBC8] max-w-md mx-auto flex items-center justify-between shadow-sm">
                    <div className="text-start">
                      <span className="text-xs text-[#6B7280] block font-medium">
                        {locale === "ar" ? "حامل التذكرة:" : "Delegate:"}
                      </span>
                      <span className="text-base font-bold text-[#111827]">سعادة الأستاذ / عمر الخالد</span>
                      <span className="text-xs text-[#065F46] font-bold block mt-0.5">
                        VIP Executive Fast Track • Gate A-04
                      </span>
                    </div>
                    <div className="w-14 h-14 bg-[#FAF8F5] border border-[#EBDBC8] rounded-xl flex items-center justify-center">
                      <QrCode className="w-9 h-9 text-[#065F46]" />
                    </div>
                  </div>

                  <p className="text-xs text-[#4B5563]">
                    {locale === "ar"
                      ? "رمز دخول مشفر غير قابل للتكرار مع فحص ومزامنة سريعة عند بوابات القاعة"
                      : "Cryptographic anti-duplication QR with sub-second gate validation"}
                  </p>
                </div>
              ) : (
                <div className="max-w-xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
                    <span>{locale === "ar" ? "مأدبة تشريفات رسمية" : "Official Honors Banquet"}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827]">
                    {locale === "ar" ? "مأدبة العشاء السنوية لكبار الضيوف" : "Annual Sovereign VIP Gala"}
                  </h3>

                  <p className="text-sm sm:text-base text-[#8C6436] font-arabic italic max-w-lg mx-auto">
                    {locale === "ar"
                      ? "«يسرنا دعوتكم لمشاركتنا أمسية الوفاء والاحتفاء بشركاء النجاح»"
                      : "Cordially inviting your presence to an evening of prestige and honored celebration"}
                  </p>

                  <div className="p-3.5 rounded-xl bg-white border border-[#EBDBC8] max-w-sm mx-auto text-xs text-[#4B5563]">
                    <span className="font-bold text-[#065F46] block mb-1">توزيع المقاعد: طاولة الشرف الملكية</span>
                    <span>المقعد مخصص ومؤكد مع خدمة الضيافة الخاصة</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. The 6 Pillars of Grand Event Management */}
      <section id="pillars" className="py-14 sm:py-20 bg-[#FAF8F5] border-b border-[#EBDBC8]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-3">
            <Layers className="w-3.5 h-3.5 text-[#065F46]" />
            <span>{locale === "ar" ? "ركائز المنظومة الست الكبرى" : "Six Enterprise Pillars"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] mb-4">
            {locale === "ar"
              ? "منظومة شاملة تغطي كافة متطلبات المناسبات الفاخرة"
              : "Comprehensive EventTech Architecture Built for Saudi Hospitality"}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] max-w-2xl mx-auto mb-12 leading-relaxed">
            {locale === "ar"
              ? "ستة أنظمة سحابية متكاملة تضمن تجربة استثنائية لصاحب المناسبة، وتدفقاً مريحاً ومبهراً لكافة الضيوف."
              : "Six integrated cloud pillars delivering an unforgettable experience for hosts and attendees alike."}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
            {[
              {
                num: "01",
                titleAr: "استوديو الدعوات والمغلفات ثلاثية الأبعاد",
                titleEn: "3D Motion Envelopes Studio",
                descAr: "فتح مغلف رقمي تفاعلي، أختام شمعية متحركة، تذهيب رقائقي وتوليد نصوص بلاغية بالذكاء الاصطناعي.",
                icon: Sparkles,
              },
              {
                num: "02",
                titleAr: "مخطط الصالات وتوزيع المقاعد الذكي",
                titleEn: "3D Venue & Table Layout Planner",
                descAr: "رسم بصري للقاعات، توزيع طاولات كبار الشخصيات VIP، إدارة الحصص وتخصيص المقاعد بالاسم.",
                icon: Users,
              },
              {
                num: "03",
                titleAr: "بوابات التحقق السريع وتذاكر QR المشفرة",
                titleEn: "Encrypted QR Passes & Fast Gates",
                descAr: "رموز استجابة سريعة مشفرة مانعة للاحتيال وتكرار الدخول، مع فحص ميداني بأقل من نصف ثانية.",
                icon: QrCode,
              },
              {
                num: "04",
                titleAr: "خدمة عملاء الضيوف وأتمتة الواتساب",
                titleEn: "WhatsApp RSVP Automation & CRM",
                descAr: "إرسال دعوات فردية موثقة باسم المنصة، تأكيدات الحضور اللحظية، وإدارة المرافقين بدقة متناهية.",
                icon: Send,
              },
              {
                num: "05",
                titleAr: "ذكاء التدفق والإحصاءات الميدانية الحية",
                titleEn: "Live Gate Telemetry & Financial Engine",
                descAr: "لوحة تحكم لحظية ترصد نسب الحضور، سعة القاعات المتبقية، والتقارير المالية المعتمدة للفعاليات.",
                icon: BarChart3,
              },
              {
                num: "06",
                titleAr: "المعالج الشامل في ٧ خطوات ذكية",
                titleEn: "7-Step Master Event Wizard",
                descAr: "معالج منظم متكامل يقود المنظم خطوة بخطوة من نطاق المناسبة وحتى التدشين والبث المباشر.",
                icon: ShieldCheck,
              },
            ].map((pillar, pIdx) => {
              const PillarIcon = pillar.icon;
              return (
                <div
                  key={pIdx}
                  className="p-6 rounded-2xl bg-white border border-[#EBDBC8] hover:border-[#065F46] hover:shadow-lg transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono font-bold text-[#065F46] bg-[#ECFDF5] px-2.5 py-1 rounded-md border border-[#A7F3D0]">
                        PILLAR // {pillar.num}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#EBDBC8] flex items-center justify-center text-[#065F46] group-hover:bg-[#065F46] group-hover:text-white transition-colors">
                        <PillarIcon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="text-lg font-bold font-serif text-[#111827] mb-2 group-hover:text-[#065F46] transition-colors">
                      {locale === "ar" ? pillar.titleAr : pillar.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                      {pillar.descAr}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Interactive 3D Venue & Seating Map Showcase */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#EBDBC8]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Description & Controls */}
            <div className="lg:col-span-5 text-start space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
                <Users className="w-3.5 h-3.5 text-[#065F46]" />
                <span>{locale === "ar" ? "نظام توزيع المقاعد الذكي" : "Smart Seating & Venue Layout Engine"}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] leading-tight">
                {locale === "ar"
                  ? "توزيع المقاعد والصالات باحترافية تليق بمقام الضيوف"
                  : "Precision Venue Allocation Befitting Royal Protocol"}
              </h2>

              <p className="text-sm text-[#4B5563] leading-relaxed">
                {locale === "ar"
                  ? "تحكم بمخطط القاعة ثلاثي الأبعاد، خصص طاولات كبار الشخصيات والعائلات، وتأكد من أن كل مدعو يتلقى بطاقة جلوسه متضمنة رقم الطاولة وموقعها على الخريطة مباشرة."
                  : "Visual venue floorplans with designated VIP suites, companion allocations, and real-time seat occupancy synchronization."}
              </p>

              {/* Table Selector Pills */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-[#111827] block">
                  {locale === "ar" ? "اختر طاولة للاستعراض:" : "Select Table Allocation:"}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "vip-1", label: "طاولة كبار الشخصيات (VIP 1)", capacity: "١٠ مقاعد • مكتملة" },
                    { id: "vip-2", label: "طاولة الشرف (VIP 2)", capacity: "١٢ مقعداً • ٨ مؤكد" },
                    { id: "family-1", label: "طاولة عائلة العريس", capacity: "١٠ مقاعد • ٩ مؤكد" },
                    { id: "family-2", label: "طاولة عائلة العروس", capacity: "١٠ مقاعد • مكتملة" },
                  ].map((tbl) => (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => setSelectedTable(tbl.id as any)}
                      className={`p-2.5 rounded-xl text-start text-xs font-medium border transition-all cursor-pointer ${
                        selectedTable === tbl.id
                          ? "bg-[#065F46] text-white border-[#065F46] shadow-sm"
                          : "bg-[#FAF8F5] text-[#111827] border-[#EBDBC8] hover:border-[#065F46]"
                      }`}
                    >
                      <div className="font-bold truncate">{tbl.label}</div>
                      <div className={`text-[10px] mt-0.5 ${selectedTable === tbl.id ? "text-[#A7F3D0]" : "text-[#6B7280]"}`}>
                        {tbl.capacity}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Venue Visual Floorplan */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-[#FAF8F5] border-2 border-[#EBDBC8] p-6 sm:p-8 shadow-lg text-center relative overflow-hidden">
                {/* Stage Banner */}
                <div className="max-w-md mx-auto py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold tracking-widest uppercase mb-8 shadow-sm">
                  {locale === "ar" ? "★ المنصة الرئيسية والكوشة الملكية ★" : "★ Royal Stage & Honors Podium ★"}
                </div>

                {/* Venue Grid Representation */}
                <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-lg mx-auto">
                  {/* VIP Table 1 */}
                  <div
                    onClick={() => setSelectedTable("vip-1")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[110px] ${
                      selectedTable === "vip-1"
                        ? "bg-[#065F46] text-white border-[#065F46] shadow-md scale-105"
                        : "bg-white text-[#111827] border-[#EBDBC8] hover:border-[#065F46]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center font-bold text-xs mb-1">
                      VIP 1
                    </div>
                    <span className="text-xs font-bold">طاولة كبار الشخصيات</span>
                    <span className="text-[10px] opacity-80">10 / 10 مكتملة</span>
                  </div>

                  {/* VIP Table 2 */}
                  <div
                    onClick={() => setSelectedTable("vip-2")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[110px] ${
                      selectedTable === "vip-2"
                        ? "bg-[#065F46] text-white border-[#065F46] shadow-md scale-105"
                        : "bg-white text-[#111827] border-[#EBDBC8] hover:border-[#065F46]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center font-bold text-xs mb-1">
                      VIP 2
                    </div>
                    <span className="text-xs font-bold">طاولة الشرف</span>
                    <span className="text-[10px] opacity-80">8 / 12 مؤكد</span>
                  </div>

                  {/* Family Table 1 */}
                  <div
                    onClick={() => setSelectedTable("family-1")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[110px] ${
                      selectedTable === "family-1"
                        ? "bg-[#065F46] text-white border-[#065F46] shadow-md scale-105"
                        : "bg-white text-[#111827] border-[#EBDBC8] hover:border-[#065F46]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center font-bold text-xs mb-1">
                      عريس
                    </div>
                    <span className="text-xs font-bold">طاولة أهل العريس</span>
                    <span className="text-[10px] opacity-80">9 / 10 مؤكد</span>
                  </div>

                  {/* Family Table 2 */}
                  <div
                    onClick={() => setSelectedTable("family-2")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[110px] ${
                      selectedTable === "family-2"
                        ? "bg-[#065F46] text-white border-[#065F46] shadow-md scale-105"
                        : "bg-white text-[#111827] border-[#EBDBC8] hover:border-[#065F46]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center font-bold text-xs mb-1">
                      عروس
                    </div>
                    <span className="text-xs font-bold">طاولة أهل العروس</span>
                    <span className="text-[10px] opacity-80">10 / 10 مكتملة</span>
                  </div>
                </div>

                {/* Entrance Gate */}
                <div className="max-w-xs mx-auto py-2 rounded-xl bg-white border border-[#EBDBC8] text-xs font-semibold text-[#4B5563] mt-8">
                  {locale === "ar" ? "← بوابة الدخول الرئيسية واستقبال الضيوف" : "← Main Arrival Hall & Reception"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Signature Luxury Themes Gallery (Dual-Phone Mockup Cards) */}
      <section id="templates-showcase" className="py-14 sm:py-20 bg-[#FAF8F5] border-b border-[#EBDBC8]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#065F46]" />
            <span>{locale === "ar" ? "أعمالنا وتصاميمنا الحصرية المعتمدة" : "Signature Bespoke Gallery"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] mb-3">
            {locale === "ar"
              ? "مكتبة القوالب الفاخرة لجميع المناسبات"
              : "Exceptional Bespoke Invitations for Unforgettable Occasions"}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] max-w-xl mx-auto mb-8 leading-relaxed">
            {locale === "ar"
              ? "تصاميم استثنائية مستوحاة من فخامة الزفة السعودية والقصور العربية، مع بطاقات دخول ذكية ومغلفات ثلاثية الأبعاد."
              : "A curated suite of luxury templates crafted for weddings, corporate summits, newborn arrivals, and royal galas."}
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {[
              { id: "all", labelAr: "كافة النماذج", labelEn: "All Designs" },
              { id: "wedding", labelAr: "أعراس وخطوبة", labelEn: "Weddings" },
              { id: "private", labelAr: "مناسبات خاصة", labelEn: "Private Galas" },
              { id: "newborn", labelAr: "إعلان مولود", labelEn: "Newborn Arrival" },
              { id: "birthday", labelAr: "أعياد ميلاد", labelEn: "Birthdays" },
              { id: "graduation", labelAr: "تخرج وتكريم", labelEn: "Graduation" },
              { id: "children", labelAr: "حفلات أطفال", labelEn: "Kids Parties" },
              { id: "corporate", labelAr: "مؤتمرات وشركات", labelEn: "Corporate & Tech" },
              { id: "exhibition", labelAr: "معارض وتدشين", labelEn: "Exhibitions" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#065F46] text-white shadow-sm"
                    : "bg-white text-[#4B5563] hover:text-[#111827] border border-[#EBDBC8] hover:border-[#065F46]"
                }`}
              >
                {locale === "ar" ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          {/* Template Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-start">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-2xl bg-white border border-[#EBDBC8] hover:border-[#065F46] overflow-hidden transition-all flex flex-col justify-between shadow-sm hover:shadow-xl"
              >
                {/* Artwork Canvas with Dual-Phone / Cover Preview */}
                <div
                  onClick={() => setPreviewTemplate(tpl)}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-t-2xl bg-[#0C0A0A] cursor-pointer"
                >
                  <Image
                    src={tpl.imageSrc}
                    alt={locale === "ar" ? tpl.titleAr : tpl.titleEn}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    loading="lazy"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                  {/* Top Badge */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-bold text-[#065F46] border border-[#A7F3D0] shadow-sm">
                      <tpl.icon className="w-3.5 h-3.5 text-[#065F46]" />
                      {locale === "ar" ? tpl.badgeAr : tpl.badgeEn}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-black/70 text-white backdrop-blur-md">
                      3D PREVIEW
                    </span>
                  </div>

                  {/* Bottom Calligraphic Overlay & Wax Seal */}
                  <div className="absolute bottom-3 inset-x-3 z-10 flex items-end justify-between gap-2">
                    <div className="bg-black/80 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/20 text-start flex-1 min-w-0 text-white">
                      <div className="text-[11px] font-bold font-arabic truncate">
                        {tpl.heroCalligraphy}
                      </div>
                      <div className="text-[9px] text-[#FDE68A] font-arabic truncate mt-0.5">
                        {tpl.venueAr}
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D5B490] via-[#C9A77E] to-[#8C6436] p-[1.5px] shadow-md flex items-center justify-center shrink-0">
                      <div className="w-full h-full rounded-full bg-[#065F46] flex items-center justify-center text-[8px] font-bold text-white font-arabic px-1 text-center leading-none">
                        {tpl.sealLabel}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Content & Action Button */}
                <div className="p-4 flex flex-col justify-between flex-1 bg-white">
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] font-serif mb-1 group-hover:text-[#065F46] transition-colors">
                      {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                    </h3>
                    <p className="text-[11px] text-[#4B5563] leading-relaxed mb-3 line-clamp-2">
                      {locale === "ar" ? tpl.descAr : tpl.descEn}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EBDBC8] flex items-center justify-between">
                    <span className="text-[10px] text-[#065F46] font-semibold flex items-center gap-1 truncate max-w-[130px]">
                      ✓ {tpl.guestSpec}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-[11px] px-3.5 py-1.5 h-auto rounded-lg shadow-sm cursor-pointer"
                    >
                      {locale === "ar" ? "معاينة النموذج" : "Preview Design"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-10">
            <Link href="/templates">
              <Button
                variant="outline"
                className="border-2 border-[#EBDBC8] hover:border-[#065F46] text-[#111827] hover:text-[#065F46] font-bold text-sm px-6 py-2.5 rounded-xl cursor-pointer"
              >
                <span>{locale === "ar" ? "استعرض مكتبة القوالب الفاخرة ←" : "Explore Curated Designs →"}</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Approved 7-Step Event Wizard Engine */}
      <section id="wizard-steps" className="py-14 sm:py-20 bg-white border-b border-[#EBDBC8]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-3">
            <Clock className="w-3.5 h-3.5 text-[#065F46]" />
            <span>{locale === "ar" ? "معالج المناسبات — ٧ خطوات متكاملة" : "7-Step Event Engine"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] mb-3">
            {locale === "ar" ? "خطوات تدشين وإدارة مناسبتك بسلاسة مطلقة" : "How INVAILIX Orchestrates Event Excellence"}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] max-w-2xl mx-auto mb-10 leading-relaxed">
            {locale === "ar"
              ? "سبع خطوات ذكية في معالج إنفايليكس تنقلك بسلاسة من اختيار النموذج إلى تنظيم الحضور والإطلاق المباشر."
              : "Seven intelligent steps taking you from event scope to VIP execution with zero friction."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-3.5">
            {[
              { num: "١", titleAr: "نوع المناسبة", descAr: "زفاف، مؤتمر، معرض، أو مأدبة خاصة." },
              { num: "٢", titleAr: "طريقة الدعوة", descAr: "دعوة خاصة، تسجيل مسبق، أو تذاكر." },
              { num: "٣", titleAr: "بيانات المناسبة", descAr: "الموقع، التاريخ، التوقيت، والإرشادات." },
              { num: "٤", titleAr: "جدول الأعمال", descAr: "ترتيب فقرات الحفل والمحطات الزمنية." },
              { num: "٥", titleAr: "الهوية والذكاء", descAr: "توليد نصوص AI وتخصيص الألوان والخطوط." },
              { num: "٦", titleAr: "الضيوف والتذاكر", descAr: "إدارة القوائم، فئات التذاكر، ورموز QR." },
              { num: "٧", titleAr: "المراجعة والنشر", descAr: "معاينة شاملة وتدشين البث الفوري للدعوات." },
            ].map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#FAF8F5] border border-[#EBDBC8] p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#065F46] hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#EBDBC8] flex items-center justify-center mb-2.5 text-[#065F46] font-bold text-sm group-hover:bg-[#065F46] group-hover:text-white transition-all">
                  {step.num}
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-[#111827] mb-1">
                  {step.titleAr}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-[#4B5563] leading-relaxed">
                  {step.descAr}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Multi-Currency Prestige Pricing Matrix */}
      <section id="pricing" className="py-14 sm:py-20 bg-[#FAF8F5] border-b border-[#EBDBC8]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold mb-3">
            <Award className="w-3.5 h-3.5 text-[#065F46]" />
            <span>{locale === "ar" ? "باقات البيانات المعتمدة" : "Prestige Pricing Matrix"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-[#111827] mb-3">
            {locale === "ar" ? "باقات استثنائية تناسب فعالياتك الخاصة وشركتك" : "Tailored Plans for Every Event Scale"}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] max-w-xl mx-auto mb-8 leading-relaxed">
            {locale === "ar"
              ? "أسعار معتمدة لكل مناسبة تشمل كافة مزايا النظام السحابي، توليد الذكاء الاصطناعي وبوابات الدخول السريعة."
              : "Per-event transparent model with full AI features, gate scan telemetry, and custom domain options."}
          </p>

          {/* Audience Switch (Official SAR Pricing Only) */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            <div className="inline-flex p-1 rounded-xl bg-white border border-[#EBDBC8]">
              <button
                type="button"
                onClick={() => setPricingAudience("B2C")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  pricingAudience === "B2C" ? "bg-[#065F46] text-white shadow-sm" : "text-[#4B5563]"
                }`}
              >
                {locale === "ar" ? "مناسبات خاصة (B2C)" : "Private Events (B2C)"}
              </button>
              <button
                type="button"
                onClick={() => setPricingAudience("B2B")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  pricingAudience === "B2B" ? "bg-[#065F46] text-white shadow-sm" : "text-[#4B5563]"
                }`}
              >
                {locale === "ar" ? "شركات وأعمال (B2B)" : "Corporate & Summits (B2B)"}
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-start max-w-6xl mx-auto">
            {displayPlans.map((plan) => {
              const isRecommended =
                (pricingAudience === "B2C" && plan.code === "B2C_PRO") ||
                (pricingAudience === "B2B" && plan.code === "B2B_BUSINESS");

              const rawSar = plan.priceMinor ? plan.priceMinor / 100 : null;
              const convertedPrice = rawSar
                ? `${rawSar.toLocaleString()} ر.س`
                : (locale === "ar" ? "مخصص" : "Custom");

              const maxGuests = plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value;
              const aiCredits = plan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value;
              const teamLimit = plan.entitlements[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]?.value;
              const hasWhatsApp = plan.entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]?.value;
              const customBranding = plan.entitlements[ENTITLEMENT_KEYS.CUSTOM_BRANDING]?.value;

              return (
                <div
                  key={plan.code}
                  className={`rounded-3xl bg-white p-6 sm:p-8 flex flex-col justify-between transition-all relative shadow-sm hover:shadow-xl ${
                    isRecommended
                      ? "border-2 border-[#065F46] shadow-[0_4px_30px_rgba(6,95,70,0.15)]"
                      : "border border-[#EBDBC8]"
                  }`}
                >
                  {isRecommended && (
                    <div className="absolute -top-3.5 start-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#065F46] text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                      {locale === "ar" ? "الباقة الملكية الأكثر طلباً" : "Most Popular Tier"}
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-semibold text-[#065F46] uppercase tracking-wider font-mono">
                      {plan.audienceType === "B2C"
                        ? locale === "ar" ? "لكل مناسبة (شامل 15% ضريبة)" : "Per Event (15% VAT incl.)"
                        : locale === "ar" ? "لكل فعالية (+15% ضريبة)" : "Per Event (+15% VAT on invoice)"}
                    </span>
                    <h3 className="text-2xl font-bold font-serif text-[#111827] mt-1">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-1 min-h-[32px] leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="mt-4 mb-6">
                      <span className="text-4xl font-extrabold text-[#111827] font-serif">{convertedPrice}</span>
                      <span className="text-xs text-[#4B5563] ms-2">
                        {plan.priceMinor ? (locale === "ar" ? "/ للمناسبة" : "/ event") : ""}
                      </span>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-sm text-[#4B5563]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                        <span>{locale === "ar" ? `حتى ${maxGuests} مدعو` : `Up to ${maxGuests} guests`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                        <span>{locale === "ar" ? `${aiCredits} رصيد ذكاء اصطناعي مشمول` : `${aiCredits} AI Credits Included`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                        <span>{locale === "ar" ? `فريق عمل: حتى ${teamLimit} أفراد` : `Team Limit: ${teamLimit}`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                        <span>{hasWhatsApp ? (locale === "ar" ? "إرسال وتأكيد عبر الواتساب" : "WhatsApp Messaging Included") : (locale === "ar" ? "إرسال عبر البريد الإلكتروني" : "Email Messaging Included")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                        <span>{customBranding ? (locale === "ar" ? "هوية مخصصة بدون علامة مائية" : "Custom Branding, No Watermark") : (locale === "ar" ? "شعار إنفايليكس المعتمد" : "INVAILIX Standard Badge")}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#EBDBC8]">
                    <Link href="/events/new">
                      <Button
                        className={`w-full text-xs sm:text-sm font-bold py-3 rounded-xl cursor-pointer ${
                          isRecommended
                            ? "bg-[#065F46] hover:bg-[#064E3B] text-white shadow-md"
                            : "bg-white hover:bg-[#FAF8F5] border border-[#EBDBC8] text-[#111827]"
                        }`}
                      >
                        {locale === "ar" ? "اختر هذه الباقة" : "Select Plan"}
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-8">
            <Link
              href="/pricing"
              className="text-xs sm:text-sm text-[#065F46] hover:underline font-bold inline-flex items-center gap-1.5"
            >
              <span>{locale === "ar" ? "استعرض كافة الباقات والاشتراكات التفصيلية" : "View Complete Enterprise Catalog & Entitlements"}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. INVAILIX Royal Standards & Hospitality Credential Banner */}
      <section className="py-10 bg-white border-b border-[#EBDBC8]/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#FAF8F5] border-2 border-[#EBDBC8] shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-start">
              <div className="w-16 h-16 rounded-2xl bg-[#065F46] text-white flex items-center justify-center shrink-0 shadow-md">
                <InvailixEmblem size={34} theme="white" />
              </div>
              <div>
                <span className="text-xs font-mono font-bold text-[#065F46] block uppercase tracking-wider">
                  CRAFTED IN SAUDI ARABIA
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#111827]">
                  INVAILIX Royal Event Studio
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 max-w-md">
                  {locale === "ar"
                    ? "هندسة وتطوير إنفايليكس بأعلى معايير الفخامة والضيافة السعودية لتوفير تجربة استثنائية لأعراس ومؤتمرات المملكة."
                    : "Engineered by INVAILIX to Saudi hospitality standards, delivering an enterprise-grade digital event experience."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link href="/events/new">
                <Button className="bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer shadow-sm">
                  {locale === "ar" ? "ابدأ مناسبتك الآن" : "Start Your Event"}
                  <ArrowIcon className="w-4 h-4 ms-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Grand Final CTA Section */}
      <section className="py-16 sm:py-20 bg-[#064E3B] text-white relative text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="mx-auto mb-4 flex justify-center">
            <InvailixEmblem size={48} theme="white" />
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold font-serif mb-4 leading-tight">
            {locale === "ar"
              ? "جاهز لتحويل مناسبتك القادمة إلى تحفة استثنائية؟"
              : "Ready to Elevate Your Next Event to an Unforgettable Masterpiece?"}
          </h2>
          <p className="text-sm sm:text-base text-[#ECFDF5]/80 max-w-xl mx-auto mb-8 leading-relaxed">
            {locale === "ar"
              ? "انضم إلى نخبة المنظمين وصناع المناسبات الكبرى في المملكة مع منصة إنفايليكس."
              : "Join leading hosts and event architects delivering unparalleled hospitality across the Kingdom."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/events/new" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-[#FDE68A] hover:bg-white text-[#064E3B] font-extrabold text-base px-8 py-4 rounded-xl shadow-lg cursor-pointer"
              >
                {locale === "ar" ? "صمّم مناسبتك الملكية الآن" : "Start Designing Now"}
                <ArrowIcon className="w-5 h-5 ms-2" />
              </Button>
            </Link>
            <Link href="/templates" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-2 border-white/40 hover:border-white text-white text-base px-8 py-4 rounded-xl cursor-pointer bg-[#04382A]/50"
              >
                {locale === "ar" ? "استعرض مكتبة النماذج المعتمدة" : "Browse Curated Templates"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Luxury Royal Footer */}
      <Footer />

      {/* Modals */}
      <InteractiveDemoModal isOpen={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
      <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
    </div>
  );
}
