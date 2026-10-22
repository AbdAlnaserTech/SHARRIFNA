import * as React from "react";
import { cn } from "../utils";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  isLoading?: boolean;
  "aria-label": string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = "ghost", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer shrink-0";

    const variantStyles = {
      primary:
        "bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] hover:shadow-[0_4px_15px_rgba(188,147,104,0.3)] focus:ring-[#BC9368]",
      secondary:
        "bg-[#252322] text-[#FFFFFF] border border-[#5A5759]/40 hover:bg-[#2F2C2B] hover:border-[#BC9368]/40 focus:ring-[#BC9368]",
      outline:
        "border border-[#BC9368]/50 text-[#D5B490] bg-transparent hover:bg-[#BC9368]/10 hover:border-[#BC9368] focus:ring-[#BC9368]",
      ghost:
        "bg-transparent text-[#D4D0CD] hover:bg-[#252322] hover:text-[#FFFFFF] focus:ring-[#BC9368]",
      danger:
        "bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 focus:ring-red-500",
    };

    const sizeStyles = {
      xs: "w-7 h-7 text-xs rounded-lg",
      sm: "w-9 h-9 text-sm rounded-lg",
      md: "w-11 h-11 text-base rounded-xl",
      lg: "w-13 h-13 text-lg rounded-2xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          children
        )}
      </button>
    );
  }
);
IconButton.displayName = "IconButton";
