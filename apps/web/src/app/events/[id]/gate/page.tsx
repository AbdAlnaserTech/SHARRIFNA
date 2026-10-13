"use client";

import React, { use } from "react";
import Link from "next/link";
import { GateScanner } from "@/components/GateScanner";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

export default function StandaloneGatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] p-4 sm:p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Mobile-optimized Header */}
        <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-4">
          <Link
            href={`/events/${id}`}
            className="flex items-center gap-2 text-xs text-[#BC9368] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowIcon className="w-4 h-4" />
            <span>{locale === "ar" ? "العودة للوحة التحكم" : "Back to Workspace"}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#BC9368]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#D4D0CD]">
              {locale === "ar" ? "محطة التحضير الميدانية" : "Field Gate Terminal"}
            </span>
          </div>
        </div>

        {/* Embedded High-Velocity Scanner */}
        <GateScanner eventId={id} />
      </div>
    </div>
  );
}
