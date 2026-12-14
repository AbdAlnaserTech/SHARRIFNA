"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  TEMPLATES_SECTION_TITLE_AR,
  DEFAULT_PLANS,
  ENTITLEMENT_KEYS,
} from "@sharrifna/shared";
import { HeroBackgroundLayers } from "@/components/home/HeroBackgroundLayers";
import { HeroContent } from "@/components/home/HeroContent";
import { FeaturedEventCards } from "@/components/home/FeaturedEventCards";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { OccasionWorldsExplorer } from "@/components/home/OccasionWorldsExplorer";
import { InteractiveOpenersSpotlight } from "@/components/home/InteractiveOpenersSpotlight";
import { AIConciergeDesigner } from "@/components/home/AIConciergeDesigner";
import { SmartEventCalculator } from "@/components/home/SmartEventCalculator";
import { InteractiveDemoModal } from "@/components/home/InteractiveDemoModal";
import { TemplatePreviewModal, type TemplateItem } from "@/components/home/TemplatePreviewModal";
import {
  ScrollGoldenProgress,
  TiltCard3D,
  MotionEntrance,
  launchLuxuryCelebrationBurst,
} from "@/components/motion/CinematicMotionEngine";
import { Button } from "@sharrifna/ui";
import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Star,
  Heart,
  PartyPopper,
  GraduationCap,
  Cpu,
  Palette,
  Building2,
  Baby,
  Crown,
  CalendarClock,
  QrCode,
  Layers,
} from "lucide-react";

const CURATED_HOMEPAGE_TEMPLATES = [
  {
    id: "wedding-1",
    category: "wedding",
    badgeAr: "زفاف فاخر",
    badgeEn: "Luxury Wedding",
    titleAr: "ليالي الأنس — زفاف أحمد وسارة",
    titleEn: "Layali Al-Uns — Ahmed & Sarah",
    descAr: "تصميم فاخر بأبيات شعرية ترحيبية، خلفية مخملية داكنة وتذهيب كلاسيكي أنيق.",
    descEn: "Bespoke luxury wedding suite with gilded borders, poetic verses, and companion RSVP.",
    heroCalligraphy: "زفاف أحمد وسارة",
    taglineAr: "شَرِّفونا بحضوركم يكتمل سرورنا وفي ليلة البهجة نلتقي بكم",
    dateAr: "١٥ شعبان ١٤٤٦ هـ",
    venueAr: "قصر الفرسان للاحتفالات — الرياض",
    sealLabel: "ختم ذهبي",
    guestSpec: "دعوات فردية + مرافقين",
    imageSrc: "/templates/wedding.jpg",
    icon: Heart,
    accentColor: "#BC9368",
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
    imageSrc: "/templates/engagement.jpg",
    icon: Sparkles,
    accentColor: "#34D399",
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
    imageSrc: "/images/newborn/newborn_celestial_moon.jpg",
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
    imageSrc: "/templates/birthday.jpg",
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
    imageSrc: "/templates/graduation.jpg",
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
    imageSrc: "/templates/children.jpg",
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
    dateAr: "١٠ مارس ٢٠٢٥ م",
    venueAr: "مركز المعارض والمؤتمرات الدولي",
    sealLabel: "مؤتمر 2026",
    guestSpec: "تذاكر VIP ومسار سريع",
    imageSrc: "/templates/conference.jpg",
    icon: Cpu,
    accentColor: "#38BDF8",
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
    dateAr: "٥ مايو ٢٠٢٥ م",
    venueAr: "واجهة الرياض للمعارض والمؤتمرات",
    sealLabel: "جناح المعرض",
    guestSpec: "حجز مواعيد وتفويج ذكي",
    imageSrc: "/templates/exhibition.jpg",
    icon: Palette,
    accentColor: "#D5B490",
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
    dateAr: "١٨ أبريل ٢٠٢٥ م",
    venueAr: "قاعة الاحتفالات الكبرى — الرياض",
    sealLabel: "ملتقى الشركاء",
    guestSpec: "دعوات رسمية مقيدة",
    imageSrc: "/templates/corporate.jpg",
    icon: Building2,
    accentColor: "#BC9368",
  },
] as const;

