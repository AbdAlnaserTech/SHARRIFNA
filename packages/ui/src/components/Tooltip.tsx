import * as React from "react";
import { cn } from "../utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: "top" | "bottom" | "start" | "end";
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, position = "top", className }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  const positionStyles = {
    top: "bottom-full mb-2 start-1/2 -translate-x-1/2",
    bottom: "top-full mt-2 start-1/2 -translate-x-1/2",
    start: "end-full me-2 top-1/2 -translate-y-1/2",
    end: "start-full ms-2 top-1/2 -translate-y-1/2",
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={cn(
            "absolute z-50 px-2.5 py-1 text-[11px] font-medium text-white bg-[#0C0A0A] border border-[#BC9368]/40 rounded-lg shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in-50",
            positionStyles[position],
            className
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
};
Tooltip.displayName = "Tooltip";
