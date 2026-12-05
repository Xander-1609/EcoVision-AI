import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Globe, 
  Search, 
  Filter, 
  Heart, 
  UserPlus, 
  TrendingUp, 
  Award, 
  ChevronRight, 
  Info, 
  Sparkles, 
  Flame, 
  HelpCircle,
  Check,
  Edit2,
  X,
  UserCheck
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";

interface LeaderboardCompetitor {
  id: string;
  name: string;
  country: string;
  flag: string;
  co2Saved: number; // In kg
  title: string;
  hearts: number;
  isUser?: boolean;
}

// Global leaderboard default competitors
const INITIAL_GLOBAL_ROSTER: LeaderboardCompetitor[] = [
  { id: "g-1", name: "Elena Rostova", country: "Sweden", flag: "🇸🇪", co2Saved: 184.2, title: "Đại Sứ Net-Zero 👑", hearts: 124 },
  { id: "g-2", name: "Sato Kenji", country: "Japan", flag: "🇯🇵", co2Saved: 142.5, title: "Đại Sứ Net-Zero", hearts: 98 },
  { id: "g-3", name: "Emma Watson", country: "United Kingdom", flag: "🇬🇧", co2Saved: 115.8, title: "Đại Sứ Net-Zero", hearts: 87 },
  { id: "g-4", name: "Sophia Müller", country: "Germany", flag: "🇩🇪", co2Saved: 88.4, title: "Bậc Thầy Tái Chế", hearts: 64 },
  { id: "g-5", name: "Michael Chang", country: "Singapore", flag: "🇸🇬", co2Saved: 62.1, title: "Bậc Thầy Tái Chế", hearts: 52 },
  { id: "g-6", name: "Alexandre Rivera", country: "France", flag: "🇫🇷", co2Saved: 48.7, title: "Hiệp Sĩ Tuần Hoàn", hearts: 41 },
  { id: "g-7", name: "Nguyễn Minh Tuấn", country: "Vietnam", flag: "🇻🇳", co2Saved: 35.6, title: "Hiệp Sĩ Tuần Hoàn", hearts: 112 },
  { id: "g-8", name: "Jessica Alaba", country: "USA", flag: "🇺🇸", co2Saved: 22.9, title: "Chiến Binh Tập Sự", hearts: 29 },
  { id: "g-9", name: "Liam O'Connor", country: "Australia", flag: "🇦🇺", co2Saved: 14.3, title: "Chiến Binh Tập Sự", hearts: 18 },
  { id: "g-10", name: "Ji-Yeon Kim", country: "South Korea", flag: "🇰🇷", co2Saved: 8.5, title: "Mầm Non Xanh", hearts: 35 }
];

