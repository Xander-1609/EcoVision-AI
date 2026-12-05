import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface SortingLog {
  id: string;
  timestamp: string;
  weightKg: number;
  co2Saved: number;
  waterSaved: number;
  energySaved: number;
  itemsCount: number;
}

interface MonthlyImpactChartProps {
  logs: SortingLog[];
}

export default function MonthlyImpactChart({ logs }: MonthlyImpactChartProps) {
  // Extract and format the latest 10 logs for trend analysis
  const chartData = [...logs]
    .slice(0, 10)
    .reverse()
    .map((log) => {
      // Split "30/08/2026, 09:30" to just "30/08"
      const datePart = log.timestamp.split(",")[0] || "";
      const dayMonth = datePart.split("/").slice(0, 2).join("/");

      return {
        date: dayMonth || "Gần đây",
        "CO₂ Giảm thiểu (kg)": log.co2Saved,
        "Nước tiết kiệm (L)": log.waterSaved,
        "Điện tiết kiệm (kWh)": log.energySaved,
        weight: log.weightKg
      };
    });

  // Fallback demo data if no user logs exist yet
  const defaultData = [
    { date: "01/08", "CO₂ Giảm thiểu (kg)": 1.2, "Nước tiết kiệm (L)": 35, "Điện tiết kiệm (kWh)": 2.5 },
    { date: "05/08", "CO₂ Giảm thiểu (kg)": 2.8, "Nước tiết kiệm (L)": 78, "Điện tiết kiệm (kWh)": 5.8 },
    { date: "10/08", "CO₂ Giảm thiểu (kg)": 2.1, "Nước tiết kiệm (L)": 42, "Điện tiết kiệm (kWh)": 3.9 },
    { date: "15/08", "CO₂ Giảm thiểu (kg)": 4.5, "Nước tiết kiệm (L)": 120, "Điện tiết kiệm (kWh)": 8.4 },
    { date: "20/08", "CO₂ Giảm thiểu (kg)": 3.2, "Nước tiết kiệm (L)": 85, "Điện tiết kiệm (kWh)": 6.1 },
    { date: "25/08", "CO₂ Giảm thiểu (kg)": 5.9, "Nước tiết kiệm (L)": 160, "Điện tiết kiệm (kWh)": 11.2 }
  ];

  const displayData = chartData.length > 0 ? chartData : defaultData;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Xu hướng Tác động Môi trường theo Thời gian</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Biểu đồ thể hiện mức CO₂ giảm thiểu (kg) qua từng đợt phân loại rác tích lũy</p>
        </div>
        {chartData.length === 0 && (
          <span className="self-start sm:self-center text-[9px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-emerald-200/50 dark:border-emerald-800/50">
            Số liệu minh họa
          </span>
        )}
      </div>

      <div className="h-60 w-full text-xs pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="#94a3b8" style={{ fontSize: "10px" }} />
            <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" style={{ fontSize: "10px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "none",
                borderRadius: "12px",
                color: "#fff",
                fontSize: "11px",
                fontWeight: "600",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
              }}
            />
            <Area
              type="monotone"
              dataKey="CO₂ Giảm thiểu (kg)"
              stroke="#10b981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorCo2)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
