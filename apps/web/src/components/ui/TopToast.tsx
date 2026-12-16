"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface TopToastProps {
  message: string | null;
  type?: "success" | "error" | "info";
  onDismiss: () => void;
  durationMs?: number;
}

/**
 * Unified top-center notification pill across organizer dashboard and workspace routes.
 */
export function TopToast({
  message,
  type = "info",
  onDismiss,
  durationMs = 4200,
}: TopToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(t);
  }, [message, durationMs, onDismiss]);

  if (!message) return null;

  const toneClass =
    type === "success"
      ? "bg-emerald-950/95 border-emerald-500/55 text-emerald-100"
      : type === "error"
      ? "bg-rose-950/95 border-rose-500/55 text-rose-100"
      : "bg-[#1C1814]/95 border-[#BC9368]/60 text-[#F5EFEA]";

  return (
    <div
      data-testid="organizer-top-toast"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-4 py-2.5 rounded-2xl border shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-md flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-fadeIn ${toneClass}`}
    >
      {type === "success" ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      ) : type === "error" ? (
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-[#BC9368] shrink-0" />
      )}
      <span className="truncate sm:whitespace-nowrap">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Close"
        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/10 transition shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
