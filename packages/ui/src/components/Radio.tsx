import * as React from "react";
import { cn } from "../utils";

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  label?: string;
  error?: string;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  value,
  defaultValue,
  onChange,
  options,
  label,
  error,
  className,
}) => {
  const [internalValue, setInternalValue] = React.useState<string>(value ?? defaultValue ?? "");

  const currentValue = value !== undefined ? value : internalValue;

  const handleChange = (newVal: string) => {
    if (value === undefined) {
      setInternalValue(newVal);
    }
    onChange?.(newVal);
  };

  return (
    <div className={cn("space-y-2 text-start", className)}>
      {label && <label className="block text-xs font-medium text-[#D4D0CD]">{label}</label>}
      <div className="space-y-2">
        {options.map((opt) => {
          const optId = `${name}-${opt.value}`;
          const isChecked = currentValue === opt.value;

          return (
            <label
              key={opt.value}
              htmlFor={optId}
              className={cn(
                "flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                isChecked
                  ? "bg-[#252322] border-[#BC9368] shadow-[0_2px_12px_rgba(188,147,104,0.15)]"
                  : "bg-[#1B1B1B]/70 border-[#5A5759]/40 hover:border-[#5A5759]",
                opt.disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-center h-5">
                <input
                  id={optId}
                  name={name}
                  type="radio"
                  value={opt.value}
                  checked={isChecked}
                  disabled={opt.disabled}
                  onChange={() => handleChange(opt.value)}
                  className="w-4 h-4 text-[#BC9368] bg-[#1B1B1B] border-[#5A5759] focus:ring-[#BC9368] accent-[#BC9368]"
                />
              </div>
              <div className="text-xs">
                <span className="font-semibold text-[#FFFFFF] block">{opt.label}</span>
                {opt.description && <span className="text-[#D4D0CD]/80 block mt-0.5">{opt.description}</span>}
              </div>
            </label>
          );
        })}
      </div>
      {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
};
RadioGroup.displayName = "RadioGroup";
