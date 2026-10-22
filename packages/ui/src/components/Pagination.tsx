import * as React from "react";
import { cn } from "../utils";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  locale?: "ar" | "en";
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  locale = "ar",
  className,
}) => {
  if (totalPages <= 1) return null;

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={cn("flex items-center justify-between gap-4 py-3 text-xs text-[#D4D0CD]", className)}
    >
      <div className="flex items-center gap-1">
        <span>
          {locale === "ar"
            ? `صفحة ${currentPage} من ${totalPages}`
            : `Page ${currentPage} of ${totalPages}`}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="px-3 py-1.5 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B] text-[#FFFFFF] hover:border-[#BC9368] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {locale === "ar" ? "السابق" : "Previous"}
        </button>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="px-3 py-1.5 rounded-lg border border-[#5A5759]/40 bg-[#1B1B1B] text-[#FFFFFF] hover:border-[#BC9368] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {locale === "ar" ? "التالي" : "Next"}
        </button>
      </div>
    </nav>
  );
};
Pagination.displayName = "Pagination";
