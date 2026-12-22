"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-[#0C0A09] text-[#FFFFFF] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-[#1B1B1B] border border-[#BC9368]/35 rounded-3xl p-8 text-center shadow-2xl space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#252322] border border-[#BC9368]/50 flex items-center justify-center text-[#D5B490] text-2xl font-bold">
            !
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#FFFFFF]">حدث عطل مؤقت في المنصة</h1>
            <p className="text-sm text-[#D4D0CD] leading-relaxed">
              نعتذر عن هذا الإزعاج. يرجى إعادة المحاولة أو العودة إلى الصفحة الرئيسية لـ INVAILIX.
            </p>
            {error?.digest && (
              <p className="text-xs font-mono text-[#ABA49D] bg-[#0C0A09] py-1.5 px-3 rounded-xl inline-block mt-2">
                رمز المرجع: {error.digest}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="w-full py-3 px-4 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A09] font-bold text-sm rounded-xl transition cursor-pointer shadow-md"
            >
              إعادة المحاولة
            </button>
            <a
              href="/"
              className="w-full py-3 px-4 bg-[#252322] border border-[#5A5759]/50 hover:border-[#BC9368] text-sm font-semibold text-[#EAE3D9] rounded-xl transition"
            >
              العودة إلى الرئيسية
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
