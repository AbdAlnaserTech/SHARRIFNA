"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Globe, LogIn, Menu, X, PlusCircle, LayoutDashboard } from "lucide-react";
import { Button } from "@sharrifna/ui";
import { BrandLogo } from "./brand/BrandLogo";

export const Navigation: React.FC = () => {
  const { locale, toggleLocale } = useDirection();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-[#0C0A0A]/95 backdrop-blur-md border-b border-[#BC9368]/20 shadow-[0_4px_30px_rgba(0,0,0,0.8)] py-2.5"
          : "bg-[#0C0A0A]/80 backdrop-blur-sm border-b border-[#5A5759]/25 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Authoritative Brand Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <BrandLogo variant="horizontal" width={160} height={42} />
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#D4D0CD]">
          <Link
            href="/#features"
            className="hover:text-[#BC9368] transition-colors relative py-1 after:absolute after:bottom-0 after:start-0 after:w-0 after:h-[2px] after:bg-[#BC9368] hover:after:w-full after:transition-all"
          >
            {locale === "ar" ? "المميزات" : "Features"}
          </Link>
          <Link
            href="/templates"
            className="hover:text-[#BC9368] transition-colors relative py-1 after:absolute after:bottom-0 after:start-0 after:w-0 after:h-[2px] after:bg-[#BC9368] hover:after:w-full after:transition-all"
          >
            {locale === "ar" ? "معرض التصاميم" : "Templates"}
          </Link>
          <Link
            href="/pricing"
            className="hover:text-[#BC9368] transition-colors relative py-1 after:absolute after:bottom-0 after:start-0 after:w-0 after:h-[2px] after:bg-[#BC9368] hover:after:w-full after:transition-all"
          >
            {locale === "ar" ? "الباقات والأسعار" : "Pricing"}
          </Link>
          <Link
            href="/dashboard"
            className="hover:text-[#BC9368] transition-colors relative py-1 after:absolute after:bottom-0 after:start-0 after:w-0 after:h-[2px] after:bg-[#BC9368] hover:after:w-full after:transition-all flex items-center gap-1.5"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#BC9368]" />
            {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
          </Link>
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* RTL / LTR Language Switcher */}
          <button
            onClick={toggleLocale}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B]/60 text-xs text-[#D4D0CD] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
            aria-label="Toggle Language Direction"
          >
            <Globe className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="font-medium">{locale === "ar" ? "English" : "العربية"}</span>
          </button>

          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-xs text-[#D4D0CD] hover:text-[#FFFFFF]">
              <LogIn className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
              {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
            </Button>
          </Link>

          <Link href="/events/new">
            <Button
              size="sm"
              className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-semibold text-xs px-4 py-2 rounded-xl shadow-[0_2px_12px_rgba(188,147,104,0.3)] hover:shadow-[0_4px_20px_rgba(188,147,104,0.5)] transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5 me-1.5 text-[#0C0A0A]" />
              {locale === "ar" ? "ابدأ التصميم الآن" : "Create Event"}
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleLocale}
            className="p-2 rounded-lg border border-[#5A5759]/40 text-[#BC9368]"
            aria-label="Toggle Language"
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-[#5A5759]/40 text-[#FFFFFF]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#BC9368]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0C0A0A] border-b border-[#BC9368]/20 px-4 py-6 space-y-4 animate-in fade-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3 text-base font-medium text-[#D4D0CD]">
            <Link
              href="/#features"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-[#BC9368] transition-colors py-2 border-b border-[#252322]"
            >
              {locale === "ar" ? "المميزات" : "Features"}
            </Link>
            <Link
              href="/templates"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-[#BC9368] transition-colors py-2 border-b border-[#252322]"
            >
              {locale === "ar" ? "معرض التصاميم" : "Templates"}
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-[#BC9368] transition-colors py-2 border-b border-[#252322]"
            >
              {locale === "ar" ? "الباقات والأسعار" : "Pricing"}
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-[#BC9368] transition-colors py-2 border-b border-[#252322]"
            >
              {locale === "ar" ? "لوحة التحكم" : "Dashboard"}
            </Link>
          </nav>

          <div className="flex flex-col gap-3 pt-2">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full justify-center">
                <LogIn className="w-4 h-4 me-2 text-[#BC9368]" />
                {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
              </Button>
            </Link>
            <Link href="/events/new" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full justify-center bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold">
                <PlusCircle className="w-4 h-4 me-2" />
                {locale === "ar" ? "ابدأ التصميم الآن" : "Create Event"}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
