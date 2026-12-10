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
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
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
      if (window.innerWidth < 1024) return;
      const { innerWidth, innerHeight } = window;
      const normX = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      const normY = (e.clientY - innerHeight / 2) / (innerHeight / 2);
      targetOffset.current = {
        x: Math.max(-1, Math.min(1, normX)),
        y: Math.max(-1, Math.min(1, normY)),
      };
    };

    const animate = () => {
      if (isVisible.current && window.innerWidth >= 1024) {
        const dx = targetOffset.current.x - currentOffset.current.x;
        const dy = targetOffset.current.y - currentOffset.current.y;
        if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
          currentOffset.current.x += dx * 0.05;
          currentOffset.current.y += dy * 0.05;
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

  const bgTransform = reducedMotion
    ? "none"
    : `translate3d(${mouseOffset.x * 4}px, ${mouseOffset.y * 3}px, 0) scale(1.02)`;

  const isRtl = direction === "rtl";
  const bgImageSrc = "/images/homepage/hero_ballroom_rtl_v3.jpg";

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#0C0A09]"
      aria-hidden="true"
    >
      {/* 1. Ultra-Luxury Grand Ballroom Background Layer */}
      <div
        className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out will-change-transform pointer-events-none overflow-hidden"
        style={{ transform: bgTransform }}
      >
        <div className={`relative w-full h-full ${isRtl ? "" : "scale-x-[-1]"}`}>
          <Image
            src={bgImageSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={95}
            className="object-cover object-top md:object-center"
          />
        </div>

        {/* Ambient Top Radial Golden Glow for Chandeliers & Arches */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(201,167,126,0.24)_0%,_rgba(188,147,104,0.08)_40%,_transparent_70%)]" />

        {/* Subtle Warm Chandelier Glow Accentuating Glowing Arches */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-[radial-gradient(circle_at_22%_38%,_rgba(213,180,144,0.16)_0%,_transparent_52%)]"
              : "bg-[radial-gradient(circle_at_78%_38%,_rgba(213,180,144,0.16)_0%,_transparent_52%)]"
          }`}
        />

        {/* Directional and Mobile Contrast Vignette */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-gradient-to-l from-[#0C0A09]/92 via-[#0C0A09]/68 to-[#0C0A09]/15 sm:via-[#0C0A09]/50 sm:to-transparent"
              : "bg-gradient-to-r from-[#0C0A09]/92 via-[#0C0A09]/68 to-[#0C0A09]/15 sm:via-[#0C0A09]/50 sm:to-transparent"
          }`}
        />

        {/* Top Header Shade */}
        <div className="absolute top-0 inset-x-0 h-24 sm:h-32 bg-gradient-to-b from-[#0C0A09]/90 to-transparent" />

        {/* Bottom Shade seamlessly transitioning into Dark Luxury Showcase */}
        <div className="absolute bottom-0 inset-x-0 h-24 sm:h-32 bg-gradient-to-t from-[#0C0A09] via-[#0C0A09]/70 to-transparent" />
      </div>
    </div>
  );
};
