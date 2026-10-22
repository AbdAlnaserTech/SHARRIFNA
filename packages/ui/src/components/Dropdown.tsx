import * as React from "react";
import { cn } from "../utils";

export interface DropdownItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "start" | "end";
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({ trigger, items, align = "end", className }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-start" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      {isOpen && (
        <div
          role="menu"
          className={cn(
            "absolute z-50 mt-2 w-52 rounded-xl bg-[#252322] border border-[#BC9368]/40 p-1.5 shadow-2xl",
            "text-xs text-[#FFFFFF] focus:outline-none animate-in fade-in-50 zoom-in-95",
            align === "end" ? "end-0" : "start-0",
            className
          )}
        >
          {items.map((item) => (
            <button
              key={item.id}
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (!item.disabled) {
                  item.onClick?.();
                  setIsOpen(false);
                }
              }}
              className={cn(
                "flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-start transition-colors cursor-pointer",
                item.danger
                  ? "text-red-400 hover:bg-red-950/40 hover:text-red-300"
                  : "text-[#D4D0CD] hover:bg-[#1B1B1B] hover:text-[#FFFFFF]",
                item.disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              {item.icon && <span className="shrink-0 text-[#BC9368]">{item.icon}</span>}
              <span className="flex-1 font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
Dropdown.displayName = "Dropdown";
