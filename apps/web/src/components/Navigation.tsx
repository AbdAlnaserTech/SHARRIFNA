"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Globe, Menu, X, ArrowLeft, ArrowRight, User, LogOut, LayoutDashboard, Building2, ShieldAlert } from "lucide-react";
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
    if (!mobileMenuOpen) {
      document.body.style.overflow = "unset";
      return;
    }
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Aligned with the approved website_preview.jpg navigation structure:
  // Home | Services | Our Work | Contact + Pricing
  const navLinks = [
    { href: "/", labelAr: "الرئيسية", labelEn: "Home" },
    { href: "/occasions", labelAr: "المناسبات", labelEn: "Occasions" },
    { href: "/business-circle", labelAr: "دائرة الأعمال", labelEn: "Business Circle", isVip: true },
    { href: "/product", labelAr: "الخدمات", labelEn: "Services" },
    { href: "/templates", labelAr: "القوالب", labelEn: "Templates" },
    { href: "/pricing", labelAr: "الباقات", labelEn: "Pricing" },
    { href: "/contact", labelAr: "تواصل", labelEn: "Contact" },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0C0A09]/95 backdrop-blur-md border-b border-[#2A2725] shadow-[0_4px_30px_rgba(0,0,0,0.7)]"
          : "bg-[#0C0A09]/80 backdrop-blur-sm border-b border-[#252322]/40"
      }`}
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16 sm:h-18 lg:h-20">
          {/* 1. Official Approved INVAILIX Brand Logo */}
          <div className="flex items-center shrink-0">
            <BrandLogo variant="horizontal" asLink priority />
          </div>

          {/* 2. Desktop Navigation Links (cleanly balanced at 1280px+ with zero overlap) */}
          <nav className="hidden xl:flex items-center gap-5 2xl:gap-7 shrink-0">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  data-testid={link.isVip ? "nav-business-circle-link" : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
                    isActive
                      ? "text-[#FFFFFF] font-semibold"
                      : link.isVip
                      ? "text-[#E4D3C4] hover:text-[#FFFFFF]"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                  }`}
                >
                  {link.isVip && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9A77E] shadow-[0_0_8px_rgba(201,167,126,0.9)] shrink-0" />
                  )}
                  <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#C9A77E] rounded-full shadow-[0_0_8px_rgba(201,167,126,0.8)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right Header Actions (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {/* Language Switcher */}
            <button
              onClick={toggleLocale}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B1917]/90 hover:bg-[#252322] border border-[#C9A77E]/40 text-xs font-semibold text-[#D4D0CD] hover:text-[#FFFFFF] transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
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
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/50 text-xs font-bold text-amber-300 transition-all"
                    title={locale === "ar" ? "لوحة الإدارة المركزية" : "Admin Console"}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">{locale === "ar" ? "الإدارة" : "Admin"}</span>
                  </Link>
                )}
                {(authUser.platformRole === "ANALYST" || authUser.platformRole === "ADMIN" || authUser.platformRole === "SUPER_ADMIN") && (
                  <Link
                    href="/analyst"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/45 text-xs font-bold text-emerald-300 transition-all"
                    title={locale === "ar" ? "لوحة المحلل والبيانات" : "Analyst BI Center"}
                  >
                    <span>{locale === "ar" ? "المحلل BI" : "Analyst"}</span>
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1917] hover:bg-[#252322] border border-[#C9A77E]/40 text-xs font-bold text-[#FFFFFF] hover:text-[#C9A77E] transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#C9A77E]" />
                  <span>{locale === "ar" ? "لوحة التحكم" : "Dashboard"}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-full bg-[#1B1917] hover:bg-red-950/40 border border-[#3E3A37] text-[#D4D0CD] hover:text-red-400 transition-all cursor-pointer"
                  title={locale === "ar" ? "تسجيل الخروج" : "Logout"}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0"
                >
                  {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Link>

                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full bg-[#EAE3D9] hover:bg-white text-[#1B1917] text-xs sm:text-sm font-bold shadow-[0_2px_15px_rgba(234,227,217,0.25)] hover:shadow-[0_4px_25px_rgba(234,227,217,0.4)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
                >
                  {locale === "ar" ? "ابدأ الآن" : "Get Started"}
                </Link>
              </div>
            )}

            {/* Tablet Menu Trigger (Visible on screens < xl) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-full bg-[#1B1917]/90 border border-[#C9A77E]/40 text-[#D4D0CD] hover:text-white transition-all cursor-pointer ms-1 shrink-0"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* 4. Mobile Menu & Language Buttons (< sm) */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              onClick={toggleLocale}
              type="button"
              className="w-11 h-11 rounded-full bg-[#1B1917]/90 border border-[#C9A77E]/40 text-[#D4D0CD] hover:text-white flex items-center justify-center transition-all cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-4 h-4 text-[#C9A77E]" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-11 h-11 rounded-full bg-[#1B1917]/90 border border-[#C9A77E]/40 text-[#D4D0CD] hover:text-white flex items-center justify-center transition-all cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#C9A77E]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Luxury Navigation Drawer (< xl) */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="xl:hidden fixed inset-x-0 top-16 sm:top-18 bottom-0 bg-[#0C0A09]/95 backdrop-blur-2xl border-t border-[#C9A77E]/25 px-5 sm:px-8 py-6 flex flex-col justify-between overflow-y-auto z-50"
        >
          <div className="space-y-4">
            {/* Header Monogram Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1917] border border-[#C9A77E]/30 text-[#C9A77E] text-[11px] font-medium mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A77E]" />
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
                    data-testid={link.isVip ? "mobile-nav-business-circle-link" : undefined}
                    className={`flex items-center justify-between min-h-[44px] py-3 px-4 rounded-xl text-base sm:text-lg font-semibold transition-all ${
                      isActive
                        ? "bg-[#1B1917] text-[#C9A77E] border border-[#C9A77E]/40 shadow-sm"
                        : link.isVip
                        ? "bg-[#1B1917]/75 text-[#E4D3C4] border border-[#C9A77E]/25 hover:text-white hover:bg-[#1B1917]"
                        : "text-[#D4D0CD] hover:text-white hover:bg-[#1B1917]/60"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {link.isVip && <Building2 className="w-4 h-4 text-[#C9A77E]" />}
                      <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                    </span>
                    <ArrowIcon className={`w-4 h-4 ${isActive ? "text-[#C9A77E]" : "text-[#ABA49D]"}`} />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="pt-6 border-t border-[#252322] space-y-3">
            {/* Bilingual Switcher inside Drawer */}
            <button
              onClick={() => {
                toggleLocale();
                setMobileMenuOpen(false);
              }}
              type="button"
              className="w-full py-2.5 px-4 rounded-xl bg-[#1B1917] border border-[#3E3A37] flex items-center justify-between text-xs font-medium text-[#D4D0CD] hover:text-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#C9A77E]" />
                <span>{locale === "ar" ? "لغة المنصة (Language)" : "Platform Language"}</span>
              </div>
              <span className="text-[#C9A77E] font-bold">
                {locale === "ar" ? "English" : "العربية"}
              </span>
            </button>

            {authUser ? (
              <>
                {(authUser.platformRole === "SUPER_ADMIN" || authUser.platformRole === "ADMIN") && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-300 font-bold text-center block text-sm cursor-pointer"
                  >
                    {locale === "ar" ? "لوحة الإدارة المركزية (مفتوح كل شيء)" : "Super Admin Console"}
                  </Link>
                )}
                {(authUser.platformRole === "ANALYST" || authUser.platformRole === "ADMIN" || authUser.platformRole === "SUPER_ADMIN") && (
                  <Link
                    href="/analyst"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/45 text-emerald-300 font-bold text-center block text-sm cursor-pointer"
                  >
                    {locale === "ar" ? "بوابة المحلل والتقارير (Analyst)" : "Platform Analyst BI"}
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C9A77E] to-[#B38F66] text-[#0C0A09] font-bold text-center block text-base shadow-lg cursor-pointer"
                >
                  {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#1B1917] border border-red-500/30 text-red-400 font-semibold text-center block text-xs cursor-pointer"
                >
                  {locale === "ar" ? "تسجيل الخروج" : "Logout"}
                </button>
              </>
            ) : (
              <div className="space-y-2.5">
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-[#EAE3D9] hover:bg-white text-[#1B1917] font-bold text-center block text-base shadow-[0_4px_20px_rgba(234,227,217,0.3)] transition-all cursor-pointer"
                >
                  {locale === "ar" ? "خطط لمناسبتك الآن" : "Plan Your Event"}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#1B1917] border border-[#C9A77E]/40 text-white hover:text-[#C9A77E] font-semibold text-center block text-sm transition-all cursor-pointer"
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
