import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";
import {
  BarChart3,
  TrendingUp,
  Download,
  ShieldCheck,
  Zap,
  Leaf,
  Droplet,
  RefreshCw,
  Users,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  FileDown,
  FileText,
  X,
  Printer,
  Check
} from "lucide-react";
import { generateAdminWastePdf } from "./exportPdfReport";

export interface AnalyticsPayload {
  kpis: {
    totalVolume: number;
    totalCo2: number;
    totalWater: number;
    totalEnergy: number;
    totalSessions: number;
    totalUniqueUsers: number;
    totalRegisteredUsers: number;
    topCategory: string;
    recyclingRate: string;
  };
  categoryTotals: {
    plastic: number;
    paper: number;
    metal: number;
    glass: number;
    organic: number;
    hazardous: number;
  };
  timeframes: {
    day: any[];
    week: any[];
    month: any[];
  };
  userBreakdown: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    avatar: string | null;
    totalWeightKg: number;
    totalCo2Saved: number;
    totalWaterSaved: number;
    totalSessions: number;
    lastActive: string;
    dominantCategory: string;
    categoryBreakdown: Record<string, number>;
  }[];
  recentLogs: {
    id: string;
    userId: string;
    userEmail: string;
    userName: string;
    timestamp: string;
    category: string;
    materialName: string;
    weightKg: number;
    co2Saved: number;
    waterSaved: number;
    energySaved: number;
    itemsCount: number;
    location: string;
  }[];
}

interface AdminWasteAnalyticsChartProps {
  data: AnalyticsPayload | null;
  isLoading: boolean;
  onRefresh: () => void;
}

type Timeframe = "day" | "week" | "month";
type ChartType = "stacked_bar" | "grouped_bar" | "area" | "line";
type MetricType = "weight" | "co2" | "water";

// Color palette for waste categories
const CATEGORY_COLORS: Record<string, string> = {
  plastic: "#10b981", // Emerald
  paper: "#3b82f6",   // Blue
  metal: "#f59e0b",   // Amber
  glass: "#06b6d4",   // Cyan
  organic: "#84cc16", // Lime
  hazardous: "#ef4444"// Red / Hazardous
};

const CATEGORY_LABELS: Record<string, string> = {
  plastic: "Nhựa tái chế",
  paper: "Giấy & Carton",
  metal: "Kim loại",
  glass: "Thủy tinh",
  organic: "Rác hữu cơ",
  hazardous: "Pin & Rác điện tử"
};

