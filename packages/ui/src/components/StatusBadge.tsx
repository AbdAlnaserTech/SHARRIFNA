import * as React from "react";
import { Badge } from "./Badge";

export interface StatusBadgeProps {
  status: string;
  locale?: "ar" | "en";
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, locale = "ar", className }) => {
  const normalized = status.toUpperCase();

  const statusMap: Record<
    string,
    { labelAr: string; labelEn: string; variant: "gold" | "neutral" | "success" | "danger" | "warning" }
  > = {
    // Event Statuses
    PUBLISHED: { labelAr: "منشورة", labelEn: "Published", variant: "success" },
    DRAFT: { labelAr: "مسودة", labelEn: "Draft", variant: "neutral" },
    ARCHIVED: { labelAr: "مؤرشفة", labelEn: "Archived", variant: "warning" },
    CANCELLED: { labelAr: "ملغاة", labelEn: "Cancelled", variant: "danger" },

    // Guest / RSVP Statuses
    CONFIRMED: { labelAr: "مؤكد", labelEn: "Confirmed", variant: "success" },
    DECLINED: { labelAr: "معتذر", labelEn: "Declined", variant: "danger" },
    PENDING: { labelAr: "بانتظار الرد", labelEn: "Pending", variant: "warning" },

    // Ticket / Admission Statuses
    VALID: { labelAr: "صالحة", labelEn: "Valid", variant: "success" },
    VALID_CHECKED_IN: { labelAr: "تم الدخول", labelEn: "Checked In", variant: "success" },
    ALREADY_CHECKED_IN: { labelAr: "تم الدخول مسبقاً", labelEn: "Already Checked In", variant: "warning" },
    REVOKED: { labelAr: "ملغاة", labelEn: "Revoked", variant: "danger" },
    REFUNDED: { labelAr: "مستردة", labelEn: "Refunded", variant: "neutral" },
    EXPIRED: { labelAr: "منتهية", labelEn: "Expired", variant: "neutral" },

    // Order & Payment Statuses
    PAID: { labelAr: "مدفوع", labelEn: "Paid", variant: "success" },
    FAILED: { labelAr: "فشل الدفع", labelEn: "Failed", variant: "danger" },
    INITIATED: { labelAr: "قيد التنفيذ", labelEn: "Initiated", variant: "warning" },

    // User Roles
    OWNER: { labelAr: "المالك", labelEn: "Owner", variant: "gold" },
    ORGANIZER: { labelAr: "منظم", labelEn: "Organizer", variant: "gold" },
    ATTENDEE: { labelAr: "حاضر", labelEn: "Attendee", variant: "neutral" },
  };

  const matched = statusMap[normalized] ?? {
    labelAr: status,
    labelEn: status,
    variant: "neutral",
  };

  return (
    <Badge variant={matched.variant} className={className}>
      {locale === "ar" ? matched.labelAr : matched.labelEn}
    </Badge>
  );
};
StatusBadge.displayName = "StatusBadge";
