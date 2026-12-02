"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  OCCASION_WORLDS,
  buildConciergeRecommendation,
  resolveOccasionWorld,
  type OccasionWorldSlug,
  type ConciergeInvitationSpec,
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
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#E4D3C4]">
              <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "مهندس الدعوات الذكي — INVAILIX AI" : "INVAILIX AI Design Concierge"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5EFEA] leading-tight">
              {isAr
                ? "محتار شو تكتب؟ احكي مع الذكاء الاصطناعي وبثوانٍ يصمّم لك البطاقة والفيديو"
                : "Unsure where to start? Tell our AI about your event & get a live card + video"}
            </h2>
            <p className="text-sm text-[#D4D0CD]/85 leading-relaxed">
              {isAr
                ? "اكتب اسم المناسبة، الأسماء، القاعة أو الموعد — ولو نسيت أي تفصيل، يسألك الـ AI خطوة بخطوة ويبني لك كرت دعوة تفاعلي وفيديو فوري جاهز للمشاركة."
                : "Type names, venue, or occasion in plain words. If anything is missing, our AI guides you step-by-step and prepares your animated card & reel."}
            </p>
          </div>
        </div>

        {/* Main Split Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Conversational AI Designer Console */}
          <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#BC9368]/30 bg-[#151311]/95 p-4 sm:p-6 shadow-2xl space-y-5">
            {/* Step 1: Quick Occasion Selector Pills */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D5B490]">
                {isAr ? "١. اختر عالم المناسبة أو اتركه للـ AI يحدده تلقائياً:" : "1. Pick an occasion world (or let AI detect it):"}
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

            {/* Step 2: Prompt Input Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <label htmlFor="ai-concierge-input" className="block text-xs font-bold text-[#D5B490]">
                {isAr ? "٢. أوصف دعوتك بكلماتك الطبيعية:" : "2. Describe your celebration in your own words:"}
              </label>
              <div className="relative">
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
              </div>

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

            {/* AI Assistant Reply + Guided Follow-up Questions */}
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

              {/* Extracted Structured Summary Pills */}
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

              {/* Interactive Follow-Up Suggestions when fields were missing */}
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
          </div>

          {/* RIGHT: Live Interactive Output Stage (Animated Card <-> Live Video Reel) */}
          <div className="lg:col-span-6 min-w-0 space-y-4">
            {/* Stage Mode Switcher */}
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

            {/* Active Output */}
            {previewMode === "card" ? (
              <InvitationOpeningExperience
                key={`${spec.cardPresetId}-${spec.titleAr}-${spec.particleMood}`}
                variant={spec.openerVariant}
                particleMood={spec.particleMood}
                coupleNames={isAr ? spec.titleAr : spec.titleEn}
                hostsText={spec.hostsText}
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
                  <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto">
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
                hostsText={spec.hostsText}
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
