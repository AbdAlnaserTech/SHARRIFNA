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
  RotateCcw,
} from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import {
  InvitationOpeningExperience,
  type OpenerVariant,
} from "@/components/invitation/InvitationOpeningExperience";
import { resolveOccasionBlessing } from "@/components/invitation/IslamicBlessingsBanner";

interface OpenerOption {
  id: OpenerVariant;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  badgeAr: string;
  badgeEn: string;
  motionTagAr: string;
  motionTagEn: string;
  interactionHintAr: string;
  interactionHintEn: string;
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
    motionTagAr: "حرير زفّة",
    motionTagEn: "Zafaf Silk",
    interactionHintAr: "المس الباقة اللؤلؤية لتنفرج الستائر بالورود",
    interactionHintEn: "Tap the pearl bouquet to part the silk tulle curtains",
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
    motionTagAr: "قوس ٣D",
    motionTagEn: "3D Arch",
    interactionHintAr: "انقر على مصراعي البوابة لتنفتح نحو البهو الملكي",
    interactionHintEn: "Tap the carved palace gates to swing into the ballroom",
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
    motionTagAr: "بريق حريري",
    motionTagEn: "Dream Foil",
    interactionHintAr: "اضغط على الختم اللؤلؤي لحلّ الشريط الحريري",
    interactionHintEn: "Tap the ivory wax crest to untie the satin ribbon",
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
    motionTagAr: "شمع نباتي",
    motionTagEn: "Botanical Wax",
    interactionHintAr: "اكسر الختم القرمزي لتتساقط بتلات الورد",
    interactionHintEn: "Break the crimson floral wax seal to unveil the card",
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
    motionTagAr: "كشط تفاعلي",
    motionTagEn: "Kinetic Scratch",
    interactionHintAr: "مرّر إصبعك فوق الرقاقة الذهبية لكشف الأسماء",
    interactionHintEn: "Drag across the brushed gold foil to reveal the names",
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
    motionTagAr: "جيب مخملي",
    motionTagEn: "Pacewalk Tuck",
    interactionHintAr: "اسحب بطاقة التذكار للأعلى من جيب المخمل العنابي",
    interactionHintEn: "Tap to slide the portrait keepsake from the velvet sleeve",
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
    motionTagAr: "ختم ملكي",
    motionTagEn: "Royal Seal",
    interactionHintAr: "انقر على الختم الذهبي لرفع طيّة الظرف الملكي",
    interactionHintEn: "Tap the gilded crest to unseal the midnight envelope",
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
    motionTagAr: "مخطوطة القصر",
    motionTagEn: "Palace Scroll",
    interactionHintAr: "المس اللفافة الذهبية لتنبسط كمرسوم ملكي فاخر",
    interactionHintEn: "Tap the royal parchment scroll to unroll the decree",
    accent: "#A16207",
  },
];

/**
 * Interactive Homepage Showcase allowing visitors to click & test all 8 theatrical
 * invitation openings live, inspired by Koroty's Opening Screens & Zaffa's tactile luxury.
 */
