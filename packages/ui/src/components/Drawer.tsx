import * as React from "react";
import { cn } from "../utils";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  placement?: "start" | "end" | "bottom";
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  placement = "end",
  className,
}) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const placementStyles = {
    start: "inset-y-0 start-0 max-w-md w-full h-full",
    end: "inset-y-0 end-0 max-w-md w-full h-full",
    bottom: "inset-x-0 bottom-0 max-h-[85vh] w-full rounded-t-3xl",
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0C0A0A]/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Content */}
      <div
        className={cn(
          "fixed bg-[#1B1B1B] border-t sm:border-s border-[#BC9368]/30 shadow-2xl flex flex-col z-10 text-white text-start",
          placementStyles[placement],
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#5A5759]/30">
          <h3 className="text-base font-bold text-[#FFFFFF] font-arabic">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق / Close"
            className="text-[#D4D0CD] hover:text-[#FFFFFF] p-1.5 rounded-lg hover:bg-[#252322] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 text-sm text-[#D4D0CD]">{children}</div>

        {/* Footer */}
        {footer && <div className="p-4 border-t border-[#5A5759]/30 bg-[#0C0A0A]/50">{footer}</div>}
      </div>
    </div>
  );
};
Drawer.displayName = "Drawer";
