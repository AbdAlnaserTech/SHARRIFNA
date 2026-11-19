"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Globe, Menu, X, ArrowLeft, ArrowRight, User, LogOut, LayoutDashboard } from "lucide-react";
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
      setScrolled(window.scrollY > 20);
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
          ? "bg-[#0C0A09]/95 backdrop-blur-md border-b border-[#2A2725] shadow-[0_4px_30px_rgba(0,0,0,0.7)]"
          : "bg-[#0C0A09]/75 backdrop-blur-sm border-b border-[#252322]/40"
      }`}
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 sm:h-22">
          {/* 1. Official Approved INVAILIX Brand Logo */}
          <div className="flex items-center">
            <BrandLogo variant="horizontal" asLink priority />
          </div>

          {/* 2. Desktop Navigation Links (with elegant active bottom underline matching preview) */}
          <nav className="hidden lg:flex items-center gap-8 xl:gap-10">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 text-sm sm:text-base font-medium transition-colors ${
                    isActive
                      ? "text-[#FFFFFF] font-semibold"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                  }`}
                >
                  <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#C9A77E] rounded-full shadow-[0_0_8px_rgba(201,167,126,0.8)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right Header Actions: Auth, Language Toggle & CTA */}
          <div className="hidden lg:flex items-center gap-3.5">
            {/* Language Switcher */}
            <button
              onClick={toggleLocale}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B1917]/80 hover:bg-[#252322] border border-[#3E3A37] text-xs font-semibold text-[#D4D0CD] hover:text-[#FFFFFF] transition-all"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-[#C9A77E]" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>

            {authUser ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B1917] hover:bg-[#252322] border border-[#C9A77E]/40 text-xs font-bold text-[#FFFFFF] hover:text-[#C9A77E] transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#C9A77E]" />
                  <span>{locale === "ar" ? "لوحة التحكم" : "Dashboard"}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full bg-[#1B1917] hover:bg-red-950/40 border border-[#3E3A37] text-[#D4D0CD] hover:text-red-400 transition-all"
                  title={locale === "ar" ? "تسجيل الخروج" : "Logout"}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors"
                >
                  {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Link>

                <Link
                  href="/signup"
                  className="px-5 py-2.5 rounded-full bg-[#EAE3D9] hover:bg-white text-[#1B1917] text-xs sm:text-sm font-bold shadow-[0_2px_15px_rgba(234,227,217,0.25)] hover:shadow-[0_4px_25px_rgba(234,227,217,0.4)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {locale === "ar" ? "ابدأ الآن" : "Get Started"}
                </Link>
              </div>
            )}
          </div>

          {/* 4. Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={toggleLocale}
              type="button"
              className="min-w-11 min-h-11 flex items-center justify-center rounded-lg bg-[#1B1917] border border-[#3E3A37] text-xs text-[#D4D0CD]" aria-label={locale === "ar" ? "تغيير اللغة" : "Change language"}
            >
              <Globe className="w-4 h-4 text-[#C9A77E]" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-w-11 min-h-11 flex items-center justify-center rounded-lg bg-[#1B1917] border border-[#3E3A37] text-[#D4D0CD]" aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-20 h-[calc(100dvh-5rem)] bg-[#0C0A09] backdrop-blur-xl border-t border-[#252322] px-5 sm:px-8 py-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-3 px-4 rounded-xl text-lg font-semibold transition-all ${
                    isActive
                      ? "bg-[#1B1917] text-[#C9A77E] border border-[#C9A77E]/30"
                      : "text-[#D4D0CD] hover:bg-[#1B1917]/50"
                  }`}
                >
                  {locale === "ar" ? link.labelAr : link.labelEn}
                </Link>
              );
            })}
          </div>

          <div className="pt-6 border-t border-[#252322] space-y-3">
            {authUser ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-[#C9A77E] text-[#1B1917] font-bold text-center block text-base"
                >
                  {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-3 rounded-xl bg-[#1B1917] border border-red-500/30 text-red-400 font-semibold text-center block text-sm"
                >
                  {locale === "ar" ? "تسجيل الخروج" : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 rounded-xl bg-[#EAE3D9] text-[#1B1917] font-bold text-center block text-base"
                >
                  {locale === "ar" ? "خطط لمناسبتك الآن" : "Plan Your Event"}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#1B1917] border border-[#3E3A37] text-white font-semibold text-center block text-sm"
                >
                  {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