export function InteractiveOpenersSpotlight({
  occasionType = "WEDDING",
}: {
  occasionType?: string;
} = {}) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const occasionBlessing = resolveOccasionBlessing(occasionType);

  const [selectedVariant, setSelectedVariant] = useState<OpenerVariant>("SILK_CURTAINS");
  const [stageResetKey, setStageResetKey] = useState(0);

  const activeOpener = OPENER_OPTIONS.find((opt) => opt.id === selectedVariant) || OPENER_OPTIONS[0]!;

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
              className="min-h-[44px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#BC9368] to-[#D5B490] hover:opacity-95 text-[#0C0A0A] font-extrabold text-xs sm:text-sm shadow-[0_8px_28px_rgba(188,147,104,0.35)] inline-flex items-center gap-2 cursor-pointer transition hover:-translate-y-0.5"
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
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            {OPENER_OPTIONS.map((item) => {
              const active = selectedVariant === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectOpener(item.id)}
                  data-testid={`spotlight-opener-${item.id}`}
                  className={`group relative overflow-hidden min-h-[44px] p-3.5 sm:p-4 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    active
                      ? "bg-[#1F1A16] border-[#BC9368] ring-1 ring-[#BC9368]/45 shadow-[0_12px_30px_rgba(188,147,104,0.22)]"
                      : "bg-[#171412]/85 border-[#5A5759]/35 hover:border-[#BC9368]/60 hover:bg-[#1C1815]"
                  }`}
                >
                  {/* Diagonal Gold Foil Specular Hover Sheen */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FDE68A]/12 to-transparent skew-x-[-20deg] -translate-x-full group-hover:translate-x-[320%] transition-transform duration-700 ease-out"
                  />

                  {/* Subtle Filigree Corner SVG when Active */}
                  {active && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 36 36"
                      className="pointer-events-none absolute bottom-1.5 end-1.5 w-7 h-7 opacity-40"
                    >
                      <path
                        d="M32 4 L32 32 L4 32 M26 10 Q26 26 10 26"
                        fill="none"
                        stroke={item.accent}
                        strokeWidth="1.25"
                      />
                    </svg>
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-1.5 w-full">
                    <div className="flex items-center gap-1.5 flex-wrap">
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
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[#D4D0CD]/85">
                        {isAr ? item.motionTagAr : item.motionTagEn}
                      </span>
                    </div>
                    {item.id === "SILK_CURTAINS" || item.id === "FLORAL_ENVELOPE" ? (
                      <Flower2 className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    ) : item.id === "ROYAL_SCROLL" ? (
                      <Scroll className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    ) : (
                      <Heart className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                    )}
                  </div>

                  <div className="relative z-10">
                    <div className="text-xs sm:text-sm font-extrabold text-[#FFFFFF] font-arabic group-hover:text-[#F5DFB0] transition-colors">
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
          <div className="lg:col-span-6 space-y-3">
            {/* Active Opener Motion Cue & Replay Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-[#1A1613] border border-[#BC9368]/30 shadow-md">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeOpener.accent }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-extrabold text-[#FFFFFF] font-arabic">
                      {isAr ? activeOpener.titleAr : activeOpener.titleEn}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/35 text-[#D5B490]">
                      {isAr ? activeOpener.motionTagAr : activeOpener.motionTagEn}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D4D0CD]/85 truncate">
                    {isAr ? activeOpener.interactionHintAr : activeOpener.interactionHintEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStageResetKey((k) => k + 1)}
                className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl bg-[#25201C] hover:bg-[#BC9368] text-[#D5B490] hover:text-[#0C0A0A] border border-[#BC9368]/40 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? "إعادة الحركة" : "Replay"}</span>
              </button>
            </div>

            <InvitationOpeningExperience
              key={`${selectedVariant}-${stageResetKey}`}
              variant={selectedVariant}
              particleMood="ROSE_PETALS"
              allowVariantSwitch={false}
              coupleNames={isAr ? "فيصل & نورة" : "Faisal & Noura"}
              hostsText={
                isAr
                  ? "تتشرف عائلتا الفهد والمنصور بدعوتكم"
                  : "Together with our beloved families"
              }
              recipientName={isAr ? "سعادة ضيفنا الكريم" : "Our Honored Guest"}
              coverImageUrl="/images/cinema/hand_in_hand_silk.webp"
              headline={isAr ? "دعوة حفل زفاف ملكي" : "Royal Wedding Invitation"}
              eventDate="2027-05-29T20:00:00Z"
            >
              <div className="p-6 sm:p-8 text-center space-y-4 bg-gradient-to-b from-[#FAF5EC] via-[#F4ECE0] to-[#EAE0CF] text-[#3B2E22] relative overflow-hidden">
                {/* Deterministic Ornate Arch Crest SVG */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 44"
                  className="w-44 h-9 mx-auto text-[#BC9368]"
                >
                  <path
                    d="M12 36 Q110 2 208 36"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeOpacity="0.55"
                  />
                  <path
                    d="M44 38 Q110 12 176 38"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    strokeDasharray="3 3"
                    strokeOpacity="0.65"
                  />
                  <polygon
                    points="110,8 115,16 110,24 105,16"
                    fill="currentColor"
                    fillOpacity="0.75"
                  />
                </svg>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-[#D8C7AE] text-[11px] font-bold text-[#8C6436] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span>{isAr ? "تم فتح الدعوة بالورود والبركات" : "Invitation Opened With Blessings"}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold font-amiri font-arabic text-[#3B2E22]">
                  {isAr ? "فيصل & نورة" : "Faisal & Noura"}
                </h3>
                <p className="text-xs sm:text-sm font-arabic text-[#6D5B4B] max-w-md mx-auto leading-loose">
                  {isAr
                    ? `${occasionBlessing.quoteAr} — ${occasionBlessing.subShortAr}.`
                    : `${occasionBlessing.toastEn} — May 29, 2027.`}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Link href="/e/invailix-royal-wedding">
                    <span className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3B2E22] text-[#FAF6EE] text-xs font-bold shadow cursor-pointer hover:opacity-95">
                      <span>{isAr ? "فتح الدعوة الحية كاملة" : "View Full Live Invitation"}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                  <Link href="/templates/silk-ribbon">
                    <span className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#C9B395] text-[#4A3825] text-xs font-bold cursor-pointer hover:bg-[#F3ECE0]">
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
