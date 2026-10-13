"use client";

import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-6" dir="rtl">
      <div className="max-w-md w-full bg-[#252322] border border-[#5A5759]/50 rounded-2xl p-8 text-center shadow-xl space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center text-2xl font-bold text-[#BC9368]">
          404
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#FFFFFF]">الصفحة غير موجودة</h1>
          <p className="text-sm text-[#D4D0CD]">
            عذراً، لم نتمكن من العثور على الصفحة أو الفعالية المطلوبة. قد يكون الرابط قد انتهى أو تم نقله.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-block w-full py-3 px-4 bg-[#BC9368] text-black font-semibold text-sm rounded-xl hover:bg-[#D5B490] transition shadow-md"
          >
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
