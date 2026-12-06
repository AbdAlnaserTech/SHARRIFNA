"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDirection } from "@/providers/DirectionProvider";

export type RevealAnimation = "fade-up" | "slide-right" | "slide-left" | "scale-up" | "fade";

export interface ScrollRevealSectionProps {
  children: React.ReactNode;
  animation?: RevealAnimation;
  delayMs?: number;
  durationMs?: number;
  threshold?: number;
  bidirectional?: boolean;
  accentGlow?: boolean;
  accentColor?: string;
  className?: string;
  id?: string;
}

/**
 * Bidirectional viewport-aware choreography wrapper that smoothly animates
 * sections both when scrolling down and when scrolling back up, with a subtle
 * gold-hairline accent glow and strict SSR-safe deterministic initial state.
 */
export function ScrollRevealSection({
  children,
  animation = "fade-up",
  delayMs = 0,
  durationMs = 700,
  threshold = 0.15,
  bidirectional = true,
  accentGlow = true,
  accentColor = "#BC9368",
  className = "",
  id,
}: ScrollRevealSectionProps) {
  const { direction } = useDirection();
  const [isVisible, setIsVisible] = useState(false);
  const [enterFrom, setEnterFrom] = useState<"bottom" | "top">("bottom");
  const [hairlinePulse, setHairlinePulse] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const scrollDirRef = useRef<"down" | "up">("down");
  const glowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotionPref = (matches: boolean) => {
      setReducedMotion(matches);
      if (matches) {
        setIsVisible(true);
        setHairlinePulse(false);
      }
    };

    applyMotionPref(mediaQuery.matches);
    const onMotionChange = (event: MediaQueryListEvent) => applyMotionPref(event.matches);
    mediaQuery.addEventListener?.("change", onMotionChange);

    if (mediaQuery.matches) {
      return () => {
        mediaQuery.removeEventListener?.("change", onMotionChange);
      };
    }

    lastScrollYRef.current = window.scrollY;
    const onWindowScroll = () => {
      const nextY = window.scrollY;
      if (nextY > lastScrollYRef.current) {
        scrollDirRef.current = "down";
      } else if (nextY < lastScrollYRef.current) {
        scrollDirRef.current = "up";
      }
      lastScrollYRef.current = nextY;
    };
    window.addEventListener("scroll", onWindowScroll, { passive: true });

    const element = elementRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return () => {
        window.removeEventListener("scroll", onWindowScroll);
        mediaQuery.removeEventListener?.("change", onMotionChange);
      };
    }

    const revealThreshold = Math.min(threshold, 0.08);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const rect = entry.boundingClientRect;
          const rootBounds = entry.rootBounds;
          const rootTop = rootBounds ? rootBounds.top : 0;
          const rootBottom = rootBounds ? rootBounds.bottom : window.innerHeight;

          const hasMeaningfulIntersection =
            entry.isIntersecting &&
            (entry.intersectionRatio >= revealThreshold || entry.intersectionRect.height >= 24);

          if (hasMeaningfulIntersection) {
            setIsVisible(true);
            if (accentGlow) {
              setHairlinePulse(true);
              if (glowTimerRef.current) clearTimeout(glowTimerRef.current);
              glowTimerRef.current = setTimeout(() => {
                setHairlinePulse(false);
              }, Math.max(950, durationMs + 320));
            }
            if (!bidirectional) {
              observer.unobserve(entry.target);
            }
          } else if (!entry.isIntersecting && bidirectional && rect.height > 0) {
            if (rect.bottom <= rootTop + 16) {
              setEnterFrom("top");
              setIsVisible(false);
              setHairlinePulse(false);
            } else if (rect.top >= rootBottom - 16) {
              setEnterFrom("bottom");
              setIsVisible(false);
              setHairlinePulse(false);
            } else if (scrollDirRef.current === "up") {
              setEnterFrom("bottom");
              setIsVisible(false);
              setHairlinePulse(false);
            }
          }
        });
      },
      {
        threshold: [0, revealThreshold, threshold],
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onWindowScroll);
      mediaQuery.removeEventListener?.("change", onMotionChange);
      if (glowTimerRef.current) clearTimeout(glowTimerRef.current);
    };
  }, [threshold, bidirectional, accentGlow, durationMs]);

  if (reducedMotion) {
    return (
      <div
        id={id}
        ref={elementRef}
        data-reveal-state="visible"
        data-scroll-direction="static"
        className={`relative w-full ${className}`}
      >
        {children}
      </div>
    );
  }

  const isRtl = direction === "rtl";
  const verticalOffset = enterFrom === "top" ? "-translate-y-6" : "translate-y-6";
  const softVerticalOffset = enterFrom === "top" ? "-translate-y-3" : "translate-y-3";

  const getHiddenClasses = () => {
    switch (animation) {
      case "fade-up":
        return `opacity-0 ${verticalOffset}`;
      case "slide-right":
        return isRtl
          ? `opacity-0 translate-x-4 sm:translate-x-6 ${softVerticalOffset}`
          : `opacity-0 -translate-x-4 sm:-translate-x-6 ${softVerticalOffset}`;
      case "slide-left":
        return isRtl
          ? `opacity-0 -translate-x-4 sm:-translate-x-6 ${softVerticalOffset}`
          : `opacity-0 translate-x-4 sm:translate-x-6 ${softVerticalOffset}`;
      case "scale-up":
        return `opacity-0 scale-[0.96] ${enterFrom === "top" ? "-translate-y-4" : "translate-y-4"}`;
      case "fade":
      default:
        return `opacity-0 ${enterFrom === "top" ? "-translate-y-2" : "translate-y-2"}`;
    }
  };

  const getVisibleClasses = () => {
    switch (animation) {
      case "scale-up":
        return "opacity-100 scale-100 translate-x-0 translate-y-0";
      default:
        return "opacity-100 translate-x-0 translate-y-0";
    }
  };

  return (
    <div
      id={id}
      ref={elementRef}
      data-reveal-state={isVisible ? "visible" : "hidden"}
      data-scroll-direction={enterFrom === "top" ? "up" : "down"}
      className={`relative w-full transition-all transform-gpu will-change-transform ${
        isVisible ? getVisibleClasses() : getHiddenClasses()
      } ${className}`}
      style={{
        transitionDuration: `${isVisible ? durationMs : Math.min(durationMs, 450)}ms`,
        transitionDelay: `${isVisible ? delayMs : 0}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {accentGlow && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-8 top-0 z-20 h-px rounded-full transition-all duration-700 ease-out ${
            hairlinePulse
              ? "opacity-90 scale-x-100"
              : isVisible
              ? "opacity-25 scale-x-75"
              : "opacity-0 scale-x-50"
          }`}
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${accentColor}CC 50%, transparent 100%)`,
            boxShadow: hairlinePulse ? `0 0 12px ${accentColor}77` : "none",
          }}
        />
      )}
      {children}
    </div>
  );
}
