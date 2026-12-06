"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Wand2,
  ArrowLeft,
  ArrowRight,
  Flower2,
  Crown,
  Heart,
  Scroll,
} from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import {
  InvitationOpeningExperience,
  type OpenerVariant,
} from "@/components/invitation/InvitationOpeningExperience";

interface OpenerOption {
  id: OpenerVariant;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  badgeAr: string;
  badgeEn: string;
  accent: string;
}

const OPENER_OPTIONS: OpenerOption[] = [
  {
    id: "SILK_CURTAINS",
    titleAr: "ستائر الحرير والورود",
    titleEn: "Silk Tulle Curtains",
    descAr: "ستائر التول اللؤلؤية تنفرج عن المشهد باللون والورود عند لمس الباقة.",
    descEn: "Sheer pearl tulle curtains part to bloom color on touch.",
    badgeAr: "الأكثر سحراً",
    badgeEn: "Most Enchanting",
    accent: "#FB7185",
  },
  {
    id: "PALACE_DOORS",
    titleAr: "بوابة القصر الملكي",
    titleEn: "Palace Doors",
    descAr: "أبواب القصر المحفورة تُفتح ثلاثيّ الأبعاد لتكشف البهو الملكي.",
    descEn: "Carved 3D palace doors swing open to reveal the ballroom.",
    badgeAr: "فخامة خليجية",
    badgeEn: "Royal Heritage",
    accent: "#BC9368",
  },
  {
    id: "SILK_RIBBON",
    titleAr: "شريط الحرير اللؤلؤي",
    titleEn: "Ivory Silk Ribbon",
    descAr: "شريط حريري عاجي وختم شمعي ناعم ينحلّ برقة متناهية.",
    descEn: "Cream satin ribbon band and embossed ivory wax seal.",
    badgeAr: "كلاسيك زفّة",
    badgeEn: "Signature Satin",
    accent: "#D5B490",
  },
  {
    id: "FLORAL_ENVELOPE",
    titleAr: "بستان الورد القرمزي",
    titleEn: "Crimson Wax Florals",
    descAr: "ظرف نباتي مزخرف وختم شمعي قرمزي ينكسر وسط الورود.",
    descEn: "Embossed floral cotton paper sealed in crimson wax.",
    badgeAr: "رومانسي دافئ",
    badgeEn: "Romantic Rose",
    accent: "#E11D48",
  },
  {
    id: "GOLD_SCRATCH",
    titleAr: "اكشط الغطاء الذهبي",
    titleEn: "Scratch the Gold",
    descAr: "رقاقة ذهبية يكشطها الضيف بإصبعه ليكتشف أسماء العروسين.",
    descEn: "Tactile interactive gold foil guests scratch to reveal.",
    badgeAr: "مفاجأة تفاعلية",
    badgeEn: "Interactive Foil",
    accent: "#FBBF24",
  },
  {
    id: "VELVET_POCKET",
    titleAr: "مخمل أتيلييه الفاخر",
    titleEn: "Velvet Atelier",
    descAr: "جيب مخملي عنابي تنزلق منه بطاقة التذكار للأعلى.",
    descEn: "Deep burgundy velvet sleeve sliding an artisanal card up.",
    badgeAr: "تصميم حصري",
    badgeEn: "Couture Velvet",
    accent: "#9F1239",
  },
  {
    id: "ROYAL_ENVELOPE",
    titleAr: "الظرف الملكي المذهب",
    titleEn: "Obsidian Gold Seal",
    descAr: "ظرف أسود مذهب مع ختم شمعي مرصع وبريق ذهبي.",
    descEn: "Midnight obsidian envelope accented in brushed gold foil.",
    badgeAr: "سهرة ملكية",
    badgeEn: "Gala Night",
    accent: "#D8AE7F",
  },
  {
    id: "ROYAL_SCROLL",
    titleAr: "اللفافة الملكية",
    titleEn: "Royal Parchment Scroll",
    descAr: "لفافة مخملية وذهبية تنبسط لعرض المرسوم الملكي.",
    descEn: "Double-rod parchment decree unrolling upon touch.",
    badgeAr: "تراثي أصيل",
    badgeEn: "Royal Decree",
    accent: "#A16207",
  },
];

/**
 * Interactive Homepage Showcase allowing visitors to click & test all 8 theatrical
 * invitation openings live, inspired by Koroty's Opening Screens & Zaffa's tactile luxury.
 */
