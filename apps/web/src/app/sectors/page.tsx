"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from "@sharrifna/ui";
import {
  Heart,
  Building2,
  Award,
  Palmtree,
  Sparkles,
  Film,
  Theater,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { getAllSectorProfiles } from "@sharrifna/shared";

export default function SectorsPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  const sectors = getAllSectorProfiles();

  const getSectorIcon = (id: string) => {
    switch (id) {
      case "PRIVATE_SOCIAL":
        return Heart;
      case "CORPORATE":
        return Building2;
      case "CONFERENCES_EXPOS":
        return Award;
      case "TOURISM_HOSPITALITY":
        return Palmtree;
      case "FESTIVALS_ENTERTAINMENT":
        return Sparkles;
      case "CINEMA_EVENTS":
        return Film;
      case "THEATRE_PERFORMING_ARTS":
        return Theater;
      default:
        return Building2;
    }
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-12">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "القطاعات السبعة المعتمدة" : "Seven Target Sectors"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "حلول متخصصة لكل قطاع فعاليات" : "Tailored Architectures for Every Event Sector"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "صُممت إنفايليكس لتخدم سبعة قطاعات حيوية في صناعة الفعاليات بالمملكة العربية السعودية، حيث يتكيف معالج الإنشاء ونظام الصلاحيات وأدوات التفويج مع المتطلبات التشغيلية الدقيقة لكل قطاع."
              : "Engineered specifically for seven core event sectors in Saudi Arabia, dynamically adapting workflows, capacity models, seat planning, and gate check-in protocols to sector operational demands."}
          </p>
        </div>

        {/* 7 Sector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
          {sectors.map((sec) => {
            const Icon = getSectorIcon(sec.id);
            return (
              <Card
                key={sec.id}
                variant="elevated"
                className="border-[#5A5759]/30 bg-[#252322] hover:border-[#BC9368]/60 transition-all flex flex-col justify-between"
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="gold" className="text-[10px]">
                      {locale === "ar" ? sec.badgeAr : sec.badgeEn}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? sec.nameAr : sec.nameEn}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 text-xs text-[#D4D0CD]">
                  <p className="leading-relaxed">
                    {locale === "ar" ? sec.descriptionAr : sec.descriptionEn}
                  </p>

                  {sec.features.scopeNoticeAr && (
                    <div className="p-2.5 rounded-lg bg-[#1B1B1B] border border-[#BC9368]/30 text-[11px] text-[#BC9368]">
                      {locale === "ar" ? sec.features.scopeNoticeAr : sec.features.scopeNoticeEn}
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-[#1B1B1B]">
                    <div className="text-[11px] font-bold text-[#FFFFFF]">
                      {locale === "ar" ? "أبرز الإمكانيات التشغيلية:" : "Operational Capabilities:"}
                    </div>
                    <ul className="space-y-1 text-[11px] text-[#D4D0CD]">
                      {sec.features.supportsVipGuests && (
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{locale === "ar" ? "إدارة دعوات ومرافقين VIP" : "VIP guest & companion tracking"}</span>
                        </li>
                      )}
                      {sec.features.supportsSeatingPlan && (
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{locale === "ar" ? "مخططات المقاعد والطاولات الذكية" : "Table & numbered seat layouts"}</span>
                        </li>
                      )}
                      {sec.features.supportsMultiGateFastTrack && (
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{locale === "ar" ? "تفويج بوابات متعددة ومنع تكرار فوري" : "High-throughput multi-gate scanning"}</span>
                        </li>
                      )}
                      {sec.features.supportsCinematicStudio && (
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{locale === "ar" ? "استوديو دعوات فاخر مذهب" : "Dark luxury gold invitation studio"}</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="pt-4">
                    <Link href={`/events/new?category=${sec.defaultEventType}`}>
                      <Button size="sm" variant="outline" className="w-full text-xs border-[#BC9368]/50 text-[#D5B490] hover:bg-[#BC9368]/10">
                        <span>{locale === "ar" ? `إنشاء فعالية (${locale === "ar" ? sec.nameAr : sec.nameEn})` : `Create ${sec.nameEn}`}</span>
                        <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
