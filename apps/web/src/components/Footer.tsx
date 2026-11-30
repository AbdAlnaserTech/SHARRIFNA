"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { BrandLogo } from "./brand/BrandLogo";
import { Shield, Sparkles, Award, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  const { locale } = useDirection();

  return (
    <footer className="mt-auto bg-[#064E3B] border-t border-[#04382A] pt-16 pb-12 text-[#ECFDF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#04382A]/80">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4 md:col-span-1">
            <BrandLogo variant="horizontal" theme="white" width={180} height={46} />
            <p className="text-xs text-[#ECFDF5]/80 leading-relaxed font-normal">
              {locale === "ar"
                ? "المنظومة السحابية الرائدة في المملكة لإدارة المناسبات الفاخرة، الدعوات التفاعلية ثلاثية الأبعاد، وتفويج الضيوف الذكي."
                : "The Kingdom's premier AI-native EventTech platform for luxury event orchestration and bespoke 3D digital invitations."}
            </p>
            <div className="flex items-center gap-2 pt-2 text-[11px] text-[#C9A77E]">
              <Award className="w-4 h-4 text-[#C9A77E]" />
              <span>{locale === "ar" ? "معايير ضيافة وفخامة سعودية أصيلة" : "Authentic Saudi Hospitality Standards"}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#04382A]/70 border border-[#065F46] text-[11px] text-[#A7F3D0] leading-relaxed">
              <span className="font-bold text-[#FDE68A] block mb-0.5">
                {locale === "ar" ? "هندسة وتطوير المنظومة:" : "Platform Engineering:"}
              </span>
              {locale === "ar"
                ? "تصميم وهندسة فريق إنفايليكس (INVAILIX) لتقنيات المناسبات الفاخرة."
                : "Engineered & crafted by the INVAILIX EventTech Studio Team."}
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "المنصة والأنظمة" : "Platform & Systems"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/product" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "الأنظمة الثمانية الأساسية" : "Eight Core Systems"}
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "استوديو وتصاميم الدعوات" : "Invitation Studio & Templates"}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "الباقات والأسعار المعتمدة" : "Pricing Plans (Per Event)"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "لوحة تحكم المنظم" : "Organizer Dashboard"}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "عن إنفايليكس" : "About INVAILIX"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Event Solutions */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "قطاعات الفعاليات" : "Event Sectors"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/sectors" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "كافة القطاعات السبعة" : "All Seven Sectors"}
                </Link>
              </li>
              <li>
                <Link href="/events/new?category=WEDDING" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "المناسبات الخاصة والأعراس" : "Private & Weddings"}
                </Link>
              </li>
              <li>
                <Link href="/events/new?category=CORPORATE" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "فعاليات الشركات والمؤسسات" : "Corporate & Townhalls"}
                </Link>
              </li>
              <li>
                <Link href="/events/new?category=CONFERENCE" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "المؤتمرات والمعارض الدولية" : "Conferences & Expos"}
                </Link>
              </li>
              <li>
                <Link href="/events/new?category=THEATRE" className="hover:text-[#FDE68A] transition-colors">
                  {locale === "ar" ? "المسرح والفنون الأدائية" : "Theatre & Performing Arts"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust, Support & Security */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#FFFFFF] tracking-wide">
              {locale === "ar" ? "الدعم والأمان المعتمد" : "Support & Trust"}
            </h4>
            <p className="text-xs text-[#ECFDF5]/80 leading-relaxed">
              {locale === "ar"
                ? "تشفير كامل لكافة بيانات الضيوف، وبوابات دفع معتمدة من البنك المركزي السعودي (ساما)."
                : "Secure digital QR pass entry with server-side validation and SAMA compliant payment processing."}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-[#FDE68A]">
              <Shield className="w-4 h-4 text-[#FDE68A]" />
              <span>{locale === "ar" ? "حماية بنكية للبيانات والمدفوعات" : "Enterprise Data Protection"}</span>
            </div>
            <div className="pt-2">
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs text-[#FDE68A] hover:underline font-bold">
                <span>{locale === "ar" ? "مركز الدعم والعمليات ←" : "Contact Operations Support →"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#ECFDF5]/70 gap-4">
          <p>© 2026 {locale === "ar" ? "إنفايليكس (INVAILIX). جميع الحقوق محفوظة." : "INVAILIX. All rights reserved."}</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#FDE68A] transition-colors">
              {locale === "ar" ? "سياسة الخصوصية (PDPL)" : "Privacy Policy"}
            </Link>
            <Link href="/terms" className="hover:text-[#FDE68A] transition-colors">
              {locale === "ar" ? "شروط الخدمة" : "Terms of Service"}
            </Link>
            <Link href="/refund-policy" className="hover:text-[#FDE68A] transition-colors">
              {locale === "ar" ? "سياسة الاسترجاع" : "Refund Policy"}
            </Link>
            <Link href="/faq" className="hover:text-[#FDE68A] transition-colors">
              {locale === "ar" ? "الأسئلة الشائعة" : "FAQ"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
