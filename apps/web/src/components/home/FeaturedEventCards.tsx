"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

export interface FeaturedEventCardsProps {
  onSelectCategory?: (category: "wedding" | "celebration" | "graduation") => void;
}

export const FeaturedEventCards: React.FC<FeaturedEventCardsProps> = ({ onSelectCategory }) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const categories = [
    {
      id: "wedding",
      eventType: "WEDDING",
      titleEn: "Weddings",
      titleAr: "حفلات الزفاف",
      badgeEn: "Signature Luxury",
      badgeAr: "أعراس فاخرة",
      image: "/images/homepage/card_weddings_clean_bg.jpg",
      href: "/templates?category=wedding",
      descriptionAr: "تصاميم ملكية، إشراف على الاستقبال، وتوزيع المقاعد والضيافة.",
      descriptionEn: "Royal invitations, guest reception, and luxury seating arrangements.",
    },
    {
      id: "celebration",
      eventType: "PRIVATE",
      titleEn: "Celebrations",
      titleAr: "المناسبات والاحتفالات",
      badgeEn: "Private Banquets",
      badgeAr: "أمسيات واحتفالات",
      image: "/images/homepage/card_celebrations_clean_bg.jpg",
      href: "/templates?category=celebration",
      descriptionAr: "أمسيات فاخرة، حفلات تكريم واحتفاء مفعمة بالبهجة واللحظات الخاصة.",
      descriptionEn: "Exclusive galas, banquets, and unforgettable social gatherings.",
    },
    {
      id: "graduation",
      eventType: "GRADUATION",
      titleEn: "Graduations",
      titleAr: "حفلات التخرج",
      badgeEn: "Academic Honors",
      badgeAr: "تتويج وتفوق",
      image: "/images/homepage/card_graduations_clean_bg.jpg",
      href: "/templates?category=graduation",
      descriptionAr: "احتفالات التتويج، بطاقات الحضور الرقمية، وبوابات الدخول السريعة.",
      descriptionEn: "Commencement ceremonies, digital passes, and VIP fast-track admissions.",
    },
  ];

  return (
    <section className="w-full bg-[#FAF7F2] py-10 sm:py-14 lg:py-20 text-[#1B1917]" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10 lg:mb-12 gap-3 sm:gap-4">
          <div>
            <span className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-[#977351] block mb-1.5 font-sans">
              {locale === "ar" ? "قطاعات المناسبات الفاخرة" : "Tailored Event Categories"}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#1B1917] tracking-tight">
              {locale === "ar" ? "تجارب صُممت لأبهى اللحظات" : "Experiences Crafted for Grand Moments"}
            </h2>
          </div>

          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#977351] hover:text-[#1B1917] transition-colors self-start sm:self-auto pt-1 sm:pt-0"
          >
            <span>{locale === "ar" ? "استعرض كافة التصاميم" : "Explore All Designs"}</span>
            <ArrowIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        {/* Responsive Cards Grid: 1-col on mobile, 2-col on tablet (with 3rd card spanning full width), 3-col on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
          {categories.map((cat, idx) => {
            const title = locale === "ar" ? cat.titleAr : cat.titleEn;
            const badge = locale === "ar" ? cat.badgeAr : cat.badgeEn;
            const desc = locale === "ar" ? cat.descriptionAr : cat.descriptionEn;
            const isThirdCard = idx === 2;

            return (
              <Link
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory && onSelectCategory(cat.id as any)}
                className={`group relative block rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_6px_25px_rgba(0,0,0,0.1)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 bg-[#171513] ${
                  isThirdCard
                    ? "aspect-[16/10] sm:col-span-2 lg:col-span-1 sm:aspect-[21/9] lg:aspect-[16/11]"
                    : "aspect-[16/10] sm:aspect-[4/3] lg:aspect-[16/11]"
                }`}
              >
                {/* Background Photography with Zoom on Hover */}
                <Image
                  src={cat.image}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  quality={95}
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Subtle dark gradient overlay to ensure text contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                {/* Category Badge on Top Corner */}
                <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 flex justify-start z-10">
                  <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white/95 text-[11px] sm:text-xs font-semibold border border-white/20 shadow-sm">
                    {badge}
                  </span>
                </div>

                {/* Bottom Overlay Content */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 lg:p-6 flex items-end justify-between z-10">
                  <div className="space-y-1 max-w-[75%] sm:max-w-[80%]">
                    <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-medium text-white tracking-wide group-hover:text-[#EAE3D9] transition-colors leading-tight">
                      {title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#EAE3D9]/80 font-sans line-clamp-1">
                      {desc}
                    </p>
                  </div>

                  {/* Circular Arrow Action Icon */}
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-white/60 bg-white/10 backdrop-blur-sm group-hover:bg-white group-hover:text-[#1B1917] transition-all duration-300 shadow-md shrink-0 ms-2 sm:ms-3 flex items-center justify-center text-white">
                    <ArrowIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
