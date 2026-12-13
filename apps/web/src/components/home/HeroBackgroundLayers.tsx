"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useDirection } from "@/providers/DirectionProvider";
import { usePrefersReducedMotion } from "@/components/motion/CinematicMotionEngine";

interface HeroBackgroundLayersProps {
  children?: React.ReactNode;
}

interface GoldenMote {
  id: string;
  top: string;
  left: string;
  sizePx: number;
  delaySec: string;
  durationSec: string;
}

const HERO_GOLDEN_MOTES: readonly GoldenMote[] = [
  { id: "m1", top: "22%", left: "18%", sizePx: 4, delaySec: "0s", durationSec: "7.2s" },
  { id: "m2", top: "34%", left: "31%", sizePx: 3, delaySec: "1.4s", durationSec: "8.4s" },
  { id: "m3", top: "16%", left: "49%", sizePx: 5, delaySec: "0.7s", durationSec: "6.8s" },
  { id: "m4", top: "46%", left: "26%", sizePx: 3, delaySec: "2.2s", durationSec: "7.8s" },
  { id: "m5", top: "29%", left: "62%", sizePx: 4, delaySec: "1.1s", durationSec: "8.1s" },
  { id: "m6", top: "58%", left: "41%", sizePx: 3, delaySec: "2.9s", durationSec: "6.9s" },
  { id: "m7", top: "40%", left: "74%", sizePx: 4, delaySec: "0.4s", durationSec: "7.5s" },
  { id: "m8", top: "66%", left: "15%", sizePx: 3, delaySec: "1.9s", durationSec: "8.6s" },
  { id: "m9", top: "24%", left: "82%", sizePx: 3, delaySec: "2.6s", durationSec: "7.1s" },
  { id: "m10", top: "54%", left: "56%", sizePx: 4, delaySec: "0.9s", durationSec: "8.9s" },
];

export const HeroBackgroundLayers: React.FC<HeroBackgroundLayersProps> = () => {
  const { direction } = useDirection();
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const targetOffset = useRef({ x: 0, y: 0 });
  const currentOffset = useRef({ x: 0, y: 0 });
  const isVisible = useRef(true);

  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === "undefined") return;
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
  const bgImageSrc = "/images/homepage/hero_ballroom_rtl_v4.jpg";

  return (
    <div
      ref={containerRef}
      data-testid="hero-background-layers"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#0C0A09]"
      aria-hidden="true"
    >
      {/* 1. Ultra-Luxury Grand Ballroom V4 Background Layer (RTL upright, LTR mirrored) */}
      <div
        className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out will-change-transform pointer-events-none overflow-hidden venue-fade-in"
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
            className="object-cover object-top md:object-center brightness-[0.80] contrast-[1.02] saturate-[0.98]"
          />
        </div>

        {/* Calm Evening Veil (~12%) + Chandelier Glare Softening preserving ivory & champagne gold */}
        <div className="absolute inset-0 bg-[#0C0A09]/12" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_38%_32%_at_50%_18%,_rgba(12,10,9,0.34)_0%,_rgba(12,10,9,0.14)_56%,_transparent_100%)]" />

        {/* Whisper-Soft Champagne Ambient Kiss Along Lower Ballroom Arches (Zero Highlight Clipping) */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-[radial-gradient(circle_at_32%_56%,_rgba(213,180,144,0.08)_0%,_transparent_48%)]"
              : "bg-[radial-gradient(circle_at_68%_56%,_rgba(213,180,144,0.08)_0%,_transparent_48%)]"
          }`}
        />

        {/* Deterministic Drifting Ambient Golden Light Motes */}
        <div className="absolute inset-0 pointer-events-none opacity-70" data-testid="hero-golden-motes">
          {HERO_GOLDEN_MOTES.map((mote) => (
            <span
              key={mote.id}
              className={`absolute rounded-full bg-[#F5E1BE] shadow-[0_0_8px_rgba(242,217,179,0.55)] ${
                reducedMotion ? "opacity-35" : "ambient-mote-float"
              }`}
              style={{
                top: mote.top,
                left: mote.left,
                width: `${mote.sizePx}px`,
                height: `${mote.sizePx}px`,
                animationDelay: mote.delaySec,
                animationDuration: mote.durationSec,
              }}
            />
          ))}
        </div>

        {/* Gradual Charcoal-Black Directional Scrim behind Headlines & Subtitle (keeps tables, flowers & arches open) */}
        <div className="absolute inset-0 bg-[#0C0A09]/35 md:bg-transparent" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-[linear-gradient(270deg,_rgba(12,10,9,0.96)_0%,_rgba(12,10,9,0.88)_26%,_rgba(12,10,9,0.68)_44%,_rgba(12,10,9,0.32)_60%,_rgba(12,10,9,0)_78%)]"
              : "bg-[linear-gradient(90deg,_rgba(12,10,9,0.96)_0%,_rgba(12,10,9,0.88)_26%,_rgba(12,10,9,0.68)_44%,_rgba(12,10,9,0.32)_60%,_rgba(12,10,9,0)_78%)]"
          }`}
        />

        {/* Subtle Top Header Shade softening top edge cleanly */}
        <div className="absolute top-0 inset-x-0 h-20 sm:h-28 bg-gradient-to-b from-[#0C0A09]/78 via-[#0C0A09]/34 to-transparent" />

        {/* Bottom Shade seamlessly transitioning into Warm Ivory Category Strip */}
        <div className="absolute bottom-0 inset-x-0 h-20 sm:h-28 bg-gradient-to-t from-[#0C0A09]/95 via-[#0C0A09]/55 to-transparent" />
      </div>
    </div>
  );
};
