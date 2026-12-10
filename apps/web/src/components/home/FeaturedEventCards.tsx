"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

export interface FeaturedEventCardsProps {
  onSelectCategory?: (category: "wedding" | "conferences" | "celebration" | "graduation") => void;
}

export const FeaturedEventCards: React.FC<FeaturedEventCardsProps> = ({ onSelectCategory }) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const categories = [
    {
      id: "wedding",
      titleEn: "Weddings",
      titleAr: "حفلات الزفاف",
      image: "/images/homepage/card_weddings_v3.jpg",
      href: "/templates?category=wedding",
    },
    {
      id: "conferences",
      titleEn: "Conferences & Corporate",
      titleAr: "المؤتمرات والشركات",
      image: "/images/homepage/card_conferences_v3.jpg",
      href: "/occasions/conferences",
    },
    {
      id: "celebration",
      titleEn: "Eid & Celebrations",
      titleAr: "الأعياد والاحتفالات",
      image: "/images/homepage/card_anime_eid_v3.jpg",
      href: "/templates?category=occasions",
    },
    {
      id: "graduation",
      titleEn: "Graduations",
      titleAr: "حفلات التخرج",
      image: "/images/homepage/card_graduations_v2.jpg",
      href: "/occasions/graduations",
    },
  ];

  return (
    <section
      className="w-full bg-[#F7F3EB] py-8 sm:py-10 lg:py-12 border-b border-[#E3DACB]"
      dir={direction}
      data-testid="featured-category-strip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((cat) => {
            const title = locale === "ar" ? cat.titleAr : cat.titleEn;
            return (
              <Link
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory && onSelectCategory(cat.id as any)}
                className="group relative block min-h-[44px] rounded-2xl overflow-hidden border border-[#D8C7AE]/50 hover:border-[#BC9368] shadow-[0_10px_28px_rgba(32,24,18,0.12)] hover:shadow-[0_18px_40px_rgba(32,24,18,0.22)] transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-[#2B2219] via-[#211A14] to-[#17120E] aspect-[16/9]"
              >
                <Image
                  src={cat.image}
                  alt={title}
                  fill
                  priority
                  decoding="sync"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  quality={85}
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Subtle luxury specular foil sweep on hover */}
                <div
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  aria-hidden="true"
                />

                {/* Warm dark gradient along bottom matching editorial fold */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                {/* Fine champagne foil hairline framing */}
                <div
                  className="pointer-events-none absolute inset-2 rounded-xl border border-[#F4E8DB]/20 group-hover:border-[#D5B490]/55 transition-colors duration-300 z-[5]"
                  aria-hidden="true"
                />

                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between min-h-[44px] z-10">
                  <h3 className="font-amiri font-serif text-lg sm:text-xl font-bold text-white tracking-wide group-hover:text-[#EAD8BE] transition-colors leading-tight drop-shadow">
                    {title}
                  </h3>

                  <div className="w-10 h-10 rounded-full border border-white/75 bg-black/35 backdrop-blur-sm group-hover:bg-[#EAE3D9] group-hover:text-[#17120D] transition-all duration-300 shrink-0 ms-2 flex items-center justify-center text-white">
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
