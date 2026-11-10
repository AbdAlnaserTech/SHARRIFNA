"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Globe, Search, Menu, X, ArrowLeft, ArrowRight, User, LogOut, LayoutDashboard } from "lucide-react";
import { BrandLogo } from "./brand/BrandLogo";

export const Navigation: React.FC = () => {
  const { locale, toggleLocale, direction } = useDirection();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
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

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/", labelAr: "الرئيسية", labelEn: "Home", isHome: true },
    { href: "/product", labelAr: "الأنظمة", labelEn: "Systems" },
    { href: "/sectors", labelAr: "القطاعات", labelEn: "Sectors" },
    { href: "/templates", labelAr: "التصاميم", labelEn: "Templates" },
    { href: "/pricing", labelAr: "الأسعار", labelEn: "Pricing" },
    { href: "/faq", labelAr: "الأسئلة الشائعة", labelEn: "FAQ" },
    { href: "/contact", labelAr: "تواصل معنا", labelEn: "Contact" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 nav-fade-down ${
          scrolled
            ? "bg-[#0C0A0A]/95 backdrop-blur-xl border-b border-[#BC9368]/20 shadow-[0_6px_30px_rgba(0,0,0,0.85)] py-2.5"
            : "bg-[#0C0A0A]/40 backdrop-blur-md border-b border-[#5A5759]/25 py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between" dir={direction}>
          {/* 1. Official Approved INVAILIX Brand Logo */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 group transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B779] rounded-lg p-1"
              aria-label="INVAILIX Home"
            >
              <BrandLogo variant="horizontal" height={38} />
            </Link>
          </div>

          {/* 2. Desktop Navigation Links (Skiper UI inspired animated gold indicator) */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#D4D0CD]">
            {navLinks.map((link) => {
              const isActive = link.isHome ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 font-arabic text-sm transition-all duration-300 group ${
                    isActive ? "text-[#FFFFFF] font-bold" : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                  }`}
                >
                  <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                  <span
                    className={`absolute bottom-[-4px] inset-x-0 h-[2px] rounded-full transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#BC9368] shadow-[0_0_10px_rgba(188,147,104,0.85)] scale-x-100"
                        : "bg-gradient-to-r from-[#BC9368]/70 to-[#D5B490]/70 scale-x-0 group-hover:scale-x-100 opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* 3. Right/Left Utility Controls (Language, Search, Login, Primary CTA) */}
          <div className="hidden md:flex items-center gap-3.5">
            {/* Language Selector: AR / EN with Globe */}
            <button
              type="button"
              onClick={toggleLocale}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B]/60 text-xs font-semibold text-[#D4D0CD] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </button>

            {/* Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="w-8 h-8 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B]/60 flex items-center justify-center text-[#D4D0CD] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5 text-[#BC9368]" />
            </button>

            {/* Subtle Divider */}
            <div className="h-4 w-[1px] bg-[#5A5759]/40 mx-0.5" />

            {/* Auth Dependent Controls */}
            {authUser ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252322] border border-[#BC9368]/40 text-xs font-semibold text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span>{locale === "ar" ? "لوحة التحكم" : "Dashboard"}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={locale === "ar" ? "تسجيل خروج" : "Sign Out"}
                  className="p-1.5 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B] text-[#D4D0CD] hover:text-red-400 hover:border-red-500/40 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-xs font-medium text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors px-2 py-1"
              >
                {locale === "ar" ? "تسجيل دخول" : "Sign In"}
              </Link>
            )}

            {/* Primary Header CTA Pill */}
            <Link href="/events/new">
              <button
                type="button"
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#BC9368] text-[#0C0A0A] font-bold text-xs shadow-[0_2px_15px_rgba(188,147,104,0.35)] hover:shadow-[0_4px_22px_rgba(213,180,144,0.6)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer flex items-center gap-2 group"
              >
                <span>{locale === "ar" ? "ابدأ الآن" : "Get Started"}</span>
                <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5 text-[#0C0A0A]" />
              </button>
            </Link>
          </div>

          {/* 4. Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl border border-[#5A5759]/40 bg-[#1B1B1B]/80 text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-[#BC9368]" />
            </button>
          </div>
        </div>
      </header>

      {/* 5. Mobile Navigation Panel (Full screen drawer with blur, accessible) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col bg-[#0C0A0A]/95 backdrop-blur-2xl p-6 animate-fadeIn"
        >
          {/* Mobile Header Bar */}
          <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-4 mb-8">
            <BrandLogo variant="horizontal" height={34} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="w-10 h-10 rounded-full border border-[#5A5759]/40 flex items-center justify-center text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
              aria-label="Close Menu"
            >
              <X className="w-5 h-5 text-[#D4D0CD]" />
            </button>
          </div>

          {/* Staggered Mobile Navigation Links */}
          <nav className="flex-1 flex flex-col space-y-4">
            {navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="text-xl font-bold text-[#FFFFFF] hover:text-[#D5B490] py-2 border-b border-[#5A5759]/20 font-arabic flex items-center justify-between transition-all duration-200"
              >
                <span>{locale === "ar" ? link.labelAr : link.labelEn}</span>
                <ArrowIcon className="w-4 h-4 text-[#BC9368]" />
              </Link>
            ))}
          </nav>

          {/* Mobile Bottom Actions */}
          <div className="space-y-4 pt-6 border-t border-[#5A5759]/30">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={toggleLocale}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#5A5759]/40 bg-[#1B1B1B] text-xs font-semibold text-[#D4D0CD]"
              >
                <Globe className="w-4 h-4 text-[#BC9368]" />
                <span>{locale === "ar" ? "English" : "العربية"}</span>
              </button>

              {authUser ? (
                <div className="flex items-center gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-semibold text-[#BC9368] hover:text-[#FFFFFF] bg-[#252322] px-3 py-1.5 rounded-lg border border-[#BC9368]/40"
                  >
                    {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                  >
                    {locale === "ar" ? "خروج" : "Sign Out"}
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-[#D5B490] hover:text-[#FFFFFF]"
                >
                  {locale === "ar" ? "تسجيل دخول" : "Sign In"}
                </Link>
              )}
            </div>

            <Link href="/events/new" onClick={() => setMobileMenuOpen(false)} className="block w-full">
              <button
                type="button"
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-sm shadow-[0_2px_15px_rgba(188,147,104,0.4)] flex items-center justify-center gap-2"
              >
                <span>{locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* 6. Quick Search Modal */}
      {searchModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-[#0C0A0A]/80 backdrop-blur-md animate-fadeIn"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#5A5759]/30 pb-3">
              <Search className="w-5 h-5 text-[#BC9368]" />
              <input
                type="text"
                autoFocus
                placeholder={locale === "ar" ? "ابحث في التصاميم، الباقات، أو المناسبات..." : "Search templates, plans, or events..."}
                className="flex-1 bg-transparent text-sm text-[#FFFFFF] placeholder-[#5A5759] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="text-xs text-[#D4D0CD] hover:text-[#FFFFFF]"
              >
                ESC
              </button>
            </div>
            <div className="py-4 text-xs text-[#D4D0CD]/70 text-start">
              {locale === "ar" ? "اقتراحات سريعة: دعوات زفاف، قوالب كبار الشخصيات، أسعار الشركات" : "Popular: Luxury Wedding, VIP Pass, B2B Plans"}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