const BUSINESS_CIRCLE_PILLARS = [
  {
    id: "vip-accounts",
    badgeAr: "إدارة تنفيذية",
    badgeEn: "Executive Suite",
    titleAr: "حسابات الشركات وطاولات VIP",
    titleEn: "VIP Corporate Accounts & Tables",
    descAr: "مساحة عمل موحدة للجهات والوزارات مع توزيع طاولات كبار الشخصيات وإطلاق الفعاليات خلال ثوانٍ.",
    descEn: "Dedicated enterprise workspaces with VIP table routing, concierge check-in, and instant launch.",
    metricAr: "تفويج VIP خلال ٣ ثوانٍ",
    metricEn: "3-sec VIP gate routing",
    previewTitleAr: "قاعة كبار الشخصيات — طاولة A1",
    previewTitleEn: "Executive Ballroom — Table A1",
    previewSubAr: "١٢ ضيفاً تنفيذياً • تأكيد فوري عبر الواتساب",
    previewSubEn: "12 Executive Guests • Instant WhatsApp Pass",
    icon: Crown,
    accentHex: "#D5B490",
  },
  {
    id: "ai-brand-kit",
    badgeAr: "هوية ذكية",
    badgeEn: "Auto Brand Sync",
    titleAr: "تطبيق AI Brand Kit التلقائي",
    titleEn: "AI Brand Kit Auto-Apply",
    descAr: "احفظ شعار مؤسستك وألوانها ونبرتها الرسمية مرة واحدة ليتم تطبيقها تلقائياً على كل دعوة وفيديو ريلز.",
    descEn: "Save your logo, royal palette, and formal tone once and auto-apply across every invite and reel.",
    metricAr: "تطابق ١٠٠٪ مع الهوية",
    metricEn: "100% Brand consistency",
    previewTitleAr: "حزمة الهوية المؤسسية المعتمدة",
    previewTitleEn: "Saved Corporate Brand Kit",
    previewSubAr: "الشعار + الألوان الذهبية + نبرة الخطاب الرسمي",
    previewSubEn: "Logo + Executive Palette + Formal Tone",
    icon: Palette,
    accentHex: "#E8C89B",
  },
  {
    id: "subscriptions",
    badgeAr: "فوترة مرنة",
    badgeEn: "Flexible Billing",
    titleAr: "اشتراكات شهرية وسنوية",
    titleEn: "Monthly/Annual Subscriptions",
    descAr: "باقات متكررة للشركات ومنظمي المؤتمرات بخصم يصل إلى ٢٠٪ سنوياً مع فواتير ضريبية موحدة.",
    descEn: "Recurring corporate tiers with up to 20% annual savings, team seats, and consolidated VAT invoices.",
    metricAr: "وفر ٢٠٪ بالاشتراك السنوي",
    metricEn: "Save 20% on annual plans",
    previewTitleAr: "خطة Business Circle السنوية",
    previewTitleEn: "Annual Business Circle Tier",
    previewSubAr: "فعاليات غير محدودة • رصيد AI متجدد شهرياً",
    previewSubEn: "Recurring Events • Monthly AI Credits",
    icon: CalendarClock,
    accentHex: "#BC9368",
  },
  {
    id: "smart-networking",
    badgeAr: "تواصل ذكي",
    badgeEn: "Smart Matchmaking",
    titleAr: "بطاقات التعارف المهني الذكية",
    titleEn: "Smart Networking Cards",
    descAr: "بطاقة أعمال رقمية مشفرة بالـ QR لتبادل جهات الاتصال واكتشاف الشركاء الأنسب في الملتقيات.",
    descEn: "Interactive digital business cards with QR exchange and AI-assisted executive attendee matching.",
    metricAr: "تبادل فوري بمسحة QR",
    metricEn: "Instant QR card exchange",
    previewTitleAr: "بطاقة التعارف التنفيذية — VIP Pass",
    previewTitleEn: "Executive Networking Pass — QR",
    previewSubAr: "تبادل فوري للبيانات • توافق مهني ذكي",
    previewSubEn: "Instant Contact Sync • Smart Match Score",
    icon: QrCode,
    accentHex: "#38BDF8",
  },
] as const;

