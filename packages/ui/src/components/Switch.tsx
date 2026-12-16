import * as React from "react";
import { cn } from "../utils";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
  id,
}) => {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;

  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <div className={cn("flex items-center justify-between gap-4 text-start", className)}>
      {(label || description) && (
        <div className="text-xs">
          {label && (
            <label
              htmlFor={switchId}
              onClick={handleToggle}
              className={cn("font-medium text-[#FFFFFF] cursor-pointer select-none", disabled && "cursor-not-allowed opacity-50")}
            >
              {label}
            </label>
          )}
          {description && <p className="text-[#D4D0CD]/80 mt-0.5">{description}</p>}
        </div>
      )}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={handleToggle}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#BC9368] focus:ring-offset-2 focus:ring-offset-[#1B1B1B]",
          checked ? "bg-[#BC9368]" : "bg-[#5A5759]/40",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow-lg ring-0 transition duration-200 ease-in-out",
            checked ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
};
Switch.displayName = "Switch";
