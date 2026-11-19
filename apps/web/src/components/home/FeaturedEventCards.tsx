"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

export interface FeaturedEventCardsProps {
  onSelectCategory?: (category: "wedding" | "private" | "graduation") => void;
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
      image: "/images/homepage/card_weddings_clean_bg.jpg",
      href: "/templates?category=wedding",
      descriptionAr: "تصاميم ملكية، إشراف على الاستقبال، وتوزيع المقاعد والضيافة.",
      descriptionEn: "Royal invitations, guest reception, and luxury seating arrangements.",
    },
    {
      id: "celebration",
      eventType: "PRIVATE_PARTY",
      titleEn: "Celebrations",
      titleAr: "المناسبات والاحتفالات",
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
      image: "/images/homepage/card_graduations_clean_bg.jpg",
      href: "/templates?category=graduation",
      descriptionAr: "احتفالات التتويج، بطاقات الحضور الرقمية، وبوابات الدخول السريعة.",
      descriptionEn: "Commencement ceremonies, digital passes, and VIP fast-track admissions.",
    },
  ];

  return (
    <section className="w-full bg-[#FAF7F2] py-12 sm:py-16 lg:py-20 text-[#1B1917]" dir={direction}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#977351] block mb-2 font-sans">
              {locale === "ar" ? "قطاعات المناسبات الفاخرة" : "Tailored Event Categories"}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#1B1917] tracking-tight">
              {locale === "ar" ? "تجارب صُممت لأبهى اللحظات" : "Experiences Crafted for Grand Moments"}
            </h2>
          </div>

          <Link
            href="/templates"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#977351] hover:text-[#1B1917] transition-colors"
          >
            <span>{locale === "ar" ? "استعرض كافة التصاميم" : "Explore All Designs"}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Featured Cards Grid matching website_preview.jpg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-8">
          {categories.map((cat) => {
            const title = locale === "ar" ? cat.titleAr : cat.titleEn;
            return (
              <Link
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory && onSelectCategory(cat.id as any)}
                className="group relative block aspect-[16/10] sm:aspect-[4/3] lg:aspect-[16/11] rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 bg-[#171513]"
              >
                {/* Background Photography with Zoom on Hover */}
                <Image
                  src={cat.image}
                  alt={title}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
                  quality={95}
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Subtle dark gradient overlay at the bottom to ensure contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                {/* Bottom Overlay Content */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 lg:p-7 flex items-end justify-between z-10">
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-medium text-white tracking-wide group-hover:text-[#EAE3D9] transition-colors">
                      {title}
                    </h3>
                  </div>

                  {/* Circular Arrow Action Icon matching website_preview.jpg */}
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/60 group-hover:border-white group-hover:bg-white flex items-center justify-center text-white group-hover:text-[#1B1917] transition-all duration-300 shadow-md shrink-0 ms-3">
                    <ArrowIcon className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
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
