"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { logger } from "@sharrifna/shared";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Client Error Boundary caught error", {
      name: error.name,
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-6" dir="rtl">
      <div className="max-w-md w-full bg-[#252322] border border-[#5A5759]/50 rounded-2xl p-8 text-center shadow-xl space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-950/50 border border-rose-800 flex items-center justify-center text-rose-400 text-2xl font-bold">
          !
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#FFFFFF]">حدث خطأ غير متوقع</h1>
          <p className="text-sm text-[#D4D0CD]">
            واجه النظام مشكلة أثناء معالجة طلبك. تم تسجيل تفاصيل الخطأ لمهندسي النظام.
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-[#D4D0CD]/60 bg-[#1B1B1B] py-1 px-2 rounded mt-2">
              رمز المرجع: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full py-3 px-4 bg-[#BC9368] text-black font-semibold text-sm rounded-xl hover:bg-[#D5B490] transition shadow-md"
          >
            إعادة المحاولة
          </button>
          <Link
            href="/"
            className="w-full py-3 px-4 bg-[#1B1B1B] border border-[#5A5759] text-sm text-[#FFFFFF] rounded-xl hover:border-[#BC9368] transition"
          >
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
