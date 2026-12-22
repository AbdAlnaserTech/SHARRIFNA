"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Sparkles, Camera, Maximize2 } from "lucide-react";

export interface RoyalMomentPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
}

export interface RoyalMomentsAlbumProps {
  photos?: RoyalMomentPhoto[];
  locale?: "ar" | "en";
  accentColor?: string;
  variant?: "ivory" | "dark";
}

const DEFAULT_ROYAL_MOMENTS: RoyalMomentPhoto[] = [
  {
    id: "m1",
    src: "/images/themes/royal_showcase_ballroom.webp",
    captionAr: "تحت ثريات القاعة الملكية",
    captionEn: "Beneath the royal ballroom chandeliers",
  },
  {
    id: "m2",
    src: "/images/themes/royal_showcase_garden.webp",
    captionAr: "في حديقة الورد وأقواس الياسمين",
    captionEn: "Through the blooming rose garden arch",
  },
  {
    id: "m3",
    src: "/images/themes/royal_showcase_olive.webp",
    captionAr: "لحظة دفء تحت أشجار الزيتون",
    captionEn: "Golden hour beneath the olive grove",
  },
  {
    id: "m4",
    src: "/images/themes/royal_showcase_lights.webp",
    captionAr: "أمسية الفرح تحت أضواء السماء",
    captionEn: "A joyful dance under twilight string lights",
  },
];

/**
 * Arched-frame wedding album with fullscreen viewport portal lightbox & Escape close.
 */
export function RoyalMomentsAlbum({
  photos,
  locale = "ar",
  accentColor = "#BC9368",
  variant = "dark",
}: RoyalMomentsAlbumProps) {
  const isAr = locale === "ar";
  const isIvory = variant === "ivory";
  const items = photos && photos.length > 0 ? photos : DEFAULT_ROYAL_MOMENTS;
  const [selected, setSelected] = useState<RoyalMomentPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  return (
    <div
      className={`rounded-3xl p-5 sm:p-7 border backdrop-blur-md space-y-5 shadow-xl transition-colors ${
        isIvory
          ? "border-[#D8C7AE] bg-[#FAF6EE]"
          : "border-[#BC9368]/35 bg-[#161311]/90"
      }`}
      data-testid="royal-moments-album"
    >
      <div className="text-center space-y-1.5">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${
            isIvory
              ? "bg-[#EFE6D7] border-[#D8C7AE] text-[#8C6436]"
              : "bg-[#BC9368]/15 border-[#BC9368]/35 text-[#D5B490]"
          }`}
        >
          <Camera className="w-3 h-3 text-[#BC9368]" />
          <span>{isAr ? "لحظاتنا الخالدة" : "OUR MOMENTS"}</span>
        </div>
        <h3
          className={`text-xl sm:text-2xl font-extrabold font-arabic ${
            isIvory ? "text-[#3B2E22]" : "text-[#FFFFFF]"
          }`}
        >
          {isAr ? "من ألبوم الفرح والذكريات" : "From Our Royal Album"}
        </h3>
        <p className={`text-xs font-arabic ${isIvory ? "text-[#6E5840]" : "text-[#D4D0CD]/85"}`}>
          {isAr
            ? "انقر على أي إطار لاستعراض اللقطة بالحجم الكامل"
            : "Tap any arched frame to view full screen"}
        </p>
      </div>

      {/* Arched Museum Frame Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        {items.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelected(photo)}
            data-testid={`album-photo-${idx}`}
            className="group relative aspect-[3/4] rounded-t-[90px] rounded-b-2xl overflow-hidden border-2 transition-all duration-500 hover:-translate-y-1.5 cursor-pointer bg-[#0C0A0A] shadow-lg"
            style={{ borderColor: `${accentColor}66` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={isAr ? photo.captionAr : photo.captionEn}
              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
            <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/55 border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
              <Maximize2 className="w-3.5 h-3.5 text-[#FDE68A]" />
            </div>
            <div className="absolute bottom-2.5 inset-x-2.5 text-center">
              <p className="text-[11px] font-bold text-[#FBF8F3] font-arabic leading-snug line-clamp-2 drop-shadow">
                {isAr ? photo.captionAr : photo.captionEn}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* True Viewport Fullscreen Lightbox Portal */}
      {mounted &&
        selected &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-lg flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? selected.captionAr : selected.captionEn}
          >
            <div
              className="relative max-w-lg w-full rounded-3xl overflow-hidden bg-[#161311] border-2 border-[#BC9368]/60 shadow-[0_25px_80px_rgba(0,0,0,0.95)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={isAr ? "إغلاق الصورة" : "Close photo"}
                className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center hover:bg-[#BC9368] hover:text-black transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative w-full max-h-[75vh] aspect-[3/4] bg-black overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.src}
                  alt={isAr ? selected.captionAr : selected.captionEn}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 text-center bg-[#161311] border-t border-[#BC9368]/30 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BC9368] shrink-0" />
                <span className="text-sm font-bold text-[#F4E8DB] font-arabic">
                  {isAr ? selected.captionAr : selected.captionEn}
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
