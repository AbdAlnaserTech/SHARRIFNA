"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useDirection } from "@/providers/DirectionProvider";

interface HeroBackgroundLayersProps {
  children?: React.ReactNode;
}

export const HeroBackgroundLayers: React.FC<HeroBackgroundLayersProps> = () => {
  const { direction } = useDirection();
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const targetOffset = useRef({ x: 0, y: 0 });
  const currentOffset = useRef({ x: 0, y: 0 });
  const isVisible = useRef(true);

  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    // IntersectionObserver to pause RAF and offscreen animations when hero is out of view
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isVisible.current = entry.isIntersecting;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId: number;

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return; // Desktop only
      const { innerWidth, innerHeight } = window;
      const normX = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      const normY = (e.clientY - innerHeight / 2) / (innerHeight / 2);
      targetOffset.current = {
        x: Math.max(-1, Math.min(1, normX)),
        y: Math.max(-1, Math.min(1, normY)),
      };
    };

    // Smooth RAF animation loop with linear interpolation (lerp factor 0.06)
    const animate = () => {
      if (isVisible.current && window.innerWidth >= 1024) {
        const dx = targetOffset.current.x - currentOffset.current.x;
        const dy = targetOffset.current.y - currentOffset.current.y;
        if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
          currentOffset.current.x += dx * 0.06;
          currentOffset.current.y += dy * 0.06;
          setMouseOffset({
            x: currentOffset.current.x,
            y: currentOffset.current.y,
          });
        }
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Parallax transform calculations (very subtle, elegant: 5px for bg, -10px for bokeh, 3.5px for candles)
  const bgTransform = reducedMotion
    ? "none"
    : `translate3d(${mouseOffset.x * 5}px, ${mouseOffset.y * 3.5}px, 0) scale(1.03)`;
  const bokehTransform = reducedMotion
    ? "none"
    : `translate3d(${mouseOffset.x * -10}px, ${mouseOffset.y * -7}px, 0)`;
  const candleTransform = reducedMotion
    ? "none"
    : `translate3d(${mouseOffset.x * 3.5}px, ${mouseOffset.y * 2.5}px, 0)`;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#0C0A0A]"
      aria-hidden="true"
    >
      {/* ========================================================
          1. CINEMATIC LUXURY VENUE PHOTOGRAPHY (Entrance Step 1: Venue Fade-in)
          Desktop: Full-bleed canvas with silky horizontal gradient:
                   solid #0C0A0A on the left, radiant venue on the right.
          Mobile:  Upper showcase (h-[50%]) focusing directly on the glowing
                   candlelit table, white florals, and illuminated arches,
                   dissolving gracefully into deep #0C0A0A for the content below.
          ======================================================== */}
      <div
        className="absolute top-0 inset-x-0 h-[50%] md:h-full md:inset-0 w-full transition-transform duration-700 ease-out will-change-transform pointer-events-none overflow-hidden venue-fade-in"
        style={{ transform: bgTransform }}
      >
        <Image
          src="/hero/luxury_venue_bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          quality={95}
          className={`object-cover object-[88%_72%] ${direction === "rtl" ? "md:object-left" : "md:object-right"}`}
        />

        {/* Desktop Atmospheric Smoothing Gradient (Strict 50/50 visual split: Dark Content Half | Luxury Event Half) */}
        <div
          className="hidden md:block absolute inset-0 pointer-events-none"
          style={{
            background:
              direction === "rtl"
                ? "linear-gradient(to left, #0C0A0A 0%, #0C0A0A 46%, rgba(12, 10, 10, 0.75) 49%, rgba(12, 10, 10, 0.2) 52%, transparent 55%)"
                : "linear-gradient(to right, #0C0A0A 0%, #0C0A0A 46%, rgba(12, 10, 10, 0.75) 49%, rgba(12, 10, 10, 0.2) 52%, transparent 55%)",
          }}
        />

        {/* Mobile Soft Dissolve (Reveals radiant candles at top, fades seamlessly into #0C0A0A) */}
        <div className="block md:hidden absolute inset-0 bg-gradient-to-b from-[#0C0A0A]/35 via-transparent via-[35%] to-[#0C0A0A] pointer-events-none" />

        {/* Desktop Top Navbar Shadow & Bottom Floor Blending Gradients */}
        <div className="hidden md:block absolute top-0 inset-x-0 h-28 sm:h-32 bg-gradient-to-b from-[#0C0A0A]/95 via-[#0C0A0A]/40 to-transparent pointer-events-none" />
        <div className="hidden md:block absolute bottom-0 inset-x-0 h-32 sm:h-40 bg-gradient-to-t from-[#0C0A0A] via-[#0C0A0A]/70 to-transparent pointer-events-none" />
      </div>

      {/* 2. Pure #0C0A0A Left Atmosphere & Warm Lighting Washes (Entrance Step 2: Lighting Fade-in) */}
      <div className="lighting-fade-in">
        <div className="absolute top-1/4 start-1/4 w-72 h-72 sm:w-[450px] sm:h-[450px] max-w-full rounded-full bg-[radial-gradient(circle,rgba(213,180,144,0.12)_0%,rgba(188,147,104,0.04)_45%,transparent_70%)] blur-2xl pointer-events-none" />
        <div className="absolute bottom-1/3 start-1/6 w-60 h-60 sm:w-[350px] sm:h-[350px] max-w-full rounded-full bg-[radial-gradient(circle,rgba(188,147,104,0.1)_0%,transparent_65%)] blur-xl pointer-events-none" />
      </div>

      {/* 2b. Animmaster Ambient Warm Torchlight Following Cursor (Desktop Only) */}
      {!reducedMotion && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700 hidden md:block"
          style={{
            background: `radial-gradient(550px circle at ${((mouseOffset.x + 1) / 2) * 100}% ${((mouseOffset.y + 1) / 2) * 100}%, rgba(213, 180, 144, 0.07) 0%, rgba(188, 147, 104, 0.02) 45%, transparent 75%)`,
          }}
        />
      )}

      {/* 3. Independent Interactive Candle Flame Glow Overlays (5 Desynchronized Flickers) */}
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out pointer-events-none"
        style={{ transform: candleTransform }}
      >
        {/* Desktop Candles: Foreground Right Banquet Table */}
        <div className="hidden md:block absolute bottom-[24%] end-[8%] w-10 h-10 rounded-full bg-[radial-gradient(circle,rgba(255,238,204,0.95)_0%,rgba(213,180,144,0.6)_40%,transparent_75%)] candle-glow-1 blur-[1px]" />
        <div className="hidden md:block absolute bottom-[28%] end-[4%] w-8 h-8 rounded-full bg-[radial-gradient(circle,rgba(255,235,190,0.9)_0%,rgba(188,147,104,0.55)_45%,transparent_75%)] candle-glow-2 blur-[1px]" />
        <div className="hidden md:block absolute bottom-[34%] end-[10%] w-6 h-6 rounded-full bg-[radial-gradient(circle,rgba(255,242,215,0.9)_0%,rgba(213,180,144,0.5)_40%,transparent_70%)] candle-glow-3" />

        {/* Desktop Candles: Midground Banquet Tables */}
        <div className="hidden md:block absolute bottom-[42%] end-[28%] w-6 h-6 rounded-full bg-[radial-gradient(circle,rgba(255,230,180,0.85)_0%,rgba(188,147,104,0.45)_50%,transparent_75%)] candle-glow-4" />
        <div className="hidden md:block absolute bottom-[44%] end-[32%] w-5 h-5 rounded-full bg-[radial-gradient(circle,rgba(255,235,195,0.85)_0%,rgba(188,147,104,0.4)_50%,transparent_75%)] candle-glow-5" />
        <div className="hidden md:block absolute bottom-[43%] end-[35%] w-4 h-4 rounded-full bg-[radial-gradient(circle,rgba(255,225,170,0.8)_0%,rgba(188,147,104,0.35)_50%,transparent_70%)] candle-glow-2" />

        {/* Mobile Candles: Visible in the upper candlelit ballroom zone (top 16-28%) */}
        <div className="block md:hidden absolute top-[20%] end-[12%] w-7 h-7 rounded-full bg-[radial-gradient(circle,rgba(255,238,204,0.95)_0%,rgba(213,180,144,0.6)_40%,transparent_75%)] candle-glow-1 blur-[1px]" />
        <div className="block md:hidden absolute top-[24%] end-[5%] w-6 h-6 rounded-full bg-[radial-gradient(circle,rgba(255,235,190,0.9)_0%,rgba(188,147,104,0.55)_45%,transparent_75%)] candle-glow-3 blur-[1px]" />
        <div className="block md:hidden absolute top-[18%] end-[26%] w-5 h-5 rounded-full bg-[radial-gradient(circle,rgba(255,242,215,0.85)_0%,rgba(213,180,144,0.5)_40%,transparent_70%)] candle-glow-5" />
      </div>

      {/* 5. Soft Golden Bokeh Particles Breathing in Atmospheric Depth */}
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out pointer-events-none"
        style={{ transform: bokehTransform }}
      >
        <div className="absolute top-[28%] end-[38%] w-16 h-16 rounded-full bg-[radial-gradient(circle,rgba(213,180,144,0.35)_0%,rgba(188,147,104,0.1)_50%,transparent_75%)] blur-[4px] bokeh-pulse-1" />
        <div className="absolute top-[38%] end-[22%] w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(228,211,196,0.3)_0%,rgba(188,147,104,0.08)_50%,transparent_75%)] blur-[6px] bokeh-pulse-2" />
        <div className="absolute top-[52%] end-[16%] w-12 h-12 rounded-full bg-[radial-gradient(circle,rgba(213,180,144,0.4)_0%,transparent_70%)] blur-[3px] bokeh-pulse-3" />
        <div className="absolute top-[20%] end-[12%] w-20 h-20 rounded-full bg-[radial-gradient(circle,rgba(188,147,104,0.25)_0%,transparent_75%)] blur-[5px] bokeh-pulse-1" />
        <div className="absolute top-[60%] end-[42%] w-10 h-10 rounded-full bg-[radial-gradient(circle,rgba(213,180,144,0.3)_0%,transparent_70%)] blur-[2px] bokeh-pulse-2" />
      </div>

      {/* 6. Single Flowing Thin Gold Decorative Curve (Draws Once on Entrance) */}
      <div className="absolute bottom-6 left-0 w-full sm:w-2/3 max-w-full h-36 pointer-events-none opacity-80 overflow-hidden">
        <svg
          viewBox="0 0 1000 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-hidden"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="goldCurveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#BC9368" stopOpacity="0" />
              <stop offset="25%" stopColor="#BC9368" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#D5B490" stopOpacity="0.85" />
              <stop offset="85%" stopColor="#E4D3C4" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#BC9368" stopOpacity="0" />
            </linearGradient>
            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Single Flowing Gold Sweep */}
          <path
            d="M 0,110 C 200,140 380,80 620,115 C 800,140 920,95 1000,120"
            stroke="url(#goldCurveGrad1)"
            strokeWidth="1.5"
            fill="none"
            filter="url(#goldGlow)"
            className="gold-line-anim"
          />
        </svg>
      </div>
    </div>
  );
};
