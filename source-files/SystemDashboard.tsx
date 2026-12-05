import React, { useEffect, useState } from "react";
import { 
  Layers, MapPin, BookOpen, MessageSquare, Shield, 
  Activity, Users, CheckCircle, Database, Server, RefreshCw,
  TrendingUp, Leaf, Droplet, Sparkles, Scale, FileDown
} from "lucide-react";
import AdminWasteAnalyticsChart, { AnalyticsPayload } from "./AdminWasteAnalyticsChart";
import { generateAdminWastePdf } from "./exportPdfReport";

export default function SystemDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Load system database status
      const statsRes = await fetch("/api/database/status");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 2. Load real waste analytics aggregated across all users
      const analyticsRes = await fetch("/api/admin/waste-analytics");
      if (analyticsRes.ok) {
        const aData = await analyticsRes.json();
        setAnalyticsData(aData);
      }

      // 3. Load recent audit logs
      const token = localStorage.getItem("ecovision_auth_token");
      if (token) {
        const logsRes = await fetch("/api/admin/audit-logs", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (logsRes.ok) {
          const logsData = await logsRes.json();
          setRecentLogs(logsData.slice(0, 5));
        }
      }
    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const kpis = analyticsData?.kpis;

  const cardItems = [
    {
      title: "Tổng Rác Thu Gom Thực Tế",
      count: kpis ? `${kpis.totalVolume} kg` : "...",
      desc: `Từ ${kpis?.totalUniqueUsers || 0} người dùng tích cực`,
      icon: <Scale className="h-5 w-5 text-emerald-500" />,
      color: "border-emerald-500/20 bg-emerald-500/5"
    },
    {
      title: "Số Lượt Phân Loại",
      count: kpis ? `${kpis.totalSessions} lượt` : "...",
      desc: "Ghi nhận vào cơ sở dữ liệu hệ thống",
      icon: <Activity className="h-5 w-5 text-teal-500" />,
      color: "border-teal-500/20 bg-teal-500/5"
    },
    {
      title: "Tài Khoản Đăng Ký",
      count: kpis ? `${kpis.totalRegisteredUsers} tài khoản` : "...",
      desc: "Học sinh, đại sứ & quản trị viên",
      icon: <Users className="h-5 w-5 text-indigo-500" />,
      color: "border-indigo-500/20 bg-indigo-500/5"
    },
    {
      title: "Kho Dữ Liệu Vật Liệu",
      count: stats?.counts?.materials ? `${stats.counts.materials} mục` : "...",
      desc: "Quy chuẩn tra cứu và hệ số CO₂",
      icon: <Layers className="h-5 w-5 text-sky-500" />,
      color: "border-sky-500/20 bg-sky-500/5"
    },
    {
      title: "Trạm Thu Gom Môi Trường",
      count: stats?.counts?.collectionPoints ? `${stats.counts.collectionPoints} trạm` : "...",
      desc: "Định vị bản đồ thu gom chuyên dụng",
      icon: <MapPin className="h-5 w-5 text-amber-500" />,
      color: "border-amber-500/20 bg-amber-500/5"
    },
    {
      title: "Phản Hồi & Khiếu Nại",
      count: stats?.counts?.aiFeedback !== undefined ? `${stats.counts.aiFeedback} mục` : "0 mục",
      desc: "Góp ý phân loại từ cộng đồng",
      icon: <MessageSquare className="h-5 w-5 text-rose-500" />,
      color: "border-rose-500/20 bg-rose-500/5"
    }
  ];

  const handleExportQuickPdf = () => {
    if (!analyticsData) return;
    setIsExportingPdf(true);
    try {
      const adminEmail = localStorage.getItem("ecovision_user_email") || "admin@ecovision.vn";
      const filename = generateAdminWastePdf(analyticsData, stats, {
        timeframe: "month",
        includeUserDetails: true,
        includeRecentLogs: true,
        reportTitle: "BÁO CÁO TỔNG HỢP QUẢN TRỊ RÁC THẢI & MÔI TRƯỜNG ECOVISION",
        adminEmail
      });

      const event = new CustomEvent("ecovision_show_toast", {
        detail: {
          text: `Đã xuất báo cáo PDF quản trị toàn diện: ${filename} 📄`,
          type: "success"
        }
      });
      window.dispatchEvent(event);
    } catch (err) {
      console.error("PDF generation failed:", err);
      const event = new CustomEvent("ecovision_show_toast", {
        detail: {
          text: "Không thể xuất tệp PDF báo cáo. Vui lòng thử lại.",
          type: "error"
        }
      });
      window.dispatchEvent(event);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 text-slate-800 dark:text-slate-100">
      
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/50 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold uppercase tracking-wider">
              Hệ Thống Trung Tâm
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">• Phiên bản Quản Trị v2.5</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            Tổng Quan Quản Trị Hệ Thống & Dữ Liệu Thực Tế
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Giám sát thời gian thực toàn bộ số liệu rác thải đã phân loại của tất cả người dùng, trạng thái API và bảo mật cơ sở dữ liệu.
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button 
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-sm active:scale-98"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-emerald-500' : 'text-slate-600 dark:text-slate-300'}`} />
            <span>Làm mới toàn bộ</span>
          </button>
          <button 
            onClick={handleExportQuickPdf}
            disabled={isExportingPdf || !analyticsData}
            id="system-btn-export-pdf"
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl border border-rose-500/30 transition-all cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
            title="Xuất tệp PDF báo cáo toàn diện ngoại tuyến"
          >
            <FileDown className={`h-3.5 w-3.5 ${isExportingPdf ? 'animate-bounce' : ''}`} />
            <span>{isExportingPdf ? "Đang tạo PDF..." : "Xuất Báo Cáo PDF"}</span>
          </button>
        </div>
      </div>

      {/* Grid Quick Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cardItems.map((card, idx) => (
          <div 
            key={idx} 
            className="p-5 border rounded-2xl flex items-start gap-4 transition-all duration-300 bg-white dark:bg-slate-950 border-slate-200/80 dark:border-slate-800 shadow-sm dark:shadow-none hover:shadow-md dark:hover:bg-slate-900/40"
          >
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 shrink-0">
              {card.icon}
            </div>
            <div className="space-y-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block truncate">
                {card.title}
              </span>
              <p className="text-2xl font-black text-slate-900 dark:text-white truncate">
                {card.count}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {card.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Full-featured Recharts Admin Waste Analytics Component with Multi-User Stats */}
      <AdminWasteAnalyticsChart 
        data={analyticsData} 
        isLoading={loading} 
        onRefresh={loadDashboardData} 
      />

      {/* 3. System Cloud Infrastructure Health & Security Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left pane: integration status */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 p-6 rounded-3xl space-y-4 shadow-sm dark:shadow-none">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            <span>Trạng Thái Kết Nối Đám Mây & Máy Chủ</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Cơ sở dữ liệu rác thải (JSON Local/Cloud):</span>
              <span className="text-xs font-extrabold px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-lg uppercase">
                Hoạt động ({analyticsData?.kpis?.totalSessions || 0} bản ghi)
              </span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Google Gemini AI Core (3.6-flash):</span>
              <span className="text-xs font-extrabold px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-lg uppercase">
                Sẵn sàng
              </span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Bản đồ Leaflet & Tile CartoDB:</span>
              <span className="text-xs font-extrabold px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-lg uppercase">
                Trực tuyến
              </span>
            </div>
          </div>
        </div>

        {/* Right pane: recent audit logs snippet */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 p-6 rounded-3xl space-y-4 shadow-sm dark:shadow-none">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            <span>Nhật Ký Quản Trị Hệ Thống Gần Đây</span>
          </h3>

          <div className="space-y-2.5">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Chưa ghi nhận hoạt động bảo mật nào.</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800/40 text-xs flex justify-between items-start gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-slate-800 dark:text-slate-200 font-bold truncate">{log.summary}</p>
                    <span className="text-[10px] text-slate-400 block font-mono">{log.adminEmail}</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 uppercase border border-emerald-500/20 px-1.5 py-0.5 rounded bg-emerald-500/5 shrink-0">
                    {log.action}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
