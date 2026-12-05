import React, { useState, useEffect } from "react";
import { Bell, X, Calendar, Settings, Volume2, Info, CheckCircle } from "lucide-react";

interface NotificationHubProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SystemNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: "system" | "reminder" | "reward";
}

export default function NotificationHub({ isOpen, onClose }: NotificationHubProps) {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch("/api/notifications")
        .then((res) => res.json())
        .then((data) => {
          setNotifications(data);
        })
        .catch((e) => console.error("Error loading notifications:", e))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans" id="notifications-drawer-backdrop">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="h-5 w-5 text-emerald-500" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">Thông báo & Sự kiện Xanh</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Contents */}
          <div className="flex-grow overflow-y-auto p-6 space-y-4">
            {isLoading ? (
              <div className="py-20 text-center text-xs text-slate-400">Đang đồng bộ sự kiện môi trường...</div>
            ) : notifications.length === 0 ? (
              <div className="py-20 text-center space-y-2">
                <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
                <p className="text-xs text-slate-500 font-bold">Hôm nay chưa có lịch sự kiện xanh mới!</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-2 hover:border-emerald-200 dark:hover:border-emerald-900/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 leading-snug">
                      {n.title}
                    </h3>
                    <span className="text-[9px] text-slate-400 font-bold whitespace-nowrap">{n.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {n.body}
                  </p>
                  
                  {n.type === "system" && (
                    <span className="inline-block text-[8px] bg-sky-50 dark:bg-sky-950 border border-sky-100 dark:border-sky-900/50 text-sky-800 dark:text-sky-400 font-bold px-2 py-0.5 rounded-md">
                      Hệ thống
                    </span>
                  )}
                  {n.type === "reminder" && (
                    <span className="inline-block text-[8px] bg-amber-50 dark:bg-amber-950 border border-amber-100 dark:border-amber-900/50 text-amber-800 dark:text-amber-400 font-bold px-2 py-0.5 rounded-md">
                      Nhắc nhở phân loại
                    </span>
                  )}
                  {n.type === "reward" && (
                    <span className="inline-block text-[8px] bg-emerald-50 dark:bg-emerald-950 border border-emerald-100 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-md">
                      Thưởng tích lũy
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer controls */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-[10px] text-slate-400 font-medium">
            <span>Phiên bản v1.9 (Vietnamese Circular Standard)</span>
            <span className="hover:text-emerald-500 cursor-pointer flex items-center gap-0.5">
              <Settings className="h-3 w-3" />
              Cài đặt
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
