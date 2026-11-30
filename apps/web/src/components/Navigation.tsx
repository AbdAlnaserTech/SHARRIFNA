"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Globe, Menu, X, ArrowLeft, ArrowRight, User, LogOut, LayoutDashboard, Sparkles, ShieldAlert } from "lucide-react";
import { BrandLogo } from "./brand/BrandLogo";

export const Navigation: React.FC = () => {
  const { locale, toggleLocale, direction } = useDirection();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<any>(null);
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/v1/auth/me");
        if (res.ok) {
          const json = await res.json();
          setAuthUser(json.data?.user || null);
        } else {
          setAuthUser(null);
        }
      } catch {
        setAuthUser(null);
      }
    }
    checkAuth();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    } finally {
      setAuthUser(null);
      router.push("/login");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [mobileMenuOpen]);

  // Aligned with the approved website_preview.jpg navigation structure:
  // Home | Services | Our Work | Contact + Pricing
  const navLinks = [
    { href: "/", labelAr: "الرئيسية", labelEn: "Home" },
    { href: "/product", labelAr: "الخدمات والأنظمة", labelEn: "Services" },
    { href: "/templates", labelAr: "أعمالنا وتصاميمنا", labelEn: "Our Work" },
    { href: "/pricing", labelAr: "الباقات", labelEn: "Pricing" },
    { href: "/contact", labelAr: "تواصل معنا", labelEn: "Contact" },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
          : "bg-[#FFFFFF]/85 backdrop-blur-sm border-b border-[#EBDBC8]/40"
      }`}
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20">
          {/* 1. Official Approved INVAILIX Brand Logo */}
          <div className="flex items-center">
            <BrandLogo variant="horizontal" asLink priority />
          </div>

          {/* 2. Desktop Navigation Links (with elegant active bottom underline matching preview) */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 text-sm xl:text-base font-medium transition-colors ${
                    isActive
                      ? "text-[#065F46] font-bold"
                      : "text-[#4B5563] hover:text-[#065F46]"
                  }`}
                >
                  <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#065F46] rounded-full shadow-[0_0_8px_rgba(6,95,70,0.4)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right Header Actions (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Language Switcher */}
            <button
              onClick={toggleLocale}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F4E8DB] border border-[#EBDBC8] text-xs font-semibold text-[#111827] transition-all cursor-pointer shadow-sm"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-[#C9A77E]" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>

            {authUser ? (
              <div className="flex items-center gap-2">
                {(authUser.platformRole === "SUPER_ADMIN" || authUser.platformRole === "ADMIN") && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-xs font-bold text-emerald-800 transition-all"
                    title={locale === "ar" ? "لوحة الإدارة المركزية" : "Admin Console"}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="hidden sm:inline">{locale === "ar" ? "الإدارة" : "Admin"}</span>
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F4E8DB] border border-[#EBDBC8] text-xs font-bold text-[#111827] hover:text-[#065F46] transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#065F46]" />
                  <span>{locale === "ar" ? "لوحة التحكم" : "Dashboard"}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-full bg-[#FAF8F5] hover:bg-red-50 border border-red-200 text-[#4B5563] hover:text-red-600 transition-all cursor-pointer"
                  title={locale === "ar" ? "تسجيل الخروج" : "Logout"}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#4B5563] hover:text-[#065F46] transition-colors"
                >
                  {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Link>

                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full bg-[#065F46] hover:bg-[#064E3B] text-[#FFFFFF] text-xs sm:text-sm font-bold shadow-[0_2px_10px_rgba(6,95,70,0.2)] hover:shadow-[0_4px_16px_rgba(6,95,70,0.3)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {locale === "ar" ? "ابدأ الآن" : "Get Started"}
                </Link>
              </div>
            )}

            {/* Tablet Menu Trigger (Visible on screens < lg) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full bg-[#FAF8F5] border border-[#EBDBC8] text-[#111827] hover:text-[#065F46] transition-all cursor-pointer ms-1"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* 4. Mobile Menu & Language Buttons (< sm) */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              onClick={toggleLocale}
              type="button"
              className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#EBDBC8] text-[#111827] hover:text-[#065F46] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-4 h-4 text-[#C9A77E]" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#EBDBC8] text-[#111827] hover:text-[#065F46] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#065F46]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Luxury Navigation Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 sm:top-18 bottom-0 bg-[#FAF8F5]/98 backdrop-blur-2xl border-t border-[#EBDBC8] px-5 sm:px-8 py-6 flex flex-col justify-between overflow-y-auto z-50">
          <div className="space-y-4">
            {/* Header Monogram Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-bold mb-1">
              <Sparkles className="w-3 h-3 text-[#065F46]" />
              <span>{locale === "ar" ? "إنفايليكس • تجارب تصنع الهيبة" : "INVAILIX • Prestige Experiences"}</span>
            </div>

            {/* Nav links */}
            <div className="space-y-1.5 pt-1">
              {navLinks.map((link) => {
                const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3 px-4 rounded-xl text-base sm:text-lg font-semibold transition-all ${
                      isActive
                        ? "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-sm font-bold"
                        : "text-[#111827] hover:text-[#065F46] hover:bg-[#F4E8DB]"
                    }`}
                  >
                    <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                    <ArrowIcon className={`w-4 h-4 ${isActive ? "text-[#065F46]" : "text-[#9CA3AF]"}`} />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="pt-6 border-t border-[#E5E7EB] space-y-3">
            {/* Bilingual Switcher inside Drawer */}
            <button
              onClick={() => {
                toggleLocale();
                setMobileMenuOpen(false);
              }}
              type="button"
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#EBDBC8] flex items-center justify-between text-xs font-medium text-[#111827] hover:bg-[#F4E8DB] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#C9A77E]" />
                <span>{locale === "ar" ? "لغة المنصة (Language)" : "Platform Language"}</span>
              </div>
              <span className="text-[#065F46] font-bold">
                {locale === "ar" ? "English" : "العربية"}
              </span>
            </button>

            {authUser ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-center block text-base shadow-md cursor-pointer"
                >
                  {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-red-200 text-red-600 font-semibold text-center block text-xs cursor-pointer"
                >
                  {locale === "ar" ? "تسجيل الخروج" : "Logout"}
                </button>
              </>
            ) : (
              <div className="space-y-2.5">
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-center block text-base shadow-[0_4px_14px_rgba(6,95,70,0.25)] transition-all cursor-pointer"
                >
                  {locale === "ar" ? "خطط لمناسبتك الآن" : "Plan Your Event"}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 rounded-xl bg-white border border-[#EBDBC8] text-[#111827] hover:text-[#065F46] font-semibold text-center block text-sm transition-all cursor-pointer"
                >
                  {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
