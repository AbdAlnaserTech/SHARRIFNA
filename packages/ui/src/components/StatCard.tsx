import * as React from "react";
import { cn } from "../utils";

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    positive?: boolean;
  };
  variant?: "default" | "gold" | "success" | "danger";
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  trend,
  variant = "default",
  className,
}) => {
  const variantStyles = {
    default: "border-[#5A5759]/40 bg-[#252322]",
    gold: "border-[#BC9368]/50 bg-gradient-to-br from-[#252322] to-[#2F2C2B]",
    success: "border-emerald-500/30 bg-[#252322]",
    danger: "border-rose-500/30 bg-[#252322]",
  };

  return (
    <div
      className={cn(
        "p-5 rounded-2xl border text-start flex flex-col justify-between transition-all shadow-sm",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-[#D4D0CD] font-medium">{label}</span>
        {icon && (
          <div className="w-9 h-9 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368]">
            {icon}
          </div>
        )}
      </div>

      <div>
        <div className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] tracking-tight">{value}</div>

        {(subtitle || trend) && (
          <div className="flex items-center gap-2 mt-1.5 text-xs">
            {trend && (
              <span className={cn("font-semibold", trend.positive ? "text-emerald-400" : "text-rose-400")}>
                {trend.value}
              </span>
            )}
            {subtitle && <span className="text-[#5A5759]">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
StatCard.displayName = "StatCard";