export function InteractiveOpenersSpotlight() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [selectedVariant, setSelectedVariant] = useState<OpenerVariant>("SILK_CURTAINS");
  const [stageResetKey, setStageResetKey] = useState(0);

  const handleSelectOpener = (variantId: OpenerVariant) => {
    setSelectedVariant(variantId);
    setStageResetKey((k) => k + 1);
  };

  return (
    <section
      id="opening-screens"
      className="w-full py-14 sm:py-20 bg-gradient-to-b from-[#0D0B0A] via-[#14110F] to-[#0C0A0A] border-y border-[#BC9368]/25 relative overflow-hidden"
      dir={direction}
      data-testid="interactive-openers-spotlight"
    >
      {/* Subtle Ambient Gold Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-[#BC9368]/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 text-start">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#D5B490] text-[11px] font-bold">
              <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>
                {isAr ? "جديد إنفايليكس · ٨ افتتاحيات سينمائية حية" : "NEW IN INVAILIX · 8 CINEMA OPENERS"}
              </span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#FFFFFF] font-arabic leading-tight">
              {isAr
                ? "أول لحظة يلمسها ضيفك… تفتح له عالماً من الورود والحركة"
                : "The First Touch Opens a World of Roses & Motion"}
            </h2>
            <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-2xl">
              {isAr
                ? "اختر أي حركة افتتاحية أدناه واضغط على البطاقة لتشاهدها تنفتح بالورود والصوت والحركة الفورية."
                : "Select any opening style below and tap the live stage to experience the petals, satin unsealing, and chimes."}
            </p>
          </div>

          <Link href="/e/invailix-royal-wedding" className="shrink-0">
            <button
              type="button"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#BC9368] to-[#D5B490] hover:opacity-95 text-[#0C0A0A] font-extrabold text-xs sm:text-sm shadow-[0_8px_28px_rgba(188,147,104,0.35)] inline-flex items-center gap-2 cursor-pointer transition hover:-translate-y-0.5"
            >
              <Crown className="w-4 h-4" />
              <span>{isAr ? "معاينة حفل الزفاف الحي الآن" : "Open Live Royal Wedding"}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </Link>
        </div>

        {/* 2-Column Split: 8 Opener Selector Grid + Interactive Live Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* 8 Selector Cards */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-3.5">
            {OPENER_OPTIONS.map((item) => {
              const active = selectedVariant === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectOpener(item.id)}
                  data-testid={`spotlight-opener-${item.id}`}
                  className={`p-3.5 sm:p-4 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? "bg-[#1F1A16] border-[#BC9368] ring-1 ring-[#BC9368]/40 shadow-[0_12px_30px_rgba(188,147,104,0.2)]"
                      : "bg-[#171412]/80 border-[#5A5759]/35 hover:border-[#BC9368]/60 hover:bg-[#1C1815]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                      style={{
                        color: item.accent,
                        borderColor: `${item.accent}55`,
                        backgroundColor: `${item.accent}18`,
                      }}
                    >
                      {isAr ? item.badgeAr : item.badgeEn}
                    </span>
                    {item.id === "SILK_CURTAINS" || item.id === "FLORAL_ENVELOPE" ? (
                      <Flower2 className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    ) : item.id === "ROYAL_SCROLL" ? (
                      <Scroll className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    ) : (
                      <Heart className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    )}
                  </div>

                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#FFFFFF] font-arabic">
                      {isAr ? item.titleAr : item.titleEn}
                    </div>
                    <p className="text-[11px] text-[#D4D0CD]/80 mt-1 line-clamp-2 leading-relaxed">
                      {isAr ? item.descAr : item.descEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Interactive Opener Stage */}
          <div className="lg:col-span-6">
            <InvitationOpeningExperience
              key={`${selectedVariant}-${stageResetKey}`}
              variant={selectedVariant}
              particleMood="ROSE_PETALS"
              allowVariantSwitch={false}
              coupleNames={isAr ? "فيصل & نورة" : "Faisal & Noura"}
              hostsText={
                isAr
                  ? "تتشرف عائلتا آل سعود وآل منصور بدعوتكم"
                  : "Together with our beloved families"
              }
              recipientName={isAr ? "سعادة ضيفنا الكريم" : "Our Honored Guest"}
              coverImageUrl="/images/cinema/hand_in_hand_silk.webp"
              headline={isAr ? "دعوة حفل زفاف ملكي" : "Royal Wedding Invitation"}
              eventDate="2027-05-29T20:00:00Z"
            >
              <div className="p-6 sm:p-8 text-center space-y-4 bg-gradient-to-b from-[#FAF5EC] via-[#F4ECE0] to-[#EAE0CF] text-[#3B2E22]">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#D8C7AE] text-[11px] font-bold text-[#8C6436]">
                  <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span>{isAr ? "تم فتح الدعوة بالورود والبركات" : "Invitation Opened With Blessings"}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold font-arabic text-[#3B2E22]">
                  {isAr ? "فيصل & نورة" : "Faisal & Noura"}
                </h3>
                <p className="text-xs sm:text-sm font-arabic text-[#6D5B4B] max-w-md mx-auto leading-loose">
                  {isAr
                    ? "«وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً» — بارك الله لهما وبارك عليهما وجمع بينهما في خير."
                    : "With joyful hearts, we invite you to share our celebration on May 29, 2027."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Link href="/e/invailix-royal-wedding">
                    <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3B2E22] text-[#FAF6EE] text-xs font-bold shadow cursor-pointer hover:opacity-95">
                      <span>{isAr ? "فتح الدعوة الحية كاملة" : "View Full Live Invitation"}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                  <Link href="/templates/silk-ribbon">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#C9B395] text-[#4A3825] text-xs font-bold cursor-pointer hover:bg-[#F3ECE0]">
                      <span>{isAr ? "محاكي الهاتف" : "Phone Simulator"}</span>
                    </span>
                  </Link>
                </div>
              </div>
            </InvitationOpeningExperience>
          </div>
        </div>
      </div>
    </section>
  );
}