export default function AdminWasteAnalyticsChart({
  data,
  isLoading,
  onRefresh
}: AdminWasteAnalyticsChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>("week");
  const [chartType, setChartType] = useState<ChartType>("stacked_bar");
  const [metric, setMetric] = useState<MetricType>("weight");
  const [userSearch, setUserSearch] = useState<string>("");
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>("all");

  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfTimeframe, setPdfTimeframe] = useState<Timeframe>("week");
  const [pdfIncludeUsers, setPdfIncludeUsers] = useState<boolean>(true);
  const [pdfIncludeLogs, setPdfIncludeLogs] = useState<boolean>(true);
  const [pdfCustomTitle, setPdfCustomTitle] = useState<string>("BÁO CÁO THỐNG KÊ PHÂN LOẠI RÁC THẢI & TÁC ĐỘNG MÔI TRƯỜNG");

  // Fallback if data is not loaded yet
  const chartData = data?.timeframes ? data.timeframes[timeframe] || [] : [];
  const kpis = data?.kpis || {
    totalVolume: 0,
    totalCo2: 0,
    totalWater: 0,
    totalEnergy: 0,
    totalSessions: 0,
    totalUniqueUsers: 0,
    totalRegisteredUsers: 0,
    topCategory: "Đang tải...",
    recyclingRate: "0%"
  };

  const userList = data?.userBreakdown || [];
  const filteredUsers = userList.filter((u) => {
    const matchQuery =
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    if (selectedUserFilter === "active") {
      return matchQuery && u.totalSessions > 0;
    }
    if (selectedUserFilter === "admin") {
      return matchQuery && u.role === "admin";
    }
    return matchQuery;
  });

  // Export CSV Handler for Administrator
  const handleExportCSV = () => {
    if (!chartData || chartData.length === 0) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Moc thoi gian,Nhua tai che (kg),Giay & Carton (kg),Kim loai (kg),Thuy tinh (kg),Rac huu co (kg),Rac nguy hai (kg),Tong khoi luong (kg),CO2 giam thieu (kg),Nuoc tiet kiem (Lit),So luot phan loai\n";

    chartData.forEach((row: any) => {
      csvContent += `"${row.timeLabel}",${row.plastic || 0},${row.paper || 0},${row.metal || 0},${row.glass || 0},${row.organic || 0},${row.hazardous || 0},${row.total || 0},${row.co2 || 0},${row.water || 0},${row.sessions || 0}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EcoVision_BaoCao_ThucTe_${timeframe}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const event = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã xuất báo cáo số liệu phân loại rác thực tế dạng CSV! 📊", type: "success" }
    });
    window.dispatchEvent(event);
  };

  // Export PDF Handler for Administrator
  const handleExportPDF = async () => {
    if (!data) return;
    setIsExportingPdf(true);
    try {
      const adminEmail = localStorage.getItem("ecovision_user_email") || "admin@ecovision.vn";
      const filename = generateAdminWastePdf(data, null, {
        timeframe: pdfTimeframe,
        includeUserDetails: pdfIncludeUsers,
        includeRecentLogs: pdfIncludeLogs,
        reportTitle: pdfCustomTitle,
        adminEmail
      });

      const event = new CustomEvent("ecovision_show_toast", {
        detail: {
          text: `Đã xuất và tải xuống tệp PDF báo cáo thống kê: ${filename} 📄`,
          type: "success"
        }
      });
      window.dispatchEvent(event);
      setShowPdfModal(false);
    } catch (err) {
      console.error("Failed to generate PDF report:", err);
      const event = new CustomEvent("ecovision_show_toast", {
        detail: {
          text: "Có lỗi khi khởi tạo tệp PDF báo cáo thống kê.",
          type: "error"
        }
      });
      window.dispatchEvent(event);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-xl border border-slate-800 backdrop-blur-md text-xs space-y-2 min-w-[210px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-bold">
          <span className="text-emerald-400">{label}</span>
          <span className="text-[10px] text-slate-400">Dữ liệu thực tế</span>
        </div>

        {metric === "weight" ? (
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-slate-300 text-[11px]">{entry.name}:</span>
                </div>
                <span className="font-bold text-slate-100">{entry.value} kg</span>
              </div>
            ))}
          </div>
        ) : metric === "co2" ? (
          <div className="flex items-center justify-between">
            <span className="text-slate-300">CO₂ tránh phát thải:</span>
            <span className="font-bold text-emerald-400">{payload[0]?.payload?.co2} kg CO₂e</span>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Nước sạch tiết kiệm:</span>
            <span className="font-bold text-sky-400">{payload[0]?.payload?.water} Lít</span>
          </div>
        )}

        <div className="border-t border-slate-800 pt-1.5 flex items-center justify-between text-[10px] text-slate-400">
          <span>Tổng rác thu hồi:</span>
          <span className="font-extrabold text-white">{payload[0]?.payload?.total} kg</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8" id="admin-waste-analytics-dashboard">
      
      {/* 1. Recharts Main Analytics Card */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" /> Recharts Analytics Engine
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">• Cơ sở dữ liệu người dùng thực tế</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Thống Kê Khối Lượng Rác Thải Đã Phân Loại Của Toàn Bộ Người Dùng
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tổng hợp thời gian thực dữ liệu phân loại từ toàn bộ học sinh, tình nguyện viên và đại sứ môi trường trong hệ thống.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
              title="Làm mới số liệu"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-500" : ""}`} />
              <span>Đồng bộ</span>
            </button>
            <button
              onClick={() => {
                setPdfTimeframe(timeframe);
                setShowPdfModal(true);
              }}
              id="admin-btn-export-pdf"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-98"
              title="Xuất báo cáo định dạng PDF ngoại tuyến"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Xuất Báo Cáo PDF</span>
            </button>
            <button
              onClick={handleExportCSV}
              id="admin-btn-export-csv"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-98"
              title="Xuất bảng dữ liệu CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>
          </div>
        </div>

        {/* Dynamic KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 p-4 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Tổng Rác Đã Phân Loại</span>
              <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <span className="block text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {kpis.totalVolume} <span className="text-xs font-semibold text-slate-400">kg</span>
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>Từ {kpis.totalUniqueUsers} / {kpis.totalRegisteredUsers} tài khoản</span>
            </div>
          </div>

          <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100/60 dark:border-emerald-900/40 p-4 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">CO₂ Giảm Thiểu</span>
              <Leaf className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xl sm:text-2xl font-black text-emerald-800 dark:text-emerald-300">
              {kpis.totalCo2} <span className="text-xs font-semibold text-emerald-600/70">kg</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
              Tỷ lệ tái chế đạt {kpis.recyclingRate}
            </span>
          </div>

          <div className="bg-sky-50/40 dark:bg-sky-950/20 border border-sky-100/60 dark:border-sky-900/40 p-4 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-sky-700 dark:text-sky-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Nước Bảo Tồn</span>
              <Droplet className="w-3.5 h-3.5" />
            </div>
            <span className="block text-xl sm:text-2xl font-black text-sky-800 dark:text-sky-300">
              {kpis.totalWater} <span className="text-xs font-semibold text-sky-600/70">Lít</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
              Tiết kiệm {kpis.totalEnergy} kWh điện
            </span>
          </div>

          <div className="bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100/60 dark:border-amber-900/40 p-4 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
              <span className="text-[10px] font-bold uppercase tracking-wider">Dòng Rác Chủ Đạo</span>
              <Zap className="w-3.5 h-3.5" />
            </div>
            <span className="block text-lg sm:text-xl font-black text-amber-800 dark:text-amber-300 truncate">
              {kpis.topCategory}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
              {kpis.totalSessions} lượt phân loại thành công
            </span>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800">
          
          {/* Timeframe Selector (Day / Week / Month) */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <span className="text-[10px] font-extrabold text-slate-400 px-2 uppercase tracking-wider">Kỳ:</span>
            {(["day", "week", "month"] as Timeframe[]).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  timeframe === t
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                id={`admin-btn-timeframe-${t}`}
              >
                {t === "day" ? "Theo Ngày (7 ngày)" : t === "week" ? "Theo Tuần (8 tuần)" : "Theo Tháng (12 tháng)"}
              </button>
            ))}
          </div>

          {/* Metric Selector */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <button
              onClick={() => setMetric("weight")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                metric === "weight"
                  ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Khối lượng (kg)
            </button>
            <button
              onClick={() => setMetric("co2")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                metric === "co2"
                  ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              CO₂ Cắt giảm
            </button>
            <button
              onClick={() => setMetric("water")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                metric === "water"
                  ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Nước tiết kiệm
            </button>
          </div>

          {/* Chart Type Selector */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <button
              onClick={() => setChartType("stacked_bar")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "stacked_bar" ? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Cột Chồng
            </button>
            <button
              onClick={() => setChartType("grouped_bar")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "grouped_bar" ? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Phân Nhóm
            </button>
            <button
              onClick={() => setChartType("area")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "area" ? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Miền Xu Hướng
            </button>
            <button
              onClick={() => setChartType("line")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "line" ? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Đường Kẻ
            </button>
          </div>

        </div>

        {/* Recharts Canvas */}
        <div className="h-80 sm:h-96 w-full pt-2">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs">
              Chưa có dữ liệu rác thải được phân loại trong kỳ này.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "stacked_bar" || chartType === "grouped_bar" ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" opacity={0.6} />
                  <XAxis
                    dataKey="timeLabel"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                    style={{ fontSize: "11px", fontWeight: "600" }}
                    dy={10}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                    style={{ fontSize: "11px" }}
                    unit={metric === "weight" ? "kg" : metric === "co2" ? "kg" : "L"}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ paddingBottom: "15px", fontSize: "11px", fontWeight: "600" }}
                  />

                  {metric === "weight" ? (
                    <>
                      <Bar
                        dataKey="plastic"
                        name="Nhựa tái chế"
                        fill={CATEGORY_COLORS.plastic}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="paper"
                        name="Giấy & Carton"
                        fill={CATEGORY_COLORS.paper}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="metal"
                        name="Kim loại"
                        fill={CATEGORY_COLORS.metal}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="glass"
                        name="Thủy tinh"
                        fill={CATEGORY_COLORS.glass}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="organic"
                        name="Rác hữu cơ"
                        fill={CATEGORY_COLORS.organic}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="hazardous"
                        name="Pin & Điện tử"
                        fill={CATEGORY_COLORS.hazardous}
                        stackId={chartType === "stacked_bar" ? "wasteStack" : undefined}
                        radius={chartType === "stacked_bar" ? [4, 4, 0, 0] : [4, 4, 0, 0]}
                      />
                    </>
                  ) : metric === "co2" ? (
                    <Bar dataKey="co2" name="CO₂ Cắt Giảm (kg CO₂e)" fill="#10b981" radius={[6, 6, 0, 0]} />
                  ) : (
                    <Bar dataKey="water" name="Nước Tiết Kiệm (Lít)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                  )}
                </BarChart>
              ) : chartType === "area" ? (
                <AreaChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 20 }}
                >
                  <defs>
                    <linearGradient id="colorAdminTotalReal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" opacity={0.6} />
                  <XAxis dataKey="timeLabel" stroke="#94a3b8" tickLine={false} axisLine={false} style={{ fontSize: "11px", fontWeight: "600" }} dy={10} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} style={{ fontSize: "11px" }} unit={metric === "weight" ? "kg" : metric === "co2" ? "kg" : "L"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: "15px", fontSize: "11px", fontWeight: "600" }} />
                  
                  {metric === "weight" ? (
                    <>
                      <Area type="monotone" dataKey="total" name="Tổng khối lượng rác (kg)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdminTotalReal)" />
                      <Area type="monotone" dataKey="plastic" name="Nhựa tái chế (kg)" stroke="#059669" strokeWidth={2} fillOpacity={0.1} fill="#10b981" />
                      <Area type="monotone" dataKey="paper" name="Giấy & Carton (kg)" stroke="#3b82f6" strokeWidth={2} fillOpacity={0.1} fill="#3b82f6" />
                    </>
                  ) : metric === "co2" ? (
                    <Area type="monotone" dataKey="co2" name="CO₂ Cắt Giảm (kg)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdminTotalReal)" />
                  ) : (
                    <Area type="monotone" dataKey="water" name="Nước Tiết Kiệm (Lít)" stroke="#0ea5e9" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdminTotalReal)" />
                  )}
                </AreaChart>
              ) : (
                <LineChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" opacity={0.6} />
                  <XAxis dataKey="timeLabel" stroke="#94a3b8" tickLine={false} axisLine={false} style={{ fontSize: "11px", fontWeight: "600" }} dy={10} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} style={{ fontSize: "11px" }} unit={metric === "weight" ? "kg" : metric === "co2" ? "kg" : "L"} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: "15px", fontSize: "11px", fontWeight: "600" }} />
                  
                  <Line type="monotone" dataKey="plastic" name="Nhựa" stroke={CATEGORY_COLORS.plastic} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="paper" name="Giấy" stroke={CATEGORY_COLORS.paper} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="metal" name="Kim loại" stroke={CATEGORY_COLORS.metal} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="glass" name="Thủy tinh" stroke={CATEGORY_COLORS.glass} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="organic" name="Hữu cơ" stroke={CATEGORY_COLORS.organic} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Breakdown Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
            const color = CATEGORY_COLORS[key];
            const catTotal = (data?.categoryTotals as any)?.[key] || 0;
            return (
              <div key={key} className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 block truncate">{label}</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{catTotal} kg</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* 2. Multi-User Waste Contribution & Real Data Matrix */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              <span>Bảng Thống Kê Hoạt Động & Sản Lượng Phân Loại Của Từng Người Dùng</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chi tiết khối lượng rác đã phân loại, CO₂ cắt giảm và số lượt ghi nhận của từng tài khoản người dùng thực tế.
            </p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm tên hoặc email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 w-48 sm:w-56"
              />
            </div>
            <select
              value={selectedUserFilter}
              onChange={(e) => setSelectedUserFilter(e.target.value)}
              aria-label="Lọc người dùng"
              className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold focus:outline-none"
            >
              <option value="all">Tất cả tài khoản</option>
              <option value="active">Đã có lượt phân loại</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </div>
        </div>

        {/* User Contribution Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-extrabold tracking-wider">
                <th className="py-3 px-3">Xếp hạng & Thành viên</th>
                <th className="py-3 px-3 text-right">Tổng Rác (kg)</th>
                <th className="py-3 px-3 text-right">CO₂ Giảm (kg)</th>
                <th className="py-3 px-3 text-right">Nước (Lít)</th>
                <th className="py-3 px-3 text-center">Số Lượt</th>
                <th className="py-3 px-3">Nhóm rác nổi bật</th>
                <th className="py-3 px-3 text-right">Hoạt động gần nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    Không tìm thấy người dùng phù hợp với tiêu chí tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, idx) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    {/* User info */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                            idx === 0
                              ? "bg-amber-400 text-amber-950 shadow-xs"
                              : idx === 1
                              ? "bg-slate-300 text-slate-800"
                              : idx === 2
                              ? "bg-amber-700/60 text-amber-100"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {user.fullName}
                            </span>
                            {user.role === "admin" && (
                              <span className="px-1.5 py-0.2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/50 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400 text-[9px] font-extrabold rounded">
                                Admin
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 block font-mono">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Weight */}
                    <td className="py-3.5 px-3 text-right">
                      <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {user.totalWeightKg}
                      </span>
                      <span className="text-[10px] text-slate-400 ml-1">kg</span>
                    </td>

                    {/* CO2 */}
                    <td className="py-3.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {user.totalCo2Saved} kg
                    </td>

                    {/* Water */}
                    <td className="py-3.5 px-3 text-right font-bold text-sky-600 dark:text-sky-400">
                      {user.totalWaterSaved} L
                    </td>

                    {/* Sessions count */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                        {user.totalSessions} lượt
                      </span>
                    </td>

                    {/* Dominant Category */}
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/60 px-2 py-0.5 rounded-md">
                        {user.dominantCategory}
                      </span>
                    </td>

                    {/* Last active timestamp */}
                    <td className="py-3.5 px-3 text-right text-slate-400 text-[11px]">
                      {user.lastActive && user.lastActive.includes("T")
                        ? new Date(user.lastActive).toLocaleString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit"
                          })
                        : user.lastActive}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Live Sorting Stream Across All Users */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-500" />
              <span>Dòng Hoạt Động Phân Loại Mới Nhất Trong Cộng Đồng</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nhật ký trực tiếp các lần học sinh & người dùng gom và phân loại rác thải thành công.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200/40">
            {data?.recentLogs?.length || 0} bản ghi gần nhất
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          {(!data?.recentLogs || data.recentLogs.length === 0) ? (
            <div className="col-span-full py-8 text-center text-slate-400 text-xs">
              Chưa có bản ghi hoạt động nào.
            </div>
          ) : (
            data.recentLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 space-y-2 text-xs hover:border-emerald-500/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white truncate max-w-[150px]">
                    {log.userName}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                  <span className="font-bold truncate text-[11px]">{log.materialName}</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">
                    +{log.weightKg} kg
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/50 dark:border-slate-800">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                    <span className="truncate">{log.location}</span>
                  </span>
                  <span className="font-mono text-emerald-500 shrink-0">-{log.co2Saved}kg CO₂</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. PDF Export Configuration Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-500/20">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Xuất Báo Cáo Thống Kê PDF Ngoại Tuyến
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tùy chỉnh định dạng văn bản để lưu trữ, in ấn hoặc báo cáo cấp quản lý
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPdfModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs text-slate-700 dark:text-slate-300">
              
              {/* Report Title input */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Tiêu đề báo cáo chính thức:
                </label>
                <input
                  type="text"
                  value={pdfCustomTitle}
                  onChange={(e) => setPdfCustomTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              {/* Timeframe Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Kỳ thống kê dữ liệu:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPdfTimeframe("day")}
                    className={`py-2 px-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                      pdfTimeframe === "day"
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    Theo Ngày (7 ngày)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfTimeframe("week")}
                    className={`py-2 px-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                      pdfTimeframe === "week"
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    Theo Tuần (8 tuần)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfTimeframe("month")}
                    className={`py-2 px-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                      pdfTimeframe === "month"
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    Theo Tháng (12 tháng)
                  </button>
                </div>
              </div>

              {/* Included Sections Checkboxes */}
              <div className="space-y-2.5 pt-1">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Nội dung & Phụ lục kèm theo:
                </label>
                
                <div className="space-y-2 bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800/70">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Bảng tổng hợp chỉ số KPI (Khối lượng, CO₂, Nước, Điện)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Bảng phân loại chi tiết 6 nhóm rác thải & giải pháp tái chế</span>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer pt-1 border-t border-slate-200/60 dark:border-slate-800">
                    <input
                      type="checkbox"
                      checked={pdfIncludeUsers}
                      onChange={(e) => setPdfIncludeUsers(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      Bảng xếp hạng đóng góp của từng người dùng & đại sứ
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pdfIncludeLogs}
                      onChange={(e) => setPdfIncludeLogs(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      Phụ lục nhật ký các lần phân loại gần nhất trong cộng đồng
                    </span>
                  </label>
                </div>
              </div>

              {/* Info summary */}
              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/50 rounded-xl text-[11px] text-indigo-700 dark:text-indigo-300 flex items-start gap-2">
                <Printer className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Tệp PDF xuất ra tương thích tiêu chuẩn ISO A4, bố cục màu sắc chuẩn in ấn và có khu vực ký xác nhận cho ban quản lý môi trường.
                </span>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                disabled={isExportingPdf}
                id="btn-confirm-export-pdf"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                <FileDown className={`w-4 h-4 ${isExportingPdf ? "animate-bounce" : ""}`} />
                <span>{isExportingPdf ? "Đang tạo PDF..." : "Tải Xuống Báo Cáo PDF"}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
