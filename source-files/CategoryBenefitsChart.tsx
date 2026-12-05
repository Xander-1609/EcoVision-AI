import React, { useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  RadialBarChart,
  RadialBar,
  AreaChart,
  Area
} from "recharts";
import { Leaf, Zap, Droplet, Trash2, BarChart3, PieChartIcon, Percent, HelpCircle } from "lucide-react";
import { Material, WasteCategory } from "../../app/types";

interface CategoryBenefitsChartProps {
  quantities: Record<string, number>;
  materials: Material[];
}

// Translations helper for Vietnamese Waste Categories
export const translateCategory = (cat: string | WasteCategory): string => {
  switch (cat) {
    case "Plastic":
    case WasteCategory.PLASTIC:
      return "Nhựa";
    case "Paper/Cardboard":
    case WasteCategory.PAPER_CARDBOARD:
      return "Giấy & Bìa";
    case "Metal":
    case WasteCategory.METAL:
      return "Kim loại";
    case "Glass":
    case WasteCategory.GLASS:
      return "Thủy tinh";
    case "Textile":
    case WasteCategory.TEXTILE:
      return "Vải & Sợi";
    case "Organic":
    case WasteCategory.ORGANIC:
      return "Hữu cơ";
    case "Battery":
    case WasteCategory.BATTERY:
      return "Pin & Ắc quy";
    case "E-Waste":
    case WasteCategory.E_WASTE:
      return "Rác điện tử";
    case "Other":
    case WasteCategory.OTHER:
      return "Khác";
    default:
      return cat;
  }
};

// Nice colors for dark and light modes
const CATEGORY_COLORS: Record<string, string> = {
  [WasteCategory.PLASTIC]: "#0ea5e9", // Sky-500
  [WasteCategory.PAPER_CARDBOARD]: "#f59e0b", // Amber-500
  [WasteCategory.METAL]: "#ec4899", // Pink-500
  [WasteCategory.GLASS]: "#22c55e", // Green-500
  [WasteCategory.TEXTILE]: "#8b5cf6", // Purple-500
  [WasteCategory.ORGANIC]: "#10b981", // Emerald-500
  [WasteCategory.BATTERY]: "#ef4444", // Red-500
  [WasteCategory.E_WASTE]: "#6366f1", // Indigo-500
  [WasteCategory.OTHER]: "#64748b", // Slate-500
};

