"use client";

import React, { useState } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { AlertTriangle, X, ShieldAlert } from "lucide-react";

export function StagingBanner() {
  const { locale } = useDirection();
  const [dismissed, setDismissed] = useState(false);

  // Check if staging environment is active
  const isStaging =
    process.env.NEXT_PUBLIC_ENVIRONMENT === "staging" ||
    process.env.APP_ENV === "staging";

  if (!isStaging || dismissed) {
    return null;
  }

  return (
    <div
      role="banner"
      aria-label="Staging Environment Indicator"
      className="bg-[#252322] border-b border-[#BC9368]/40 text-[#FFFFFF] px-4 py-2 text-xs flex items-center justify-between z-50 sticky top-0 shadow-md"
    >
      <div className="flex items-center gap-2 max-w-6xl mx-auto flex-1 justify-center">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#BC9368]/20 text-[#D5B490] font-bold uppercase tracking-wider text-[10px] border border-[#BC9368]/30">
          <ShieldAlert className="w-3.5 h-3.5 text-[#BC9368]" />
          STAGING
        </span>
        <span className="text-[#D4D0CD] font-medium">
          {locale === "ar"
            ? "بيئة المعاينة والمطابقة الفنية (STAGING) — البيانات تجريبية وغير حقيقية — لا تقم بإدخال معلومات مالية أو شخصية حقيقية."
            : "Technical Staging & Verification Environment — Data is simulated for testing. Do not enter real financial or private data."}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="text-[#5A5759] hover:text-[#FFFFFF] transition-colors p-1 rounded-md"
        aria-label="Dismiss banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
