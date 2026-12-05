"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  OCCASION_WORLDS,
  buildConciergeRecommendation,
  generateProInvitationCopySuite,
  resolveOccasionWorld,
  type OccasionWorldSlug,
  type ConciergeInvitationSpec,
  type CopywritingStyle,
  type KidsPolicy,
  type ProCopySuiteResult,
  type ProCopyVariation,
} from "@sharrifna/shared";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import {
  Sparkles,
  Send,
  Wand2,
  Film,
  MailOpen,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Calendar,
  HelpCircle,
  CheckCircle2,
  Feather,
  Copy,
  Check,
  MessageSquare,
} from "lucide-react";

export interface AIConciergeDesignerProps {
  initialWorldSlug?: OccasionWorldSlug;
  compact?: boolean;
}

export function AIConciergeDesigner({
  initialWorldSlug = "weddings",
  compact = false,
}: AIConciergeDesignerProps) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const initialWorld = useMemo(
    () => resolveOccasionWorld(initialWorldSlug),
    [initialWorldSlug]
  );

  const [studioTab, setStudioTab] = useState<"concierge" | "copywriter">("concierge");
  const [selectedWorld, setSelectedWorld] = useState<OccasionWorldSlug>(initialWorld.slug);
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState<"card" | "video">("card");
  const [spec, setSpec] = useState<ConciergeInvitationSpec>(() =>
    buildConciergeRecommendation({
      prompt: (isAr ? initialWorld.aiQuickPromptsAr[0] : initialWorld.aiQuickPromptsEn[0]) || "دعوة فاخرة",
      locale,
      preferredWorld: initialWorld.slug,
    })
  );

  // Active reel script enrichments fed from either AI Concierge or Pro Copywriter
  const [reelEnrichment, setReelEnrichment] = useState<{
    blessingText: string;
    hostsText: string;
    timeStr: string;
    closingText: string;
    etiquetteText: string;
  }>({
    blessingText: isAr ? "بارك الله لهما وبارك عليهما وجمع بينهما في خير" : "Cordial Celebration Invitation",
    hostsText: "",
    timeStr: isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM",
    closingText: isAr ? "وبحضوركم يتم لنا الفرح والسرور" : "With Your Presence, Our Joy Is Complete",
    etiquetteText: "",
  });

  // Pro Literary AI Copywriter State
  const [cwStyle, setCwStyle] = useState<CopywritingStyle>("PRINCESS_FAIRY");
  const [cwNames, setCwNames] = useState("");
  const [cwHosts, setCwHosts] = useState("");
  const [cwVenue, setCwVenue] = useState("");
  const [cwDate, setCwDate] = useState("");
  const [cwTime, setCwTime] = useState(isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM");
  const [cwKidsPolicy, setCwKidsPolicy] = useState<KidsPolicy>("NONE");
  const [cwSuite, setCwSuite] = useState<ProCopySuiteResult>(() =>
    generateProInvitationCopySuite({
      occasionWorld: initialWorld.slug,
      style: "PRINCESS_FAIRY",
      language: locale,
    })
  );
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [cwLoading, setCwLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeWorldObj = useMemo(
    () => resolveOccasionWorld(selectedWorld),
    [selectedWorld]
  );

  const runConcierge = async (textToSubmit: string, worldOverride?: OccasionWorldSlug) => {
    const cleanPrompt = textToSubmit.trim();
    if (!cleanPrompt) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/v1/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleanPrompt,
          locale,
          preferredWorld: worldOverride || selectedWorld,
        }),
      });
      const json = await res.json();
      const resolvedSpec = json?.data?.spec || json?.data;
      if (json?.success && resolvedSpec?.worldSlug) {
        setSpec(resolvedSpec as ConciergeInvitationSpec);
        setSelectedWorld(resolvedSpec.worldSlug as OccasionWorldSlug);
      } else {
        const localFallback = buildConciergeRecommendation({
          prompt: cleanPrompt,
          locale,
          preferredWorld: worldOverride || selectedWorld,
        });
        setSpec(localFallback);
      }
    } catch {
      const localFallback = buildConciergeRecommendation({
        prompt: cleanPrompt,
        locale,
        preferredWorld: worldOverride || selectedWorld,
      });
      setSpec(localFallback);
    } finally {
      setIsLoading(false);
    }
  };

  const runCopywriter = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCwLoading(true);
    const payload = {
      occasionWorld: selectedWorld,
      style: cwStyle,
      language: locale,
      honoreeNames: cwNames.trim(),
      hostsText: cwHosts.trim(),
      venue: cwVenue.trim(),
      dateStr: cwDate.trim(),
      timeStr: cwTime.trim(),
      kidsPolicy: cwKidsPolicy,
    };
    try {
      const res = await fetch("/api/v1/ai/copywriter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json?.success && Array.isArray(json?.data?.variations)) {
        setCwSuite(json.data as ProCopySuiteResult);
        setSelectedVarIdx(0);
      } else {
        setCwSuite(generateProInvitationCopySuite(payload));
        setSelectedVarIdx(0);
      }
    } catch {
      setCwSuite(generateProInvitationCopySuite(payload));
      setSelectedVarIdx(0);
    } finally {
      setCwLoading(false);
    }
  };

  const applyVariationToStage = (v: ProCopyVariation) => {
    setSpec((prev) => ({
      ...prev,
      titleAr: isAr ? v.headline : prev.titleAr,
      titleEn: !isAr ? v.headline : prev.titleEn,
      hostsText: v.hostsDeclaration,
      verseAr: isAr ? v.poeticVerse : prev.verseAr,
      verseEn: !isAr ? v.poeticVerse : prev.verseEn,
      venueName: cwVenue.trim() || prev.venueName,
      dateHint: cwDate.trim() || prev.dateHint,
    }));
    setReelEnrichment({
      blessingText: v.reelScript.act1Blessing,
      hostsText: v.reelScript.act1Hosts,
      timeStr: cwTime.trim() || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM"),
      closingText: v.reelScript.act3Closing,
      etiquetteText: v.reelScript.act3Note,
    });
    setPreviewMode("video");
  };

  const handleCopyBlock = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2200);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runConcierge(prompt || (isAr ? activeWorldObj.aiQuickPromptsAr[0] : activeWorldObj.aiQuickPromptsEn[0]) || "");
  };

  const handleQuickPrompt = (samplePrompt: string, worldSlug?: OccasionWorldSlug) => {
    setPrompt(samplePrompt);
    runConcierge(samplePrompt, worldSlug);
  };

  const handleWorldChip = (slug: OccasionWorldSlug) => {
    setSelectedWorld(slug);
    const w = resolveOccasionWorld(slug);
    const sample = (isAr ? w.aiQuickPromptsAr[0] : w.aiQuickPromptsEn[0]) || "";
    setPrompt(sample);
    runConcierge(sample, slug);
  };

  const activeVariation: ProCopyVariation | undefined = cwSuite.variations[selectedVarIdx] || cwSuite.variations[0];

  const copyStylesList: Array<{ id: CopywritingStyle; labelAr: string; labelEn: string }> = [
    { id: "PRINCESS_FAIRY", labelAr: "ملكي أميرات (ستايل ريلز فيلور)", labelEn: "Princess Fairytale" },
    { id: "POETIC_GULF", labelAr: "قصيدة وشعر عربي موزون", labelEn: "Poetic Heritage Verse" },
    { id: "MODERN_CHIC", labelAr: "عصري راقٍ (ستايل كروتي)", labelEn: "Modern Editorial" },
    { id: "CLASSIC_ROYAL", labelAr: "بروتوكولي رسمي فاخر", labelEn: "Royal Protocol" },
    { id: "WARM_FAMILY", labelAr: "عائلي دافئ حميم", labelEn: "Warm Family" },
  ];

  return (
    <section
      id="ai-concierge"
      className="relative py-12 sm:py-16 lg:py-20 bg-[#0E0D0C] border-y border-[#BC9368]/20 overflow-hidden"
      dir={direction}
    >
      {/* Ambient Background Glow */}
      <div
        className="pointer-events-none absolute -top-24 inset-x-0 mx-auto w-[90%] max-w-4xl h-64 rounded-full blur-[110px] opacity-25"
        style={{ backgroundColor: spec.accentColor || "#BC9368" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header + Mode Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#E4D3C4]">
              <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "استوديو إنفايليكس للذكاء الاصطناعي والسينما — INVAILIX PRO" : "INVAILIX Pro AI Copy & Cinema Studio"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5EFEA] leading-tight">
              {isAr
                ? "توليد نصوص وشعر احترافي، وإخراج فيديو دعوة سينمائي متكامل"
                : "Pro Literary Copywriting & Multi-Act Cinema Video Invitations"}
            </h2>
            <p className="text-sm text-[#D4D0CD]/85 leading-relaxed">
              {isAr
                ? "اكتب تفاصيل مناسبتك ليصيغ لك الذكاء الاصطناعي ٣ نسخ أدبية وشعرية مع رسالة واتساب جاهزة، ويُخرجها فوراً كفيديو ريلز سينمائي بالصوت والتذهيب."
                : "Generate 3 bespoke poetic & formal invitation drafts with WhatsApp formatting, then render a 3-Act cinema video with soundtrack."}
            </p>
          </div>

          {/* Primary Studio Suite Switcher */}
          <div className="inline-flex p-1 rounded-2xl bg-[#161412] border border-[#BC9368]/35 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setStudioTab("concierge")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                studioTab === "concierge"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? "مهندس الدعوة الذكي" : "AI Concierge"}</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioTab("copywriter")}
              data-testid="ai-copywriter-tab"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                studioTab === "copywriter"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              <span>{isAr ? "كاتب النصوص والشعر PRO" : "Pro Copywriter"}</span>
            </button>
          </div>
        </div>

        {/* Main Split Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Conversational Concierge OR Pro Copywriter Suite */}
          <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#BC9368]/30 bg-[#151311]/95 p-4 sm:p-6 shadow-2xl space-y-5">
            {/* Shared Quick Occasion Selector Pills */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D5B490]">
                {isAr ? "١. اختر عالم المناسبة:" : "1. Pick an occasion world:"}
              </div>
              <div className="flex flex-wrap gap-2">
                {OCCASION_WORLDS.map((w) => {
                  const active = selectedWorld === w.slug;
                  return (
                    <button
                      key={w.slug}
                      type="button"
                      onClick={() => handleWorldChip(w.slug)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                        active
                          ? "bg-[#BC9368] text-[#0C0A0A] border-[#E4D3C4] shadow-[0_0_20px_rgba(188,147,104,0.35)]"
                          : "bg-[#1D1A17] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                      }`}
                    >
                      {isAr ? w.nameAr : w.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {studioTab === "concierge" ? (
              <>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label htmlFor="ai-concierge-input" className="block text-xs font-bold text-[#D5B490]">
                    {isAr ? "٢. أوصف دعوتك بكلماتك الطبيعية:" : "2. Describe your celebration in your own words:"}
                  </label>
                  <textarea
                    id="ai-concierge-input"
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={
                      isAr
                        ? "مثال: سوي لي دعوة حفل تخرج أخي طارق من كلية الهندسة في قاعة الفيصل بالرياض يوم الجمعة..."
                        : "Example: Design a luxury graduation party invitation for Tariq in Riyadh this Friday..."
                    }
                    className="w-full rounded-2xl border border-[#BC9368]/35 bg-[#0C0A0A] px-4 py-3 text-sm text-[#F5EFEA] placeholder:text-[#78726C] focus:outline-none focus:border-[#BC9368] focus:ring-2 focus:ring-[#BC9368]/25 transition resize-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs sm:text-sm font-black shadow-lg hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                    >
                      {isLoading ? (
                        <>
                          <Sparkles className="w-4 h-4 animate-spin" />
                          <span>{isAr ? "الـ AI يصمم لك الآن..." : "Designing with AI..."}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>{isAr ? "صمّم البطاقة والفيديو بالذكاء الاصطناعي" : "Design Card & Video with AI"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Quick Starter Ideas */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <div className="text-[11px] font-semibold text-[#A8A29E]">
                    {isAr ? "أمثلة سريعة للتجربة بنقرة واحدة:" : "Try instant smart prompts:"}
                  </div>
                  <div className="flex flex-col gap-2">
                    {(isAr ? activeWorldObj.aiQuickPromptsAr : activeWorldObj.aiQuickPromptsEn).map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickPrompt(sample)}
                        className="text-start px-3.5 py-2 rounded-xl bg-[#1C1917] hover:bg-[#25211D] border border-white/10 hover:border-[#BC9368]/45 text-xs text-[#E7DFD7] transition flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="line-clamp-2">{sample}</span>
                        <Sparkles className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Assistant Reply + Structured Summary */}
                <div
                  data-testid="ai-concierge-reply"
                  className="rounded-2xl border border-[#BC9368]/35 bg-gradient-to-b from-[#1D1915] to-[#12100E] p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#BC9368]/20 border border-[#BC9368]/50 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4 text-[#D5B490]" />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#D5B490]">INVAILIX AI</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#E5E0DB]">
                          {isAr ? spec.worldNameAr : spec.worldNameEn}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#F5EFEA] leading-relaxed">
                        {isAr ? spec.assistantReplyAr : spec.assistantReplyEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[#E5E0DB]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>{isAr ? spec.titleAr : spec.titleEn}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[#E5E0DB]">
                      <MapPin className="w-3 h-3 text-[#BC9368]" />
                      <span>{spec.venueName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[#E5E0DB]">
                      <Calendar className="w-3 h-3 text-[#BC9368]" />
                      <span>{spec.dateHint}</span>
                    </span>
                  </div>

                  {(isAr ? spec.suggestedFollowUpQuestionsAr : spec.suggestedFollowUpQuestionsEn).length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#D5B490]">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{isAr ? "أضف هذه التفاصيل لتخصيص أدق:" : "Tap to refine missing details:"}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(isAr ? spec.suggestedFollowUpQuestionsAr : spec.suggestedFollowUpQuestionsEn).map((q, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-[#BC9368]/10 border border-[#BC9368]/25 text-[#E7DFD7]"
                          >
                            {q}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* PRO LITERARY AI COPYWRITER STUDIO */
              <div className="space-y-4">
                <form onSubmit={runCopywriter} className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#D5B490] block">
                      {isAr ? "٢. اختر الأسلوب الأدبي والصياغة:" : "2. Literary Style & Tone:"}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {copyStylesList.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setCwStyle(st.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                            cwStyle === st.id
                              ? "bg-[#BC9368]/25 border-[#BC9368] text-[#FDE68A]"
                              : "bg-[#1A1816] border-white/10 text-[#D4D0CD] hover:text-white"
                          }`}
                        >
                          {isAr ? st.labelAr : st.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={cwNames}
                      onChange={(e) => setCwNames(e.target.value)}
                      placeholder={isAr ? "الأسماء (مثل: سامر وعبير / د. سارة)" : "Names (e.g. Samer & Abeer)"}
                      className="rounded-xl bg-[#0C0A0A] border border-white/15 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={cwHosts}
                      onChange={(e) => setCwHosts(e.target.value)}
                      placeholder={isAr ? "أسماء العائلات الداعية (تتشرف عائلتا...)" : "Hosting Families / Hosts"}
                      className="rounded-xl bg-[#0C0A0A] border border-white/15 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={cwVenue}
                      onChange={(e) => setCwVenue(e.target.value)}
                      placeholder={isAr ? "اسم القاعة / الموقع" : "Venue / Hall"}
                      className="rounded-xl bg-[#0C0A0A] border border-white/15 px-3 py-2 text-xs text-white"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={cwDate}
                        onChange={(e) => setCwDate(e.target.value)}
                        placeholder={isAr ? "التاريخ" : "Date"}
                        className="flex-1 rounded-xl bg-[#0C0A0A] border border-white/15 px-3 py-2 text-xs text-white min-w-0"
                      />
                      <input
                        type="text"
                        value={cwTime}
                        onChange={(e) => setCwTime(e.target.value)}
                        placeholder={isAr ? "الوقت" : "Time"}
                        className="w-24 rounded-xl bg-[#0C0A0A] border border-white/15 px-2.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      {(
                        [
                          { id: "NONE", ar: "بدون تنويه أطفال", en: "Standard" },
                          { id: "NO_KIDS", ar: "جنة الأطفال منازلهم", en: "Adults Only" },
                          { id: "KIDS_WELCOME", ar: "بصحبة الأطفال", en: "Kids Welcome" },
                        ] as const
                      ).map((kp) => (
                        <button
                          key={kp.id}
                          type="button"
                          onClick={() => setCwKidsPolicy(kp.id)}
                          className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                            cwKidsPolicy === kp.id
                              ? "border-[#BC9368] bg-[#BC9368]/20 text-[#FDE68A] font-bold"
                              : "border-white/10 bg-[#0C0A0A] text-[#A8A29E]"
                          }`}
                        >
                          {isAr ? kp.ar : kp.en}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={cwLoading}
                      data-testid="generate-pro-copy-btn"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs font-black shadow-lg hover:brightness-105 cursor-pointer"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>
                        {cwLoading
                          ? isAr
                            ? "جارٍ الصياغة..."
                            : "Composing..."
                          : isAr
                          ? "توليد ٣ صياغات احترافية"
                          : "Generate 3 Poetic Drafts"}
                      </span>
                    </button>
                  </div>
                </form>

                {/* Variations Switcher & Draft Inspector */}
                {activeVariation && (
                  <div
                    data-testid="ai-copywriter-results"
                    className="rounded-2xl border border-[#BC9368]/35 bg-[#0C0A0A]/90 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {cwSuite.variations.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVarIdx(idx)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                            selectedVarIdx === idx
                              ? "bg-[#BC9368] text-[#0C0A0A] border-[#FDE68A]"
                              : "bg-[#181512] text-[#D4D0CD] border-white/10 hover:text-white"
                          }`}
                        >
                          {isAr ? `${idx + 1}. ${v.badgeAr}` : `${idx + 1}. ${v.badgeEn}`}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div className="text-[#FDE68A] font-bold">{activeVariation.openingBlessing}</div>
                      <div className="text-[#D4D0CD]">{activeVariation.hostsDeclaration}</div>
                      <div className="text-base font-black text-white font-arabic">{activeVariation.headline}</div>
                      <div className="p-2.5 rounded-xl bg-[#181512] border border-[#BC9368]/25 text-[#E5E0DB] whitespace-pre-line font-arabic">
                        {activeVariation.poeticVerse}
                      </div>
                      <p className="text-[#D4D0CD]/90">{activeVariation.formalBody}</p>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => applyVariationToStage(activeVariation)}
                        data-testid="apply-copy-to-video-btn"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs font-black transition cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>{isAr ? "تطبيق النص على الفيديو فوراً" : "Apply Script to Video Studio"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBlock("formal", `${activeVariation.openingBlessing}\n${activeVariation.formalBody}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1816] border border-white/15 text-[#E5E0DB] hover:border-[#BC9368] text-xs font-bold transition cursor-pointer"
                      >
                        {copiedId === "formal" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#BC9368]" />}
                        <span>{isAr ? "نسخ النص" : "Copy Copy"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBlock("wa", activeVariation.whatsappInvite)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/50 text-xs font-bold transition cursor-pointer"
                      >
                        {copiedId === "wa" ? <Check className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                        <span>{isAr ? "نسخ رسالة واتساب" : "Copy WhatsApp"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Live Interactive Output Stage (Animated Card <-> Pro Cinema Video Studio) */}
          <div className="lg:col-span-6 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161412] border border-[#BC9368]/25 rounded-2xl p-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPreviewMode("card")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    previewMode === "card"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? "معاينة الكرت التفاعلي" : "Interactive Card Preview"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("video")}
                  data-testid="concierge-video-tab-btn"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    previewMode === "video"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{isAr ? "توليد فيديو الدعوة (Reel)" : "Animated Video Reel"}</span>
                </button>
              </div>
              <span className="text-[11px] font-mono text-[#BC9368] px-2">
                {spec.particleMood}
              </span>
            </div>

            {previewMode === "card" ? (
              <InvitationOpeningExperience
                key={`${spec.cardPresetId}-${spec.titleAr}-${spec.particleMood}`}
                variant={spec.openerVariant}
                particleMood={spec.particleMood}
                coupleNames={isAr ? spec.titleAr : spec.titleEn}
                hostsText={reelEnrichment.hostsText || spec.hostsText}
                headline={isAr ? spec.worldNameAr : spec.worldNameEn}
                eventDate={spec.dateHint}
                allowVariantSwitch={!compact}
                showScratchDateReveal={true}
              >
                <div
                  className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                  style={{
                    background: `radial-gradient(circle at top, ${spec.secondaryColor}, ${spec.backgroundColor})`,
                  }}
                >
                  <div
                    className="inline-block px-3 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: spec.accentColor,
                      borderColor: `${spec.accentColor}55`,
                      backgroundColor: `${spec.accentColor}15`,
                    }}
                  >
                    {isAr ? spec.worldNameAr : spec.worldNameEn}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white font-arabic">
                    {isAr ? spec.titleAr : spec.titleEn}
                  </h3>
                  <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto whitespace-pre-line">
                    {isAr ? spec.verseAr : spec.verseEn}
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3 text-xs text-[#D4D0CD]">
                    <span className="px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      📅 {spec.dateHint}
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      📍 {spec.venueName}
                    </span>
                  </div>
                </div>
              </InvitationOpeningExperience>
            ) : (
              <VideoReelGenerator
                title={isAr ? spec.titleAr : spec.titleEn}
                subtitle={isAr ? spec.worldNameAr : spec.worldNameEn}
                verse={isAr ? spec.verseAr : spec.verseEn}
                venue={spec.venueName}
                dateStr={spec.dateHint}
                timeStr={reelEnrichment.timeStr}
                hostsText={reelEnrichment.hostsText || spec.hostsText}
                blessingText={reelEnrichment.blessingText}
                closingText={reelEnrichment.closingText}
                etiquetteText={reelEnrichment.etiquetteText}
                particleMood={spec.particleMood}
                accentColor={spec.accentColor}
                secondaryColor={spec.secondaryColor}
                backgroundColor={spec.backgroundColor}
                coverImageUrl={activeWorldObj.heroImage}
                locale={locale}
                compact={compact}
              />
            )}

            {/* Final Conversion Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href={spec.createEventUrl}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-[0_8px_30px_rgba(188,147,104,0.35)] hover:brightness-105 transition"
              >
                <span>
                  {isAr ? "اعتماد التصميم وإصدار رابط الدعوة الآن" : "Use This Design & Create Event Link"}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                href={`/occasions/${spec.worldSlug}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[#BC9368]/45 bg-[#181512] text-[#E5E0DB] hover:border-[#BC9368] hover:text-white text-sm font-bold transition"
              >
                <span>{isAr ? "دخول عالم المناسبة" : "Explore World"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
