import * as React from "react";
import { cn } from "../utils";

export interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required = false,
  optional = false,
  hint,
  error,
  className,
  children,
}) => {
  return (
    <div className={cn("space-y-1.5 text-start w-full", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={htmlFor} className="block text-xs font-semibold text-[#D4D0CD]">
            {label}
            {required && <span className="text-[#BC9368] ms-1">*</span>}
          </label>
          {optional && <span className="text-[10px] text-[#ABA49D]">اختياري / Optional</span>}
        </div>
      )}
      {children}
      {hint && !error && <p className="text-[11px] text-[#ABA49D]">{hint}</p>}
      {error && <p className="text-[11px] text-red-400 font-medium">{error}</p>}
    </div>
  );
};
FormField.displayName = "FormField";

export const FormError: React.FC<{ message?: string; className?: string }> = ({ message, className }) => {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={cn(
        "p-3 rounded-xl bg-red-950/30 border border-red-500/30 text-red-300 text-xs flex items-center gap-2",
        className
      )}
    >
      <svg className="w-4 h-4 shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{message}</span>
    </div>
  );
};
FormError.displayName = "FormError";
