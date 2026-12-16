import * as React from "react";
import { cn } from "../utils";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: "info" | "success" | "warning" | "danger";
  title?: React.ReactNode;
  icon?: React.ReactNode;
  onDismiss?: () => void;
}

export const Alert: React.FC<AlertProps> = ({
  variant = "info",
  title,
  icon,
  onDismiss,
  children,
  className,
  ...props
}) => {
  const variantStyles = {
    info: "bg-[#1B1B1B] border-[#BC9368]/40 text-[#D4D0CD]",
    success: "bg-emerald-950/20 border-emerald-500/30 text-emerald-300",
    warning: "bg-amber-950/20 border-amber-500/30 text-amber-300",
    danger: "bg-rose-950/20 border-rose-500/30 text-rose-300",
  };

  const defaultIcons = {
    info: (
      <svg className="w-4 h-4 text-[#BC9368] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    success: (
      <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
      </svg>
    ),
    warning: (
      <svg className="w-4 h-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    danger: (
      <svg className="w-4 h-4 text-rose-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return (
    <div
      role="alert"
      className={cn(
        "p-4 rounded-xl border text-xs text-start flex items-start gap-3 transition-all",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {icon ?? defaultIcons[variant]}
      <div className="flex-1 space-y-0.5">
        {title && <h5 className="font-semibold text-white">{title}</h5>}
        <div className="text-[11px] leading-relaxed opacity-90">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[#D4D0CD] hover:text-white p-1 rounded-md transition-colors"
          aria-label="إغلاق التنبيه / Dismiss"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};
Alert.displayName = "Alert";
