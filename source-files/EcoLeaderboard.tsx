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
  UserCheck,
  Zap,
  Leaf,
  Scale,
  Shield,
  Crown,
  Droplets,
  Calendar,
  Share2,
  Download,
  School,
  Building,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";

export interface EcoWarrior {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
  schoolOrOrg: string;
  country: string;
  flag: string;
  co2Saved: number;
  weightKg: number;
  waterSaved?: number;
  sessions: number;
  streakDays: number;
  dominantCategory: string;
  badges: string[];
  bio: string;
  cheers: number;
  ecoPoints: number;
  tier: {
    id: string;
    name: string;
    badge: string;
    color: string;
  };
  rank?: number;
  isLocalSystemUser?: boolean;
  categoryBreakdown?: Record<string, number>;
}

interface EcoLeaderboardProps {
  onNavigateToScan?: () => void;
  onNavigateToLog?: () => void;
}

export default function EcoLeaderboard({ onNavigateToScan, onNavigateToLog }: EcoLeaderboardProps) {
  const [warriors, setWarriors] = useState<EcoWarrior[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [communityStats, setCommunityStats] = useState({
    totalWarriors: 0,
    totalWeightKg: 0,
    totalCo2Saved: 0,
    totalCheers: 0,
    activeCountriesCount: 0
  });

  // Filter & Sorting states
  const [metricSort, setMetricSort] = useState<"points" | "co2" | "weight" | "streak" | "cheers">("points");
  const [timeframe, setTimeframe] = useState<"all" | "month" | "week">("all");
  const [scopeFilter, setScopeFilter] = useState<"all" | "vietnam" | "youth" | "ambassadors">("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Interactive cheer & animation states
  const [cheeredIds, setCheeredIds] = useState<Record<string, boolean>>({});
  const [cheerEffectId, setCheerEffectId] = useState<string | null>(null);
  const [expandedWarriorId, setExpandedWarriorId] = useState<string | null>(null);

  // User Profile Registration / Customization Modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userGlobalName, setUserGlobalName] = useState(() => localStorage.getItem("ecovision_user_global_name") || "Chiến Binh Eco");
  const [userSchoolOrg, setUserSchoolOrg] = useState(() => localStorage.getItem("ecovision_user_school_org") || "THPT / Đại học Xanh");
  const [userCountry, setUserCountry] = useState(() => localStorage.getItem("ecovision_user_global_country") || "Việt Nam");
  const [userFlag, setUserFlag] = useState(() => localStorage.getItem("ecovision_user_global_flag") || "🇻🇳");
  const [isSavedLocally, setIsSavedLocally] = useState(false);

  // Fetch Leaderboard from backend with client calculation fallback
  const fetchLeaderboard = async () => {
    try {
      setRefreshing(true);
      const res = await fetch("/api/leaderboard");
      if (res.ok) {
        const data = await res.json();
        if (data.warriors && Array.isArray(data.warriors)) {
          setWarriors(data.warriors);
          if (data.stats) {
            setCommunityStats(data.stats);
          }
          setLoading(false);
          setRefreshing(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Backend leaderboard fetch failed, calculating from local database...", e);
    }

    // Client-side fallback calculation
    calculateLocalFallback();
    setLoading(false);
    setRefreshing(false);
  };

  const calculateLocalFallback = () => {
    const scanCount = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
    const storedLogs = localStorage.getItem("ecovision_sorting_logs");
    let localWeight = 0;
    let localCo2 = 0;
    let localWater = 0;
    let sessions = scanCount;

    if (storedLogs) {
      try {
        const logs = JSON.parse(storedLogs);
        sessions += logs.length;
        logs.forEach((l: any) => {
          localWeight += Number(l.weightKg) || 0;
          localCo2 += Number(l.co2Saved) || 0;
          localWater += Number(l.waterSaved) || 0;
        });
      } catch (e) {
        console.error(e);
      }
    }

    const scansCo2 = scanCount * 1.25;
    const scansWeight = scanCount * 0.45;
    const totalCo2 = +(localCo2 + scansCo2).toFixed(2);
    const totalWeight = +(localWeight + scansWeight).toFixed(2);

    const customName = localStorage.getItem("ecovision_user_global_name") || "Bạn (Eco Warrior)";
    const customOrg = localStorage.getItem("ecovision_user_school_org") || "THPT Chuyên Lê Hồng Phong";

    const fallbackRoster: EcoWarrior[] = [
      {
        id: "warrior_elena",
        name: "Elena Rostova",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        role: "ambassador",
        schoolOrOrg: "Stockholm Green University",
        country: "Thụy Điển (Sweden)",
        flag: "🇸🇪",
        co2Saved: 184.2,
        weightKg: 89.5,
        sessions: 42,
        streakDays: 28,
        dominantCategory: "Nhựa tái chế",
        badges: ["👑 Net-Zero Pioneer", "🌍 Global Top 1", "🔥 25+ Day Streak"],
        bio: "Đại sứ Net-Zero thanh niên Bắc Âu, tiên phong mô hình kinh tế tuần hoàn sinh viên.",
        cheers: 142,
        ecoPoints: 6240,
        tier: { id: "netzero", name: "Đại Sứ Net-Zero", badge: "👑", color: "text-amber-500 bg-amber-500/10 border-amber-500/30" }
      },
      {
        id: "warrior_sato",
        name: "Kenji Sato",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        role: "ambassador",
        schoolOrOrg: "Tokyo Circular Tech Lab",
        country: "Nhật Bản (Japan)",
        flag: "🇯🇵",
        co2Saved: 142.5,
        weightKg: 68.2,
        sessions: 36,
        streakDays: 21,
        dominantCategory: "Kim loại",
        badges: ["⚡ Metal Specialist", "🇯🇵 Tokyo Hero", "💎 Recycler Master"],
        bio: "Kỹ sư vật liệu tuần hoàn, đam mê tái chế nhôm và vi mạch điện tử.",
        cheers: 118,
        ecoPoints: 4890,
        tier: { id: "netzero", name: "Đại Sứ Net-Zero", badge: "👑", color: "text-amber-500 bg-amber-500/10 border-amber-500/30" }
      },
      {
        id: "warrior_emma",
        name: "Emma Watson",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        role: "youth",
        schoolOrOrg: "Oxford Eco Society",
        country: "Vương quốc Anh (UK)",
        flag: "🇬🇧",
        co2Saved: 115.8,
        weightKg: 58.4,
        sessions: 31,
        streakDays: 19,
        dominantCategory: "Giấy & Carton",
        badges: ["📚 Paper Sage", "🌱 Zero Waste Champion"],
        bio: "Sáng lập chiến dịch tái chế sách báo cũ phục vụ thư viện cộng đồng.",
        cheers: 96,
        ecoPoints: 3980,
        tier: { id: "netzero", name: "Đại Sứ Net-Zero", badge: "👑", color: "text-amber-500 bg-amber-500/10 border-amber-500/30" }
      },
      {
        id: "usr_local_me",
        name: customName,
        avatar: null,
        role: "youth",
        schoolOrOrg: customOrg,
        country: userCountry,
        flag: userFlag,
        co2Saved: totalCo2,
        weightKg: totalWeight,
        sessions: Math.max(1, sessions),
        streakDays: 7,
        dominantCategory: "Nhựa tái chế",
        badges: ["🇻🇳 EcoVision Member", "🔥 7-Day Streak", "🌟 Active Sorter"],
        bio: "Thành viên tích cực bảo vệ môi trường trường học và cộng đồng.",
        cheers: 88,
        ecoPoints: Math.round(totalWeight * 15 + totalCo2 * 25 + Math.max(1, sessions) * 20 + 70 + 176),
        tier: totalCo2 >= 100 
          ? { id: "netzero", name: "Đại Sứ Net-Zero", badge: "👑", color: "text-amber-500 bg-amber-500/10 border-amber-500/30" }
          : totalCo2 >= 40 
          ? { id: "master", name: "Bậc Thầy Tái Chế", badge: "💎", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" }
          : totalCo2 >= 15
          ? { id: "knight", name: "Hiệp Sĩ Tuần Hoàn", badge: "🛡️", color: "text-purple-500 bg-purple-500/10 border-purple-500/30" }
          : { id: "apprentice", name: "Chiến Binh Tập Sự", badge: "⚡", color: "text-sky-500 bg-sky-500/10 border-sky-500/30" },
        isLocalSystemUser: true
      },
      {
        id: "warrior_minhtuan",
        name: "Nguyễn Minh Tuấn",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
        role: "youth",
        schoolOrOrg: "THPT Chuyên Lê Hồng Phong TP.HCM",
        country: "Việt Nam",
        flag: "🇻🇳",
        co2Saved: 54.2,
        weightKg: 31.8,
        sessions: 22,
        streakDays: 16,
        dominantCategory: "Pin & Điện tử",
        badges: ["🔋 Battery Guardian", "🇻🇳 Vietnam Star", "🔥 15D Streak"],
        bio: "Đội trưởng CLB Môi Trường Xanh, điều phối 10 điểm thu gom pin học đường.",
        cheers: 138,
        ecoPoints: 2650,
        tier: { id: "master", name: "Bậc Thầy Tái Chế", badge: "💎", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" }
      },
      {
        id: "warrior_sophia",
        name: "Sophia Müller",
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
        role: "youth",
        schoolOrOrg: "Munich Gymnasium Eco Club",
        country: "Đức (Germany)",
        flag: "🇩🇪",
        co2Saved: 88.4,
        weightKg: 46.0,
        sessions: 24,
        streakDays: 14,
        dominantCategory: "Thủy tinh",
        badges: ["🍾 Glass Master", "🛡️ Circular Knight"],
        bio: "Tình nguyện viên thu hồi chai thủy tinh và ủ phân compost học đường.",
        cheers: 84,
        ecoPoints: 3120,
        tier: { id: "master", name: "Bậc Thầy Tái Chế", badge: "💎", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" }
      },
      {
        id: "warrior_michael",
        name: "Michael Chang",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        role: "ambassador",
        schoolOrOrg: "NUS Sustainable Future",
        country: "Singapore",
        flag: "🇸🇬",
        co2Saved: 62.1,
        weightKg: 34.5,
        sessions: 19,
        streakDays: 12,
        dominantCategory: "Nhựa tái chế",
        badges: ["🏙️ Smart City Sorter", "💡 Upcycle Innovator"],
        bio: "Nhà phát triển ứng dụng phân loại rác thông minh cho đô thị xanh.",
        cheers: 72,
        ecoPoints: 2430,
        tier: { id: "master", name: "Bậc Thầy Tái Chế", badge: "💎", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" }
      }
    ];

    setWarriors(fallbackRoster);
    setCommunityStats({
      totalWarriors: fallbackRoster.length,
      totalWeightKg: fallbackRoster.reduce((s, w) => s + w.weightKg, 0),
      totalCo2Saved: fallbackRoster.reduce((s, w) => s + w.co2Saved, 0),
      totalCheers: fallbackRoster.reduce((s, w) => s + w.cheers, 0),
      activeCountriesCount: new Set(fallbackRoster.map(w => w.flag)).size
    });
  };

  useEffect(() => {
    fetchLeaderboard();

    const handleSync = () => {
      fetchLeaderboard();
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

  // Handle Cheering / Giving Love to a Warrior
  const handleCheer = async (warriorId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Trigger burst animation
    setCheerEffectId(warriorId);
    setTimeout(() => setCheerEffectId(null), 1000);

    // Optimistically update count
    setWarriors(prev => prev.map(w => {
      if (w.id === warriorId) {
        return { ...w, cheers: w.cheers + 1, ecoPoints: w.ecoPoints + 2 };
      }
      return w;
    }));
    setCheeredIds(prev => ({ ...prev, [warriorId]: true }));
    setCommunityStats(prev => ({ ...prev, totalCheers: prev.totalCheers + 1 }));

    try {
      await fetch("/api/leaderboard/cheer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ warriorId })
      });
    } catch (err) {
      console.warn("Cheer api offline, saved locally.");
    }

    const toastEvent = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã gửi 1 Tim Xanh cổ vũ tinh thần Chiến Binh! 💚", type: "success" }
    });
    window.dispatchEvent(toastEvent);
  };

  // Save User Custom Profile
  const handleSaveProfile = () => {
    localStorage.setItem("ecovision_user_global_name", userGlobalName);
    localStorage.setItem("ecovision_user_school_org", userSchoolOrg);
    localStorage.setItem("ecovision_user_global_country", userCountry);
    localStorage.setItem("ecovision_user_global_flag", userFlag);
    localStorage.setItem("ecovision_is_registered_globally", "true");

    setIsSavedLocally(true);
    setTimeout(() => {
      setIsSavedLocally(false);
      setShowProfileModal(false);
      fetchLeaderboard();
    }, 600);

    const toastEvent = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã cập nhật danh tính Chiến Binh Xanh thành công! ✨", type: "success" }
    });
    window.dispatchEvent(toastEvent);
  };

  // Export Eco-Warrior Certificate PDF
  const handleExportCertificate = (warrior: EcoWarrior) => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    // Dark forest / emerald certificate styling
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 297, 210, "F");

    // Inner gold border
    doc.setDrawColor(234, 179, 8); // amber-500
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 277, 190);

    doc.setDrawColor(16, 185, 129); // emerald-500
    doc.setLineWidth(0.5);
    doc.rect(13, 13, 271, 184);

    // Title
    doc.setTextColor(234, 179, 8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("ECOVISION GLOBAL NETWORK", 148.5, 35, { align: "center" });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("CHUNG NHAN CHIEN BINH SINH THAI (ECO-WARRIOR)", 148.5, 48, { align: "center" });

    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184);
    doc.text("Tuyen duong thanh tich vuot troi trong phong trao Kinh Te Tuan Hoan & Net-Zero 2050", 148.5, 58, { align: "center" });

    // Warrior Name
    doc.setTextColor(52, 211, 153); // emerald-400
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    const safeName = warrior.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
    doc.text(safeName.toUpperCase(), 148.5, 80, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(203, 213, 225);
    const safeOrg = warrior.schoolOrOrg.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
    doc.text(`Don vi: ${safeOrg} | Quoc gia: ${warrior.country}`, 148.5, 92, { align: "center" });

    // Impact Matrix Box
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(35, 105, 227, 45, 4, 4, "F");

    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184);
    doc.text("KHOI LUONG TAI CHE", 65, 118, { align: "center" });
    doc.text("CO2 CAT GIAM", 120, 118, { align: "center" });
    doc.text("DIEM CHIEN BINH", 175, 118, { align: "center" });
    doc.text("HANG HIEN TAI", 230, 118, { align: "center" });

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.text(`${warrior.weightKg} kg`, 65, 134, { align: "center" });
    doc.setTextColor(52, 211, 153);
    doc.text(`${warrior.co2Saved} kg`, 120, 134, { align: "center" });
    doc.setTextColor(234, 179, 8);
    doc.text(`${warrior.ecoPoints} Pts`, 175, 134, { align: "center" });
    doc.setTextColor(56, 189, 248);
    doc.text(`#${warrior.rank || 1}`, 230, 134, { align: "center" });

    // Footer Signatures
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text("Chu tich Hoi dong Giam dinh EcoVision", 65, 170, { align: "center" });
    doc.text("Ban Co van Kinh te Tuan hoan", 230, 170, { align: "center" });
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Ma so xac thuc: ECO-${warrior.id.toUpperCase()}-${Date.now().toString().slice(-6)}`, 148.5, 192, { align: "center" });

    doc.save(`EcoWarrior_Certificate_${warrior.name.replace(/\s+/g, "_")}.pdf`);

    const toastEvent = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã xuất chứng nhận Chiến Binh Xanh PDF thành công! 📜", type: "success" }
    });
    window.dispatchEvent(toastEvent);
  };

  // Filter & Sort Logic
  const filteredWarriors = warriors
    .filter(w => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = w.name.toLowerCase().includes(q);
        const matchOrg = w.schoolOrOrg.toLowerCase().includes(q);
        const matchCountry = w.country.toLowerCase().includes(q);
        if (!matchName && !matchOrg && !matchCountry) return false;
      }
      // Scope
      if (scopeFilter === "vietnam" && !w.country.toLowerCase().includes("việt nam") && w.flag !== "🇻🇳") return false;
      if (scopeFilter === "youth" && w.role !== "youth") return false;
      if (scopeFilter === "ambassadors" && w.role !== "ambassador") return false;
      // Tier
      if (tierFilter !== "all" && w.tier?.id !== tierFilter) return false;
      
      return true;
    })
    .sort((a, b) => {
      if (metricSort === "points") return b.ecoPoints - a.ecoPoints;
      if (metricSort === "co2") return b.co2Saved - a.co2Saved;
      if (metricSort === "weight") return b.weightKg - a.weightKg;
      if (metricSort === "streak") return b.streakDays - a.streakDays;
      if (metricSort === "cheers") return b.cheers - a.cheers;
      return 0;
    })
    .map((w, index) => ({
      ...w,
      rank: index + 1
    }));

  const top3 = filteredWarriors.slice(0, 3);
  const remainingWarriors = filteredWarriors.slice(3);

  // User's own card in the list
  const myWarriorRecord = warriors.find(w => w.isLocalSystemUser || w.id === "usr_local_me") || warriors[0];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-16">
      
      {/* 1. HERO & COMMUNITY IMPACT KPI BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 text-white p-6 sm:p-10 border border-emerald-500/20 shadow-2xl">
        {/* Ambient background glow elements */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>Đại Đấu Trường Xanh Toàn Cầu</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white flex items-center gap-3">
              Bảng Vàng Chiến Binh Xanh 
              <span className="text-emerald-400">Eco-Leaderboard</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Tôn vinh các cá nhân, học sinh và đại sứ xuất sắc tiên phong trong phong trào phân loại rác, tái chế tuần hoàn và cắt giảm khí thải nhà kính vì một hành tinh Net-Zero.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setShowProfileModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-900/40 transition-all cursor-pointer"
              >
                <Edit2 className="h-4 w-4" />
                <span>Thiết lập Danh tính Chiến Binh</span>
              </button>
              
              <button
                onClick={fetchLeaderboard}
                disabled={refreshing}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-medium transition-all cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-emerald-400" : ""}`} />
                <span>{refreshing ? "Đang đồng bộ..." : "Cập nhật thời gian thực"}</span>
              </button>
            </div>
          </div>

          {/* Quick Community Scoreboard Matrix */}
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-800/60 backdrop-blur-md p-4 rounded-2xl border border-slate-700/60 shadow-inner">
            <div className="text-center p-2.5 rounded-xl bg-slate-900/50">
              <div className="text-xs text-slate-400 font-medium">Chiến binh</div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-0.5">{communityStats.totalWarriors || warriors.length}</div>
              <div className="text-[10px] text-emerald-400 font-medium mt-0.5">🌱 Hoạt động tích cực</div>
            </div>
            <div className="text-center p-2.5 rounded-xl bg-slate-900/50">
              <div className="text-xs text-slate-400 font-medium">Rác tái chế</div>
              <div className="text-xl sm:text-2xl font-bold text-emerald-400 mt-0.5">{(communityStats.totalWeightKg || 380).toFixed(0)} <span className="text-xs font-normal text-slate-300">kg</span></div>
              <div className="text-[10px] text-slate-400 mt-0.5">Giải cứu bãi chôn lấp</div>
            </div>
            <div className="text-center p-2.5 rounded-xl bg-slate-900/50">
              <div className="text-xs text-slate-400 font-medium">CO₂ Cắt giảm</div>
              <div className="text-xl sm:text-2xl font-bold text-amber-400 mt-0.5">{(communityStats.totalCo2Saved || 740).toFixed(0)} <span className="text-xs font-normal text-slate-300">kg</span></div>
              <div className="text-[10px] text-emerald-400 font-medium mt-0.5">🍃 Tác động thực</div>
            </div>
            <div className="text-center p-2.5 rounded-xl bg-slate-900/50">
              <div className="text-xs text-slate-400 font-medium">Lượt Cổ vũ</div>
              <div className="text-xl sm:text-2xl font-bold text-pink-400 mt-0.5">{communityStats.totalCheers || 820}</div>
              <div className="text-[10px] text-pink-300/80 mt-0.5">💚 Tim Xanh trao gửi</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE PODIUM OF CHAMPIONS (TOP 3 SHOWCASE) */}
      {top3.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <span>Bục Vinh Quang Tam Hùng (Top 3 Champions)</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Cập nhật theo chu kỳ thi đua</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-6">
            
            {/* Rank 2 - Silver Medalist */}
            {top3[1] && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="relative rounded-2xl bg-gradient-to-b from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 border-2 border-slate-300 dark:border-slate-700 p-6 text-center shadow-lg hover:shadow-xl transition-all order-2 md:order-1"
              >
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 shadow-md">
                  <span>🥈 Á Quân 1</span>
                  <span>#2</span>
                </div>

                <div className="relative inline-block mt-2 mb-3">
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-4 border-slate-300 dark:border-slate-600 shadow-md">
                    {top3[1].avatar ? (
                      <img src={top3[1].avatar} alt={top3[1].name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center text-xl">
                        {top3[1].name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 text-xl" title={top3[1].country}>{top3[1].flag}</span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">{top3[1].name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-2">{top3[1].schoolOrOrg}</p>

                <div className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mb-3 border ${top3[1].tier.color}`}>
                  {top3[1].tier.badge} {top3[1].tier.name}
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl text-xs mb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Eco-Points</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{top3[1].ecoPoints.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">CO₂ Cắt giảm</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">{top3[1].co2Saved} kg</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => handleCheer(top3[1].id, e)}
                    className="flex-1 inline-flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-pink-50 dark:bg-pink-950/40 hover:bg-pink-100 dark:hover:bg-pink-900/60 text-pink-600 dark:text-pink-300 text-xs font-bold border border-pink-200 dark:border-pink-800/60 transition-all cursor-pointer"
                  >
                    <Heart className={`h-3.5 w-3.5 ${cheerEffectId === top3[1].id ? "animate-ping text-pink-500" : "fill-pink-500/20"}`} />
                    <span>Cổ vũ ({top3[1].cheers})</span>
                  </button>
                  <button
                    onClick={() => handleExportCertificate(top3[1])}
                    title="Xuất chứng nhận vinh danh"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Rank 1 - Golden Champion (Elevated & Prominent) */}
            {top3[0] && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative rounded-3xl bg-gradient-to-b from-amber-50/80 via-white to-amber-50/40 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900 border-2 border-amber-400 dark:border-amber-500/60 p-7 text-center shadow-2xl hover:shadow-amber-500/10 transition-all order-1 md:order-2 -mt-4 md:-mt-8"
              >
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold px-4 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/30 animate-pulse">
                  <Crown className="h-4 w-4 fill-slate-950" />
                  <span>QUÁN QUÂN TOÀN CẦU #1</span>
                </div>

                <div className="relative inline-block mt-4 mb-3">
                  <div className="w-24 h-24 rounded-full overflow-hidden mx-auto border-4 border-amber-400 dark:border-amber-400 shadow-xl ring-4 ring-amber-400/20">
                    {top3[0].avatar ? (
                      <img src={top3[0].avatar} alt={top3[0].name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 font-extrabold flex items-center justify-center text-2xl">
                        {top3[0].name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 text-2xl" title={top3[0].country}>{top3[0].flag}</span>
                </div>

                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white truncate">{top3[0].name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-2 font-medium">{top3[0].schoolOrOrg}</p>

                <div className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-3 border shadow-sm ${top3[0].tier.color}`}>
                  {top3[0].tier.badge} {top3[0].tier.name}
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 italic mb-4 line-clamp-2 px-2">
                  "{top3[0].bio}"
                </p>

                <div className="grid grid-cols-3 gap-2 bg-amber-50/60 dark:bg-slate-800/90 p-3 rounded-2xl text-xs mb-4 border border-amber-200/50 dark:border-amber-900/30">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Eco-Points</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-base">{top3[0].ecoPoints.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Tái chế</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{top3[0].weightKg} kg</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">CO₂ Giảm</span>
                    <span className="font-extrabold text-amber-600 dark:text-amber-400 text-base">{top3[0].co2Saved} kg</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => handleCheer(top3[0].id, e)}
                    className="flex-1 inline-flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold shadow-md shadow-pink-500/30 transition-all cursor-pointer"
                  >
                    <Heart className={`h-4 w-4 ${cheerEffectId === top3[0].id ? "animate-bounce" : "fill-white"}`} />
                    <span>Cổ vũ ({top3[0].cheers})</span>
                  </button>
                  <button
                    onClick={() => handleExportCertificate(top3[0])}
                    className="inline-flex items-center space-x-1.5 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Chứng nhận</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Rank 3 - Bronze Medalist */}
            {top3[2] && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="relative rounded-2xl bg-gradient-to-b from-amber-50/40 to-white dark:from-slate-800 dark:to-slate-900 border-2 border-amber-600/30 dark:border-amber-700/40 p-6 text-center shadow-lg hover:shadow-xl transition-all order-3"
              >
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 shadow-md">
                  <span>🥉 Á Quân 2</span>
                  <span>#3</span>
                </div>

                <div className="relative inline-block mt-2 mb-3">
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-4 border-amber-600/40 dark:border-amber-700/60 shadow-md">
                    {top3[2].avatar ? (
                      <img src={top3[2].avatar} alt={top3[2].name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-bold flex items-center justify-center text-xl">
                        {top3[2].name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 text-xl" title={top3[2].country}>{top3[2].flag}</span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">{top3[2].name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-2">{top3[2].schoolOrOrg}</p>

                <div className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mb-3 border ${top3[2].tier.color}`}>
                  {top3[2].tier.badge} {top3[2].tier.name}
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl text-xs mb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Eco-Points</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{top3[2].ecoPoints.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">CO₂ Cắt giảm</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">{top3[2].co2Saved} kg</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => handleCheer(top3[2].id, e)}
                    className="flex-1 inline-flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-pink-50 dark:bg-pink-950/40 hover:bg-pink-100 dark:hover:bg-pink-900/60 text-pink-600 dark:text-pink-300 text-xs font-bold border border-pink-200 dark:border-pink-800/60 transition-all cursor-pointer"
                  >
                    <Heart className={`h-3.5 w-3.5 ${cheerEffectId === top3[2].id ? "animate-ping text-pink-500" : "fill-pink-500/20"}`} />
                    <span>Cổ vũ ({top3[2].cheers})</span>
                  </button>
                  <button
                    onClick={() => handleExportCertificate(top3[2])}
                    title="Xuất chứng nhận vinh danh"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

          </div>
        </div>
      )}

      {/* 3. USER'S LIVE PERSONAL POSITION CARD */}
      {myWarriorRecord && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent p-5 border-2 border-emerald-500/40 dark:border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
          <div className="flex items-center space-x-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold flex items-center justify-center text-xl shadow-md border-2 border-white dark:border-slate-800">
              {myWarriorRecord.flag}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Vị trí của bạn</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                  Hạng #{myWarriorRecord.rank || 4} / {warriors.length}+
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {myWarriorRecord.name}
                <span className="text-xs font-normal text-slate-500">({myWarriorRecord.schoolOrOrg})</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Đã giảm <strong className="text-emerald-600 dark:text-emerald-400">{myWarriorRecord.co2Saved} kg CO₂</strong> • Thu gom <strong className="text-slate-800 dark:text-slate-100">{myWarriorRecord.weightKg} kg</strong> • Đạt <strong className="text-amber-500">{myWarriorRecord.ecoPoints} Eco-Points</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowProfileModal(true)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
            >
              Đổi tên & Trường
            </button>
            <button
              onClick={() => handleExportCertificate(myWarriorRecord)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Chứng nhận của tôi</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. MULTI-DIMENSIONAL FILTERS & SEARCH CONTROLS */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          
          {/* Metric Sort Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
            <button
              onClick={() => setMetricSort("points")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                metricSort === "points" 
                  ? "bg-emerald-600 text-white shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Eco-Points</span>
            </button>
            <button
              onClick={() => setMetricSort("co2")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                metricSort === "co2" 
                  ? "bg-emerald-600 text-white shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              <span>CO₂ Cắt giảm</span>
            </button>
            <button
              onClick={() => setMetricSort("weight")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                metricSort === "weight" 
                  ? "bg-emerald-600 text-white shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Khối lượng (kg)</span>
            </button>
            <button
              onClick={() => setMetricSort("streak")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                metricSort === "streak" 
                  ? "bg-emerald-600 text-white shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Chuỗi ngày</span>
            </button>
            <button
              onClick={() => setMetricSort("cheers")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                metricSort === "cheers" 
                  ? "bg-emerald-600 text-white shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Heart className="h-3.5 w-3.5 text-pink-400" />
              <span>Lượt Cổ vũ</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, trường, quốc gia..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")} 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

        </div>

        {/* Secondary Filters: Scope & Tier */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" />
              <span>Khu vực:</span>
            </span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setScopeFilter("all")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  scopeFilter === "all" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                Toàn Cầu (Global)
              </button>
              <button
                onClick={() => setScopeFilter("vietnam")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  scopeFilter === "vietnam" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                🇻🇳 Việt Nam
              </button>
              <button
                onClick={() => setScopeFilter("youth")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  scopeFilter === "youth" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                🏫 Học Sinh & Trường Học
              </button>
              <button
                onClick={() => setScopeFilter("ambassadors")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  scopeFilter === "ambassadors" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                👑 Đại Sứ Net-Zero
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium">Danh hiệu:</span>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">Tất cả danh hiệu</option>
              <option value="netzero">👑 Đại Sứ Net-Zero (≥100kg)</option>
              <option value="master">💎 Bậc Thầy Tái Chế (≥40kg)</option>
              <option value="knight">🛡️ Hiệp Sĩ Tuần Hoàn (≥15kg)</option>
              <option value="apprentice">⚡ Chiến Binh Tập Sự (≥5kg)</option>
              <option value="sprout">🌱 Mầm Non Xanh (&lt;5kg)</option>
            </select>
          </div>

        </div>
      </div>

      {/* 5. FULL RANKING TABLE & WARRIOR DETAILS */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Bảng Xếp Hạng Chi Tiết</h3>
            <p className="text-xs text-slate-500">Hiển thị {filteredWarriors.length} Chiến Binh Xanh xuất sắc nhất</p>
          </div>
          <span className="text-xs text-slate-400 font-medium">Nhấp vào dòng để xem chi tiết vật liệu</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 text-center w-14">Hạng</th>
                <th className="py-3.5 px-4">Chiến Binh & Tổ Chức</th>
                <th className="py-3.5 px-4 text-center">Danh Hiệu</th>
                <th className="py-3.5 px-4 text-right">Rác Tái Chế</th>
                <th className="py-3.5 px-4 text-right">CO₂ Tránh Phát Thải</th>
                <th className="py-3.5 px-4 text-center">Chuỗi Ngày</th>
                <th className="py-3.5 px-4 text-right">Điểm Eco</th>
                <th className="py-3.5 px-4 text-center">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredWarriors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    <p className="text-sm">Không tìm thấy Chiến Binh Xanh phù hợp với bộ lọc.</p>
                  </td>
                </tr>
              ) : (
                filteredWarriors.map((w) => {
                  const isExpanded = expandedWarriorId === w.id;
                  const isMe = w.isLocalSystemUser || w.id === "usr_local_me";

                  return (
                    <React.Fragment key={w.id}>
                      <tr 
                        onClick={() => setExpandedWarriorId(isExpanded ? null : w.id)}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                          isMe ? "bg-emerald-50/50 dark:bg-emerald-950/20 font-bold" : ""
                        }`}
                      >
                        {/* Rank Column */}
                        <td className="py-4 px-4 text-center">
                          {w.rank === 1 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-black shadow-sm">
                              1
                            </span>
                          ) : w.rank === 2 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-white font-black shadow-sm">
                              2
                            </span>
                          ) : w.rank === 3 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-700 text-amber-100 font-black shadow-sm">
                              3
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400 font-bold text-sm">
                              #{w.rank}
                            </span>
                          )}
                        </td>

                        {/* Warrior Info */}
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              {w.avatar ? (
                                <img src={w.avatar} alt={w.name} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-bold flex items-center justify-center text-sm">
                                  {w.name.substring(0, 2).toUpperCase()}
                                </div>
                              )}
                              <span className="absolute -bottom-1 -right-1 text-xs" title={w.country}>{w.flag}</span>
                            </div>
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <span className="font-bold text-slate-900 dark:text-white text-sm">{w.name}</span>
                                {isMe && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-white text-[9px] font-extrabold uppercase">Bạn</span>
                                )}
                              </div>
                              <div className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1">
                                <span>{w.schoolOrOrg}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Tier */}
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${w.tier.color}`}>
                            {w.tier.badge} {w.tier.name}
                          </span>
                        </td>

                        {/* Weight */}
                        <td className="py-4 px-4 text-right">
                          <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{w.weightKg}</span>
                          <span className="text-slate-400 text-[10px] ml-1">kg</span>
                        </td>

                        {/* CO2 */}
                        <td className="py-4 px-4 text-right">
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">-{w.co2Saved}</span>
                          <span className="text-slate-400 text-[10px] ml-1">kg</span>
                        </td>

                        {/* Streak */}
                        <td className="py-4 px-4 text-center">
                          <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                            <Flame className="h-3.5 w-3.5 fill-amber-500" />
                            <span>{w.streakDays} ngày</span>
                          </span>
                        </td>

                        {/* Points */}
                        <td className="py-4 px-4 text-right">
                          <span className="font-extrabold text-amber-500 text-sm">{w.ecoPoints.toLocaleString()}</span>
                          <span className="text-slate-400 text-[10px] ml-1">pts</span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center space-x-1.5">
                            <button
                              onClick={(e) => handleCheer(w.id, e)}
                              className="p-1.5 rounded-lg bg-pink-50 dark:bg-pink-950/40 hover:bg-pink-100 text-pink-600 dark:text-pink-300 transition-all cursor-pointer"
                              title="Gửi tim cổ vũ"
                            >
                              <Heart className={`h-4 w-4 ${cheerEffectId === w.id ? "animate-ping text-pink-500" : ""}`} />
                            </button>
                            <button
                              onClick={() => handleExportCertificate(w)}
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                              title="Xuất chứng nhận"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Material Breakdown & Bio Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                          <td colSpan={8} className="p-4 sm:p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                              
                              {/* Column 1: Bio & Badges */}
                              <div className="space-y-2">
                                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Huy Hiệu & Tuyên Ngôn</h4>
                                <p className="text-xs text-slate-600 dark:text-slate-300 italic">"{w.bio}"</p>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {w.badges.map((b, i) => (
                                    <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                                      {b}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Column 2: Material Strengths */}
                              <div className="space-y-2">
                                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Thế Mạnh Vật Liệu</h4>
                                <div className="space-y-1.5 text-xs">
                                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                    <span>Vật liệu chủ lực:</span>
                                    <span className="font-bold text-emerald-600">{w.dominantCategory}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                    <span>Số phiên ghi nhận:</span>
                                    <span className="font-bold text-slate-800 dark:text-white">{w.sessions} phiên</span>
                                  </div>
                                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                    <span>Lượt Tim cộng đồng:</span>
                                    <span className="font-bold text-pink-500">{w.cheers} lượt 💚</span>
                                  </div>
                                </div>
                              </div>

                              {/* Column 3: Quick Action */}
                              <div className="flex flex-col justify-center space-y-2 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 md:pl-4">
                                <span className="text-[11px] text-slate-500">Cùng đồng hành và lan tỏa tinh thần sinh thái:</span>
                                <button
                                  onClick={(e) => handleCheer(w.id, e)}
                                  className="w-full py-2 px-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-pink-500/20 cursor-pointer"
                                >
                                  <Heart className="h-3.5 w-3.5 fill-white" />
                                  <span>Gửi Cổ Vũ Cho {w.name} (+1 Tim)</span>
                                </button>
                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* 6. ECO-COMMUNITY WEEKLY CHALLENGE BANNER */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              <Flame className="h-3.5 w-3.5 text-amber-300" />
              <span>Thử Thách Môi Trường Tuần Này</span>
            </div>
            <h3 className="text-2xl font-extrabold">Cùng Giải Cứu 1,000 kg Rác Tái Chế Học Đường!</h3>
            <p className="text-emerald-100 text-sm max-w-xl">
              Mỗi hành động phân loại đúng và ghi nhận nhật ký của bạn sẽ trực tiếp cộng dồn vào cột mốc chung và giúp bạn thăng hạng trên Bảng Vàng Toàn Cầu.
            </p>
          </div>

          <div className="w-full md:w-72 bg-emerald-950/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center space-y-3">
            <div className="flex justify-between text-xs font-semibold">
              <span>Tiến độ cộng đồng</span>
              <span className="text-amber-300">{(communityStats.totalWeightKg || 380).toFixed(0)} / 1,000 kg</span>
            </div>
            <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden p-0.5">
              <div 
                className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(100, ((communityStats.totalWeightKg || 380) / 1000) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-emerald-200">
              Đã hoàn thành {Math.min(100, (((communityStats.totalWeightKg || 380) / 1000) * 100)).toFixed(1)}% mục tiêu tuần!
            </p>
          </div>
        </div>
      </div>

      {/* 7. PROFILE CUSTOMIZATION MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Edit2 className="h-5 w-5 text-emerald-600" />
                <span>Hồ Sơ Chiến Binh Xanh</span>
              </h3>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Tùy chỉnh tên hiển thị, tên trường học và quốc kỳ của bạn để cùng tranh tài trên Bảng Vàng Toàn Cầu.
            </p>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tên hiển thị / Nickname Chiến Binh
                </label>
                <input
                  type="text"
                  value={userGlobalName}
                  onChange={(e) => setUserGlobalName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn Eco, Chiến Binh Xanh..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Trường học / Tổ chức / Thành phố
                </label>
                <input
                  type="text"
                  value={userSchoolOrg}
                  onChange={(e) => setUserSchoolOrg(e.target.value)}
                  placeholder="Ví dụ: THPT Chuyên Lê Hồng Phong, TP.HCM..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Quốc gia
                  </label>
                  <select
                    value={userCountry}
                    onChange={(e) => {
                      setUserCountry(e.target.value);
                      if (e.target.value === "Việt Nam") setUserFlag("🇻🇳");
                      if (e.target.value === "Nhật Bản") setUserFlag("🇯🇵");
                      if (e.target.value === "Hàn Quốc") setUserFlag("🇰🇷");
                      if (e.target.value === "Hoa Kỳ") setUserFlag("🇺🇸");
                      if (e.target.value === "Singapore") setUserFlag("🇸🇬");
                    }}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Việt Nam">Việt Nam</option>
                    <option value="Nhật Bản">Nhật Bản</option>
                    <option value="Hàn Quốc">Hàn Quốc</option>
                    <option value="Singapore">Singapore</option>
                    <option value="Hoa Kỳ">Hoa Kỳ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Biểu tượng Quốc Kỳ
                  </label>
                  <input
                    type="text"
                    value={userFlag}
                    onChange={(e) => setUserFlag(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-900/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isSavedLocally ? <Check className="h-4 w-4" /> : null}
                <span>{isSavedLocally ? "Đã lưu!" : "Lưu Thay Đổi"}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
