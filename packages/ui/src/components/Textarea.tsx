import * as React from "react";
import { cn } from "../utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  maxLength?: number;
  showCount?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, maxLength, showCount = false, value, id, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const currentLength = typeof value === "string" ? value.length : 0;

    return (
      <div className="w-full space-y-1.5 text-start">
        {label && (
          <div className="flex items-center justify-between">
            <label htmlFor={textareaId} className="block text-xs font-medium text-[#D4D0CD]">
              {label}
            </label>
            {showCount && maxLength && (
              <span className="text-[10px] text-[#5A5759]">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          value={value}
          maxLength={maxLength}
          className={cn(
            "w-full px-3.5 py-2.5 bg-[#1B1B1B] text-[#FFFFFF] text-sm rounded-xl border border-[#5A5759]/60",
            "placeholder:text-[#77583B]/70 focus:outline-none focus:border-[#BC9368] focus:ring-1 focus:ring-[#BC9368]",
            "transition-colors duration-150 disabled:opacity-50 disabled:bg-[#151515] resize-y min-h-[90px]",
            error && "border-red-500/80 focus:border-red-500 focus:ring-red-500",
            className
          )}
          {...props}
        />
        {hint && !error && <p className="text-xs text-[#5A5759]">{hint}</p>}
        {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
