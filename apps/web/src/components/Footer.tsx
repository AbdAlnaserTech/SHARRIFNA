"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { BrandLogo } from "./brand/BrandLogo";
import { Shield, Sparkles, Award, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  const { locale } = useDirection();

  return (
    <footer className="mt-auto bg-[#0C0A0A] border-t border-[#5A5759]/30 pt-16 pb-12 text-[#D4D0CD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#252322]">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4 md:col-span-1">
            <BrandLogo variant="horizontal" width={180} height={46} />
            <p className="text-xs text-[#D4D0CD]/80 leading-relaxed font-normal">
              {locale === "ar"
                ? "المنصة السحابية الرائدة في المملكة لإدارة المناسبات الفاخرة وتصميم الدعوات الذكية بالذكاء الاصطناعي."
                : "The Kingdom's premier AI-native EventTech platform for luxury event orchestration and bespoke digital invitations."}
            </p>
            <div className="flex items-center gap-2 pt-2 text-[11px] text-[#BC9368]">
              <Award className="w-4 h-4" />
              <span>{locale === "ar" ? "معايير ضيافة وفخامة سعودية أصيلة" : "Authentic Saudi Hospitality Standards"}</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "المنصة" : "Platform"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/#features" className="hover:text-[#BC9368] transition-colors">
                  {locale === "ar" ? "المميزات الذكية" : "AI Features"}
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-[#BC9368] transition-colors">
                  {locale === "ar" ? "معرض التصاميم الفاخرة" : "Template Gallery"}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#BC9368] transition-colors">
                  {locale === "ar" ? "الباقات والأسعار" : "Pricing Plans"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#BC9368] transition-colors">
                  {locale === "ar" ? "لوحة تحكم المنظم" : "Organizer Dashboard"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Event Solutions */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "حلول المناسبات" : "Solutions"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
                  {locale === "ar" ? "حفلات الزفاف والمناسبات الخاصة" : "Luxury Weddings & Galas"}
                </span>
              </li>
              <li>
                <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
                  {locale === "ar" ? "المؤتمرات والمنتديات الحكومية" : "Government & Corporate Summits"}
                </span>
              </li>
              <li>
                <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
                  {locale === "ar" ? "المعارض والفعاليات العامة" : "Exhibitions & Public Events"}
                </span>
              </li>
              <li>
                <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
                  {locale === "ar" ? "بوابات الدخول السريع (QR)" : "Fast Gate Check-in"}
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Security */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "الأمان والامتثال" : "Security & Trust"}
            </h4>
            <p className="text-xs text-[#D4D0CD]/80 leading-relaxed">
              {locale === "ar"
                ? "تشفير كامل لكافة بيانات الضيوف، وبوابات دفع معتمدة من البنك المركزي السعودي (ساما)."
                : "Secure digital QR pass entry with server-side validation and SAMA compliant payment processing."}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-[#D5B490]">
              <Shield className="w-4 h-4 text-[#BC9368]" />
              <span>{locale === "ar" ? "حماية بنكية للبيانات والمدفوعات" : "Enterprise Data Protection"}</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#D4D0CD]/60 gap-4">
          <p>© 2026 {locale === "ar" ? "شَرِّفنا (SHARRIFNA). جميع الحقوق محفوظة." : "SHARRIFNA. All rights reserved."}</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
              {locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
            </span>
            <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
              {locale === "ar" ? "شروط الخدمة" : "Terms of Service"}
            </span>
            <span className="hover:text-[#BC9368] transition-colors cursor-pointer">
              {locale === "ar" ? "اتفاقية الاستخدام" : "Security"}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
