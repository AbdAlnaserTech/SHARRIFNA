import * as React from "react";
import { cn } from "../utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;

    return (
      <div className="flex items-start gap-3 text-start">
        <div className="flex items-center h-5">
          <input
            id={checkboxId}
            ref={ref}
            type="checkbox"
            className={cn(
              "w-4 h-4 rounded bg-[#1B1B1B] border border-[#5A5759]/60 text-[#BC9368]",
              "focus:ring-2 focus:ring-[#BC9368] focus:ring-offset-1 focus:ring-offset-[#1B1B1B]",
              "accent-[#BC9368] cursor-pointer transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-red-500",
              className
            )}
            {...props}
          />
        </div>
        {(label || description) && (
          <div className="text-xs">
            {label && (
              <label htmlFor={checkboxId} className="font-medium text-[#FFFFFF] cursor-pointer select-none">
                {label}
              </label>
            )}
            {description && <p className="text-[#D4D0CD]/80 mt-0.5">{description}</p>}
            {error && <p className="text-red-400 font-medium mt-1">{error}</p>}
          </div>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";
