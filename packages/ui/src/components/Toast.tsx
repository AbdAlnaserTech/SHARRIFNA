import * as React from "react";
import { Info } from "lucide-react";
import { cn } from "../utils";

export interface ToastMessage {
  id: string;
  type?: "success" | "error" | "info";
  title?: string;
  message: string;
  durationMs?: number;
}

interface ToastContextType {
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = React.useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastMessage = { ...toast, id };
      setToasts((prev) => [...prev, newToast]);

      const duration = toast.durationMs ?? 4000;
      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Toast Render Container */}
      <div
        aria-live="polite"
        className="fixed bottom-4 end-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto p-4 rounded-xl shadow-2xl border text-xs text-start flex items-start gap-3 transition-all animate-in slide-in-from-bottom-5",
              t.type === "success" && "bg-[#252322] border-emerald-500/50 text-white",
              t.type === "error" && "bg-[#252322] border-rose-500/50 text-white",
              (!t.type || t.type === "info") && "bg-[#252322] border-[#BC9368]/60 text-white"
            )}
          >
            <div className="shrink-0 mt-0.5">
              {t.type === "success" && <span className="text-emerald-400">✓</span>}
              {t.type === "error" && <span className="text-rose-400">✕</span>}
              {(!t.type || t.type === "info") && <Info className="w-4 h-4 text-[#BC9368]" />}
            </div>
            <div className="flex-1">
              {t.title && <h6 className="font-bold text-white mb-0.5">{t.title}</h6>}
              <p className="text-[#D4D0CD] leading-snug">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-[#ABA49D] hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    // Graceful fallback if provider is missing
    return {
      showToast: (toast: Omit<ToastMessage, "id">) => {
        console.log(`[Toast ${toast.type || "info"}]: ${toast.message}`);
      },
      removeToast: () => {},
      toasts: [],
    };
  }
  return context;
};
