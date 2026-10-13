import * as React from "react";
import { cn } from "../utils";

export interface StateViewProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<StateViewProps> = ({ title, description, icon, action, className, ...props }) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-[#252322]/60 border border-dashed border-[#5A5759]/60",
        className
      )}
      {...props}
    >
      {icon && <div className="mb-4 text-[#BC9368]">{icon}</div>}
      <h3 className="text-lg font-semibold text-[#FFFFFF]">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-[#D4D0CD]">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export const ErrorState: React.FC<StateViewProps> = ({ title, description, icon, action, className, ...props }) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-rose-950/20 border border-rose-500/30",
        className
      )}
      {...props}
    >
      {icon && <div className="mb-3 text-rose-400">{icon}</div>}
      <h3 className="text-base font-semibold text-rose-300">{title}</h3>
      {description && <p className="mt-1 text-sm text-[#D4D0CD]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => {
  return <div className={cn("animate-pulse rounded-xl bg-[#2F2C2B]/80", className)} {...props} />;
};
