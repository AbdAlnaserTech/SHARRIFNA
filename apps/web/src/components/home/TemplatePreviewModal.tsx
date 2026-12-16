"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Calendar, MapPin, Users, Sparkles, ArrowLeft, ArrowRight, Film, ImageIcon, LucideIcon } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import type { ParticleMood } from "@sharrifna/shared";
import { Button } from "@sharrifna/ui";

export interface TemplateItem {
  id: string;
  category: string;
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  heroCalligraphy: string;
  taglineAr: string;
  dateAr: string;
  venueAr: string;
  sealLabel: string;
  guestSpec: string;
  imageSrc: string;
  icon: LucideIcon;
  accentColor: string;
}

const CATEGORY_TO_MOOD: Record<string, ParticleMood> = {
  wedding: "GOLD_DUST",
  graduation: "GOLD_CONFETTI",
  social: "ROSE_PETALS",
  corporate: "FIREWORKS_SPARKS",
  vip: "GOLD_DUST",
};

interface TemplatePreviewModalProps {
  template: TemplateItem | null;
  onClose: () => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  onClose,
}) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const [viewMode, setViewMode] = useState<"card" | "reel">("card");

  useEffect(() => {
    setViewMode("card");
  }, [template?.id]);

  useEffect(() => {
    if (!template) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [template, onClose]);

  if (!template) return null;

  const mood: ParticleMood = CATEGORY_TO_MOOD[template.category] || "GOLD_DUST";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-preview-title"
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/40 shadow-2xl overflow-y-auto md:overflow-hidden flex flex-col md:flex-row max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 end-3 z-20 p-2 rounded-full bg-[#0C0A0A]/80 text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/40 hover:border-[#BC9368] transition-colors"
          aria-label={locale === "ar" ? "إغلاق المعاينة" : "Close Preview"}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Visual Artwork Card OR Animated Video Reel Generator */}
        <div className="relative w-full md:w-1/2 bg-[#0C0A0A] shrink-0 overflow-y-auto flex items-center justify-center">
          {viewMode === "reel" ? (
            <div className="w-full p-3 sm:p-4">
              <VideoReelGenerator
                title={template.heroCalligraphy}
                subtitle={locale === "ar" ? template.badgeAr : template.badgeEn}
                verse={template.taglineAr}
                venue={template.venueAr}
                dateStr={template.dateAr}
                hostsText="INVAILIX"
                particleMood={mood}
                accentColor={template.accentColor || "#BC9368"}
                coverImageUrl={template.imageSrc}
                defaultAspect="9:16"
                locale={locale}
                compact
              />
            </div>
          ) : (
            <div className="relative w-full aspect-[3/4] overflow-hidden">
              <Image
                src={template.imageSrc}
                alt={locale === "ar" ? template.titleAr : template.titleEn}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover object-center"
                priority
              />

              {/* Luxury Overlay Gradients */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A0A] via-transparent to-black/30 pointer-events-none" />

              {/* Top Category Badge */}
              <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0A0A]/90 backdrop-blur-md text-xs font-semibold text-[#D5B490] border border-[#BC9368]/40 shadow-md">
                  <template.icon className="w-4 h-4 text-[#BC9368]" />
                  {locale === "ar" ? template.badgeAr : template.badgeEn}
                </span>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-md bg-[#0C0A0A]/80 text-[#D5B490] border border-[#BC9368]/30">
                  INVAILIX
                </span>
              </div>

              {/* Bottom Calligraphic Overlay & Seal */}
              <div className="absolute bottom-3 inset-x-3 z-10 flex items-end justify-between gap-2">
                <div className="bg-[#0C0A0A]/90 backdrop-blur-md px-3 py-2 rounded-xl border border-[#5A5759]/40 text-start flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#FFFFFF] font-arabic truncate">
                    {template.heroCalligraphy}
                  </div>
                  <div className="text-[10px] text-[#D5B490] font-arabic truncate mt-0.5">
                    {template.venueAr}
                  </div>
                </div>

                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D5B490] via-[#BC9368] to-[#977351] p-[1.5px] shadow-[0_4px_12px_rgba(188,147,104,0.4)] flex items-center justify-center shrink-0">
                  <div className="w-full h-full rounded-full bg-[#1B1B1B] flex items-center justify-center text-[9px] font-bold text-[#D5B490] font-arabic px-1 text-center leading-none">
                    {template.sealLabel}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Template Information, Mode Switch & Real Workflow CTA */}
        <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 bg-[#252322] text-start overflow-y-auto">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pe-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/30 text-[#D5B490] text-[11px] font-medium">
                <Sparkles className="w-3 h-3 text-[#BC9368]" />
                {locale === "ar" ? "معاينة تصميم معتمدة" : "Verified Design Preview"}
              </div>

              {/* Interactive Card vs Animated Video Reel Toggle */}
              <div className="inline-flex p-0.5 rounded-xl bg-[#0C0A0A] border border-[#5A5759]/40">
                <button
                  type="button"
                  onClick={() => setViewMode("card")}
                  data-testid="home-preview-tab-card"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    viewMode === "card"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <ImageIcon className="w-3 h-3" />
                  {locale === "ar" ? "البطاقة" : "Card"}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("reel")}
                  data-testid="home-preview-tab-reel"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    viewMode === "reel"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <Film className="w-3 h-3" />
                  {locale === "ar" ? "فيديو ريلز" : "Video Reel"}
                </button>
              </div>
            </div>

            <h3
              id="template-preview-title"
              className="text-lg sm:text-xl font-bold text-[#FFFFFF] font-arabic mb-2"
            >
              {locale === "ar" ? template.titleAr : template.titleEn}
            </h3>

            <p className="text-xs text-[#D4D0CD] leading-relaxed mb-4">
              {locale === "ar" ? template.descAr : template.descEn}
            </p>

            {/* Event Metadata Breakdown (Pure Selectable Arabic HTML Text) */}
            <div className="space-y-2.5 py-3 border-y border-[#5A5759]/30 text-xs">
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <Calendar className="w-4 h-4 text-[#BC9368] shrink-0" />
                <span className="text-[#8C8789]">{locale === "ar" ? "الموعد:" : "Date:"}</span>
                <span className="text-[#FFFFFF] font-arabic font-medium">{template.dateAr}</span>
              </div>
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <MapPin className="w-4 h-4 text-[#BC9368] shrink-0" />
                <span className="text-[#8C8789]">{locale === "ar" ? "الموقع:" : "Venue:"}</span>
                <span className="text-[#FFFFFF] font-arabic font-medium truncate">{template.venueAr}</span>
              </div>
              <div className="flex items-center gap-2 text-[#D4D0CD]">
                <Users className="w-4 h-4 text-[#BC9368] shrink-0" />
                <span className="text-[#8C8789]">{locale === "ar" ? "فئة الحضور:" : "Audience:"}</span>
                <span className="text-[#D5B490] font-arabic font-medium">{template.guestSpec}</span>
              </div>
            </div>

            {/* Poetic Tagline Quote */}
            <div className="mt-4 p-3 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/20 text-[11px] text-[#D5B490] font-arabic italic leading-relaxed">
              «{template.taglineAr}»
            </div>
          </div>

          {/* Action CTAs (Truthful Workflow Connection) */}
          <div className="pt-4 mt-4 border-t border-[#5A5759]/20 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href={`/events/new?category=${template.category}`}
              className="w-full sm:w-auto flex-1"
            >
              <Button className="w-full bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2">
                <span>{locale === "ar" ? "إنشاء مناسبة بهذا الطابع" : "Create Event with this Theme"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full sm:w-auto border-[#5A5759]/50 text-[#D4D0CD] hover:text-[#FFFFFF] text-xs py-2.5 rounded-xl"
            >
              {locale === "ar" ? "إغلاق" : "Close"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
