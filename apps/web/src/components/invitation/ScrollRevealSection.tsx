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
  className?: string;
  id?: string;
}

export function ScrollRevealSection({
  children,
  animation = "fade-up",
  delayMs = 0,
  durationMs = 700,
  threshold = 0.15,
  className = "",
  id,
}: ScrollRevealSectionProps) {
  const { direction } = useDirection();
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check system preference for reduced motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReducedMotion(true);
      setIsVisible(true);
      return;
    }

    const element = elementRef.current;
    if (!element) {
      setIsVisible(true);
      return;
    }

    // IntersectionObserver to detect when the guest scrolls the section into view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Once revealed, unobserve to keep visible
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold,
        rootMargin: "0px 0px -40px 0px", // triggers slightly before full bottom entry for natural flow
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold]);

  // If reduced motion is requested, render without transforms
  if (reducedMotion) {
    return (
      <div id={id} ref={elementRef} className={`w-full ${className}`}>
        {children}
      </div>
    );
  }

  // Calculate direction-aware transform classes
  const isRtl = direction === "rtl";

  const getHiddenClasses = () => {
    switch (animation) {
      case "fade-up":
        return "opacity-0 translate-y-8";
      case "slide-right":
        // In RTL, "slide-right" means entering from the right side (positive X)
        return isRtl ? "opacity-0 translate-x-10" : "opacity-0 -translate-x-10";
      case "slide-left":
        // In RTL, "slide-left" means entering from the left side (negative X)
        return isRtl ? "opacity-0 -translate-x-10" : "opacity-0 translate-x-10";
      case "scale-up":
        return "opacity-0 scale-95 translate-y-4";
      case "fade":
      default:
        return "opacity-0";
    }
  };

  const getVisibleClasses = () => {
    switch (animation) {
      case "scale-up":
        return "opacity-100 scale-100 translate-y-0";
      default:
        return "opacity-100 translate-x-0 translate-y-0";
    }
  };

  return (
    <div
      id={id}
      ref={elementRef}
      className={`w-full transition-all ease-out transform-gpu will-change-transform ${
        isVisible ? getVisibleClasses() : getHiddenClasses()
      } ${className}`}
      style={{
        transitionDuration: `${durationMs}ms`,
        transitionDelay: `${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}
