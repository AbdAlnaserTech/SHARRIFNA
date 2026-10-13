import * as React from "react";
import { cn } from "../utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "gold" | "neutral" | "success" | "danger" | "warning";
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = "neutral", children, ...props }) => {
  const variantStyles = {
    gold: "bg-[#BC9368]/20 text-[#D5B490] border border-[#BC9368]/40",
    neutral: "bg-[#1B1B1B] text-[#D4D0CD] border border-[#5A5759]/50",
    success: "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30",
    danger: "bg-rose-950/60 text-rose-300 border border-rose-500/30",
    warning: "bg-amber-950/60 text-amber-300 border border-amber-500/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