export default function GlobalImpactLeaderboard() {
  // Core user states synced from localStorage
  const [identifiedCount, setIdentifiedCount] = useState(0);
  const [totalCO2Saved, setTotalCO2Saved] = useState(0);
  
  // Registration and Profile States
  const [isRegistered, setIsRegistered] = useState(() => localStorage.getItem("ecovision_is_registered_globally") === "true");
  const [userGlobalName, setUserGlobalName] = useState(() => localStorage.getItem("ecovision_user_global_name") || "");
  const [userGlobalCountry, setUserGlobalCountry] = useState(() => localStorage.getItem("ecovision_user_global_country") || "Vietnam");
  const [userGlobalFlag, setUserGlobalFlag] = useState(() => localStorage.getItem("ecovision_user_global_flag") || "🇻🇳");
  
  // Interactivity States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedTier, setSelectedTier] = useState("all");
  const [showRegForm, setShowRegForm] = useState(false);
  const [regName, setRegName] = useState("");
  const [regCountry, setRegCountry] = useState("Vietnam 🇻🇳");
  
  // Custom leaderboard state to support interactive cheers
  const [leaderboardList, setLeaderboardList] = useState<LeaderboardCompetitor[]>([]);

  // Calculate the user's actual live carbon saving metrics
  const calculateUserCO2 = () => {
    // 1. Logs CO2 saved
    const storedLogs = localStorage.getItem("ecovision_sorting_logs");
    let logsCO2 = 0;
    if (storedLogs) {
      try {
        const logs = JSON.parse(storedLogs);
        logsCO2 = logs.reduce((sum: number, l: any) => sum + (l.co2Saved || 0), 0);
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Scans CO2 saved (1.2 kg per scan)
    const scanCount = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
    setIdentifiedCount(scanCount);
    
    const scansCO2 = scanCount * 1.2;
    const combinedCO2 = logsCO2 + scansCO2;
    setTotalCO2Saved(parseFloat(combinedCO2.toFixed(2)));
  };

  // Sync data on mount and listen to changes
  useEffect(() => {
    calculateUserCO2();

    const handleSync = () => {
      calculateUserCO2();
      setIsRegistered(localStorage.getItem("ecovision_is_registered_globally") === "true");
      setUserGlobalName(localStorage.getItem("ecovision_user_global_name") || "");
      setUserGlobalCountry(localStorage.getItem("ecovision_user_global_country") || "Vietnam");
      setUserGlobalFlag(localStorage.getItem("ecovision_user_global_flag") || "🇻🇳");
    };

    window.addEventListener("ecovision_quantities_update", handleSync);
    window.addEventListener("ecovision_progress_update", handleSync);
    window.addEventListener("storage", handleSync);
    
    return () => {
      window.removeEventListener("ecovision_quantities_update", handleSync);
      window.removeEventListener("ecovision_progress_update", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Determine current Tier details
  const getTierDetails = (co2: number) => {
    if (co2 >= 100) return { name: "Đại Sứ Net-Zero", color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200", icon: "👑", nextThreshold: 9999, description: "Hạng cao quý nhất của đại sứ xanh" };
    if (co2 >= 40) return { name: "Bậc Thầy Tái Chế", color: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200", icon: "💎", nextThreshold: 100, description: "Cần thêm " + (100 - co2).toFixed(1) + " kg để đạt Đại Sứ Net-Zero" };
    if (co2 >= 15) return { name: "Hiệp Sĩ Tuần Hoàn", color: "text-purple-600 bg-purple-50 dark:bg-purple-950/40 border-purple-200", icon: "🛡️", nextThreshold: 40, description: "Cần thêm " + (40 - co2).toFixed(1) + " kg để đạt Bậc Thầy Tái Chế" };
    if (co2 >= 5) return { name: "Chiến Binh Tập Sự", color: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 border-blue-200", icon: "⚡", nextThreshold: 15, description: "Cần thêm " + (15 - co2).toFixed(1) + " kg để đạt Hiệp Sĩ Tuần Hoàn" };
    return { name: "Mầm Non Xanh", color: "text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-200", icon: "🌱", nextThreshold: 5, description: "Cần thêm " + (5 - co2).toFixed(1) + " kg để đạt Chiến Binh Tập Sự" };
  };

  const userTier = getTierDetails(totalCO2Saved);

  // Load and construct full competitive list
  useEffect(() => {
    const storedCheers = localStorage.getItem("ecovision_leaderboard_cheers");
    let cheerMap: Record<string, number> = {};
    if (storedCheers) {
      try { cheerMap = JSON.parse(storedCheers); } catch (e) {}
    }

    const savedRoster = INITIAL_GLOBAL_ROSTER.map(c => ({
      ...c,
      hearts: typeof cheerMap[c.id] === "number" ? cheerMap[c.id] : c.hearts
    }));

    setLeaderboardList(savedRoster);
  }, [totalCO2Saved]);

  // Construct combined list containing user (if registered or even if temporary for simulation purposes!)
  const getFullRoster = () => {
    const list = [...leaderboardList];
    
    // Always insert the user if they have saved CO2 or are registered
    const userInList = list.some(item => item.isUser);
    
    if (!userInList) {
      list.push({
        id: "g-user",
        name: isRegistered ? userGlobalName : "Bạn (Đại sứ thử nghiệm)",
        country: isRegistered ? userGlobalCountry : "Vietnam",
        flag: isRegistered ? userGlobalFlag : "🇻🇳",
        co2Saved: totalCO2Saved,
        title: userTier.name,
        hearts: cheerCount,
        isUser: true
      });
    } else {
      // Keep user score in sync
      return list.map(item => {
        if (item.isUser) {
          return {
            ...item,
            name: isRegistered ? userGlobalName : "Bạn (Đại sứ thử nghiệm)",
            country: isRegistered ? userGlobalCountry : "Vietnam",
            flag: isRegistered ? userGlobalFlag : "🇻🇳",
            co2Saved: totalCO2Saved,
            title: userTier.name,
            hearts: cheerCount
          };
        }
        return item;
      });
    }

    return list;
  };

  // Keep track of user's custom cheers
  const [cheerCount, setCheerCount] = useState(() => {
    return parseInt(localStorage.getItem("ecovision_user_cheer_count") || "0", 10);
  });

  const handleCheerCompetitor = (id: string) => {
    if (id === "g-user") {
      const nextCount = cheerCount + 1;
      setCheerCount(nextCount);
      localStorage.setItem("ecovision_user_cheer_count", nextCount.toString());
      return;
    }

    setLeaderboardList(prev => {
      const updated = prev.map(c => {
        if (c.id === id) {
          const nextVal = c.hearts + 1;
          // Persist cheer in local storage map
          const stored = localStorage.getItem("ecovision_leaderboard_cheers");
          let map: Record<string, number> = {};
          if (stored) {
            try { map = JSON.parse(stored); } catch (e) {}
          }
          map[id] = nextVal;
          localStorage.setItem("ecovision_leaderboard_cheers", JSON.stringify(map));
          return { ...c, hearts: nextVal };
        }
        return c;
      });
      return updated;
    });
  };

  // Save registration profile
  const handleRegisterProfile = () => {
    if (!regName.trim()) {
      const event = new CustomEvent("ecovision_show_toast", {
        detail: { text: "Vui lòng nhập tên công khai của bạn! 💚", type: "error" }
      });
      window.dispatchEvent(event);
      return;
    }

    const parts = regCountry.split(" ");
    const country = parts[0] || "Vietnam";
    const flag = parts[parts.length - 1] || "🇻🇳";

    localStorage.setItem("ecovision_user_global_name", regName);
    localStorage.setItem("ecovision_user_global_country", country);
    localStorage.setItem("ecovision_user_global_flag", flag);
    localStorage.setItem("ecovision_is_registered_globally", "true");

    setIsRegistered(true);
    setUserGlobalName(regName);
    setUserGlobalCountry(country);
    setUserGlobalFlag(flag);
    setShowRegForm(false);

    // Sync updates
    window.dispatchEvent(new Event("ecovision_progress_update"));
    window.dispatchEvent(new Event("ecovision_quantities_update"));
  };

  const handleDeRegister = () => {
    if (window.confirm("Bạn có chắc chắn muốn hủy đăng ký thông tin khỏi bảng vàng sinh thái toàn cầu?")) {
      localStorage.removeItem("ecovision_user_global_name");
      localStorage.removeItem("ecovision_user_global_country");
      localStorage.removeItem("ecovision_user_global_flag");
      localStorage.setItem("ecovision_is_registered_globally", "false");

      setIsRegistered(false);
      setUserGlobalName("");
      setUserGlobalCountry("Vietnam");
      setUserGlobalFlag("🇻🇳");
      window.dispatchEvent(new Event("ecovision_progress_update"));
      window.dispatchEvent(new Event("ecovision_quantities_update"));
    }
  };

  // Get active roster filtered and sorted by CO2 saved
  const getProcessedRoster = () => {
    let roster = getFullRoster();

    // Filter by country
    if (selectedCountry !== "all") {
      roster = roster.filter(c => c.country.toLowerCase() === selectedCountry.toLowerCase());
    }

    // Filter by tier
    if (selectedTier !== "all") {
      roster = roster.filter(c => {
        if (selectedTier === "ambassador") return c.co2Saved >= 100;
        if (selectedTier === "master") return c.co2Saved >= 40 && c.co2Saved < 100;
        if (selectedTier === "knight") return c.co2Saved >= 15 && c.co2Saved < 40;
        if (selectedTier === "ranger") return c.co2Saved >= 5 && c.co2Saved < 15;
        return c.co2Saved < 5;
      });
    }

    // Apply Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      roster = roster.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.country.toLowerCase().includes(q)
      );
    }

    // Sort descending by CO2
    return roster.sort((a, b) => b.co2Saved - a.co2Saved);
  };

  const processedRoster = getProcessedRoster();

  // Find user's dynamic rank
  const getUserRank = () => {
    const sortedAll = getFullRoster().sort((a, b) => b.co2Saved - a.co2Saved);
    const index = sortedAll.findIndex(item => item.isUser);
    return index !== -1 ? index + 1 : sortedAll.length;
  };

  const userRank = getUserRank();
  const totalCompetitorsCount = getFullRoster().length;

  // Global averages for Recharts comparison
  const globalAverage = parseFloat((getFullRoster().reduce((sum, item) => sum + item.co2Saved, 0) / totalCompetitorsCount).toFixed(1));
  const top10PercentAverage = parseFloat((getFullRoster().sort((a, b) => b.co2Saved - a.co2Saved).slice(0, Math.ceil(totalCompetitorsCount * 0.15)).reduce((sum, item) => sum + item.co2Saved, 0) / Math.ceil(totalCompetitorsCount * 0.15)).toFixed(1));

  const comparisonChartData = [
    { name: "Bạn", co2: totalCO2Saved, fill: "#10b981" },
    { name: "TB Toàn cầu", co2: globalAverage, fill: "#0ea5e9" },
    { name: "Top 15% Đại sứ", co2: top10PercentAverage, fill: "#f59e0b" },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Profile Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* User Card */}
        <div className="lg:col-span-5 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 text-white flex flex-col justify-between shadow-lg relative overflow-hidden">
          {/* Subtle Background Pattern */}
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Globe className="h-44 w-44" />
          </div>

          <div className="space-y-4 relative z-10">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black uppercase bg-white/20 px-2.5 py-1 rounded-full tracking-wider">
                {isRegistered ? "Hồ sơ Đại sứ chính thức" : "Chế độ ẩn danh"}
              </span>
              <div className="flex items-center gap-1.5 bg-black/15 text-xs font-black px-3 py-1 rounded-full text-emerald-100 border border-white/5">
                <Trophy className="h-3.5 w-3.5" />
                <span>Hạng #{userRank} / {totalCompetitorsCount}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-black flex items-center gap-2">
                <span>{isRegistered ? userGlobalFlag : "🇻🇳"}</span>
                <span>{isRegistered ? userGlobalName : "Đại Sứ Ẩn Danh"}</span>
              </h3>
              <p className="text-[11px] text-emerald-100">
                Thành viên đến từ: <strong>{isRegistered ? userGlobalCountry : "Việt Nam"}</strong>
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4 bg-white/10 p-4 rounded-2xl border border-white/5">
              <div>
                <span className="text-[9px] text-emerald-200 block uppercase tracking-wider font-bold">Lượng CO₂ tránh</span>
                <span className="text-lg font-black text-white">{totalCO2Saved} <span className="text-xs font-normal">kg</span></span>
              </div>
              <div>
                <span className="text-[9px] text-emerald-200 block uppercase tracking-wider font-bold">Lượt quét rác AI</span>
                <span className="text-lg font-black text-white">{identifiedCount} <span className="text-xs font-normal">lần</span></span>
              </div>
            </div>
          </div>

          <div className="pt-6 relative z-10 flex gap-2">
            {!isRegistered ? (
              <button
                onClick={() => {
                  setRegName("");
                  setShowRegForm(true);
                }}
                className="w-full bg-white hover:bg-slate-50 text-emerald-800 font-extrabold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <UserPlus className="h-4 w-4 text-emerald-700" />
                <span>Đăng ký Bảng Vàng Sinh Thái</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setRegName(userGlobalName);
                    setRegCountry(`${userGlobalCountry} ${userGlobalFlag}`);
                    setShowRegForm(true);
                  }}
                  className="flex-1 bg-white/15 hover:bg-white/25 text-white font-extrabold py-2 px-3 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>Sửa thông tin</span>
                </button>
                <button
                  onClick={handleDeRegister}
                  className="bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/10 text-rose-100 font-extrabold py-2 px-3 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Hủy đăng ký
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tier Achievement details and comparisons */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Cấp bậc sinh thái</span>
                <h4 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5 mt-1">
                  <span>{userTier.icon}</span>
                  <span>{userTier.name}</span>
                </h4>
              </div>
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {userTier.description}. Hệ thống phân bậc tự động giúp lượng hóa vai trò tích cực của bạn trong giảm thiểu dấu chân carbon cộng đồng.
            </p>

            {/* Visual Tier Progress Bar */}
            {userTier.nextThreshold < 9999 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                  <span>Tiến trình nâng cấp</span>
                  <span>{totalCO2Saved} / {userTier.nextThreshold} kg CO₂</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, (totalCO2Saved / userTier.nextThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Seed/Motivational Message */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-450 flex items-start gap-2.5">
            <Flame className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong>Mẹo thăng hạng nhanh:</strong> Lưu nhật ký phân loại kim loại hoặc rác hữu cơ thường xuyên để nâng lượng CO₂ tích lũy. Mỗi kg nhôm lon giúp tránh thải tới <strong>11.5 kg CO₂e!</strong>
            </span>
          </div>
        </div>

      </div>

      {/* Registration Dialog Overlay */}
      {showRegForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">Ghi Danh Trên Bảng Vàng Toàn Cầu</h4>
                <p className="text-xs text-slate-500 mt-1">Đăng ký thông tin công khai để thi đua với bạn bè.</p>
              </div>
              <button 
                onClick={() => setShowRegForm(false)}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Họ & Tên Công Khai</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Lê Minh Đức"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full text-xs border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Quốc Gia & Cờ Hiệu</label>
                <select
                  value={regCountry}
                  onChange={(e) => setRegCountry(e.target.value)}
                  className="w-full text-xs border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Vietnam 🇻🇳">Vietnam 🇻🇳</option>
                  <option value="Singapore 🇸🇬">Singapore 🇸🇬</option>
                  <option value="Japan 🇯🇵">Japan 🇯🇵</option>
                  <option value="Germany 🇩🇪">Germany 🇩🇪</option>
                  <option value="USA 🇺🇸">USA 🇺🇸</option>
                  <option value="South-Korea 🇰🇷">South Korea 🇰🇷</option>
                  <option value="United-Kingdom 🇬🇧">United Kingdom 🇬🇧</option>
                  <option value="France 🇫🇷">France 🇫🇷</option>
                  <option value="Australia 🇦🇺">Australia 🇦🇺</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-50 dark:border-slate-850">
              <button
                onClick={() => setShowRegForm(false)}
                className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleRegisterProfile}
                className="px-5 py-2 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Ghi danh ngay 🚀</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Search, Filters and Comparison Graph */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (8 cols): Leaderboard listing */}
        <div className="xl:col-span-8 space-y-4">
          
          {/* Controls header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-4 shadow-sm flex flex-col md:flex-row items-center gap-3">
            <div className="relative w-full md:flex-grow">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm chiến binh xanh theo tên hoặc quốc gia..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs border border-slate-200 dark:border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto flex-shrink-0">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="text-xs border border-slate-200 dark:border-slate-800 rounded-2xl px-3 py-2.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 w-full md:w-36"
              >
                <option value="all">Quốc gia (Tất cả)</option>
                <option value="Vietnam">Việt Nam</option>
                <option value="Sweden">Thụy Điển</option>
                <option value="Japan">Nhật Bản</option>
                <option value="United Kingdom">Vương Quốc Anh</option>
                <option value="Singapore">Singapore</option>
                <option value="Germany">Đức</option>
              </select>

              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value)}
                className="text-xs border border-slate-200 dark:border-slate-800 rounded-2xl px-3 py-2.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 w-full md:w-36"
              >
                <option value="all">Cấp bậc (Tất cả)</option>
                <option value="ambassador">Net-Zero (100kg+)</option>
                <option value="master">Bậc thầy (40kg - 100kg)</option>
                <option value="knight">Hiệp sĩ (15kg - 40kg)</option>
                <option value="ranger">Chiến binh (5kg - 15kg)</option>
                <option value="sprout">Mầm non (dưới 5kg)</option>
              </select>
            </div>
          </div>

          {/* Main Leaderboard Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center text-[10px] text-slate-450 dark:text-slate-500 font-extrabold uppercase tracking-widest pb-3 border-b border-slate-50 dark:border-slate-850">
              <span>Hạng & Đại sứ toàn cầu</span>
              <div className="flex items-center gap-12">
                <span className="hidden sm:inline">CO₂ TRÁNH THẢI</span>
                <span>TƯƠNG TÁC / CỔ VŨ</span>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-850">
              {processedRoster.length > 0 ? (
                processedRoster.map((item, index) => {
                  const isCurUser = item.isUser === true;
                  
                  // Calculate raw index position on full roster sorted by CO2
                  const rosterAll = getFullRoster().sort((a, b) => b.co2Saved - a.co2Saved);
                  const displayRank = rosterAll.findIndex(r => r.id === item.id) + 1;

                  return (
                    <div
                      key={item.id}
                      className={`py-3.5 flex items-center justify-between px-3 rounded-2xl transition-all ${
                        isCurUser
                          ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-100/35"
                          : "hover:bg-slate-50/50 dark:hover:bg-slate-950/20"
                      }`}
                    >
                      {/* Left: Info and Rank */}
                      <div className="flex items-center space-x-3 min-w-0">
                        {/* Position badge */}
                        <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                          displayRank === 1 ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-450" :
                          displayRank === 2 ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-350" :
                          displayRank === 3 ? "bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-450" :
                          "bg-slate-50 text-slate-450 dark:bg-slate-900 dark:text-slate-500"
                        }`}>
                          {displayRank}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs" title={item.country}>{item.flag}</span>
                            <span className={`text-xs truncate ${isCurUser ? 'text-emerald-800 dark:text-emerald-450 font-black' : 'text-slate-800 dark:text-slate-100 font-bold'}`}>
                              {item.name}
                            </span>
                            {isCurUser && (
                              <span className="bg-emerald-500 text-white text-[8px] font-black tracking-widest px-1.5 py-0.5 rounded-md uppercase">
                                Bạn
                              </span>
                            )}
                          </div>
                          <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-0.5">
                            {item.title}
                          </span>
                        </div>
                      </div>

                      {/* Right: Carbon avoided & Cheering Interaction */}
                      <div className="flex items-center gap-6 sm:gap-12 flex-shrink-0">
                        
                        {/* CO2 Stats */}
                        <div className="text-right flex flex-col">
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-450">
                            -{item.co2Saved.toFixed(1)} kg
                          </span>
                          <span className="text-[8px] text-slate-400 tracking-tight">Giảm phát</span>
                        </div>

                        {/* Interactive Hearts Cheer button */}
                        <button
                          onClick={() => handleCheerCompetitor(item.id)}
                          className={`p-2 rounded-xl border flex items-center gap-1 transition-all cursor-pointer ${
                            isCurUser
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                              : item.hearts > 60
                                ? "bg-rose-50 border-rose-100 text-rose-500 dark:bg-rose-950/30 dark:border-rose-900/40 hover:bg-rose-100/30"
                                : "bg-slate-50/50 border-slate-100 text-slate-400 dark:bg-slate-900 dark:border-slate-850 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-100"
                          }`}
                          title="Tặng tim cổ vũ nỗ lực sinh thái!"
                        >
                          <Heart className={`h-3.5 w-3.5 ${item.hearts > 0 ? "fill-current" : ""}`} />
                          <span className="text-[10px] font-black">{item.hearts}</span>
                        </button>

                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center space-y-2">
                  <Globe className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto animate-pulse" />
                  <h4 className="text-slate-700 dark:text-slate-300 text-xs font-bold">Không tìm thấy đại sứ phù hợp</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">Thử nới lỏng từ khóa tìm kiếm hoặc đặt lại các bộ lọc cấp độ.</p>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Right Column (4 cols): Gamified Averages Visual Comparison */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <div>
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">So sánh vị thế sinh thái</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                Lượng CO₂ giảm thiểu thực tế của bạn so với mức trung bình các Đại sứ trên nền tảng.
              </p>
            </div>

            {/* Recharts vertical / horizontal comparison */}
            <div className="h-44 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} layout="vertical" margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" opacity={0.15} />
                  <XAxis type="number" stroke="#94a3b8" className="text-[9px]" />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" className="font-bold text-[10px]" />
                  <Tooltip formatter={(value) => [`${value} kg`, "CO₂ tránh"]} />
                  <Bar dataKey="co2" radius={[0, 4, 4, 0]} maxBarSize={16}>
                    {comparisonChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Insights panel */}
            <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-450 leading-relaxed">
                <Sparkles className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>
                  {totalCO2Saved >= globalAverage ? (
                    <span>Tuyệt vời! Bạn đang vượt mức trung bình toàn cầu <strong>{(totalCO2Saved - globalAverage).toFixed(1)} kg CO₂e</strong>. Hãy tiếp tục bảo vệ màu xanh!</span>
                  ) : (
                    <span>Bạn chỉ cách mức trung bình toàn cầu <strong>{(globalAverage - totalCO2Saved).toFixed(1)} kg CO₂e</strong>. Tích lũy thêm một vài phân loại rác để đuổi kịp nhé!</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/30 p-5 rounded-3xl border border-slate-100 dark:border-slate-800/80 space-y-3">
            <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-350 flex items-center gap-1.5">
              <Info className="h-4 w-4 text-emerald-500" />
              <span>Tiêu chuẩn Tính điểm sinh thái</span>
            </h5>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-relaxed space-y-1">
              Điểm số CO₂ được cập nhật tự động bằng cách cộng dồn hai hoạt động chính:
              <br />• <strong>Quét nhận diện AI:</strong> Ước tính trung bình giảm thiểu <strong>1.2 kg CO₂e</strong> cho mỗi lần quét rác chuẩn xác.
              <br />• <strong>Nhật ký phân loại:</strong> Tính toán chính xác dựa trên khối lượng vật liệu thực tế nhân với hệ số phát thải quy chuẩn quốc gia.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
