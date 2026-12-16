import * as React from "react";
import { cn } from "../utils";

export interface TabItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: "pill" | "underline" | "enclosed";
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, variant = "pill", className }) => {
  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-medium scrollbar-none",
        variant === "underline" && "border-b border-[#5A5759]/30",
        variant === "enclosed" && "p-1 bg-[#1B1B1B] rounded-xl border border-[#5A5759]/40",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        const variantStyles = {
          pill: cn(
            "px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2",
            isActive
              ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF] shadow-sm"
              : "text-[#D4D0CD] hover:bg-[#252322]/50 hover:text-white"
          ),
          underline: cn(
            "px-4 py-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-2 -mb-px",
            isActive
              ? "border-[#BC9368] text-[#BC9368] font-bold"
              : "border-transparent text-[#D4D0CD] hover:text-white hover:border-[#5A5759]"
          ),
          enclosed: cn(
            "px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-2",
            isActive ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-sm" : "text-[#D4D0CD] hover:text-white"
          ),
        };

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={cn(variantStyles[variant], tab.disabled && "opacity-40 cursor-not-allowed")}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="ms-1 px-1.5 py-0.5 text-[10px] rounded-full bg-[#1B1B1B]/80 text-[#D5B490]">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
Tabs.displayName = "Tabs";
