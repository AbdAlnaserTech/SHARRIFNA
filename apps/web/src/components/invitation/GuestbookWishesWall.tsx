"use client";

import React, { useEffect, useState } from "react";
import { Heart, CheckCircle, Sparkles, MessageSquareHeart } from "lucide-react";
import { Button } from "@sharrifna/ui";

export interface PublicWishItem {
  id: string;
  attendeeName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

interface GuestbookWishesWallProps {
  slug: string;
  defaultAuthorName?: string;
  locale?: "ar" | "en";
}

export function GuestbookWishesWall({
  slug,
  defaultAuthorName = "",
  locale = "ar",
}: GuestbookWishesWallProps) {
  const isAr = locale === "ar";
  const [wishes, setWishes] = useState<PublicWishItem[]>([]);
  const [wishAuthor, setWishAuthor] = useState(defaultAuthorName);
  const [wishText, setWishText] = useState("");
  const [wishSent, setWishSent] = useState(false);
  const [isSendingWish, setIsSendingWish] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);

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
    <div className="p-6 sm:p-8 rounded-3xl bg-[#252322] border border-[#BC9368]/30 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-sm font-bold text-[#D5B490]">
          <Heart className="w-4 h-4 text-[#BC9368]" />
          <span>{isAr ? "دفتر التهاني وكلمة الضيف" : "Guestbook & Warm Wishes"}</span>
        </div>
        {wishes.length > 0 && (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/30 text-[#D5B490] font-semibold">
            <MessageSquareHeart className="w-3 h-3" />
            <span>{isAr ? `${wishes.length} تهنئة` : `${wishes.length} Wishes`}</span>
          </span>
        )}
      </div>

      <p className="text-xs text-[#D4D0CD]">
        {isAr
          ? "أرسل تهنئة قلبية أو دعاءً جميلاً لأصحاب المناسبة لتظهر مباشرة في سجل التهاني المباركة."
          : "Leave a heartfelt message or blessing to appear live on the celebration wishes wall."}
      </p>

      {wishSent ? (
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? "تم إرسال تهنئتك بنجاح ووصلت لأصحاب المناسبة!"
                : "Your warm wish has been added to the celebration wall!"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWishSent(false)}
            className="text-[11px] text-[#D5B490] hover:underline cursor-pointer"
          >
            {isAr ? "إضافة تهنئة أخرى" : "Send another"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitWish} className="space-y-3 text-xs">
          {wishError && (
            <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/40 text-red-200">{wishError}</div>
          )}
          <input
            type="text"
            value={wishAuthor}
            onChange={(e) => setWishAuthor(e.target.value)}
            placeholder={isAr ? "اسمك" : "Your name"}
            className="w-full rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 px-3.5 py-2.5 text-white focus:outline-none focus:border-[#BC9368]"
          />
          <textarea
            rows={2}
            required
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            placeholder={isAr ? "اكتب تهنئتك الجميلة هنا..." : "Write your heartfelt wish here..."}
            className="w-full rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 px-3.5 py-2.5 text-white focus:outline-none focus:border-[#BC9368] resize-none"
          />
          <Button
            type="submit"
            disabled={isSendingWish}
            variant="outline"
            className="w-full border-[#BC9368]/50 text-[#D5B490] hover:text-white text-xs"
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
        <div className="pt-4 border-t border-[#5A5759]/30 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#BC9368]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? "سجل التهاني والمباركات الحية" : "Live Wishes Wall"}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pe-1">
            {wishes.map((w) => (
              <div
                key={w.id}
                className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#D5B490]">{w.attendeeName}</span>
                  <span className="text-[10px] text-[#A9A4A6]">
                    {new Date(w.createdAt).toLocaleDateString(isAr ? "ar-SA" : "en-US")}
                  </span>
                </div>
                <p className="text-[#EAE6E2] leading-relaxed">{w.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
