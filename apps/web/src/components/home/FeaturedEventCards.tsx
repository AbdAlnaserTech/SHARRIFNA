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
      image: "/images/homepage/card_weddings_v2.jpg",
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
      image: "/images/homepage/card_celebrations_v2.jpg",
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
      image: "/images/homepage/card_graduations_v2.jpg",
      href: "/templates?category=graduation",
      descriptionAr: "احتفالات التتويج، بطاقات الحضور الرقمية، وبوابات الدخول السريعة.",
      descriptionEn: "Commencement ceremonies, digital passes, and VIP fast-track admissions.",
    },
  ];

  return (
    <section
      className="w-full bg-gradient-to-b from-[#0C0A09] via-[#151312] to-[#1B1B1B] py-10 sm:py-12 lg:py-16 text-[#FFFFFF] border-t border-[#BC9368]/20"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 lg:mb-10 gap-3 sm:gap-4">
          <div>
            <span className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-[#BC9368] block mb-1.5 font-sans">
              {locale === "ar" ? "قطاعات المناسبات الفاخرة" : "Tailored Event Categories"}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#FFFFFF] tracking-tight">
              {locale === "ar" ? "تجارب صُممت لأبهى اللحظات" : "Experiences Crafted for Grand Moments"}
            </h2>
          </div>

          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#D5B490] hover:text-[#FFFFFF] transition-colors self-start sm:self-auto pt-1 sm:pt-0 whitespace-nowrap"
          >
            <span>{locale === "ar" ? "استعرض كافة التصاميم" : "Explore All Designs"}</span>
            <ArrowIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        {/* Responsive Cards Grid: 1-col on mobile, clean 3-col on tablet (md) & desktop (lg) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-7">
          {categories.map((cat) => {
            const title = locale === "ar" ? cat.titleAr : cat.titleEn;
            const badge = locale === "ar" ? cat.badgeAr : cat.badgeEn;
            const desc = locale === "ar" ? cat.descriptionAr : cat.descriptionEn;

            return (
              <Link
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory && onSelectCategory(cat.id as any)}
                className="group relative block rounded-2xl sm:rounded-3xl overflow-hidden border border-[#BC9368]/30 hover:border-[#BC9368] shadow-[0_8px_30px_rgba(0,0,0,0.45)] hover:shadow-[0_18px_45px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 bg-[#141211] aspect-[16/10] sm:aspect-[16/9] md:aspect-[4/3] lg:aspect-[16/10]"
              >
                {/* Background Photography with Zoom on Hover */}
                <Image
                  src={cat.image}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  quality={95}
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Subtle dark gradient overlay to ensure text contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                {/* Category Badge on Top Corner */}
                <div className="absolute top-3.5 inset-x-3.5 sm:top-4 sm:inset-x-4 flex justify-start z-10">
                  <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#EAE3D9] text-[11px] font-semibold border border-[#BC9368]/40 shadow-sm">
                    {badge}
                  </span>
                </div>

                {/* Bottom Overlay Content */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between z-10">
                  <div className="space-y-1 max-w-[78%]">
                    <h3 className="font-serif text-lg sm:text-xl lg:text-2xl font-bold text-white tracking-wide group-hover:text-[#D5B490] transition-colors leading-tight">
                      {title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#D4D0CD] font-sans line-clamp-1">
                      {desc}
                    </p>
                  </div>

                  {/* Circular Arrow Action Icon */}
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#BC9368]/60 bg-black/40 backdrop-blur-sm group-hover:bg-[#BC9368] group-hover:text-[#0C0A09] transition-all duration-300 shadow-md shrink-0 ms-2 flex items-center justify-center text-[#EAE3D9]">
                    <ArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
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
