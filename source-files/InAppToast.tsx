import React, { useState, useEffect } from "react";
import { Sparkles, X, CheckCircle, AlertCircle } from "lucide-react";

interface ToastMsg {
  id: string;
  text: string;
  type: "success" | "error" | "info";
}

export default function InAppToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  useEffect(() => {
    const handleAddToast = (e: Event) => {
      const customEvent = e as CustomEvent;
      const details = customEvent.detail || {};
      const newToast: ToastMsg = {
        id: Date.now().toString(),
        text: details.text || "Đã cập nhật hệ thống thành công!",
        type: details.type || "success"
      };

      setToasts((prev) => [...prev, newToast]);

      // Auto dismiss after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 4000);
    };

    window.addEventListener("ecovision_show_toast", handleAddToast);
    return () => {
      window.removeEventListener("ecovision_show_toast", handleAddToast);
    };
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] max-w-sm w-full space-y-2 pointer-events-none" id="in-app-toast-viewport">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`p-4 rounded-2xl shadow-lg border pointer-events-auto flex items-start gap-3 transition-all transform animate-in slide-in-from-bottom-5 fade-in duration-350 ${
            t.type === "error"
              ? "bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/30 text-red-800 dark:text-red-300"
              : t.type === "info"
              ? "bg-sky-50 dark:bg-sky-950/20 border-sky-100 dark:border-sky-900/30 text-sky-800 dark:text-sky-300"
              : "bg-white dark:bg-slate-900 border-emerald-100 dark:border-emerald-950/80 text-slate-800 dark:text-slate-100"
          }`}
        >
          {t.type === "error" ? (
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          )}

          <div className="flex-grow space-y-1">
            <span className="block text-xs font-bold leading-relaxed">{t.text}</span>
          </div>

          <button
            onClick={() => dismissToast(t.id)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer p-0.5 rounded-md"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
