import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import EcoLeaderboard from "./EcoLeaderboard";
import DailyHabitsModule from "../home/DailyHabitsModule";
import EcoBadgeEmblem from "../../components/badges/EcoBadgeEmblem";
import EcoCertificateModal from "../../components/badges/EcoCertificateModal";
import CelebrationBadgeModal from "../../components/effects/CelebrationBadgeModal";
import { triggerCelebratoryConfetti, playChimeSound } from "../../lib/celebration";
import { jsPDF } from "jspdf";
import { 
  Award, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Zap, 
  HelpCircle, 
  RefreshCw, 
  ChevronRight, 
  Trophy, 
  Users, 
  Flame, 
  Play, 
  Trash2,
  Leaf,
  Tv,
  Globe,
  Heart,
  Search,
  Filter,
  Check,
  Plus,
  Droplet,
  Shield,
  Crown,
  Activity,
  Printer,
  Calendar,
  Download
} from "lucide-react";

interface Badge {
  id: string;
  name: string;
  threshold: number;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

interface MilestoneBadge {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  isUnlocked: boolean;
  progressText: string;
  progressPercent: number;
  criterionText: string;
}

interface GlobalCompetitor {
  id: string;
  name: string;
  country: string;
  flag: string;
  count: number;
  co2Saved: number; // in kg
  title: string;
  hearts: number;
  isUser?: boolean;
}

export default function UserProgressView() {
  const [identifiedCount, setIdentifiedCount] = useState<number>(0);
  const [sortingLogs, setSortingLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"badges" | "ecowarrior" | "habits" | "leaderboard" | "history">("badges");
  const [selectedCelebrationBadge, setSelectedCelebrationBadge] = useState<any | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [streakDays, setStreakDays] = useState(3); // Simulated habit streak
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Helper to remove Vietnamese tones for Helvetica fallback
  const removeVietnameseTones = (str: string) => {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
    str = str.replace(/Ỳ|Ý|Y|Ỷ|Ỹ/g, "Y");
    str = str.replace(/Đ/g, "D");
    str = str.replace(/\u0300|\u0301|\u0309|\u0303|\u0309/g, ""); 
    str = str.replace(/\u02C6|\u0306|\u031B/g, ""); 
    return str;
  };

  const handleExportPDF = async () => {
    if (sortingLogs.length === 0) {
      const toastEvent = new CustomEvent("ecovision_show_toast", {
        detail: { text: "Không có dữ liệu nhật ký gom rác trong cơ sở dữ liệu để xuất báo cáo!", type: "error" }
      });
      window.dispatchEvent(toastEvent);
      return;
    }
    setIsExportingPDF(true);
    let unicodeFontLoaded = false;
    let doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    try {
      const fontUrl = "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/roboto/Roboto-Regular.ttf";
      const fontBoldUrl = "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/roboto/Roboto-Bold.ttf";

      const [resReg, resBold] = await Promise.all([
        fetch(fontUrl).then(r => r.arrayBuffer()),
        fetch(fontBoldUrl).then(r => r.arrayBuffer())
      ]);

      const base64Reg = btoa(
        new Uint8Array(resReg).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );
      const base64Bold = btoa(
        new Uint8Array(resBold).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      doc.addFileToVFS("Roboto-Regular.ttf", base64Reg);
      doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
      
      doc.addFileToVFS("Roboto-Bold.ttf", base64Bold);
      doc.addFont("Roboto-Bold.ttf", "Roboto", "bold");

      doc.setFont("Roboto", "normal");
      unicodeFontLoaded = true;
    } catch (err) {
      console.warn("Could not fetch Roboto font. Using Helvetica with sanitized tones.", err);
      doc.setFont("helvetica", "normal");
      unicodeFontLoaded = false;
    }

    const clean = (str: string) => {
      if (!unicodeFontLoaded) {
        return removeVietnameseTones(str);
      }
      return str;
    };

    let y = 20;

    // Header
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129); // Emerald-500
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text("ECOVISION AI - CƠ SỞ DỮ LIỆU", 20, y);

    doc.setTextColor(100, 116, 139); // Slate-500
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.text(clean("Nhật ký Phân loại & Hoạt động Sinh thái"), 190, y, { align: "right" });

    y += 4;
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.8);
    doc.line(20, y, 190, y);

    y += 12;
    // Title
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean("BÁO CÁO CƠ SỞ DỮ LIỆU NHẬT KÝ PHÂN LOẠI RÁC THẢI"), 105, y, { align: "center" });

    y += 6;
    doc.setFontSize(9);
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(clean("Dữ liệu tích lũy từ trạm thu gom và hoạt động AI của cá nhân"), 105, y, { align: "center" });

    y += 10;
    // Info Block Box
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.3);
    doc.rect(20, y, 170, 22, "FD");

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(clean("Tài khoản sinh thái:"), 24, y + 6);
    doc.text(clean("Danh hiệu:"), 24, y + 12);
    doc.text(clean("Tổng quan dữ liệu:"), 24, y + 18);

    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean(userGlobalName || "Đại Sứ EcoVision"), 58, y + 6);
    doc.text(clean(getCurrentTitle()), 58, y + 12);
    doc.text(clean(`${sortingLogs.length} phiên bàn giao rác đã ghi nhận`), 58, y + 18);

    doc.setTextColor(100, 116, 139); // Slate-500
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.text(clean("Ngày kết xuất:"), 120, y + 6);
    doc.text(clean("Mã định danh:"), 120, y + 12);

    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean(new Date().toLocaleDateString("vi-VN")), 146, y + 6);
    doc.text(`EV-DB-${Date.now().toString().slice(-6)}`, 146, y + 12);

    y += 32;

    // Cumulative Section
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean("I. TỔNG HỢP CHỈ SỐ TÁC ĐỘNG TÍCH LŨY TRONG CƠ SỞ DỮ LIỆU"), 20, y);

    y += 5;
    // Box 1
    doc.setFillColor(240, 253, 244); // Emerald-50
    doc.setDrawColor(187, 247, 208); // Emerald-200
    doc.rect(20, y, 38, 18, "FD");
    doc.setFontSize(7);
    doc.setTextColor(22, 101, 52); // Emerald-800
    doc.text(clean("TỔNG RÁC THẢI"), 39, y + 5, { align: "center" });
    doc.setFontSize(10);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(`${totalWeightKg.toFixed(2)} kg`, 39, y + 12, { align: "center" });

    // Box 2
    doc.setFillColor(240, 249, 255); // Sky-50
    doc.setDrawColor(186, 230, 253); // Sky-200
    doc.rect(63, y, 38, 18, "FD");
    doc.setFontSize(7);
    doc.setTextColor(7, 89, 133); // Sky-800
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.text(clean("CO₂ CẮT GIẢM"), 82, y + 5, { align: "center" });
    doc.setFontSize(10);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(`-${totalCO2Saved.toFixed(1)} kg`, 82, y + 12, { align: "center" });

    // Box 3
    doc.setFillColor(254, 243, 199); // Amber-50
    doc.setDrawColor(253, 230, 138); // Amber-200
    doc.rect(106, y, 38, 18, "FD");
    doc.setFontSize(7);
    doc.setTextColor(146, 64, 14); // Amber-800
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.text(clean("NƯỚC BẢO TỒN"), 125, y + 5, { align: "center" });
    doc.setFontSize(10);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(`${totalWaterSaved.toFixed(0)} L`, 125, y + 12, { align: "center" });

    // Box 4
    doc.setFillColor(245, 243, 255); // Purple-50
    doc.setDrawColor(214, 211, 242); // Purple-200
    doc.rect(150, y, 40, 18, "FD");
    doc.setFontSize(7);
    doc.setTextColor(109, 40, 217); // Purple-800
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.text(clean("NĂNG LƯỢNG TIẾT KIỆM"), 170, y + 5, { align: "center" });
    doc.setFontSize(10);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(`${totalEnergySaved.toFixed(1)} kWh`, 170, y + 12, { align: "center" });

    y += 26;

    // Detailed Table
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean("II. CHI TIẾT CÁC PHIÊN GHI NHẬN TRONG DATABASE NHẬT KÝ"), 20, y);

    y += 5;
    doc.setFillColor(241, 245, 249); // Slate-100
    doc.rect(20, y, 170, 6, "F");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(clean("Thời gian"), 24, y + 4.5);
    doc.text(clean("Vật liệu"), 70, y + 4.5);
    doc.text(clean("Khối lượng"), 105, y + 4.5, { align: "right" });
    doc.text(clean("CO₂ tránh"), 135, y + 4.5, { align: "right" });
    doc.text(clean("Nước cứu sống"), 165, y + 4.5, { align: "right" });
    doc.text(clean("Điện năng"), 186, y + 4.5, { align: "right" });

    y += 6;
    if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
    else doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);

    sortingLogs.forEach((log: any) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        doc.setFillColor(241, 245, 249);
        doc.rect(20, y, 170, 6, "F");
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
        else doc.setFont("helvetica", "bold");
        doc.text(clean("Thời gian"), 24, y + 4.5);
        doc.text(clean("Vật liệu"), 70, y + 4.5);
        doc.text(clean("Khối lượng"), 105, y + 4.5, { align: "right" });
        doc.text(clean("CO₂ tránh"), 135, y + 4.5, { align: "right" });
        doc.text(clean("Nước cứu sống"), 165, y + 4.5, { align: "right" });
        doc.text(clean("Điện năng"), 186, y + 4.5, { align: "right" });
        y += 6;
        if (unicodeFontLoaded) doc.setFont("Roboto", "normal");
        else doc.setFont("helvetica", "normal");
        doc.setTextColor(51, 65, 85);
      }

      doc.text(clean(log.timestamp || ""), 24, y + 4.5);
      doc.text(clean(`${log.itemsCount || 1} nhóm`), 70, y + 4.5);
      doc.text(`${(log.weightKg || 0).toFixed(2)} kg`, 105, y + 4.5, { align: "right" });
      doc.text(`-${(log.co2Saved || 0).toFixed(2)} kg`, 135, y + 4.5, { align: "right" });
      doc.text(`${(log.waterSaved || 0).toFixed(0)} L`, 165, y + 4.5, { align: "right" });
      doc.text(`${(log.energySaved || 0).toFixed(1)} kWh`, 186, y + 4.5, { align: "right" });

      y += 6;
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.1);
      doc.line(20, y, 190, y);
    });

    y += 10;
    if (y > 265) {
      doc.addPage();
      y = 20;
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(20, y, 190, y);

    y += 8;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(clean("EcoVision AI - Trình Kết Xuất Dữ Liệu Tự Động"), 20, y);
    doc.text(clean("Xác nhận Hệ thống Báo cáo Khoa học"), 190, y, { align: "right" });

    y += 12;
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) doc.setFont("Roboto", "bold");
    else doc.setFont("helvetica", "bold");
    doc.text(clean(userGlobalName || "Đại sứ EcoVision"), 190, y, { align: "right" });

    const filename = `Bao_cao_CSDL_${(userGlobalName || "EcoVision").trim().replace(/\s+/g, "_")}.pdf`;
    doc.save(filename);
    setIsExportingPDF(false);

    const toastEvent = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Xuất báo cáo PDF từ cơ sở dữ liệu thành công! 📊💚", type: "success" }
    });
    window.dispatchEvent(toastEvent);
  };

  // Global Leaderboard states
  const [subLeaderboardTab, setSubLeaderboardTab] = useState<"school" | "global">("global");
  const [globalFilter, setGlobalFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Registration form states
  const [userGlobalName, setUserGlobalName] = useState(() => localStorage.getItem("ecovision_user_global_name") || "");
  const [userGlobalCountry, setUserGlobalCountry] = useState(() => localStorage.getItem("ecovision_user_global_country") || "Vietnam");
  const [userGlobalFlag, setUserGlobalFlag] = useState(() => localStorage.getItem("ecovision_user_global_flag") || "🇻🇳");
  const [isRegisteredGlobally, setIsRegisteredGlobally] = useState(() => localStorage.getItem("ecovision_is_registered_globally") === "true");
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  // Form input bindings
  const [regInputName, setRegInputName] = useState("");
  const [regInputCountry, setRegInputCountry] = useState("Vietnam 🇻🇳");

  const [globalCompetitors, setGlobalCompetitors] = useState<GlobalCompetitor[]>(() => {
    const saved = localStorage.getItem("ecovision_global_competitors");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [
      { id: "g1", name: "Emma Watson", country: "United Kingdom", flag: "🇬🇧", count: 85, co2Saved: 127.5, title: "Đại Sứ Net-Zero", hearts: 42 },
      { id: "g2", name: "Sato Kenji", country: "Japan", flag: "🇯🇵", count: 64, co2Saved: 96.0, title: "Đại Sứ Net-Zero", hearts: 31 },
      { id: "g3", name: "Minh Tuấn", country: "Vietnam", flag: "🇻🇳", count: 48, co2Saved: 72.0, title: "Hiệp Sĩ Tuần Hoàn", hearts: 56 },
      { id: "g4", name: "Sophia Müller", country: "Germany", flag: "🇩🇪", count: 35, co2Saved: 52.5, title: "Hiệp Sĩ Tuần Hoàn", hearts: 22 },
      { id: "g5", name: "Michael Chang", country: "Singapore", flag: "🇸🇬", count: 29, co2Saved: 43.5, title: "Hiệp Sĩ Tuần Hoàn", hearts: 19 },
      { id: "g6", name: "Chloé Dupont", country: "France", flag: "🇫🇷", count: 16, co2Saved: 24.0, title: "Recycling Expert", hearts: 15 }
    ];
  });

  // Read current count & logs on mount and register listener
  useEffect(() => {
    const fetchProgressData = () => {
      const count = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
      setIdentifiedCount(count);

      const storedLogs = localStorage.getItem("ecovision_sorting_logs");
      if (storedLogs) {
        try {
          setSortingLogs(JSON.parse(storedLogs));
        } catch (e) {
          console.error("Error loading sorting logs in progress view:", e);
        }
      } else {
        setSortingLogs([]);
      }
    };

    fetchProgressData();

    // Listen to custom and storage events
    window.addEventListener("ecovision_progress_update", fetchProgressData);
    window.addEventListener("storage", fetchProgressData);
    return () => {
      window.removeEventListener("ecovision_progress_update", fetchProgressData);
      window.removeEventListener("storage", fetchProgressData);
    };
  }, []);

  // Update identified count
  const updateCount = (newCount: number) => {
    const validCount = Math.max(0, newCount);
    setIdentifiedCount(validCount);
    localStorage.setItem("ecovision_identified_count", validCount.toString());
    // Dispatch to keep overall app in sync
    window.dispatchEvent(new Event("ecovision_progress_update"));
  };

  // Add simulated recycling log with items count
  const addSimulatedRecyclingLog = (itemCountToAdd: number = 10) => {
    const newLog = {
      id: `SIM_${Date.now()}`,
      timestamp: new Date().toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }),
      weightKg: itemCountToAdd * 0.15,
      co2Saved: itemCountToAdd * 1.2,
      waterSaved: itemCountToAdd * 8,
      energySaved: itemCountToAdd * 2.5,
      itemsCount: itemCountToAdd,
      collectorName: "Trạm Học Đường Eco-Station"
    };
    const updatedLogs = [newLog, ...sortingLogs];
    setSortingLogs(updatedLogs);
    localStorage.setItem("ecovision_sorting_logs", JSON.stringify(updatedLogs));
    window.dispatchEvent(new Event("ecovision_progress_update"));
  };

  // Badge list data matching different levels
  const badgesList: Badge[] = [
    {
      id: "sprout",
      name: "Mầm Non Sinh Thái",
      threshold: 1,
      description: "Đánh dấu bước chân đầu tiên trong kỷ nguyên phân loại rác khoa học tại học đường.",
      icon: <Leaf className="h-6 w-6" />,
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-50",
      borderClass: "border-emerald-200"
    },
    {
      id: "recruit",
      name: "Chiến Sĩ Tập Sự",
      threshold: 3,
      description: "Thực hiện thành thạo các bước tiền xử lý rác tại nguồn như súc rửa và làm khô.",
      icon: <Flame className="h-6 w-6" />,
      colorClass: "text-teal-600",
      bgClass: "bg-teal-50",
      borderClass: "border-teal-200"
    },
    {
      id: "ranger",
      name: "Eco Ranger",
      threshold: 5,
      description: "Chiến binh xanh tiên phong bảo vệ dải sinh thái bằng phân loại rác chuẩn xác.",
      icon: <Award className="h-6 w-6" />,
      colorClass: "text-sky-600",
      bgClass: "bg-sky-50",
      borderClass: "border-sky-200"
    },
    {
      id: "expert",
      name: "Recycling Expert",
      threshold: 10,
      description: "Làm chủ hoàn toàn quy trình nhận diện, phân lập rác tái chế và rác đặc biệt.",
      icon: <Zap className="h-6 w-6" />,
      colorClass: "text-amber-600",
      bgClass: "bg-amber-50",
      borderClass: "border-amber-200"
    },
    {
      id: "knight",
      name: "Hiệp Sĩ Tuần Hoàn",
      threshold: 15,
      description: "Góp phần giảm thiểu trực tiếp lượng CO2 phát thải và tuần hoàn vật liệu hoàn hảo.",
      icon: <Trophy className="h-6 w-6" />,
      colorClass: "text-blue-600",
      bgClass: "bg-blue-50",
      borderClass: "border-blue-200"
    },
    {
      id: "ambassador",
      name: "Đại Sứ Net-Zero",
      threshold: 25,
      description: "Danh hiệu cao quý nhất, biểu trưng cho sự cam kết sâu sắc với mục tiêu Net-Zero 2050.",
      icon: <Sparkles className="h-6 w-6" />,
      colorClass: "text-purple-600",
      bgClass: "bg-purple-50",
      borderClass: "border-purple-200"
    }
  ];

  // Dynamic environmental metrics calculation based on logs + baseline scan estimate
  const logsWeightKg = sortingLogs.reduce((sum, l) => sum + (l.weightKg || 0), 0);
  const logsCO2 = sortingLogs.reduce((sum, l) => sum + (l.co2Saved || 0), 0);
  const logsWater = sortingLogs.reduce((sum, l) => sum + (l.waterSaved || 0), 0);
  const logsEnergy = sortingLogs.reduce((sum, l) => sum + (l.energySaved || 0), 0);

  // Scan estimate: 150 grams per scan, 1.2 kg CO2 saved per scan, 8 liters water saved, 2.5 kWh energy
  const scansWeightKg = identifiedCount * 0.15;
  const scansCO2 = identifiedCount * 1.2;
  const scansWater = identifiedCount * 8;
  const scansEnergy = identifiedCount * 2.5;

  const totalWeightKg = logsWeightKg + scansWeightKg;
  const totalCO2Saved = logsCO2 + scansCO2;
  const totalWaterSaved = logsWater + scansWater;
  const totalEnergySaved = logsEnergy + scansEnergy;
  const totalSessions = sortingLogs.length;

  // Environmental Impact Score
  const impactScore = Math.round((totalCO2Saved * 12) + (totalWaterSaved * 0.4) + (totalWeightKg * 6) + (streakDays * 5) + (totalSessions * 10));

  // Milestone Badges earned based on Scans Frequency and Environmental Impact Scores
  const milestoneBadges: MilestoneBadge[] = [
    {
      id: "eco_hero",
      name: "Dũng Sĩ Sinh Thái (Eco Hero)",
      subtitle: "Tần suất cao & Điểm tác động lớn",
      description: "Huy hiệu cao quý vinh danh nỗ lực phân loại rác bền bỉ song hành cùng điểm tác động xanh vượt trội.",
      icon: <Crown className="h-6 w-6" />,
      colorClass: "text-amber-600",
      bgClass: "bg-amber-50",
      borderClass: "border-amber-200",
      isUnlocked: identifiedCount >= 10 && impactScore >= 100,
      criterionText: "Yêu cầu: Tối thiểu 10 lượt quét & 100 điểm tác động",
      progressText: `${identifiedCount}/10 quét • ${impactScore}/100 điểm`,
      progressPercent: Math.min(100, Math.round((Math.min(1, identifiedCount / 10) * 50) + (Math.min(1, impactScore / 100) * 50)))
    },
    {
      id: "zero_waste_pro",
      name: "Chuyên Gia Không Rác Thải (Zero Waste Pro)",
      subtitle: "Hạn chế tối đa chôn lấp phế thải",
      description: "Làm sạch môi trường bằng cách phân tách phế thải và hạn chế trực tiếp lượng rác đổ ra bãi chôn lấp.",
      icon: <Shield className="h-6 w-6" />,
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-50",
      borderClass: "border-emerald-200",
      isUnlocked: totalWeightKg >= 4 || identifiedCount >= 12,
      criterionText: "Yêu cầu: Tuần hoàn từ 4 kg rác hoặc 12 lượt quét",
      progressText: `${totalWeightKg.toFixed(1)}/4.0 kg phế thải`,
      progressPercent: Math.min(100, Math.round((totalWeightKg / 4) * 100))
    },
    {
      id: "carbon_warrior",
      name: "Chiến Binh Carbon",
      subtitle: "Cắt giảm phát thải khí nhà kính",
      description: "Tiết giảm lượng khí thải carbon dioxide tương đương phát thải từ rác thông qua phân loại tái chế.",
      icon: <Activity className="h-6 w-6" />,
      colorClass: "text-teal-600",
      bgClass: "bg-teal-50",
      borderClass: "border-teal-200",
      isUnlocked: totalCO2Saved >= 12,
      criterionText: "Yêu cầu: Tiết kiệm tối thiểu 12 kg CO₂e phát thải",
      progressText: `${totalCO2Saved.toFixed(1)}/12 kg CO₂e`,
      progressPercent: Math.min(100, Math.round((totalCO2Saved / 12) * 100))
    },
    {
      id: "water_preserver",
      name: "Người Bảo Hộ Nguồn Nước",
      subtitle: "Tiết kiệm nước sạch tối ưu",
      description: "Huy hiệu vinh danh lượng nước sạch tiết kiệm được thông qua tái chế lon nhôm và bột giấy.",
      icon: <Droplet className="h-6 w-6" />,
      colorClass: "text-sky-600",
      bgClass: "bg-sky-50",
      borderClass: "border-sky-200",
      isUnlocked: totalWaterSaved >= 60,
      criterionText: "Yêu cầu: Tiết kiệm tối thiểu 60 Lít nước sạch",
      progressText: `${totalWaterSaved.toFixed(0)}/60 Lít nước`,
      progressPercent: Math.min(100, Math.round((totalWaterSaved / 60) * 100))
    },
    {
      id: "habit_champion",
      name: "Nhà Vô Địch Bền Bỉ",
      subtitle: "Duy trì chuỗi ngày xanh liên tục",
      description: "Xây dựng ý thức sinh thái trường học bền vững với chuỗi ngày hoạt động liên tục đầy nỗ lực.",
      icon: <Flame className="h-6 w-6" />,
      colorClass: "text-orange-600",
      bgClass: "bg-orange-50",
      borderClass: "border-orange-200",
      isUnlocked: streakDays >= 4,
      criterionText: "Yêu cầu: Duy trì chuỗi ngày xanh từ 4 ngày liên tiếp",
      progressText: `${streakDays}/4 ngày`,
      progressPercent: Math.min(100, Math.round((streakDays / 4) * 100))
    },
    {
      id: "master_sorter",
      name: "Bậc Thầy Nhật Ký Phân Loại",
      subtitle: "Sổ tay hành động bảo vệ trái đất",
      description: "Ghi chép hành động thực tế bằng cách lưu trữ nhật ký phân loại phế thải chuyên nghiệp.",
      icon: <Award className="h-6 w-6" />,
      colorClass: "text-purple-600",
      bgClass: "bg-purple-50",
      borderClass: "border-purple-200",
      isUnlocked: totalSessions >= 3 || (identifiedCount >= 8 && totalSessions >= 1),
      criterionText: "Yêu cầu: Lưu trữ tối thiểu 3 phiên nhật ký gom rác",
      progressText: `${totalSessions}/3 phiên`,
      progressPercent: Math.min(100, Math.round((totalSessions / 3) * 100))
    }
  ];

  const totalRecycledItems = sortingLogs.reduce((sum, l) => sum + (l.itemsCount || 0), 0);
  const totalEcoWarriorItems = identifiedCount + totalRecycledItems;

  // Eco-Warrior Milestones earned based on number of items correctly identified and recycled
  const ecoWarriorBadges: MilestoneBadge[] = [
    {
      id: "ecowarrior_bronze",
      name: "Eco-Warrior Hạt Giống (Bronze)",
      subtitle: "Nhận thức & Hành động đầu tiên",
      description: "Đạt được khi tích lũy tổng cộng 5 vật phẩm được nhận diện chính xác qua AI và gửi trả thành công tại các trạm thu gom.",
      icon: <Leaf className="h-6 w-6" />,
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-50",
      borderClass: "border-emerald-200",
      isUnlocked: totalEcoWarriorItems >= 5,
      criterionText: "Yêu cầu: Đạt từ 5 vật phẩm đã nhận diện và tái chế",
      progressText: `${totalEcoWarriorItems}/5 vật phẩm`,
      progressPercent: Math.min(100, Math.round((totalEcoWarriorItems / 5) * 100))
    },
    {
      id: "ecowarrior_silver",
      name: "Eco-Warrior Chiến Binh (Silver)",
      subtitle: "Chiến binh hành động thực tế",
      description: "Vinh danh sự tích cực kiên trì với tổng cộng 15 vật phẩm rác tái chế được nhận diện và xử lý tuần hoàn.",
      icon: <Zap className="h-6 w-6" />,
      colorClass: "text-teal-600",
      bgClass: "bg-teal-50",
      borderClass: "border-teal-200",
      isUnlocked: totalEcoWarriorItems >= 15,
      criterionText: "Yêu cầu: Đạt từ 15 vật phẩm đã nhận diện và tái chế",
      progressText: `${totalEcoWarriorItems}/15 vật phẩm`,
      progressPercent: Math.min(100, Math.round((totalEcoWarriorItems / 15) * 100))
    },
    {
      id: "ecowarrior_gold",
      name: "Eco-Warrior Tinh Nhuệ (Gold)",
      subtitle: "Chiến binh tinh nhuệ học đường",
      description: "Đóng góp to lớn cho cộng đồng bằng việc phân loại xuất sắc 30 vật phẩm rác thải sạch sẽ, bảo vệ cảnh quan trường học.",
      icon: <Crown className="h-6 w-6" />,
      colorClass: "text-amber-600",
      bgClass: "bg-amber-50",
      borderClass: "border-amber-200",
      isUnlocked: totalEcoWarriorItems >= 30,
      criterionText: "Yêu cầu: Đạt từ 30 vật phẩm đã nhận diện và tái chế",
      progressText: `${totalEcoWarriorItems}/30 vật phẩm`,
      progressPercent: Math.min(100, Math.round((totalEcoWarriorItems / 30) * 100))
    },
    {
      id: "ecowarrior_ultimate",
      name: "Eco-Warrior Tối Thượng (Ultimate)",
      subtitle: "Đại diện sinh thái xuất chúng",
      description: "Danh hiệu truyền cảm hứng cao quý nhất dành cho cá nhân đạt cột mốc tuyệt đối 50 vật phẩm được tái chế hoàn mỹ.",
      icon: <Trophy className="h-6 w-6" />,
      colorClass: "text-purple-600",
      bgClass: "bg-purple-50",
      borderClass: "border-purple-200",
      isUnlocked: totalEcoWarriorItems >= 50,
      criterionText: "Yêu cầu: Đạt từ 50 vật phẩm đã nhận diện và tái chế",
      progressText: `${totalEcoWarriorItems}/50 vật phẩm`,
      progressPercent: Math.min(100, Math.round((totalEcoWarriorItems / 50) * 100))
    }
  ];

  // Simulated leaderboard data which incorporates the user's live progress
  const baseCompetitors = [
    { name: "Nguyễn Minh Anh (Lớp 11A1)", count: 22, isUser: false, title: "Hiệp Sĩ Tuần Hoàn" },
    { name: "Trần Tuấn Kiệt (Lớp 12 Chuyên)", count: 18, isUser: false, title: "Hiệp Sĩ Tuần Hoàn" },
    { name: "Lê Thị Thu Thảo (Lớp 11A3)", count: 12, isUser: false, title: "Recycling Expert" },
    { name: "Phạm Hồng Phúc (Lớp 10A2)", count: 8, isUser: false, title: "Eco Ranger" },
    { name: "Hoàng Đức Duy (Lớp 11 Chuyên Lý)", count: 4, isUser: false, title: "Chiến Sĩ Tập Sự" },
  ];

  // Build combined leaderboard including user
  const getLeaderboard = () => {
    const userCompetitor = {
      name: "Bạn (Đại sứ hiện tại)",
      count: identifiedCount,
      isUser: true,
      title: getCurrentTitle()
    };

    const combined = [...baseCompetitors, userCompetitor];
    // Sort descending by identified count
    return combined.sort((a, b) => b.count - a.count);
  };

  // Get current title based on identified count
  function getCurrentTitle() {
    let currentTitle = "Học Giả Sinh Thái";
    for (let i = badgesList.length - 1; i >= 0; i--) {
      if (identifiedCount >= badgesList[i].threshold) {
        currentTitle = badgesList[i].name;
        break;
      }
    }
    return currentTitle;
  }

  // Save global competitors to local storage on modification
  useEffect(() => {
    localStorage.setItem("ecovision_global_competitors", JSON.stringify(globalCompetitors));
  }, [globalCompetitors]);

  // Keep registered user's score in sync with identified count changes
  useEffect(() => {
    if (isRegisteredGlobally && userGlobalName) {
      setGlobalCompetitors(prev => {
        // If user exists in list, update their score. Else do nothing
        if (prev.some(c => c.isUser)) {
          return prev.map(c => {
            if (c.isUser) {
              return {
                ...c,
                count: identifiedCount,
                co2Saved: parseFloat((identifiedCount * 1.5).toFixed(1)),
                title: getCurrentTitle()
              };
            }
            return c;
          });
        }
        return prev;
      });
    }
  }, [identifiedCount, isRegisteredGlobally, userGlobalName]);

  const handleCheer = (id: string) => {
    setGlobalCompetitors(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, hearts: c.hearts + 1 };
      }
      return c;
    }));
  };

  const registerOrUpdateGlobal = (name: string, flagWithCountry: string) => {
    if (!name.trim()) return;
    
    // flagWithCountry comes like "Vietnam 🇻🇳"
    const parts = flagWithCountry.split(" ");
    const countryName = parts[0] || "Vietnam";
    const flag = parts[parts.length - 1] || "🇻🇳";

    setUserGlobalName(name);
    setUserGlobalCountry(countryName);
    setUserGlobalFlag(flag);
    setIsRegisteredGlobally(true);
    
    localStorage.setItem("ecovision_user_global_name", name);
    localStorage.setItem("ecovision_user_global_country", countryName);
    localStorage.setItem("ecovision_user_global_flag", flag);
    localStorage.setItem("ecovision_is_registered_globally", "true");

    // Add or update user's entry in list
    setGlobalCompetitors(prev => {
      const filtered = prev.filter(c => c.isUser !== true);
      const userEntry: GlobalCompetitor = {
        id: "g_user",
        name: name,
        country: countryName,
        flag: flag,
        count: identifiedCount,
        co2Saved: parseFloat((identifiedCount * 1.5).toFixed(1)),
        title: getCurrentTitle(),
        hearts: 0,
        isUser: true
      };
      return [userEntry, ...filtered];
    });
  };

  const handleRemoveGlobalRegistration = () => {
    setIsRegisteredGlobally(false);
    setUserGlobalName("");
    localStorage.removeItem("ecovision_user_global_name");
    localStorage.removeItem("ecovision_user_global_country");
    localStorage.removeItem("ecovision_user_global_flag");
    localStorage.setItem("ecovision_is_registered_globally", "false");

    // Remove user entry from list
    setGlobalCompetitors(prev => prev.filter(c => c.isUser !== true));
  };

  const getFilteredGlobalLeaderboard = () => {
    let list = [...globalCompetitors];
    
    // Ensure user is in list if registered
    if (isRegisteredGlobally && !list.some(c => c.isUser)) {
      list.push({
        id: "g_user",
        name: userGlobalName || "Bạn (Đại sứ xanh)",
        country: userGlobalCountry,
        flag: userGlobalFlag,
        count: identifiedCount,
        co2Saved: parseFloat((identifiedCount * 1.5).toFixed(1)),
        title: getCurrentTitle(),
        hearts: 0,
        isUser: true
      });
    }

    // Apply search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.country.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q)
      );
    }

    // Apply category / level filter
    if (globalFilter === "high") {
      list = list.filter(c => c.count >= 25);
    } else if (globalFilter === "medium") {
      list = list.filter(c => c.count >= 10 && c.count < 25);
    } else if (globalFilter === "low") {
      list = list.filter(c => c.count < 10);
    }

    // Sort: highest count first. If same, sort by hearts
    return list.sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return b.hearts - a.hearts;
    });
  };

  // Find next badge to unlock
  const nextBadge = badgesList.find(b => identifiedCount < b.threshold);
  const earnedBadgesCount = badgesList.filter(b => identifiedCount >= b.threshold).length;

  const handleTriggerCelebration = (badge: any) => {
    setSelectedCelebrationBadge(badge);
    setShowCelebration(true);
  };

  return (
    <div className="space-y-8 py-6 max-w-5xl mx-auto" id="user-progress-view-root">
      
      {/* 1. Header with metadata context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <Trophy className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span>Chương trình thi đua xanh</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Tiến Trình Xanh & Hệ Thống Huy Hiệu
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tích lũy số lượt phân loại rác bằng AI để mở khóa các danh hiệu sinh thái cao quý trong ngày hội khoa học.
          </p>
        </div>

        {/* Presentation controls badge status count */}
        <div className="flex items-center space-x-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-sm">
          <div className="text-right">
            <span className="block text-[10px] text-slate-400 dark:text-slate-400 font-extrabold uppercase">Huy hiệu & Cột mốc</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              {earnedBadgesCount + milestoneBadges.filter(b => b.isUnlocked).length + ecoWarriorBadges.filter(b => b.isUnlocked).length} / {badgesList.length + milestoneBadges.length + ecoWarriorBadges.length} đã đạt
            </span>
          </div>
          <div className="h-8 w-[1px] bg-slate-100 dark:bg-slate-800" />
          <div className="bg-emerald-100/50 dark:bg-emerald-950/50 p-2 rounded-xl">
            <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
      </div>

      {/* 2. MAIN LAYOUT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (8 cols): Badges, level info & leaderboard tabs */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Progress Overview Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <EcoBadgeEmblem 
                    badgeId={([...badgesList].reverse().find(b => identifiedCount >= b.threshold) || badgesList[0]).id}
                    size="md"
                    isUnlocked={true}
                  />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block">Danh hiệu hiện tại</span>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
                    <span>{getCurrentTitle()}</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  </h2>
                  <div className="pt-1">
                    <button
                      onClick={() => setShowCertificateModal(true)}
                      className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Xem & Xuất Chứng Nhận Xanh</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Habit Streak Display */}
              <div className="flex items-center space-x-2 bg-orange-50 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900/50 px-3 py-1.5 rounded-xl text-orange-700 dark:text-orange-300">
                <Flame className="h-4 w-4 fill-current animate-bounce text-orange-500" />
                <span className="text-xs font-bold">Chuỗi {streakDays} ngày xanh</span>
              </div>
            </div>

            {/* Environmental Impact Scorecard - Live Math calculation */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              <div className="bg-slate-50/60 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl text-center space-y-0.5">
                <span className="block text-[9px] text-slate-400 dark:text-slate-400 font-extrabold uppercase">Lượt nhận diện</span>
                <strong className="block text-sm font-black text-slate-800 dark:text-slate-100">{identifiedCount} lần</strong>
              </div>
              <div className="bg-slate-50/60 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl text-center space-y-0.5">
                <span className="block text-[9px] text-slate-400 dark:text-slate-400 font-extrabold uppercase">Nhật ký gom</span>
                <strong className="block text-sm font-black text-slate-800 dark:text-slate-100">{totalSessions} đợt</strong>
              </div>
              <div className="bg-emerald-50/30 dark:bg-emerald-950/30 border border-emerald-100/30 dark:border-emerald-900/30 p-2.5 rounded-xl text-center space-y-0.5">
                <span className="block text-[9px] text-emerald-600 dark:text-emerald-400 font-extrabold uppercase">CO₂ Giảm</span>
                <strong className="block text-sm font-black text-emerald-700 dark:text-emerald-300">-{totalCO2Saved.toFixed(1)} kg</strong>
              </div>
              <div className="bg-sky-50/30 dark:bg-sky-950/30 border border-sky-100/30 dark:border-sky-900/30 p-2.5 rounded-xl text-center space-y-0.5">
                <span className="block text-[9px] text-sky-600 dark:text-sky-400 font-extrabold uppercase">Nước bảo tồn</span>
                <strong className="block text-sm font-black text-sky-700 dark:text-sky-300">{totalWaterSaved.toFixed(0)} Lít</strong>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-gradient-to-br from-emerald-500 to-teal-600 p-2.5 rounded-xl text-center text-white space-y-0.5 shadow-sm">
                <span className="block text-[9px] text-emerald-100 font-extrabold uppercase tracking-wide">Điểm Tác động</span>
                <strong className="block text-sm font-black">{impactScore} pts</strong>
              </div>
            </div>

            {/* General progress bar */}
            {nextBadge ? (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400">
                    Tiến trình đến huy hiệu tiếp theo: <strong className="text-slate-800 dark:text-slate-200">{nextBadge.name}</strong>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {identifiedCount} / {nextBadge.threshold} lần quét
                  </span>
                </div>
                
                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(100, (identifiedCount / nextBadge.threshold) * 100)}%` }}
                  />
                </div>
                
                <p className="text-[11px] text-slate-400 dark:text-slate-400">
                  Cần thêm <strong className="text-slate-600 dark:text-slate-200 font-semibold">{nextBadge.threshold - identifiedCount} lần</strong> nhận diện rác thải sinh hoạt nữa bằng AI để thăng cấp danh hiệu.
                </p>
              </div>
            ) : (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/50 dark:border-emerald-800/50 p-4 rounded-2xl text-center space-y-1">
                <Sparkles className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto animate-spin duration-1000" />
                <h3 className="font-extrabold text-emerald-800 dark:text-emerald-200 text-sm">Xin chúc mừng! Bạn đã mở khóa toàn bộ danh hiệu!</h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Bạn là Đại Sứ Net-Zero đích thực. Hãy trình diễn bảng thành tích này trước hội đồng khoa học.</p>
              </div>
            )}
          </div>

          {/* Navigation Tab bar for Badges vs Leaderboard */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button
              onClick={() => setActiveTab("badges")}
              className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "badges"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Huy hiệu sinh thái ({earnedBadgesCount} đã mở)
            </button>
            <button
              onClick={() => setActiveTab("ecowarrior")}
              className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "ecowarrior"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Shield className="h-4 w-4 text-emerald-500" />
              <span>Thử thách Eco-Warrior ({ecoWarriorBadges.filter(b => b.isUnlocked).length} đã đạt)</span>
            </button>
            <button
              onClick={() => setActiveTab("habits")}
              className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "habits"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Flame className="h-4 w-4 text-amber-500 animate-pulse" />
              <span>Thử thách xanh mỗi ngày</span>
            </button>
            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "leaderboard"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Bảng xếp hạng thi đua
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "history"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Calendar className="h-4 w-4 text-emerald-500" />
              <span>Nhật ký & Báo cáo CSDL ({totalSessions})</span>
            </button>
          </div>

          {/* Tab Content 1: BADGES GRID */}
          {activeTab === "badges" && (
            <div className="space-y-8">
              {/* Level Badges Category */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Flame className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Cấp Độ Nhận Diện Thường Niên (Camera AI Scan Levels)</span>
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-400">
                    Các huy hiệu danh vọng thăng tiến dựa trên số lượt phân loại rác thành công bằng camera trí tuệ nhân tạo.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {badgesList.map((badge) => {
                    const isUnlocked = identifiedCount >= badge.threshold;
                    const progressPercent = Math.min(100, (identifiedCount / badge.threshold) * 100);

                    return (
                      <motion.div 
                        key={badge.id}
                        whileHover={{ y: -4, scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                        className={`relative border rounded-3xl p-5 transition-all duration-300 hover:shadow-lg flex flex-col justify-between ${
                          isUnlocked 
                            ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 shadow-sm" 
                            : "bg-slate-50/60 dark:bg-slate-950/30 border-slate-200/60 dark:border-slate-800/60 opacity-75"
                        }`}
                      >
                        <div className="space-y-4">
                          {/* Badge Emblem & lock status */}
                          <div className="flex justify-between items-start">
                            <div className="relative">
                              <EcoBadgeEmblem badgeId={badge.id} isUnlocked={isUnlocked} size="md" />
                            </div>

                            {isUnlocked ? (
                              <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Đã mở khóa</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-400">
                                <Lock className="h-3 w-3" />
                                <span>Cần {badge.threshold} lượt</span>
                              </span>
                            )}
                          </div>

                          {/* Name & desc */}
                          <div className="pt-1">
                            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                              <span>{badge.name}</span>
                              {isUnlocked && <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {badge.description}
                            </p>
                          </div>
                        </div>

                        {/* Progress indicator or Presentation button inside card */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                          {isUnlocked ? (
                            <>
                              <span className="text-[10px] text-slate-400 dark:text-slate-400 font-medium">Đã vượt mốc {badge.threshold} lượt quét</span>
                              <button
                                onClick={() => handleTriggerCelebration(badge)}
                                className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                                title="Bấm để xem cận cảnh huy hiệu 3D"
                              >
                                <Tv className="h-3.5 w-3.5" />
                                <span>Chiêm ngưỡng 3D</span>
                              </button>
                            </>
                          ) : (
                            <div className="w-full space-y-1.5">
                              <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-400 font-bold">
                                <span>Tiến độ mở khóa</span>
                                <span>{identifiedCount} / {badge.threshold}</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-slate-300 dark:bg-slate-600 transition-all duration-300"
                                  style={{ width: `${progressPercent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Recycling Milestones Segment */}
              <div className="space-y-4 pt-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                    <span>Cột Mốc Tác Động Môi Trường (Recycling Milestones)</span>
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-400">
                    Hệ thống thành tích nâng cao ghi nhận tần suất nhận diện song hành cùng hiệu số bảo tồn tài nguyên thiên nhiên thực tế.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {milestoneBadges.map((badge) => {
                    const isUnlocked = badge.isUnlocked;
                    const progressPercent = badge.progressPercent;

                    return (
                      <motion.div 
                        key={badge.id}
                        whileHover={{ y: -4, scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                        className={`relative border rounded-3xl p-5 transition-all duration-300 hover:shadow-lg flex flex-col justify-between ${
                          isUnlocked 
                            ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 shadow-sm" 
                            : "bg-slate-50/60 dark:bg-slate-950/30 border-slate-200/60 dark:border-slate-800/60 opacity-75"
                        }`}
                      >
                        <div className="space-y-4">
                          {/* Emblem & Unlock label */}
                          <div className="flex justify-between items-start">
                            <div className="relative">
                              <EcoBadgeEmblem badgeId={badge.id} isUnlocked={isUnlocked} size="md" />
                            </div>

                            {isUnlocked ? (
                              <span className="inline-flex items-center space-x-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 shadow-2xs">
                                <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                                <span>Đã đạt mốc</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-400">
                                <Lock className="h-3 w-3" />
                                <span>Đang khóa</span>
                              </span>
                            )}
                          </div>

                          {/* Title & Desc */}
                          <div className="pt-1">
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm">{badge.name}</h4>
                              {isUnlocked && <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse shrink-0" />}
                            </div>
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">{badge.subtitle}</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {badge.description}
                            </p>
                          </div>
                        </div>

                        {/* Criteria and progress track */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                          <div className="text-[10px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800 font-medium leading-normal">
                            {badge.criterionText}
                          </div>

                          <div className="flex items-center justify-between">
                            {isUnlocked ? (
                              <>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">Cột mốc đã đạt! ({badge.progressText})</span>
                                <button
                                  onClick={() => handleTriggerCelebration(badge)}
                                  className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                                  title="Bấm để chiêm ngưỡng cận cảnh huy hiệu 3D"
                                >
                                  <Tv className="h-3.5 w-3.5" />
                                  <span>Chiêm ngưỡng 3D</span>
                                </button>
                              </>
                            ) : (
                              <div className="w-full space-y-1.5">
                                <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-400 font-bold">
                                  <span>Tiến độ</span>
                                  <span>{badge.progressText}</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                                    style={{ width: `${progressPercent}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: ECO-WARRIOR CHALLENGES */}
          {activeTab === "ecowarrior" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      <span>Hệ Thống Thử Thách Eco-Warrior</span>
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-400">
                      Tích lũy tổng số vật phẩm đã nhận diện chính xác qua AI và gom rác thành công tại trạm để mở khóa chiến tích Eco-Warrior danh giá.
                    </p>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/60 px-4 py-2 rounded-2xl text-center self-stretch sm:self-auto flex flex-col justify-center">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold uppercase">TỔNG VẬT PHẨM XỬ LÝ</span>
                    <strong className="text-lg font-black text-emerald-800 dark:text-emerald-200">{totalEcoWarriorItems} vật phẩm</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold block uppercase">Nhận diện qua AI</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">{identifiedCount} vật phẩm</span>
                  </div>
                  <div className="bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold block uppercase">Đã bàn giao trạm</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">{totalRecycledItems} vật phẩm</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ecoWarriorBadges.map((badge) => {
                  const isUnlocked = badge.isUnlocked;
                  const progressPercent = badge.progressPercent;

                  return (
                    <motion.div 
                      key={badge.id}
                      whileHover={{ y: -4, scale: 1.01 }}
                      transition={{ duration: 0.2 }}
                      className={`relative border rounded-3xl p-5 transition-all duration-300 hover:shadow-lg flex flex-col justify-between ${
                        isUnlocked 
                          ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:border-purple-300 dark:hover:border-purple-700" 
                          : "bg-slate-50/60 dark:bg-slate-950/30 border-slate-200/60 dark:border-slate-800/60 opacity-75"
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Emblem & Unlock label */}
                        <div className="flex justify-between items-start">
                          <div className="relative">
                            <EcoBadgeEmblem badgeId={badge.id} isUnlocked={isUnlocked} size="md" />
                          </div>

                          {isUnlocked ? (
                            <span className="inline-flex items-center space-x-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 px-2.5 py-1 text-[10px] font-bold text-purple-700 dark:text-purple-300 shadow-2xs">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Đã đạt</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-400">
                              <Lock className="h-3 w-3" />
                              <span>Chưa đạt</span>
                            </span>
                          )}
                        </div>

                        {/* Title & Desc */}
                        <div className="pt-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm">{badge.name}</h4>
                            {isUnlocked && <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse shrink-0" />}
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">{badge.subtitle}</span>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {badge.description}
                          </p>
                        </div>
                      </div>

                      {/* Criteria and progress track */}
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                        <div className="text-[10px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800 font-medium leading-normal">
                          {badge.criterionText}
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          {isUnlocked ? (
                            <>
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Thử thách hoàn thành! ({badge.progressText})</span>
                              <button
                                onClick={() => handleTriggerCelebration(badge)}
                                className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <Tv className="h-3.5 w-3.5" />
                                <span>Chiêm ngưỡng 3D</span>
                              </button>
                            </>
                          ) : (
                            <div className="w-full space-y-1.5">
                              <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-400 font-bold">
                                <span>Tiến độ tổng hợp</span>
                                <span>{badge.progressText}</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-purple-500 rounded-full transition-all duration-300"
                                  style={{ width: `${progressPercent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab Content 3: LEADERBOARD DISPLAY */}
          {activeTab === "leaderboard" && (
            <div className="space-y-6">
              {/* Leaderboard sub tabs */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-0.5">
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-emerald-500" />
                    <span>Hệ Thống Thi Đua Phân Loại Rác</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-400">Giao lưu thi đua cùng bạn học và các đại sứ xanh toàn cầu.</p>
                </div>

                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1 self-stretch sm:self-auto">
                  <button
                    onClick={() => setSubLeaderboardTab("school")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                      subLeaderboardTab === "school"
                        ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Học đường (Local)</span>
                  </button>
                  <button
                    onClick={() => setSubLeaderboardTab("global")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                      subLeaderboardTab === "global"
                        ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>Toàn cầu (Global 🌍)</span>
                  </button>
                </div>
              </div>

              {/* Sub Tab: SCHOOL LEADERBOARD */}
              {subLeaderboardTab === "school" && (
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Bảng Vàng Thi Đua Sinh Thái Học Đường</h4>
                      <p className="text-[10px] text-slate-400">Thống kê thi đua phân loại rác thải tại nguồn giữa các lớp học sinh.</p>
                    </div>
                    <Users className="h-5 w-5 text-emerald-500" />
                  </div>

                  <div className="divide-y divide-slate-50 dark:divide-slate-800">
                    {getLeaderboard().map((competitor, idx) => {
                      const position = idx + 1;
                      return (
                        <div 
                          key={idx}
                          className={`py-3.5 flex items-center justify-between px-3 rounded-xl transition-all ${
                            competitor.isUser 
                              ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/40 dark:to-teal-950/40 font-bold border border-emerald-100/30 dark:border-emerald-800/40" 
                              : "hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            {/* Position badge */}
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-black ${
                              position === 1 ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300" :
                              position === 2 ? "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300" :
                              position === 3 ? "bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300" :
                              "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                            }`}>
                              {position}
                            </div>

                            <div className="min-w-0">
                              <span className={`block text-xs truncate ${competitor.isUser ? 'text-emerald-800 dark:text-emerald-300 font-extrabold' : 'text-slate-800 dark:text-slate-200 font-semibold'}`}>
                                {competitor.name}
                              </span>
                              <span className="block text-[9px] text-slate-400 font-medium">
                                {competitor.title}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 flex-shrink-0">
                            <span className="text-xs font-black text-slate-900 dark:text-slate-100">{competitor.count}</span>
                            <span className="text-[10px] text-slate-400">lượt quét</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sub Tab: GLOBAL LEADERBOARD */}
              {subLeaderboardTab === "global" && (
                <EcoLeaderboard />
              )}

            </div>
          )}

          {/* Tab Content 4: DATABASE HISTORY & PDF REPORTING */}
          {activeTab === "history" && (
            <div className="space-y-6 animate-in fade-in duration-300" id="database-history-tab">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-emerald-500" />
                      <span>Cơ sở dữ liệu Nhật ký Phân loại & Hoạt động Sinh thái</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 dark:text-slate-400 mt-0.5">
                      Dữ liệu thực tế được lưu trữ trực tiếp từ các hoạt động phân tách rác và nhận diện bằng camera AI.
                    </p>
                  </div>
                  
                  <button
                    onClick={handleExportPDF}
                    disabled={isExportingPDF}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    id="db-export-pdf-btn"
                  >
                    {isExportingPDF ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Đang xuất PDF...</span>
                      </>
                    ) : (
                      <>
                        <Printer className="h-3.5 w-3.5" />
                        <span>Xuất Báo Cáo PDF</span>
                      </>
                    )}
                  </button>
                </div>

                {sortingLogs.length === 0 ? (
                  <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Chưa có lịch sử hoạt động phân loại rác được lưu. Hãy thử quét rác hoặc bàn giao rác tại trạm thu gom để ghi nhận dữ liệu thực tế!
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Database summary cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-slate-50/60 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Tổng rác tuần hoàn</span>
                        <span className="block text-base font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                          {totalWeightKg.toFixed(2)} kg
                        </span>
                      </div>
                      <div className="bg-emerald-50/40 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/30 p-4 rounded-2xl">
                        <span className="block text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Tổng CO₂ cắt giảm</span>
                        <span className="block text-base font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                          {totalCO2Saved.toFixed(1)} kg
                        </span>
                      </div>
                      <div className="bg-sky-50/40 dark:bg-sky-950/30 border border-sky-100/50 dark:border-sky-900/30 p-4 rounded-2xl">
                        <span className="block text-[9px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">Nước tiết kiệm</span>
                        <span className="block text-base font-extrabold text-sky-700 dark:text-sky-300 mt-1">
                          {totalWaterSaved.toFixed(0)} Lít
                        </span>
                      </div>
                      <div className="bg-amber-50/40 dark:bg-amber-950/30 border border-amber-100/50 dark:border-amber-900/30 p-4 rounded-2xl">
                        <span className="block text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Năng lượng tiết kiệm</span>
                        <span className="block text-base font-extrabold text-amber-700 dark:text-amber-300 mt-1">
                          {totalEnergySaved.toFixed(1)} kWh
                        </span>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead>
                            <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                              <th className="p-3">Thời gian</th>
                              <th className="p-3">Số loại vật liệu</th>
                              <th className="p-3">Khối lượng</th>
                              <th className="p-3">CO₂ Tránh</th>
                              <th className="p-3">Nước sạch</th>
                              <th className="p-3">Năng lượng</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                            {sortingLogs.map((log: any, idx: number) => (
                              <tr key={log.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="p-3 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                  <Calendar className="h-3 w-3 text-emerald-500" />
                                  <span>{log.timestamp}</span>
                                </td>
                                <td className="p-3 font-semibold">{log.itemsCount || 1} nhóm</td>
                                <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{(log.weightKg || 0).toFixed(2)} kg</td>
                                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">-{log.co2Saved.toFixed(2)} kg CO₂e</td>
                                <td className="p-3 text-sky-600 dark:text-sky-400 font-medium">{(log.waterSaved || 0).toFixed(0)} Lít</td>
                                <td className="p-3 text-amber-600 dark:text-amber-400 font-medium">{(log.energySaved || 0).toFixed(1)} kWh</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Content 5: DAILY HABITS TRACKER */}
          {activeTab === "habits" && (
            <div className="animate-in fade-in duration-300">
              <DailyHabitsModule />
            </div>
          )}

        </div>

        {/* Right Column (4 cols): Presentation simulation sandbox */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Scientific presentation helper box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-800 text-white rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center space-x-2">
              <Tv className="h-5 w-5 text-emerald-400 animate-pulse" />
              <span className="text-xs font-extrabold text-emerald-400 tracking-wider uppercase">Phòng Thuyết Trình</span>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-extrabold">Bảng Trình Diễn Tương Tác</h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Khi báo cáo đề tài khoa học trước Hội đồng giám khảo hoặc giới thiệu cho học sinh, bạn có thể <strong>mô phỏng tăng/giảm lượt quét</strong> để trình chiếu trực quan hành trình thăng cấp huy hiệu thời gian thực mà không cần ảnh thật!
              </p>
            </div>

            {/* Simulated actions panel */}
            <div className="space-y-4 pt-3 border-t border-slate-700">
              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">CÔNG CỤ GIẢ LẬP LƯỢT QUÉT & RECYCLE</span>
              
              <div className="space-y-2">
                <span className="block text-[9px] text-slate-500 font-bold uppercase">1. QUÉT CAMERA AI (IDENTIFY)</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateCount(identifiedCount + 1)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl py-2 px-3 text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer"
                  >
                    <span className="text-emerald-400 font-bold">+1 Lượt</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Nhận diện rác</span>
                  </button>
                  
                  <button
                    onClick={() => updateCount(identifiedCount + 5)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl py-2 px-3 text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer"
                  >
                    <span className="text-emerald-400 font-bold">+5 Lượt</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Phân loại nhanh</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-[9px] text-slate-500 font-bold uppercase">2. BÀN GIAO TRẠM THU GOM (RECYCLED)</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => addSimulatedRecyclingLog(1)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl py-2 px-3 text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer"
                  >
                    <span className="text-teal-400 font-bold">+1 Vật phẩm</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Gom đơn lẻ</span>
                  </button>
                  
                  <button
                    onClick={() => addSimulatedRecyclingLog(10)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl py-2 px-3 text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer"
                  >
                    <span className="text-teal-400 font-bold">+10 Vật phẩm</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Bàn giao lô lớn</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  onClick={() => {
                    updateCount(25);
                    addSimulatedRecyclingLog(25);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black py-2.5 px-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 shadow-md shadow-emerald-500/20 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Cực Đại (Mở khóa hết 100%)</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    if (window.confirm("Đặt lại toàn bộ tiến trình rác thải về 0?")) {
                      updateCount(0);
                      localStorage.removeItem("ecovision_sorting_logs");
                      setSortingLogs([]);
                      window.dispatchEvent(new Event("ecovision_progress_update"));
                    }
                  }}
                  className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa tất cả tiến trình</span>
                </button>
                
                <button
                  onClick={() => setStreakDays(prev => prev + 1)}
                  className="text-[10px] text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>+1 ngày chuỗi</span>
                </button>
              </div>
            </div>
          </div>

          {/* Educational tip card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 space-y-3 shadow-sm">
            <h4 className="text-xs font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-emerald-500" />
              <span>Giá trị giáo dục</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Hệ thống gamification tích lũy huy hiệu giúp khích lệ học sinh thi đua phân loại rác tại nguồn, biến nhiệm vụ bảo vệ môi trường tẻ nhạt thành các thử thách đầy hứng thú và có tính tương tác cao.
            </p>
          </div>

        </div>

      </div>

      {/* 3. FULL SCREEN CELEBRATION MODAL */}
      <CelebrationBadgeModal
        isOpen={showCelebration}
        onClose={() => {
          setShowCelebration(false);
          setSelectedCelebrationBadge(null);
        }}
        badge={selectedCelebrationBadge}
      />

      {/* 4. ECO CERTIFICATE MODAL */}
      <EcoCertificateModal
        isOpen={showCertificateModal}
        onClose={() => setShowCertificateModal(false)}
        userName={userGlobalName || "Võ Về Dư"}
        badgeName={getCurrentTitle()}
        badgeId={([...badgesList].reverse().find(b => identifiedCount >= b.threshold) || badgesList[0]).id}
        identifiedCount={identifiedCount}
        totalCO2Saved={totalCO2Saved}
        totalWeightKg={totalWeightKg}
      />

    </div>
  );
}
