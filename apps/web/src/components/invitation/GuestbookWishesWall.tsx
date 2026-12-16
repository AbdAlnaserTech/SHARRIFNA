"use client";

import React, { useEffect, useRef, useState } from "react";
import { Heart, CheckCircle, Sparkles, MessageSquareHeart } from "lucide-react";
import { Button } from "@sharrifna/ui";

export interface PublicWishItem {
  id: string;
  attendeeName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

export interface GuestbookWishesWallProps {
  slug: string;
  defaultAuthorName?: string;
  locale?: "ar" | "en";
  variant?: "ivory" | "dark";
  accentColor?: string;
}

function formatWishDate(dateStr: string, isAr: boolean): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", { timeZone: "UTC" });
  } catch {
    return "";
  }
}

export function GuestbookWishesWall({
  slug,
  defaultAuthorName = "",
  locale = "ar",
  variant = "dark",
  accentColor = "#BC9368",
}: GuestbookWishesWallProps) {
  const isAr = locale === "ar";
  const isIvory = variant === "ivory";
  const [wishes, setWishes] = useState<PublicWishItem[]>([]);
  const [wishAuthor, setWishAuthor] = useState(defaultAuthorName);
  const [wishText, setWishText] = useState("");
  const [wishSent, setWishSent] = useState(false);
  const [isSendingWish, setIsSendingWish] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const [blessingGlowActive, setBlessingGlowActive] = useState(false);
  const [latestWishId, setLatestWishId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const glowTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener?.("change", onChange);
    return () => mediaQuery.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (glowTimeoutRef.current) clearTimeout(glowTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (defaultAuthorName && !wishAuthor) {
      setWishAuthor(defaultAuthorName);
    }
  }, [defaultAuthorName, wishAuthor]);

  useEffect(() => {
    let active = true;
    async function loadWishes() {
      try {
        const res = await fetch(`/api/v1/public/events/${encodeURIComponent(slug)}/feedback`);
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json?.data?.wishes)) {
          setWishes(json.data.wishes);
        }
      } catch {
        // Non-blocking decorative guestbook fetch
      }
    }
    if (slug) void loadWishes();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    setIsSendingWish(true);
    setWishError(null);

    try {
      const res = await fetch(`/api/v1/public/events/${encodeURIComponent(slug)}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: 5,
          category: "GUESTBOOK_WISH",
          attendeeName: (wishAuthor.trim() || defaultAuthorName || (isAr ? "ضيف كريم" : "Honored Guest")).slice(0, 100),
          comment: wishText.trim().slice(0, 1500),
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        const added: PublicWishItem = {
          id: json?.data?.id || `local_${Date.now()}`,
          attendeeName: json?.data?.attendeeName || wishAuthor.trim() || defaultAuthorName || (isAr ? "ضيف كريم" : "Honored Guest"),
          comment: json?.data?.comment || wishText.trim(),
          rating: 5,
          createdAt: json?.data?.createdAt || new Date().toISOString(),
        };
        setWishes((prev) => [added, ...prev]);
        setWishText("");
        setWishSent(true);
        setLatestWishId(added.id);
        setBlessingGlowActive(true);
        if (glowTimeoutRef.current) clearTimeout(glowTimeoutRef.current);
        glowTimeoutRef.current = setTimeout(() => {
          setBlessingGlowActive(false);
        }, 3600);
      } else {
        setWishError(isAr ? "تعذر حفظ التهنئة حالياً" : "Could not send wish right now");
      }
    } catch {
      setWishError(isAr ? "حدث خطأ أثناء الإرسال" : "Error submitting wish");
    } finally {
      setIsSendingWish(false);
    }
  };

  return (
    <div
      data-testid="guestbook-wishes-wall"
      className={`relative overflow-hidden w-full max-w-full p-5 sm:p-8 rounded-3xl border shadow-xl space-y-5 transition-all duration-500 ${
        isIvory
          ? "bg-[#FAF6EE] border-[#D8C7AE] text-[#3B2E22]"
          : "bg-[#16120F] border-[#BC9368]/35 text-[#F8F3EC]"
      }`}
      style={{
        boxShadow: blessingGlowActive
          ? `0 0 38px ${accentColor}38, 0 18px 40px rgba(0,0,0,0.35)`
          : undefined,
      }}
    >
      {/* Subtle Floating Blessing Glow Aura on Wish Submission */}
      {blessingGlowActive && (
        <div
          data-testid="guestbook-blessing-glow"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          <div
            className={`absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full blur-2xl ${
              reducedMotion ? "opacity-35" : "guestbook-glow-pulse"
            }`}
            style={{
              background: `radial-gradient(circle, ${accentColor}55 0%, rgba(253,230,138,0.22) 45%, transparent 75%)`,
            }}
          />
          {!reducedMotion && (
            <div className="guestbook-float-badge absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full border border-[#D5B490]/60 bg-[#1B1612]/90 text-[#FDE68A] text-[11px] font-bold font-amiri shadow-lg whitespace-nowrap flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#FB7185]" />
              <span>{isAr ? "بارك الله فيكم ودامت أفراحكم" : "Blessing shared with love"}</span>
            </div>
          )}
        </div>
      )}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div
          className={`flex items-center gap-2.5 text-sm sm:text-base font-bold font-amiri ${
            isIvory ? "text-[#7D582C]" : "text-[#D5B490]"
          }`}
        >
          <Heart className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
          <span>{isAr ? "دفتر التهاني وكلمة الضيف" : "Guestbook & Warm Wishes"}</span>
        </div>
        {wishes.length > 0 && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full border font-semibold tabular-nums ${
              isIvory
                ? "bg-[#F3EBD9] border-[#D8C7AE] text-[#7D582C]"
                : "bg-[#BC9368]/15 border-[#BC9368]/30 text-[#D5B490]"
            }`}
          >
            <MessageSquareHeart className="w-3 h-3 shrink-0" />
            <span>{isAr ? `${wishes.length} تهنئة` : `${wishes.length} Wishes`}</span>
          </span>
        )}
      </div>

      {/* Crisp Arabic Amiri Calligraphic Header Divider */}
      <div className="relative z-10 flex items-center justify-center gap-2.5" aria-hidden="true">
        <span
          className="h-px flex-1"
          style={{ background: `linear-gradient(90deg, transparent 0%, ${accentColor}66 100%)` }}
        />
        <span
          className="w-2 h-2 rotate-45 border shrink-0"
          style={{ borderColor: accentColor, backgroundColor: isIvory ? "#FAF6EE" : "#16120F" }}
        />
        <span
          className="h-px flex-1"
          style={{ background: `linear-gradient(90deg, ${accentColor}66 0%, transparent 100%)` }}
        />
      </div>

      <p className={`relative z-10 text-xs leading-relaxed ${isIvory ? "text-[#6E5840]" : "text-[#D4D0CD]"}`}>
        {isAr
          ? "أرسل تهنئة قلبية أو دعاءً جميلاً لأصحاب المناسبة لتظهر مباشرة في سجل التهاني المباركة."
          : "Leave a heartfelt message or blessing to appear live on the celebration wishes wall."}
      </p>

      {wishSent ? (
        <div
          className={`relative z-10 p-4 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 transition-shadow ${
            isIvory
              ? "bg-emerald-50/90 border-emerald-300 text-emerald-900"
              : "bg-emerald-950/35 border-emerald-500/40 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span className="break-words">
              {isAr
                ? "تم إرسال تهنئتك بنجاح ووصلت لأصحاب المناسبة!"
                : "Your warm wish has been added to the celebration wall!"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWishSent(false)}
            className={`text-[11px] font-semibold hover:underline cursor-pointer shrink-0 ${
              isIvory ? "text-[#7D582C]" : "text-[#D5B490]"
            }`}
          >
            {isAr ? "إضافة تهنئة أخرى" : "Send another"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitWish} className="relative z-10 space-y-3 text-xs">
          {wishError && (
            <div
              className={`p-2.5 rounded-lg border ${
                isIvory
                  ? "bg-red-50 border-red-300 text-red-800"
                  : "bg-red-950/40 border-red-500/40 text-red-200"
              }`}
            >
              {wishError}
            </div>
          )}
          <input
            type="text"
            value={wishAuthor}
            onChange={(e) => setWishAuthor(e.target.value)}
            placeholder={isAr ? "اسمك" : "Your name"}
            className={`w-full rounded-xl border px-3.5 py-2.5 focus:outline-none transition-colors ${
              isIvory
                ? "bg-[#FFFDF8] border-[#D8C7AE] text-[#3B2E22] placeholder:text-[#8E775F] focus:border-[#9A7341]"
                : "bg-[#1E1916] border-[#5A5759]/40 text-white placeholder:text-[#A9A4A6] focus:border-[#BC9368]"
            }`}
          />
          <textarea
            rows={2}
            required
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            placeholder={isAr ? "اكتب تهنئتك الجميلة هنا..." : "Write your heartfelt wish here..."}
            className={`w-full rounded-xl border px-3.5 py-2.5 focus:outline-none resize-none transition-colors ${
              isIvory
                ? "bg-[#FFFDF8] border-[#D8C7AE] text-[#3B2E22] placeholder:text-[#8E775F] focus:border-[#9A7341]"
                : "bg-[#1E1916] border-[#5A5759]/40 text-white placeholder:text-[#A9A4A6] focus:border-[#BC9368]"
            }`}
          />
          <Button
            type="submit"
            disabled={isSendingWish}
            variant="outline"
            className={`w-full text-xs font-bold ${
              isIvory
                ? "border-[#9A7341]/70 bg-[#FFFDF8] text-[#7D582C] hover:bg-[#F3EBD9] hover:text-[#3B2E22]"
                : "border-[#BC9368]/50 text-[#D5B490] hover:text-white"
            }`}
          >
            {isSendingWish
              ? isAr
                ? "جارٍ الإرسال..."
                : "Sending..."
              : isAr
              ? "إرسال التهنئة لأصحاب المناسبة"
              : "Send Warm Wish"}
          </Button>
        </form>
      )}

      {/* Live Wishes Wall Feed */}
      {wishes.length > 0 && (
        <div
          className={`relative z-10 pt-4 border-t space-y-3 ${
            isIvory ? "border-[#D8C7AE]/80" : "border-[#5A5759]/30"
          }`}
        >
          <div className="flex items-center justify-center gap-2 text-xs font-bold font-amiri">
            <span className="w-6 h-px" style={{ backgroundColor: `${accentColor}77` }} />
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
            <span className={isIvory ? "text-[#7D582C]" : "text-[#BC9368]"}>
              {isAr ? "سجل التهاني والمباركات الحية" : "Live Wishes Wall"}
            </span>
            <span className="w-6 h-px" style={{ backgroundColor: `${accentColor}77` }} />
          </div>

          <div className="grid grid-cols-1 gap-2.5 max-h-64 overflow-y-auto pe-1">
            {wishes.map((w) => {
              const isFresh = w.id === latestWishId;
              const formattedDate = formatWishDate(w.createdAt, isAr);
              return (
                <div
                  key={w.id}
                  className={`p-3 rounded-xl border space-y-1 text-xs min-w-0 transition-all duration-500 ${
                    isIvory
                      ? "bg-[#FFFDF8] border-[#D8C7AE]/80"
                      : "bg-[#1E1916] border-[#5A5759]/30"
                  }`}
                  style={
                    isFresh
                      ? {
                          borderColor: accentColor,
                          boxShadow: `0 0 18px ${accentColor}30`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className={`font-bold truncate font-amiri text-sm ${isIvory ? "text-[#7D582C]" : "text-[#D5B490]"}`}>
                      {w.attendeeName}
                    </span>
                    {formattedDate && (
                      <span
                        className={`text-[10px] font-mono tabular-nums shrink-0 ${
                          isIvory ? "text-[#8E775F]" : "text-[#A9A4A6]"
                        }`}
                      >
                        {formattedDate}
                      </span>
                    )}
                  </div>
                  <p className={`leading-relaxed break-words ${isIvory ? "text-[#3B2E22]" : "text-[#EAE6E2]"}`}>
                    {w.comment}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style href="invailix-guestbook-wall" precedence="default">{`
        @keyframes guestbookGlowPulse {
          0%, 100% {
            opacity: 0.45;
            transform: translateX(-50%) scale(0.95);
          }
          50% {
            opacity: 0.85;
            transform: translateX(-50%) scale(1.08);
          }
        }
        @keyframes guestbookFloatBadge {
          0% {
            opacity: 0;
            transform: translate(-50%, 8px) scale(0.94);
          }
          18% {
            opacity: 1;
            transform: translate(-50%, 0px) scale(1);
          }
          82% {
            opacity: 1;
            transform: translate(-50%, -4px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -10px) scale(0.97);
          }
        }
        .guestbook-glow-pulse {
          animation: guestbookGlowPulse 1.8s ease-in-out infinite;
        }
        .guestbook-float-badge {
          animation: guestbookFloatBadge 3.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .guestbook-glow-pulse,
          .guestbook-float-badge {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