export default function CategoryBenefitsChart({ quantities, materials }: CategoryBenefitsChartProps) {
  const [activeMetric, setActiveMetric] = useState<"co2" | "energy" | "water" | "landfill">("co2");
  const [chartType, setChartType] = useState<"bar" | "pie" | "radar">("bar");

  // Aggregate quantities into categories and calculate benefits
  const getAggregatedCategoryData = () => {
    const categoryTotals: Record<string, {
      category: WasteCategory;
      weightKg: number;
      co2Saved: number;
      waterSaved: number;
      energySaved: number;
      landfillAvoided: number;
      materialsCount: number;
    }> = {};

    // Initialize categories
    Object.values(WasteCategory).forEach((cat) => {
      categoryTotals[cat] = {
        category: cat,
        weightKg: 0,
        co2Saved: 0,
        waterSaved: 0,
        energySaved: 0,
        landfillAvoided: 0,
        materialsCount: 0,
      };
    });

    // Populate data based on materials and quantities
    materials.forEach((m) => {
      const weightG = quantities[m.id] || 0;
      if (weightG <= 0) return;

      const weightKg = weightG / 1000;
      const cat = m.category;

      if (categoryTotals[cat]) {
        categoryTotals[cat].weightKg += weightKg;
        categoryTotals[cat].co2Saved += weightKg * m.environmentalImpact.co2SavedPerKg;
        categoryTotals[cat].waterSaved += weightKg * m.environmentalImpact.waterSavedPerKg;
        categoryTotals[cat].energySaved += weightKg * m.environmentalImpact.energySavedPerKg;
        categoryTotals[cat].landfillAvoided += weightKg * m.environmentalImpact.landfillAvoidedPerKg;
        categoryTotals[cat].materialsCount += 1;
      }
    });

    // Filter out categories with zero weight
    return Object.values(categoryTotals)
      .filter((item) => item.weightKg > 0)
      .map((item) => ({
        ...item,
        nameVi: translateCategory(item.category),
        co2: parseFloat(item.co2Saved.toFixed(2)),
        energy: parseFloat(item.energySaved.toFixed(2)),
        water: parseFloat(item.waterSaved.toFixed(1)),
        landfill: parseFloat(item.landfillAvoided.toFixed(2)),
        weight: parseFloat(item.weightKg.toFixed(2)),
        color: CATEGORY_COLORS[item.category] || "#10b981"
      }));
  };

  const data = getAggregatedCategoryData();

  if (data.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-900/30 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-450 dark:text-slate-500 h-full flex flex-col items-center justify-center">
        <BarChart3 className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3 animate-pulse" />
        <h3 className="font-extrabold text-slate-700 dark:text-slate-300 text-sm">Chưa ghi nhận rác tái chế phân loại</h3>
        <p className="text-xs max-w-xs mx-auto mt-2 leading-relaxed">
          Quét rác thải bằng công nghệ AI tại tab "Phân loại AI" để cập nhật tự động biểu đồ phân tích lợi ích sinh thái thực tế!
        </p>
      </div>
    );
  }

  // Find total for percentage calculation in Pie chart
  const getTotalOfActiveMetric = () => {
    return data.reduce((sum, item) => {
      if (activeMetric === "co2") return sum + item.co2;
      if (activeMetric === "energy") return sum + item.energy;
      if (activeMetric === "water") return sum + item.water;
      return sum + item.landfill;
    }, 0);
  };

  const totalMetricVal = getTotalOfActiveMetric();

  // Metric Labels configuration
  const metricConfig = {
    co2: {
      label: "CO₂ Giảm thiểu",
      unit: "kg CO₂e",
      color: "#10b981", // Emerald-500
      icon: <Leaf className="h-4 w-4" />,
      desc: "Lượng khí thải carbon giảm thiểu tương đương"
    },
    energy: {
      label: "Điện năng tiết kiệm",
      unit: "kWh",
      color: "#f59e0b", // Amber-500
      icon: <Zap className="h-4 w-4" />,
      desc: "Năng lượng điện lưới quốc gia được bảo tồn"
    },
    water: {
      label: "Nước sạch bảo tồn",
      unit: "Lít",
      color: "#0ea5e9", // Sky-500
      icon: <Droplet className="h-4 w-4" />,
      desc: "Nước sạch tiết kiệm được trong khâu sản xuất"
    },
    landfill: {
      label: "Cắt giảm chôn lấp",
      unit: "kg",
      color: "#64748b", // Slate-500
      icon: <Trash2 className="h-4 w-4" />,
      desc: "Trọng lượng rác tránh bãi chôn lấp tập trung"
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-3xl p-6 shadow-sm space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>Phân Tích Tác Động Sinh Thái Theo Nhóm Phế Thải</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Biểu đồ lượng hóa trực tiếp các chỉ số bảo vệ tài nguyên phân bổ theo phân loại rác thải đã gom góp.
          </p>
        </div>

        {/* Chart View Toggle */}
        <div className="flex items-center space-x-1.5 self-start md:self-auto bg-slate-100 dark:bg-slate-850 p-1 rounded-xl">
          <button
            onClick={() => setChartType("bar")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              chartType === "bar" 
                ? "bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Thanh cột</span>
          </button>
          
          <button
            onClick={() => setChartType("pie")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              chartType === "pie" 
                ? "bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            }`}
          >
            <PieChartIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Phần trăm (%)</span>
          </button>

          <button
            onClick={() => setChartType("radar")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              chartType === "radar" 
                ? "bg-white dark:bg-slate-950 text-slate-800 dark:text-white shadow-sm" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            }`}
          >
            <Percent className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Xoáy radial</span>
          </button>
        </div>
      </div>

      {/* Metric Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        {(Object.keys(metricConfig) as Array<keyof typeof metricConfig>).map((key) => {
          const cfg = metricConfig[key];
          const isActive = activeMetric === key;
          
          // Calculate sum of active metric
          const value = data.reduce((sum, item) => sum + (item[key] as number), 0);
          
          return (
            <button
              key={key}
              onClick={() => setActiveMetric(key)}
              className={`p-3 rounded-2xl text-left border cursor-pointer transition-all flex flex-col justify-between ${
                isActive 
                  ? "bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 ring-1 ring-emerald-500/20 shadow-xs" 
                  : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-850 hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  {cfg.label.split(" ")[0]}
                </span>
                <div className={`p-1 rounded-md ${
                  isActive ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-450" : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                }`}>
                  {cfg.icon}
                </div>
              </div>
              <div>
                <span className="block text-sm font-black text-slate-900 dark:text-white">
                  {value.toFixed(key === "water" ? 1 : 2)}
                </span>
                <span className="text-[9px] text-slate-400 uppercase tracking-tight block">
                  {cfg.unit}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Chart Canvas Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* The Recharts wrapper */}
        <div className="lg:col-span-8 h-72 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "bar" ? (
              <BarChart data={data} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.15} />
                <XAxis 
                  dataKey="nameVi" 
                  stroke="#94a3b8" 
                  tickLine={false}
                  axisLine={false}
                  className="font-semibold text-[10px]"
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tickLine={false}
                  axisLine={false}
                  className="font-medium text-[9px]"
                />
                <Tooltip 
                  cursor={{ fill: "rgba(148, 163, 184, 0.05)" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      const activeVal = item[activeMetric];
                      return (
                        <div className="bg-slate-950/95 text-white p-3.5 rounded-2xl border border-slate-800 shadow-2xl max-w-[200px] leading-relaxed space-y-1.5 font-sans">
                          <span className="block font-black text-xs border-b border-slate-800 pb-1.5 text-emerald-400">
                            {item.nameVi}
                          </span>
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-400">Trọng lượng:</span>
                              <strong className="text-white font-extrabold">{item.weight} kg</strong>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-400">{metricConfig[activeMetric].label}:</span>
                              <strong className="text-white font-extrabold" style={{ color: metricConfig[activeMetric].color }}>
                                {activeVal} {metricConfig[activeMetric].unit}
                              </strong>
                            </div>
                            <div className="flex justify-between gap-4 border-t border-slate-800 pt-1 text-[9px] text-slate-500">
                              <span>Số loại rác:</span>
                              <strong>{item.materialsCount}</strong>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey={activeMetric} 
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            ) : chartType === "pie" ? (
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey={activeMetric}
                  nameKey="nameVi"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      const activeVal = item[activeMetric];
                      const percentVal = totalMetricVal > 0 ? ((activeVal / totalMetricVal) * 100).toFixed(1) : "0";
                      return (
                        <div className="bg-slate-950/95 text-white p-3.5 rounded-2xl border border-slate-800 shadow-2xl space-y-1.5 font-sans min-w-[150px]">
                          <span className="block font-black text-xs border-b border-slate-800 pb-1 text-sky-400">
                            {item.nameVi}
                          </span>
                          <div className="text-[11px] space-y-0.5">
                            <span className="block text-slate-400">Giá trị: <strong>{activeVal} {metricConfig[activeMetric].unit}</strong></span>
                            <span className="block text-emerald-400 font-bold">Tỷ trọng đóng góp: <strong>{percentVal}%</strong></span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            ) : (
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="15%" 
                outerRadius="100%" 
                barSize={12} 
                data={data}
              >
                <RadialBar
                  background={{ fill: "rgba(148, 163, 184, 0.05)" }}
                  dataKey={activeMetric}
                  cornerRadius={4}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </RadialBar>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0];
                      return (
                        <div className="bg-slate-950/95 text-white p-2 px-3 rounded-xl text-xs font-sans">
                          <strong>{item.payload.nameVi}</strong>: {item.value} {metricConfig[activeMetric].unit}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </RadialBarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Dynamic Legend & Interpretation Info */}
        <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
            Chú thích đóng góp
          </span>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {data.map((item) => {
              const activeVal = item[activeMetric];
              const percent = totalMetricVal > 0 ? (activeVal / totalMetricVal) * 100 : 0;
              
              return (
                <div key={item.category} className="flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center space-x-2">
                    <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-bold text-slate-700 dark:text-slate-350">{item.nameVi}</span>
                  </div>
                  <div className="text-right flex items-center space-x-2">
                    <span className="font-extrabold text-slate-900 dark:text-slate-100">
                      {activeVal} {metricConfig[activeMetric].unit}
                    </span>
                    {percent > 0 && (
                      <span className="text-[9px] bg-slate-200/50 dark:bg-slate-800 text-slate-500 dark:text-slate-450 font-extrabold px-1.5 py-0.5 rounded-full">
                        {percent.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-200/60 dark:border-slate-800/60 pt-3 space-y-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <div className="flex items-start space-x-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Định nghĩa:</strong> {metricConfig[activeMetric].desc}. Hệ số dựa trên vòng đời sản phẩm tuần hoàn (LCA).
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