export default function HomePage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [showcaseMode, setShowcaseMode] = useState<"worlds" | "templates">("worlds");
  const [activeTab, setActiveTab] = useState<
    "all" | "wedding" | "private" | "newborn" | "birthday" | "graduation" | "children" | "corporate" | "exhibition"
  >("all");
  const [pricingAudience, setPricingAudience] = useState<"B2C" | "B2B">("B2C");
  const [activeBusinessPillar, setActiveBusinessPillar] = useState<string>(BUSINESS_CIRCLE_PILLARS[0].id);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const displayPlans = DEFAULT_PLANS.filter((p) => p.audienceType === pricingAudience).slice(0, 3);
  const selectedPillar =
    BUSINESS_CIRCLE_PILLARS.find((p) => p.id === activeBusinessPillar) ?? BUSINESS_CIRCLE_PILLARS[0];

  // Rhythmic Scroll Reveals via lightweight IntersectionObserver
  React.useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(".scroll-reveal");

    if (isReduced) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Skiper UI-inspired luxury spotlight hover tracking (GPU CSS variable driven)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 overflow-x-hidden">
      <ScrollGoldenProgress />
      {/* 1. Header Navigation */}
      <Navigation />

      {/* STATION 1: Cinematic Ballroom Hero + Warm Ivory 4-Category Strip + Feature Ribbon */}
      <section className="relative overflow-hidden min-h-[540px] sm:min-h-[580px] md:min-h-[600px] lg:min-h-[620px] xl:min-h-[680px] 2xl:min-h-[750px] flex flex-col justify-center">
        <HeroBackgroundLayers />
        <HeroContent onOpenDemo={() => setDemoModalOpen(true)} />
      </section>
      <FeaturedEventCards />
      <FeatureStrip />

      {/* STATION 2: Interactive 8-Style Cinema Openers Spotlight */}
      <InteractiveOpenersSpotlight />

      {/* STATION 3: Unified Worlds & Curated Templates Hub */}
      <section
        id="templates-showcase"
        className="py-12 sm:py-16 bg-[#0B0A09] border-y border-[#BC9368]/20 scroll-reveal"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/10">
            <div className="space-y-2 text-start">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/35">
                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                <span className="text-xs font-semibold text-[#D5B490]">
                  {locale === "ar" ? "العوالم التفاعلية والقوالب الفاخرة" : "Interactive Worlds & Curated Themes"}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
                {showcaseMode === "worlds"
                  ? locale === "ar"
                    ? "٥ عوالم مناسبات مصممة للتفاعل الفوري"
                    : "5 Dedicated Worlds Crafted for Instant Motion"
                  : locale === "ar"
                  ? TEMPLATES_SECTION_TITLE_AR
                  : "Exceptional Invitations for Unforgettable Moments"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex p-1 rounded-2xl bg-[#161412] border border-[#BC9368]/35">
                <button
                  type="button"
                  onClick={() => setShowcaseMode("worlds")}
                  data-testid="home-hub-tab-worlds"
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    showcaseMode === "worlds"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  {locale === "ar" ? "٥ عوالم تفاعلية + ريلز" : "5 Interactive Worlds"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseMode("templates")}
                  data-testid="home-hub-tab-templates"
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    showcaseMode === "templates"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  {locale === "ar" ? "مكتبة القوالب الملكية" : "Curated Templates"}
                </button>
              </div>

              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#BC9368]/40 bg-[#171411] text-xs font-bold text-[#E5E0DB] hover:border-[#BC9368] hover:text-white transition"
              >
                <span>{locale === "ar" ? "المعرض الكامل" : "All Themes"}</span>
                <ArrowIcon className="w-3.5 h-3.5 text-[#BC9368]" />
              </Link>
            </div>
          </div>

          {showcaseMode === "worlds" ? (
            <OccasionWorldsExplorer embedded />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {[
                  { id: "all", labelAr: "كافة النماذج", labelEn: "All Designs" },
                  { id: "wedding", labelAr: "أعراس وخطوبة", labelEn: "Weddings" },
                  { id: "private", labelAr: "مناسبات خاصة", labelEn: "Private Events" },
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
                    className={`min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                        : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/40 hover:border-[#BC9368]/50"
                    }`}
                  >
                    {locale === "ar" ? tab.labelAr : tab.labelEn}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-start">
                {CURATED_HOMEPAGE_TEMPLATES.filter((tpl) => activeTab === "all" || tpl.category === activeTab).map(
                  (tpl) => (
                    <div
                      key={tpl.id}
                      onMouseMove={handleCardMouseMove}
                      className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-xl luxury-spotlight-card"
                    >
                      <div
                        onClick={() => setPreviewTemplate(tpl)}
                        className="relative aspect-[3/4] w-full overflow-hidden rounded-t-2xl bg-[#0C0A0A] cursor-pointer"
                      >
                        <Image
                          src={tpl.imageSrc}
                          alt={locale === "ar" ? tpl.titleAr : tpl.titleEn}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A0A] via-transparent to-black/40 pointer-events-none" />
                        <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0C0A0A]/85 backdrop-blur-md text-[11px] font-semibold text-[#D5B490] border border-[#BC9368]/30 shadow-md">
                            <tpl.icon className="w-3.5 h-3.5 text-[#BC9368]" />
                            {locale === "ar" ? tpl.badgeAr : tpl.badgeEn}
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#0C0A0A]/75 text-[#D4D0CD]/85 backdrop-blur-md border border-[#5A5759]/30">
                            PREVIEW
                          </span>
                        </div>
                        <div className="absolute bottom-3 inset-x-3 z-10 flex items-end justify-between gap-2">
                          <div className="bg-[#0C0A0A]/85 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-[#5A5759]/30 text-start flex-1 min-w-0">
                            <div className="text-[11px] font-bold text-[#FFFFFF] font-arabic truncate">
                              {tpl.heroCalligraphy}
                            </div>
                            <div className="text-[9px] text-[#D5B490] font-arabic truncate mt-0.5">
                              {tpl.venueAr}
                            </div>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D5B490] via-[#BC9368] to-[#977351] p-[1.5px] shadow-[0_4px_12px_rgba(188,147,104,0.4)] flex items-center justify-center shrink-0">
                            <div className="w-full h-full rounded-full bg-[#1B1B1B]/95 flex items-center justify-center text-[8px] font-bold text-[#D5B490] font-arabic px-1 text-center leading-none">
                              {tpl.sealLabel}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 flex flex-col justify-between flex-1 bg-[#252322]">
                        <div>
                          <h3 className="text-sm font-bold text-[#FFFFFF] font-arabic mb-1 group-hover:text-[#D5B490] transition-colors">
                            {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                          </h3>
                          <p className="text-[11px] text-[#D4D0CD] leading-relaxed mb-3 line-clamp-2">
                            {locale === "ar" ? tpl.descAr : tpl.descEn}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#5A5759]/20 flex items-center justify-between">
                          <span className="text-[10px] text-[#BC9368] font-medium flex items-center gap-1 truncate max-w-[120px]">
                            ✓ {tpl.guestSpec}
                          </span>
                          <Button
                            size="sm"
                            onClick={() => setPreviewTemplate(tpl)}
                            className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-[11px] px-3.5 py-1.5 h-auto rounded-lg shadow-sm cursor-pointer"
                          >
                            {locale === "ar" ? "معاينة النموذج" : "Preview Design"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Direct Sector Quick Jump Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {[
              { href: "/templates?category=wedding", ar: "حفلات الزفاف الملكية", en: "Luxury Weddings" },
              { href: "/occasions/conferences", ar: "المؤتمرات والشركات", en: "Conferences & Corporate" },
              { href: "/templates?category=occasions", ar: "الأعياد والاحتفالات", en: "Eid & Celebrations" },
              { href: "/occasions/graduations", ar: "حفلات التخرج والتفوق", en: "Academic Graduations" },
            ].map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#181512] border border-[#BC9368]/30 hover:border-[#BC9368] text-xs font-semibold text-[#D5B490] hover:text-white transition"
              >
                <span>{locale === "ar" ? s.ar : s.en}</span>
                <ArrowIcon className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATION 4: Guided 3-Step AI Copy & Cinema Studio */}
      <AIConciergeDesigner />

      {/* STATION 4.5: INVAILIX Business Circle Enterprise Showcase */}
      <section
        id="business-circle"
        data-testid="home-business-circle-section"
        dir={direction}
        className="relative py-14 sm:py-18 bg-gradient-to-b from-[#0E0C0A] via-[#15120E] to-[#110F0D] border-t border-[#BC9368]/25 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(201,167,126,0.14)_0%,_transparent_55%)]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <MotionEntrance>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#BC9368]/20">
              <div className="space-y-2.5 text-start max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#221D17] border border-[#BC9368]/45 text-[#E8D5BC] text-xs font-bold foil-border-pulse">
                  <Building2 className="w-3.5 h-3.5 text-[#D5B490]" />
                  <span>
                    {locale === "ar"
                      ? "INVAILIX Business Circle — دائرة الأعمال والشركات"
                      : "INVAILIX Business Circle — Enterprise Suite"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] font-arabic leading-snug">
                  {locale === "ar"
                    ? "منصة متكاملة للمؤتمرات والفعاليات المؤسسية الفاخرة"
                    : "Bespoke Event Infrastructure for Enterprises & Conferences"}
                </h2>
                <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                  {locale === "ar"
                    ? "أطلق فعاليات شركتك بهوية بصرية موحدة، طاولات VIP ذكية، اشتراكات مرنة، وبطاقات تعارف مهنية فورية."
                    : "Operate recurring corporate events with unified AI brand kits, VIP table orchestration, flexible billing, and smart QR networking."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/business-circle" data-testid="home-business-circle-cta">
                  <Button
                    size="lg"
                    onClick={() => launchLuxuryCelebrationBurst("conference")}
                    className="luxury-glow-sweep bg-gradient-to-r from-[#EFE3D0] via-[#D5B490] to-[#BC9368] hover:from-[#F8EFE2] hover:to-[#D5B490] text-[#14100C] font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-[0_8px_28px_rgba(188,147,104,0.28)] cursor-pointer"
                  >
                    <span>
                      {locale === "ar" ? "استكشف دائرة الأعمال ✦" : "Explore Business Circle ✦"}
                    </span>
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </MotionEntrance>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {BUSINESS_CIRCLE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isActive = selectedPillar.id === pillar.id;
              return (
                <MotionEntrance key={pillar.id} delayMs={idx * 70}>
                  <TiltCard3D
                    maxTilt={5}
                    metallicSheen
                    dataTestId={`business-pillar-card-${pillar.id}`}
                    className="h-full rounded-2xl"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveBusinessPillar(pillar.id)}
                      className={`w-full h-full text-start rounded-2xl p-5 transition-all duration-300 border flex flex-col justify-between gap-4 cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-br from-[#2A231B] via-[#201B15] to-[#161310] border-[#D5B490] shadow-[0_14px_36px_rgba(188,147,104,0.22)]"
                          : "bg-[#1C1916]/90 border-[#5A5759]/40 hover:border-[#BC9368]/70"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center border border-[#BC9368]/40 bg-[#120F0C]"
                            style={{ color: pillar.accentHex }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#120F0C]/90 border border-[#BC9368]/30 text-[#E4D3C4]">
                            {locale === "ar" ? pillar.badgeAr : pillar.badgeEn}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#FFFFFF] font-arabic leading-snug">
                          {locale === "ar" ? pillar.titleAr : pillar.titleEn}
                        </h3>

                        <p className="text-xs text-[#D4D0CD] leading-relaxed">
                          {locale === "ar" ? pillar.descAr : pillar.descEn}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#D5B490]">
                          {locale === "ar" ? pillar.metricAr : pillar.metricEn}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isActive ? "text-[#FFFFFF]" : "text-[#ABA49D]"
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5 text-[#BC9368]" />
                          {locale === "ar" ? "معاينة" : "Preview"}
                        </span>
                      </div>
                    </button>
                  </TiltCard3D>
                </MotionEntrance>
              );
            })}
          </div>

          {/* Interactive Live Preview Ribbon for Selected Business Circle Pillar */}
          <MotionEntrance delayMs={180}>
            <div
              data-testid="business-circle-live-preview"
              className="rounded-2xl bg-gradient-to-r from-[#1D1812] via-[#261F17] to-[#1A1611] border border-[#BC9368]/40 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#120F0C] border border-[#D5B490]/50 flex items-center justify-center shrink-0">
                  <selectedPillar.icon
                    className="w-6 h-6"
                    style={{ color: selectedPillar.accentHex }}
                  />
                </div>
                <div className="space-y-1 text-start">
                  <div className="text-[11px] font-bold text-[#D5B490] uppercase tracking-wider">
                    {locale === "ar" ? selectedPillar.badgeAr : selectedPillar.badgeEn} •{" "}
                    {locale === "ar" ? selectedPillar.metricAr : selectedPillar.metricEn}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF] font-arabic">
                    {locale === "ar"
                      ? selectedPillar.previewTitleAr
                      : selectedPillar.previewTitleEn}
                  </h3>
                  <p className="text-xs text-[#D4D0CD]">
                    {locale === "ar"
                      ? selectedPillar.previewSubAr
                      : selectedPillar.previewSubEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => launchLuxuryCelebrationBurst("gold")}
                  className="px-4 py-2.5 rounded-xl bg-[#120F0C] hover:bg-[#1E1914] border border-[#BC9368]/45 text-xs font-bold text-[#E8D5BC] transition cursor-pointer"
                >
                  {locale === "ar" ? "تجربة التأثير الاحتفالي ✨" : "Preview Celebration Burst ✨"}
                </button>
                <Link href="/business-circle">
                  <Button
                    size="sm"
                    className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs px-5 py-2.5 h-auto rounded-xl cursor-pointer"
                  >
                    {locale === "ar" ? "دخول دائرة الأعمال" : "Open Business Circle"}
                    <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </MotionEntrance>
        </div>
      </section>

      {/* STATION 5: Streamlined 3-Step Workflow + Smart Estimator + Approved Pricing */}
      <section id="features" className="py-10 sm:py-14 bg-[#141210] border-t border-[#BC9368]/20 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "كيف تعمل المنصة في ٣ خطوات" : "How INVAILIX Works in 3 Steps"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "من التصميم الذكي إلى استقبال الضيوف" : "From AI Design to Gate Check-In"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-start">
            {[
              {
                step: "٠١",
                titleAr: "اختر القالب وصغ الدعوة بالـ AI",
                titleEn: "Design & Compose with AI",
                descAr: "حدّد نوع المناسبة، ولّد صياغة شعرية ورسالة واتساب وفيديو ريلز خلال ٣٠ ثانية.",
                descEn: "Pick your world, compose Arabic/English copy, and preview animated reels in 30 seconds.",
              },
              {
                step: "٠٢",
                titleAr: "أضف الضيوف وأصدر روابط VIP",
                titleEn: "Import Guests & Dispatch Links",
                descAr: "ارفع قائمة المدعوين، خصّص أسماءهم والمرافقين وأرسل روابط الواتساب بضغطة زر.",
                descEn: "Upload guest lists, set companions & tables, and share personal links via WhatsApp.",
              },
              {
                step: "٠٣",
                titleAr: "متابعة حية وتفويج QR بالبوابة",
                titleEn: "Live RSVPs & Gate Scanner",
                descAr: "راقب تأكيدات الحضور لحظياً واستقبل ضيوفك عند البوابة ببطاقات دخول رقمية فورية.",
                descEn: "Monitor real-time RSVPs and welcome VIP guests with encrypted QR gate check-in.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368]/60 p-5 space-y-2 transition"
              >
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 text-sm font-black text-[#D5B490]">
                  {item.step}
                </div>
                <h3 className="text-base font-bold text-[#FFFFFF] font-arabic">
                  {locale === "ar" ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-xs text-[#D4D0CD] leading-relaxed">
                  {locale === "ar" ? item.descAr : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SmartEventCalculator />

      {/* Pricing Preview Section (Synchronized from DEFAULT_PLANS) */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#1B1B1B] scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "باقات البيانات المعتمدة" : "Data-Driven Catalog"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "باقات تناسب مناسباتك الخاصة وشركتك" : "Tailored Plans for Every Event Scale"}
          </h2>
          <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            {locale === "ar"
              ? "أسعار معتمدة لكل فعالية (باقات الأفراد شاملة ضريبة 15%، وباقات الشركات تُضاف 15% ضريبة على الفاتورة)."
              : "Approved Per-Event commercial model (B2C includes 15% VAT; B2B quotes net with 15% VAT on invoice)."}
          </p>

          {/* Audience Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-[#252322] border border-[#5A5759]/40 mb-10">
            <button
              type="button"
              onClick={() => setPricingAudience("B2C")}
              className={`min-h-[40px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                pricingAudience === "B2C" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "مناسبات خاصة (B2C)" : "Individuals (B2C)"}
            </button>
            <button
              type="button"
              onClick={() => setPricingAudience("B2B")}
              className={`min-h-[40px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                pricingAudience === "B2B" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "شركات وأعمال (B2B)" : "Business (B2B)"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-start">
            {displayPlans.map((plan) => {
              const isRecommended =
                (pricingAudience === "B2C" && plan.code === "B2C_PRO") ||
                (pricingAudience === "B2B" && plan.code === "B2B_BUSINESS");
              const sarPrice = plan.priceMinor ? (plan.priceMinor / 100).toLocaleString() : (locale === "ar" ? "مخصص" : "Custom");
              const maxGuests = plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value;
              const aiCredits = plan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value;
              const teamLimit = plan.entitlements[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]?.value;
              const hasWhatsApp = plan.entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]?.value;
              const customBranding = plan.entitlements[ENTITLEMENT_KEYS.CUSTOM_BRANDING]?.value;

              return (
                <div
                  key={plan.code}
                  onMouseMove={handleCardMouseMove}
                  className={`rounded-2xl bg-[#252322] p-5 sm:p-6 md:p-8 flex flex-col justify-between transition-all relative luxury-spotlight-card ${
                    isRecommended
                      ? "border-2 border-[#BC9368] shadow-[0_4px_30px_rgba(188,147,104,0.25)]"
                      : "border border-[#5A5759]/40 hover:border-[#BC9368]/60"
                  }`}
                >
                  {isRecommended && (
                    <div className="absolute -top-3.5 start-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[10px] font-bold uppercase tracking-wider shadow-md">
                      {locale === "ar" ? "الباقة الموصى بها" : "Recommended"}
                    </div>
                  )}

                  <div>
                    <span className="text-[11px] font-semibold text-[#BC9368] uppercase tracking-wider font-mono">
                      {plan.audienceType === "B2C"
                        ? locale === "ar" ? "لكل مناسبة (شامل 15% ضريبة)" : "Per Event (15% VAT incl.)"
                        : locale === "ar" ? "لكل فعالية (+15% ضريبة)" : "Per Event (+15% VAT on invoice)"}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#FFFFFF] mt-1 font-arabic">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-[#D4D0CD]/85 mt-1 min-h-[32px] leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="mt-4 mb-6">
                      <span className="text-3xl sm:text-4xl font-bold text-[#FFFFFF]">{sarPrice}</span>
                      <span className="text-xs text-[#D4D0CD] ms-2">
                        {plan.priceMinor
                          ? locale === "ar" ? "ريال / للمناسبة" : "SAR / event"
                          : ""}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-[#D4D0CD]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `حتى ${maxGuests} مدعو` : `Up to ${maxGuests} guests`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `${aiCredits} رصيد ذكاء اصطناعي مشمول` : `${aiCredits} AI Credits Included`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `فريق عمل: حتى ${teamLimit} أفراد` : `Team Limit: ${teamLimit}`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{hasWhatsApp ? (locale === "ar" ? "إرسال وتأكيد عبر الواتساب" : "WhatsApp Messaging Included") : (locale === "ar" ? "إرسال عبر البريد الإلكتروني" : "Email Messaging Included")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{customBranding ? (locale === "ar" ? "هوية مخصصة بدون علامة مائية" : "Custom Branding, No Watermark") : (locale === "ar" ? "شعار إنفايليكس المعتمد" : "INVAILIX Standard Badge")}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-6 sm:pt-8 mt-4 border-t border-[#5A5759]/20">
                    <Link href="/events/new">
                      <Button
                        variant={isRecommended ? "primary" : "outline"}
                        className={`w-full min-h-[44px] text-xs font-bold py-2.5 rounded-xl ${
                          isRecommended
                            ? "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] shadow-md"
                            : "border-[#5A5759] hover:border-[#BC9368] text-[#FFFFFF]"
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

          <div className="pt-8 sm:pt-10">
            <Link
              href="/pricing"
              className="text-xs text-[#BC9368] hover:text-[#D5B490] font-bold inline-flex items-center gap-1.5"
            >
              <span>{locale === "ar" ? "استعرض كافة الباقات والاشتراكات التفصيلية" : "View Complete Catalog & Entitlements"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* STATION 6: Final Call to Action + Footer */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#1B1B1B] to-[#0C0A0A] border-t border-[#5A5759]/30 relative text-center scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <BrandLogo variant="icon" width={48} height={60} className="mx-auto mb-5" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "جاهز لتحويل مناسبتك القادمة إلى تجربة استثنائية؟" : "Ready to Elevate Your Next Event?"}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#D4D0CD] max-w-xl mx-auto mb-8 font-sans leading-relaxed">
            {locale === "ar"
              ? "انضم إلى نخبة المنظمين وصناع المناسبات الفاخرة في المملكة مع منصة إنفايليكس."
              : "Join leading organizers across the Kingdom delivering unforgettable hospitality and seamless digital experiences."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/events/new">
              <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-sm sm:text-base px-7 py-3 rounded-xl shadow-lg cursor-pointer">
                {locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}
                <ArrowIcon className="w-4 h-4 ms-2" />
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-[#5A5759] hover:border-[#BC9368] text-sm sm:text-base px-7 py-3 rounded-xl cursor-pointer text-[#FFFFFF]">
                {locale === "ar" ? "استعرض النماذج" : "Browse Templates"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <InteractiveDemoModal isOpen={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
      <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
    </div>
  );
}
