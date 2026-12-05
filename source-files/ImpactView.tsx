import React, { useState, useEffect } from "react";
import { Leaf, Droplet, Zap, Trash2, Info, RefreshCw, BarChart3, Plus, Minus, Check, Award, Calendar, History, Sparkles, Star, Printer, X, FileText, User, BookOpen, FileEdit, Share2, Database, Cloud, Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { DEFAULT_MATERIALS } from "../../data/mockData";
import { Material, WasteCategory } from "../../app/types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, Cell, PieChart, Pie } from "recharts";
import MonthlyImpactChart from "./MonthlyImpactChart";
import CategoryBenefitsChart, { translateCategory } from "./CategoryBenefitsChart";

const PRESET_WEIGHTS: Record<string, { label: string; grams: number }[]> = {
  "m-plastic-bottle": [
    { label: "Chai 500ml (15g)", grams: 15 },
    { label: "Chai 1.5L (40g)", grams: 40 },
    { label: "Bình 5L (120g)", grams: 120 }
  ],
  "m-cardboard": [
    { label: "Thùng nhỏ (150g)", grams: 150 },
    { label: "Thùng vừa (450g)", grams: 450 },
    { label: "Thùng lớn (1200g)", grams: 1200 }
  ],
  "m-aluminum-can": [
    { label: "Lon 330ml (15g)", grams: 15 },
    { label: "Hộp sữa thiếc (200g)", grams: 200 }
  ],
  "m-glass-bottle": [
    { label: "Chai nhỏ (200g)", grams: 200 },
    { label: "Chai lớn (450g)", grams: 450 }
  ],
  "m-textile": [
    { label: "Áo thun (150g)", grams: 150 },
    { label: "Quần jean (600g)", grams: 600 }
  ],
  "m-organic": [
    { label: "Phần cơm thừa (200g)", grams: 200 },
    { label: "Túi rác bếp (1000g)", grams: 1000 }
  ],
  "m-battery": [
    { label: "1 Pin AA (23g)", grams: 23 },
    { label: "1 Pin cúc (3g)", grams: 3 }
  ],
  "m-ewaste": [
    { label: "Điện thoại (170g)", grams: 170 },
    { label: "Cáp sạc (50g)", grams: 50 }
  ]
};

interface SortingLog {
  id: string;
  timestamp: string;
  weightKg: number;
  co2Saved: number;
  waterSaved: number;
  energySaved: number;
  itemsCount: number;
}

export default function ImpactView() {
  const [materials, setMaterials] = useState<Material[]>([]);
  // Quantities state representing weight of each material in Grams
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  
  // Sorting Logs History state
  const [logs, setLogs] = useState<SortingLog[]>([]);
  const [logSuccessMessage, setLogSuccessMessage] = useState<string | null>(null);

  // PDF / Environmental Report states
  const [showReportModal, setShowReportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [reportTitle, setReportTitle] = useState("BÁO CÁO TÁC ĐỘNG SINH THÁI & TUẦN HOÀN RÁC THẢI");
  const [reportName, setReportName] = useState(() => localStorage.getItem("ecovision_user_global_name") || "Chiến Binh Xanh EcoVision");
  const [reportClass, setReportClass] = useState(() => localStorage.getItem("ecovision_user_class") || "Lớp Học Sinh Thái");
  const [reportNotes, setReportNotes] = useState("Tôi cam kết thực hiện phân loại rác thải tại nguồn đúng quy chuẩn khoa học, thúc đẩy kinh tế tuần hoàn và đóng góp thiết thực cho mục tiêu quốc gia Net-Zero vào năm 2050.");
  const [reportSource, setReportSource] = useState<"cumulative" | "current">("current");
  const [includeDetailedLogs, setIncludeDetailedLogs] = useState(true);

  // Update source state when logs change or are loaded
  useEffect(() => {
    if (logs.length > 0) {
      setReportSource("cumulative");
    }
  }, [logs]);

  // Total aggregate stats state
  const [totals, setTotals] = useState({
    co2Saved: 0,
    waterSaved: 0,
    energySaved: 0,
    landfillAvoided: 0,
    weightKg: 0,
  });

  // Load quantities from localStorage or defaults
  const loadQuantities = (allMats: Material[]) => {
    const stored = localStorage.getItem("ecovision_simulated_quantities");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const cleaned: Record<string, number> = {};
        allMats.forEach(m => {
          cleaned[m.id] = typeof parsed[m.id] === "number" ? parsed[m.id] : 0;
        });
        setQuantities(cleaned);
        return;
      } catch (e) {
        console.error("Error parsing simulated quantities:", e);
      }
    }

    // Default initial weights if no storage exists
    const initialWeights: Record<string, number> = {};
    allMats.forEach((m: Material) => {
      if (m.id === "m-plastic-bottle") initialWeights[m.id] = 500;
      else if (m.id === "m-cardboard") initialWeights[m.id] = 1000;
      else if (m.id === "m-aluminum-can") initialWeights[m.id] = 300;
      else initialWeights[m.id] = 0;
    });
    setQuantities(initialWeights);
    localStorage.setItem("ecovision_simulated_quantities", JSON.stringify(initialWeights));
  };

  // Load materials on mount
  useEffect(() => {
    fetch("/api/materials")
      .then(res => res.json())
      .then(data => {
        setMaterials(data);
        loadQuantities(data);
      })
      .catch(err => {
        console.error("Error loading materials:", err);
        setMaterials(DEFAULT_MATERIALS);
        loadQuantities(DEFAULT_MATERIALS);
      });
  }, []);

  // Listen to quantities updates from other tabs (e.g. IdentifyView)
  useEffect(() => {
    const handleSync = () => {
      if (materials.length > 0) {
        loadQuantities(materials);
      }
    };
    window.addEventListener("ecovision_quantities_update", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("ecovision_quantities_update", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [materials]);

  // Helper to update and persist quantities
  const updateQuantitiesStateAndStorage = (updater: (prev: Record<string, number>) => Record<string, number>) => {
    setQuantities(prev => {
      const next = updater(prev);
      localStorage.setItem("ecovision_simulated_quantities", JSON.stringify(next));
      window.dispatchEvent(new Event("ecovision_quantities_update"));
      return next;
    });
  };

  const handleQuantityChange = (id: string, value: number) => {
    updateQuantitiesStateAndStorage(prev => ({
      ...prev,
      [id]: Math.max(0, value)
    }));
  };

  const handleIncrement = (id: string, step = 250) => {
    updateQuantitiesStateAndStorage(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + step
    }));
  };

  const handleDecrement = (id: string, step = 250) => {
    updateQuantitiesStateAndStorage(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) - step)
    }));
  };

  const handleReset = () => {
    updateQuantitiesStateAndStorage(() => {
      const cleared: Record<string, number> = {};
      materials.forEach(m => {
        cleared[m.id] = 0;
      });
      return cleared;
    });
  };

  // Recalculate totals whenever quantities change
  useEffect(() => {
    if (materials.length === 0) return;

    let totalWeightKg = 0;
    let co2 = 0;
    let water = 0;
    let energy = 0;
    let landfill = 0;

    Object.entries(quantities).forEach(([matId, weightGVal]) => {
      const weightG = weightGVal as number;
      if (weightG <= 0) return;
      const mat = materials.find(m => m.id === matId);
      if (!mat) return;

      const weightKg = weightG / 1000;
      totalWeightKg += weightKg;
      co2 += weightKg * mat.environmentalImpact.co2SavedPerKg;
      water += weightKg * mat.environmentalImpact.waterSavedPerKg;
      energy += weightKg * mat.environmentalImpact.energySavedPerKg;
      landfill += weightKg * mat.environmentalImpact.landfillAvoidedPerKg;
    });

    setTotals({
      co2Saved: parseFloat(co2.toFixed(2)),
      waterSaved: parseFloat(water.toFixed(1)),
      energySaved: parseFloat(energy.toFixed(2)),
      landfillAvoided: parseFloat(landfill.toFixed(2)),
      weightKg: parseFloat(totalWeightKg.toFixed(2)),
    });

  }, [quantities, materials]);
  useEffect(() => {
    const storedLogs = localStorage.getItem("ecovision_sorting_logs");
    if (storedLogs) {
      try {
        setLogs(JSON.parse(storedLogs));
      } catch (e) {
        console.error("Error loading sorting logs:", e);
      }
    }
  }, []);

  const handleLogSession = () => {
    if (totals.weightKg <= 0) return;

    let itemsCount = 0;
    Object.values(quantities).forEach(val => {
      if (val > 0) itemsCount++;
    });

    const newLog: SortingLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString("vi-VN", {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      weightKg: totals.weightKg,
      co2Saved: totals.co2Saved,
      waterSaved: totals.waterSaved,
      energySaved: totals.energySaved,
      itemsCount
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem("ecovision_sorting_logs", JSON.stringify(updatedLogs));

    // Reset quantities
    handleReset();

    setLogSuccessMessage("🎉 Đã lưu nhật ký gom rác thành công! Sứ mệnh xanh tiến thêm một bước.");
    setTimeout(() => {
      setLogSuccessMessage(null);
    }, 5000);
  };

  const handleClearLogs = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử nhật ký gom rác không?")) {
      setLogs([]);
      localStorage.removeItem("ecovision_sorting_logs");
    }
  };

  // Helper to remove Vietnamese diacritics for plain PDF fallback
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
    // Some system encodings
    str = str.replace(/\u0300|\u0301|\u0309|\u0303|\u0309/g, ""); 
    str = str.replace(/\u02C6|\u0306|\u031B/g, ""); 
    return str;
  };

  // Asynchronous high-quality PDF generator with automatic remote font loading
  const handleDownloadPDF = async () => {
    setIsExporting(true);
    let unicodeFontLoaded = false;
    let doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    try {
      // Fetch beautiful open-source typography representing pristine Vietnamese support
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
      console.warn("Could not fetch remote Google Fonts for PDF. Falling back to standard Helvetica with sanitized tones.", err);
      doc.setFont("helvetica", "normal");
      unicodeFontLoaded = false;
    }

    const clean = (str: string) => {
      if (!unicodeFontLoaded) {
        return removeVietnameseTones(str);
      }
      return str;
    };

    // Calculate report content stats
    const co2 = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.co2Saved, 0) : totals.co2Saved;
    const water = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.waterSaved, 0) : totals.waterSaved;
    const energy = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.energySaved, 0) : totals.energySaved;
    const landfill = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.weightKg, 0) : totals.landfillAvoided;
    const weight = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.weightKg, 0) : totals.weightKg;

    // Get rank text
    let rankText = "Hoc Gia Sinh Thai 📖";
    if (co2 >= 50) rankText = "Dai Su Sinh Thai 🌟";
    else if (co2 >= 20) rankText = "Hiep Si Tuan Hoan 🏆";
    else if (co2 >= 5) rankText = "Chien Binh Net-Zero ⚡";
    else if (co2 > 0) rankText = "Hat Giong Xanh 🌱";

    if (unicodeFontLoaded) {
      if (co2 >= 50) rankText = "Đại Sứ Sinh Thái 🌟";
      else if (co2 >= 20) rankText = "Hiệp Sĩ Tuần Hoàn 🏆";
      else if (co2 >= 5) rankText = "Chiến Binh Net-Zero ⚡";
      else if (co2 > 0) rankText = "Hạt Giống Xanh 🌱";
      else rankText = "Học Giả Sinh Thái 📖";
    }

    // PDF Layout coordinates (A4: 210 x 297 mm)
    let y = 20;

    // Brand Header
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129); // Emerald-500
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text("ECOVISION AI", 20, y);

    doc.setTextColor(100, 116, 139); // Slate-500
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.text(clean("Hệ thống Lượng hóa & Phân lập Rác thải Học đường"), 190, y, { align: "right" });

    y += 4;
    // Green border bar
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.8);
    doc.line(20, y, 190, y);

    y += 12;
    // Document Title
    doc.setFontSize(15);
    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean(reportTitle), 105, y, { align: "center" });

    y += 6;
    doc.setFontSize(9);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(clean("Chứng thư Lượng hóa Tác động Phát triển Bền vững"), 105, y, { align: "center" });

    y += 10;
    // Metadata block (background box)
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.3);
    doc.rect(20, y, 170, 24, "FD");

    // Metadata lines
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(clean("Đại sứ môi trường:"), 24, y + 6);
    doc.text(clean("Lớp / Đơn vị:"), 24, y + 12);
    doc.text(clean("Nguồn số liệu:"), 24, y + 18);

    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean(reportName), 58, y + 6);
    doc.text(clean(reportClass), 58, y + 12);
    doc.text(clean(reportSource === "current" ? "Giỏ rác giả định hiện tại" : "Nhật ký tích lũy EcoVision"), 58, y + 18);

    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(clean("Ngày lập:"), 115, y + 6);
    doc.text(clean("Hạng cấp Sinh thái:"), 115, y + 12);
    doc.text(clean("Mã chứng thư:"), 115, y + 18);

    doc.setTextColor(15, 23, 42); // Slate-900
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean(new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })), 148, y + 6);
    doc.setTextColor(16, 185, 129); // Emerald-600
    doc.text(clean(rankText), 148, y + 12);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text(`EV-${Date.now().toString().slice(-6)}`, 148, y + 18);

    y += 34;

    // Section I: Environmental Impact Stats
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean("I. THỐNG KÊ CHỈ SỐ BẢO TỒN MÔI TRƯỜNG"), 20, y);

    y += 5;
    // Drawing green grid cards
    // Card 1: Carbon reduction
    doc.setFillColor(240, 253, 244); // Emerald-50
    doc.setDrawColor(187, 247, 208); // Emerald-200
    doc.rect(20, y, 52, 22, "FD");
    doc.setFontSize(8);
    doc.setTextColor(22, 101, 52); // Emerald-800
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean("CO₂ GIẢM THIỂU"), 46, y + 5, { align: "center" });
    doc.setFontSize(11);
    doc.text(`-${co2.toFixed(2)} kg`, 46, y + 12, { align: "center" });
    doc.setFontSize(7);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(100, 116, 139);
    doc.text(clean(`~ ${parseFloat((co2 * 0.045).toFixed(1))} cây hấp thụ/năm`), 46, y + 18, { align: "center" });

    // Card 2: Water saved
    doc.setFillColor(240, 249, 255); // Sky-50
    doc.setDrawColor(186, 230, 253); // Sky-200
    doc.rect(79, y, 52, 22, "FD");
    doc.setFontSize(8);
    doc.setTextColor(7, 89, 133); // Sky-800
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean("NƯỚC TIẾT KIỆM"), 105, y + 5, { align: "center" });
    doc.setFontSize(11);
    doc.text(`${water.toFixed(1)} Lít`, 105, y + 12, { align: "center" });
    doc.setFontSize(7);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(100, 116, 139);
    doc.text(clean(`~ ${parseFloat((water / 1.5).toFixed(0))} chai nước 1.5L`), 105, y + 18, { align: "center" });

    // Card 3: Energy saved
    doc.setFillColor(254, 243, 199); // Amber-50
    doc.setDrawColor(253, 230, 138); // Amber-200
    doc.rect(138, y, 52, 22, "FD");
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14); // Amber-800
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean("ĐIỆN NĂNG BẢO TỒN"), 164, y + 5, { align: "center" });
    doc.setFontSize(11);
    doc.text(`${energy.toFixed(2)} kWh`, 164, y + 12, { align: "center" });
    doc.setFontSize(7);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(100, 116, 139);
    doc.text(clean(`~ ${parseFloat((energy * 12).toFixed(0))} giờ đèn LED 10W`), 164, y + 18, { align: "center" });

    y += 28;

    // Sub metrics
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(241, 245, 249);
    doc.rect(20, y, 170, 10, "FD");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // Slate-600
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.text(clean(`Tổng khối lượng rác được tuần hoàn khỏi bãi chôn lấp: ${weight.toFixed(2)} kg (Tương đương giảm thiểu ${landfill.toFixed(2)} kg chất thải chôn lấp)`), 24, y + 6);

    y += 18;

    // Section II: Materials breakdown or logs history
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }

    if (reportSource === "cumulative" && includeDetailedLogs && logs.length > 0) {
      doc.text(clean("II. CHI TIẾT NHẬT TRÌNH PHÂN LOẠI (GẦN NHẤT)"), 20, y);
      y += 6;

      // Table Header
      doc.setFillColor(241, 245, 249); // Slate-100
      doc.rect(20, y, 170, 6, "F");
      doc.setFontSize(8);
      if (unicodeFontLoaded) {
        doc.setFont("Roboto", "bold");
      } else {
        doc.setFont("helvetica", "bold");
      }
      doc.setTextColor(71, 85, 105);
      doc.text(clean("Thời gian"), 24, y + 4.5);
      doc.text(clean("Nhóm phân loại"), 75, y + 4.5);
      doc.text(clean("Cân nặng"), 110, y + 4.5, { align: "right" });
      doc.text(clean("CO₂ tránh"), 145, y + 4.5, { align: "right" });
      doc.text(clean("Nước tiết kiệm"), 186, y + 4.5, { align: "right" });

      y += 6;
      if (unicodeFontLoaded) {
        doc.setFont("Roboto", "normal");
      } else {
        doc.setFont("helvetica", "normal");
      }
      doc.setTextColor(51, 65, 85);

      // Render up to 6 logs
      const logsToPrint = logs.slice(0, 6);
      logsToPrint.forEach((log) => {
        doc.text(clean(log.timestamp), 24, y + 4.5);
        doc.text(clean(`${log.itemsCount} nhóm vật liệu`), 75, y + 4.5);
        doc.text(`${log.weightKg.toFixed(2)} kg`, 110, y + 4.5, { align: "right" });
        doc.text(`-${log.co2Saved.toFixed(2)} kg`, 145, y + 4.5, { align: "right" });
        doc.text(`${log.waterSaved.toFixed(0)} L`, 186, y + 4.5, { align: "right" });
        
        y += 6;
        // Thin separator line
        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.1);
        doc.line(20, y, 190, y);
      });

    } else {
      doc.text(clean("II. CHI TIẾT ĐỊNH LƯỢNG CƠ CẤU VẬT LIỆU"), 20, y);
      y += 6;

      // Table Header
      doc.setFillColor(241, 245, 249); // Slate-100
      doc.rect(20, y, 170, 6, "F");
      doc.setFontSize(8);
      if (unicodeFontLoaded) {
        doc.setFont("Roboto", "bold");
      } else {
        doc.setFont("helvetica", "bold");
      }
      doc.setTextColor(71, 85, 105);
      doc.text(clean("Tên nguyên liệu phế thải"), 24, y + 4.5);
      doc.text(clean("Nhóm phân loại"), 80, y + 4.5);
      doc.text(clean("Khối lượng"), 130, y + 4.5, { align: "right" });
      doc.text(clean("Hệ số CO₂"), 155, y + 4.5, { align: "right" });
      doc.text(clean("Tổng CO₂ giảm"), 186, y + 4.5, { align: "right" });

      y += 6;
      if (unicodeFontLoaded) {
        doc.setFont("Roboto", "normal");
      } else {
        doc.setFont("helvetica", "normal");
      }
      doc.setTextColor(51, 65, 85);

      const items = materials.filter(m => (quantities[m.id] || 0) > 0);
      items.forEach((m) => {
        const weightKg = (quantities[m.id] || 0) / 1000;
        doc.text(clean(m.nameVi.split(" (")[0]), 24, y + 4.5);
        doc.text(clean(m.category.toUpperCase()), 80, y + 4.5);
        doc.text(`${weightKg.toFixed(2)} kg`, 130, y + 4.5, { align: "right" });
        doc.text(`${m.environmentalImpact.co2SavedPerKg.toFixed(1)}`, 155, y + 4.5, { align: "right" });
        doc.text(`-${(weightKg * m.environmentalImpact.co2SavedPerKg).toFixed(2)} kg`, 186, y + 4.5, { align: "right" });
        
        y += 6;
        // Thin separator line
        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.1);
        doc.line(20, y, 190, y);
      });

      if (items.length === 0) {
        if (unicodeFontLoaded) {
          doc.setFont("Roboto", "italic");
        } else {
          doc.setFont("helvetica", "italic");
        }
        doc.text(clean("Giỏ rác hiện tại đang trống. Vui lòng chọn phân loại bên ngoài."), 105, y + 5, { align: "center" });
        y += 10;
      }
    }

    y += 10;

    // Section III: Commitment
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.text(clean("III. LỜI HỨA VÀ CAM KẾT HÀNH ĐỘNG SINH THÁI"), 20, y);

    y += 4;
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.6);
    doc.line(20, y, 35, y); // Small green design accent line

    y += 5;
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "italic");
    } else {
      doc.setFont("helvetica", "italic");
    }
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    
    // Auto-wrap notes text inside PDF box (max-width 160mm)
    const splitNotes = doc.splitTextToSize(clean(`"${reportNotes}"`), 160);
    doc.text(splitNotes, 24, y);

    y += (splitNotes.length * 4.5) + 12;

    // Section IV: Signatures & Verification
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(20, y, 190, y);

    y += 6;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "normal");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.text(clean("Hệ thống Lượng hóa Sinh thái EcoVision AI"), 20, y);
    doc.text(clean("Chữ ký Đại sứ Môi trường"), 190, y, { align: "right" });

    y += 4;
    doc.setFontSize(7);
    doc.text(clean("Trình phát hành: Core AI v1.94 (Certified Premium)"), 20, y);
    
    y += 12;
    doc.setFontSize(9);
    if (unicodeFontLoaded) {
      doc.setFont("Roboto", "bold");
    } else {
      doc.setFont("helvetica", "bold");
    }
    doc.setTextColor(15, 23, 42);
    doc.text(clean(reportName), 190, y, { align: "right" });

    // Output and save PDF
    const filenameName = reportName.trim().replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, "_");
    doc.save(`Bao_Cao_Tac_Dong_Moi_Truong_${filenameName}.pdf`);
    setIsExporting(false);
  };

  // Compile chart data for Recharts contribution bar chart
  const getContributionChartData = () => {
    return materials
      .map(m => {
        const weightKg = (quantities[m.id] || 0) / 1000;
        if (weightKg <= 0) return null;
        return {
          name: m.nameVi.split(" (")[0],
          co2: parseFloat((weightKg * m.environmentalImpact.co2SavedPerKg).toFixed(2)),
          water: parseFloat((weightKg * m.environmentalImpact.waterSavedPerKg).toFixed(1)),
          energy: parseFloat((weightKg * m.environmentalImpact.energySavedPerKg).toFixed(2)),
          weight: weightKg,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  };

  const chartData = getContributionChartData();

  // Color mappings for pie chart wedges
  const PIE_COLORS = ["#10b981", "#0ea5e9", "#f59e0b", "#6366f1", "#8b5cf6", "#ec4899", "#ef4444", "#64748b"];

  return (
    <div className="space-y-12 py-6" id="environmental-impact-view">
      
      {/* 1. Header Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Đánh Giá Tác Động & Lợi Ích Môi Trường
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-base">
          Lượng hóa tức thì lượng khí thải CO₂ cắt giảm, lượng nước sạch cứu sống và năng lượng bảo tồn từ dữ liệu phân loại rác thải thực tế của bạn.
        </p>
      </div>

      {/* Success Notification */}
      {logSuccessMessage && (
        <div className="bg-emerald-500 text-white p-4 rounded-2xl flex items-center gap-3 shadow-md shadow-emerald-200 animate-in fade-in slide-in-from-top duration-300 max-w-3xl mx-auto">
          <Sparkles className="h-5 w-5 text-emerald-100 flex-shrink-0" />
          <span className="text-sm font-semibold">{logSuccessMessage}</span>
        </div>
      )}

      {/* 2. Bento Grid Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Stat Box: CO2 Avoided */}
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">CO₂ tránh phát thải</span>
            <div className="p-2.5 bg-emerald-500 text-white rounded-xl">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="block text-3xl font-black text-slate-900 dark:text-white leading-tight">{totals.co2Saved} kg CO₂e</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-2">
              ≈ {parseFloat((totals.co2Saved * 0.045).toFixed(1))} cây hấp thụ trong 1 năm
            </span>
          </div>
        </div>

        {/* Stat Box: Water Saved */}
        <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-800 dark:text-sky-300 uppercase tracking-wider">Nước sạch tiết kiệm</span>
            <div className="p-2.5 bg-sky-500 text-white rounded-xl">
              <Droplet className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="block text-3xl font-black text-slate-900 dark:text-white leading-tight">{totals.waterSaved} Lít</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-2">
              ≈ {parseFloat((totals.waterSaved / 1.5).toFixed(0))} chai nước sinh hoạt 1.5L
            </span>
          </div>
        </div>

        {/* Stat Box: Energy saved */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">Năng lượng bảo tồn</span>
            <div className="p-2.5 bg-amber-500 text-white rounded-xl">
              <Zap className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="block text-3xl font-black text-slate-900 dark:text-white leading-tight">{totals.energySaved} kWh</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-2">
              ≈ {parseFloat((totals.energySaved * 12).toFixed(0))} giờ thắp sáng bóng đèn LED 10W
            </span>
          </div>
        </div>

        {/* Stat Box: Landfill diversion */}
        <div className="bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider">Tránh bãi chôn lấp</span>
            <div className="p-2.5 bg-slate-500 text-white rounded-xl">
              <Trash2 className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="block text-3xl font-black text-slate-900 dark:text-white leading-tight">{totals.landfillAvoided} kg</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-2">
              Tổng khối lượng rác khô tuần hoàn: {totals.weightKg} kg
            </span>
          </div>
        </div>

      </div>

      {/* 3. Core Compound Calculator View */}
      <div className="grid grid-cols-1 gap-8 items-start">
        
        {/* Main Column: Dynamic Category Benefits and History Trend Visualizations */}
        <div className="w-full space-y-6">
          {/* Integrated Dynamic Category Benefits Charts Component */}
          <CategoryBenefitsChart quantities={quantities} materials={materials} />

          {/* Secondary Material breakdown details if quantities are active */}
          {totals.weightKg > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
              
              {/* Material level CO2 breakdown */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-3xl p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Chi tiết CO₂ Giảm Thiểu theo Vật liệu</h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Chỉ số CO₂e giảm phát thải chi tiết (kg)</p>
                <div className="h-44 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.1} />
                      <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} className="text-[9px]" />
                      <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} className="text-[9px]" />
                      <Tooltip formatter={(value) => [`${value} kg CO₂e`, "CO₂ giảm"]} />
                      <Bar dataKey="co2" fill="#10b981" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Weight Distribution Pie Chart */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Tỷ lệ khối lượng rác (%)</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Tỷ trọng các phế phẩm trong giỏ rác thực tế</p>
                </div>
                <div className="h-44 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="weight"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} kg`, "Khối lượng"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* Time Trend History Line Chart */}
          <MonthlyImpactChart logs={logs} />

          {/* Research Footnotes */}
          <div className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl text-[10px] text-slate-400 dark:text-slate-450 leading-relaxed">
            💡 <strong>Chú thích học thuật:</strong> Các hệ số môi trường được trích xuất từ dữ liệu của Viện Kinh tế tuần hoàn Việt Nam phối hợp cùng dữ liệu quy chuẩn phát thải quốc gia của Bộ Tài nguyên và Môi trường. Các chỉ số là giá trị ước tính và có thể thay đổi tùy thuộc vào hiệu suất hoạt động của các nhà máy tái chế phế phẩm công nghiệp.
          </div>
        </div>

      </div>

      {/* 4. Green Journal & Gamified Badges */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-10 mt-10 space-y-8" id="gamified-journal-section">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="h-5 w-5 text-emerald-600" />
              <span>Nhật Ký Tích Lũy Hành Trình Xanh</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ghi nhận lịch sử phân loại thực tế, theo dõi tổng khối lượng rác đã tuần hoàn và mở khóa các huy hiệu bảo vệ hành tinh.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => {
                const savedName = localStorage.getItem("ecovision_user_global_name");
                if (savedName) setReportName(savedName);
                setShowReportModal(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] no-print"
              id="export-pdf-report-btn"
            >
              <Printer className="h-4 w-4" />
              <span>Xuất Báo Cáo PDF</span>
            </button>

            {logs.length > 0 && (
              <button
                onClick={handleClearLogs}
                className="text-xs font-bold text-slate-400 hover:text-red-500 hover:underline flex items-center gap-1 cursor-pointer no-print"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa lịch sử</span>
              </button>
            )}
          </div>
        </div>

        {/* Aggregate cumulative metrics display */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng rác tuần hoàn</span>
            <span className="block text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              {logs.reduce((sum, log) => sum + log.weightKg, 0).toFixed(2)} kg
            </span>
          </div>
          <div className="bg-emerald-50/10 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30 p-4 rounded-2xl">
            <span className="block text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Tổng CO₂ cắt giảm</span>
            <span className="block text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
              {logs.reduce((sum, log) => sum + log.co2Saved, 0).toFixed(2)} kg
            </span>
          </div>
          <div className="bg-sky-50/10 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/30 p-4 rounded-2xl">
            <span className="block text-[10px] font-bold text-sky-600 uppercase tracking-wider">Tổng nước tiết kiệm</span>
            <span className="block text-xl font-extrabold text-sky-700 dark:text-sky-400 mt-1">
              {logs.reduce((sum, log) => sum + log.waterSaved, 0).toFixed(1)} Lít
            </span>
          </div>
          <div className="bg-amber-50/10 dark:bg-amber-950/20 border border-amber-100/50 dark:border-amber-900/30 p-4 rounded-2xl">
            <span className="block text-[10px] font-bold text-amber-600 uppercase tracking-wider">Điện năng tích lũy</span>
            <span className="block text-xl font-extrabold text-amber-700 dark:text-amber-400 mt-1">
              {logs.reduce((sum, log) => sum + log.energySaved, 0).toFixed(2)} kWh
            </span>
          </div>
        </div>

        {/* Interactive gamification badges panel */}
        <div className="bg-slate-900/40 dark:bg-slate-900/90 border border-emerald-500/20 rounded-3xl p-6 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-500" />
            <span>Bảng vàng danh hiệu bảo vệ môi trường</span>
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Badge 1: Hạt Giống Xanh */}
            <div className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
              logs.length > 0 
                ? "bg-white dark:bg-slate-950 border-emerald-500/40 shadow-xs" 
                : "bg-white dark:bg-slate-950/90 border-slate-200 dark:border-slate-800"
            }`}>
              <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                logs.length > 0 
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              }`}>
                <Star className="h-5 w-5" fill={logs.length > 0 ? "currentColor" : "none"} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-slate-900 dark:text-white">Hạt Giống Xanh</span>
                  {logs.length > 0 ? (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black px-2 py-0.5 rounded-full border border-emerald-500/30 shrink-0">Đạt</span>
                  ) : (
                    <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 shrink-0">Khởi động</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-200 font-medium mt-1 leading-relaxed">Đã bắt đầu hành trình phân loại và bảo vệ môi trường học đường.</p>
              </div>
            </div>

            {/* Badge 2: Chiến Binh Net-Zero */}
            {(() => {
              const co2 = logs.reduce((sum, log) => sum + log.co2Saved, 0);
              const isUnlocked = co2 >= 5;
              return (
                <div className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                  isUnlocked 
                    ? "bg-white dark:bg-slate-950 border-sky-500/40 shadow-xs" 
                    : "bg-white dark:bg-slate-950/90 border-slate-200 dark:border-slate-800"
                }`}>
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                    isUnlocked 
                      ? "bg-sky-500/20 text-sky-600 dark:text-sky-400" 
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}>
                    <Sparkles className="h-5 w-5 animate-pulse" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-slate-900 dark:text-white">Chiến Binh Net-Zero</span>
                      {isUnlocked ? (
                        <span className="text-[10px] bg-sky-500/20 text-sky-700 dark:text-sky-300 font-black px-2 py-0.5 rounded-full border border-sky-500/30 shrink-0">Đạt</span>
                      ) : (
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 shrink-0">Cần 5kg CO₂</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-200 font-medium mt-1 leading-relaxed">Giảm thiểu thành công hơn 5 kg khí nhà kính phát thải.</p>
                  </div>
                </div>
              );
            })()}

            {/* Badge 3: Hiệp Sĩ Tuần Hoàn */}
            {(() => {
              const co2 = logs.reduce((sum, log) => sum + log.co2Saved, 0);
              const isUnlocked = co2 >= 20;
              return (
                <div className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                  isUnlocked 
                    ? "bg-white dark:bg-slate-950 border-amber-500/40 shadow-xs" 
                    : "bg-white dark:bg-slate-950/90 border-slate-200 dark:border-slate-800"
                }`}>
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                    isUnlocked 
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" 
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}>
                    <Award className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-slate-900 dark:text-white">Hiệp Sĩ Tuần Hoàn</span>
                      {isUnlocked ? (
                        <span className="text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 font-black px-2 py-0.5 rounded-full border border-amber-500/30 shrink-0">Đạt</span>
                      ) : (
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 shrink-0">Cần 20kg CO₂</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-200 font-medium mt-1 leading-relaxed">Ghi nhận lượng hóa các-bon sâu rác sinh hoạt lớn vượt bậc.</p>
                  </div>
                </div>
              );
            })()}

            {/* Badge 4: Đại Sứ Sinh Thái */}
            {(() => {
              const co2 = logs.reduce((sum, log) => sum + log.co2Saved, 0);
              const isUnlocked = co2 >= 50;
              return (
                <div className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                  isUnlocked 
                    ? "bg-white dark:bg-slate-950 border-purple-500/40 shadow-xs" 
                    : "bg-white dark:bg-slate-950/90 border-slate-200 dark:border-slate-800"
                }`}>
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                    isUnlocked 
                      ? "bg-purple-500/20 text-purple-600 dark:text-purple-400" 
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}>
                    <Star className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-slate-900 dark:text-white">Đại Sứ Sinh Thái</span>
                      {isUnlocked ? (
                        <span className="text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300 font-black px-2 py-0.5 rounded-full border border-purple-500/30 shrink-0">Đạt</span>
                      ) : (
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 shrink-0">Cần 50kg CO₂</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-200 font-medium mt-1 leading-relaxed">Cột mốc tối thượng, đóng góp đột phá cho nền kinh tế tuần hoàn Việt Nam.</p>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

        {/* Logs table list */}
        {logs.length === 0 ? (
          <div className="bg-slate-50/10 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-450 dark:text-slate-500 text-xs">
            Chưa có lịch sử hoạt động phân loại rác được lưu. Hãy thử thiết lập khối lượng phế liệu bên trên và bấm nút "Lưu Nhật ký Hành trình xanh"!
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400 font-bold">
                    <th className="p-4">Thời gian</th>
                    <th className="p-4">Số loại vật liệu</th>
                    <th className="p-4">Tổng cân nặng</th>
                    <th className="p-4">Giảm phát thải CO₂</th>
                    <th className="p-4">Nước tiết kiệm</th>
                    <th className="p-4">Năng lượng bảo tồn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 flex items-center gap-2 text-slate-500 dark:text-slate-450">
                        <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{log.timestamp}</span>
                      </td>
                      <td className="p-4 font-semibold">{log.itemsCount} nhóm</td>
                      <td className="p-4 font-extrabold text-slate-900 dark:text-white">{log.weightKg.toFixed(2)} kg</td>
                      <td className="p-4 text-emerald-600 dark:text-emerald-400 font-bold">-{log.co2Saved.toFixed(2)} kg CO₂e</td>
                      <td className="p-4 text-sky-600 dark:text-sky-400 font-semibold">{log.waterSaved.toFixed(1)} Lít</td>
                      <td className="p-4 text-amber-600 dark:text-amber-400 font-semibold">{log.energySaved.toFixed(2)} kWh</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* PDF Summary & Print Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto p-4 sm:p-6 md:p-10 flex items-center justify-center no-print print-modal-backdrop">
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body {
                background: white !important;
                color: black !important;
              }
              #app-root-container, header, footer, nav, button, .no-print {
                display: none !important;
              }
              .print-modal-backdrop {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
                display: block !important;
                overflow: visible !important;
                z-index: 99999 !important;
                box-shadow: none !important;
                backdrop-filter: none !important;
              }
              .print-report-card {
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                background: white !important;
                color: black !important;
                display: block !important;
              }
            }
          ` }} />
          
          <div className="bg-white dark:bg-slate-950 rounded-3xl shadow-2xl max-w-5xl w-full flex flex-col md:flex-row overflow-hidden border border-slate-100 dark:border-slate-800 max-h-[90vh] no-print">
            {/* LEFT PANEL: CONFIGURATION */}
            <div className="w-full md:w-5/12 p-6 bg-slate-50 dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 overflow-y-auto flex flex-col justify-between">
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-450 rounded-xl">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-850 dark:text-slate-200 text-sm">Cài Đặt Bản In Báo Cáo</h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Tùy biến các tham số trước khi xuất tệp PDF.</p>
                  </div>
                </div>

                {/* Form Inputs */}
                <div className="space-y-4">
                  {/* 1. Report Title */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tiêu đề Báo cáo</label>
                    <input
                      type="text"
                      value={reportTitle}
                      onChange={(e) => setReportTitle(e.target.value)}
                      className="w-full text-xs border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                      placeholder="Nhập tiêu đề báo cáo..."
                    />
                  </div>

                  {/* 2. Full Name */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Họ & Tên Đại Sứ</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={reportName}
                        onChange={(e) => {
                          setReportName(e.target.value);
                          localStorage.setItem("ecovision_user_global_name", e.target.value);
                        }}
                        className="w-full text-xs border border-slate-200 dark:border-slate-850 rounded-xl pl-9 pr-3 py-2 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-bold"
                        placeholder="Tên học sinh / người dùng..."
                      />
                    </div>
                  </div>

                  {/* 3. Class/Affiliation */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Lớp / Đơn vị học tập</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={reportClass}
                        onChange={(e) => {
                          setReportClass(e.target.value);
                          localStorage.setItem("ecovision_user_class", e.target.value);
                        }}
                        className="w-full text-xs border border-slate-200 dark:border-slate-850 rounded-xl pl-9 pr-3 py-2 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                        placeholder="Ví dụ: Lớp 11A1, Ban Xanh..."
                      />
                    </div>
                  </div>

                  {/* 4. Data Source Toggle */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Nguồn dữ liệu kết xuất</label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-200/60 dark:bg-slate-850/80 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setReportSource("current")}
                        className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                          reportSource === "current" ? "bg-white dark:bg-slate-950 text-emerald-800 dark:text-emerald-400 shadow-sm font-black" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        Giỏ rác hiện tại ({totals.weightKg} kg)
                      </button>
                      <button
                        type="button"
                        disabled={logs.length === 0}
                        onClick={() => setReportSource("cumulative")}
                        className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                          logs.length === 0 ? "opacity-40 cursor-not-allowed text-slate-400" : ""
                        } ${
                          reportSource === "cumulative" ? "bg-white dark:bg-slate-950 text-emerald-800 dark:text-emerald-400 shadow-sm font-black" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        Nhật ký ({logs.reduce((sum, l) => sum + l.weightKg, 0).toFixed(1)} kg)
                      </button>
                    </div>
                  </div>

                  {/* 5. Custom Commitment notes */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Lời hứa và Cam kết Sinh thái</label>
                    <div className="relative">
                      <FileEdit className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <textarea
                        value={reportNotes}
                        onChange={(e) => setReportNotes(e.target.value)}
                        className="w-full text-xs border border-slate-200 dark:border-slate-850 rounded-xl pl-9 pr-3 py-2 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 h-20 resize-none leading-relaxed text-slate-600 dark:text-slate-300"
                        placeholder="Viết lời cam kết cá nhân về môi trường..."
                      />
                    </div>
                  </div>

                  {/* 6. Toggle log table detail */}
                  {reportSource === "cumulative" && logs.length > 0 && (
                    <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl shadow-xs">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Đính kèm bảng nhật ký chi tiết</span>
                      <input
                        type="checkbox"
                        checked={includeDetailedLogs}
                        onChange={(e) => setIncludeDetailedLogs(e.target.checked)}
                        className="h-4 w-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Close & Print buttons */}
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="py-2.5 px-4 text-xs text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800/55 rounded-xl cursor-pointer font-bold transition-all text-center border border-slate-100 dark:border-slate-800"
                >
                  Hủy bỏ
                </button>
                
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleDownloadPDF}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white rounded-xl cursor-pointer font-bold shadow-md shadow-emerald-100/10 flex items-center justify-center gap-1.5 transition-all text-xs"
                >
                  {isExporting ? (
                    <>
                      <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      <span>Đang xuất tệp...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Tải PDF Trực Tiếp</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    const originalTitle = document.title;
                    const formattedName = reportName.trim().replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, "_");
                    document.title = `Bao_Cao_Tac_Dong_Moi_Truong_${formattedName}`;
                    window.print();
                    document.title = originalTitle;
                  }}
                  className="flex-1 py-2.5 bg-slate-850 dark:bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white rounded-xl cursor-pointer font-bold shadow-md shadow-slate-250/30 flex items-center justify-center gap-1.5 transition-all text-xs"
                >
                  <Printer className="h-4 w-4" />
                  <span>In Báo Cáo</span>
                </button>
              </div>
            </div>

            {/* RIGHT PANEL: LIVE DOCUMENT PREVIEW (A4 Aspect) */}
            <div className="w-full md:w-7/12 p-6 bg-slate-300 dark:bg-slate-800 overflow-y-auto flex items-start justify-center">
              <div 
                id="printable-environmental-report" 
                className="bg-white text-slate-800 p-8 shadow-lg max-w-xl w-full border border-slate-300/60 rounded-sm aspect-[1/1.41] print-report-card flex flex-col justify-between"
              >
                {/* Report content */}
                <div className="space-y-6">
                  {/* Document Header */}
                  <div className="border-b-2 border-emerald-600 pb-4 text-center space-y-1 relative">
                    <div className="absolute top-0 left-0 text-emerald-600 font-black text-[10px] tracking-widest flex items-center gap-1">
                      <Leaf className="h-3.5 w-3.5 fill-current text-emerald-500" />
                      <span>ECOVISION</span>
                    </div>
                    <h4 className="text-[9px] font-black tracking-widest text-slate-400 uppercase">Dữ liệu Kiểm định Tác động Phát triển Bền vững Học đường</h4>
                    <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight uppercase tracking-tight">
                      {reportTitle || "BÁO CÁO TÁC ĐỘNG SINH THÁI"}
                    </h2>
                    <p className="text-[9px] text-slate-400 italic">Hệ thống Lượng hóa & Phân lập phế liệu ứng dụng AI</p>
                  </div>

                  {/* Meta Details */}
                  <div className="grid grid-cols-2 gap-4 text-[10px] bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="space-y-1">
                      <div>
                        <span className="text-slate-400 block">Đại sứ môi trường:</span>
                        <strong className="text-slate-800 font-extrabold text-[11px]">{reportName || "Khách hàng EcoVision"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Lớp / Đơn vị:</span>
                        <strong className="text-slate-800">{reportClass || "Lớp Học Sinh Thái"}</strong>
                      </div>
                    </div>
                    <div className="space-y-1 text-right">
                      <div>
                        <span className="text-slate-400 block">Ngày lập báo cáo:</span>
                        <strong className="text-slate-800">
                          {new Date().toLocaleDateString("vi-VN", {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit'
                          })} {new Date().toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Hạng cấp Sinh thái đạt:</span>
                        <strong className="text-emerald-600 font-extrabold text-[11px]">
                          {(() => {
                            const co2 = reportSource === "cumulative" ? logs.reduce((sum, l) => sum + l.co2Saved, 0) : totals.co2Saved;
                            if (co2 >= 50) return "Đại Sứ Sinh Thái 🌟";
                            if (co2 >= 20) return "Hiệp Sĩ Tuần Hoàn 🏆";
                            if (co2 >= 5) return "Chiến Binh Net-Zero ⚡";
                            if (co2 > 0) return "Hạt Giống Xanh 🌱";
                            return "Học Giả Sinh Thái 📖";
                          })()}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Key Impact Stats Grid */}
                  <div className="space-y-2">
                    <h3 className="text-[11px] font-black uppercase text-slate-700 tracking-wider">I. Thống kê chỉ số bảo tồn môi trường</h3>
                    
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="border border-slate-100 p-2 rounded-lg bg-slate-50/50">
                        <span className="text-[8px] text-slate-400 uppercase block font-bold">Tổng rác tuần hoàn</span>
                        <span className="text-xs font-black text-slate-800 mt-0.5 block">
                          {reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.weightKg, 0).toFixed(2) 
                            : totals.weightKg.toFixed(2)} kg
                        </span>
                      </div>
                      <div className="border border-emerald-100 p-2 rounded-lg bg-emerald-50/20">
                        <span className="text-[8px] text-emerald-600 uppercase block font-bold">CO₂ giảm thiểu</span>
                        <span className="text-xs font-black text-emerald-700 mt-0.5 block">
                          -{reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.co2Saved, 0).toFixed(2) 
                            : totals.co2Saved.toFixed(2)} kg
                        </span>
                      </div>
                      <div className="border border-sky-100 p-2 rounded-lg bg-sky-50/20">
                        <span className="text-[8px] text-sky-600 uppercase block font-bold">Nước sạch cứu</span>
                        <span className="text-xs font-black text-sky-700 mt-0.5 block">
                          {reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.waterSaved, 0).toFixed(1) 
                            : totals.waterSaved.toFixed(1)} Lít
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center mt-2">
                      <div className="border border-amber-100 p-1.5 rounded-lg bg-amber-50/20">
                        <span className="text-[8px] text-amber-600 uppercase block font-bold">Năng lượng bảo tồn</span>
                        <span className="text-[11px] font-extrabold text-amber-750 block">
                          {reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.energySaved, 0).toFixed(2) 
                            : totals.energySaved.toFixed(2)} kWh
                        </span>
                      </div>
                      <div className="border border-slate-100 p-1.5 rounded-lg bg-slate-50/50">
                        <span className="text-[8px] text-slate-500 uppercase block font-bold">Bãi chôn lấp cắt giảm</span>
                        <span className="text-[11px] font-extrabold text-slate-800 block">
                          {reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.weightKg, 0).toFixed(2) 
                            : totals.landfillAvoided.toFixed(2)} kg
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Resource Conversions / Equivalencies */}
                  <div className="space-y-2">
                    <h3 className="text-[11px] font-black uppercase text-slate-700 tracking-wider">II. Các quy đổi giá trị thực tế tương đương</h3>
                    <ul className="text-[9px] text-slate-600 leading-relaxed space-y-1.5 pl-4 list-disc">
                      <li>
                        Tiết kiệm khí nhà kính phát thải CO₂ tương đương với khả năng lọc tuần hoàn carbon của{" "}
                        <strong className="text-emerald-700 font-extrabold">
                          {parseFloat(((reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.co2Saved, 0) 
                            : totals.co2Saved) * 0.045).toFixed(2))}
                        </strong>{" "}
                        cây xanh trưởng thành hấp thụ liên tục trong vòng 1 năm.
                      </li>
                      <li>
                        Nguồn nước sạch tưới tiêu bảo tồn được tương đương lượng nước sinh hoạt cơ bản cho{" "}
                        <strong className="text-sky-700 font-extrabold">
                          {parseFloat(((reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.waterSaved, 0) 
                            : totals.waterSaved) / 1.5).toFixed(0))}
                        </strong>{" "}
                        chai nước 1.5 Lít tiêu chuẩn.
                      </li>
                      <li>
                        Lượng điện năng tích lũy có giá trị tương đương với{" "}
                        <strong className="text-amber-700 font-extrabold">
                          {parseFloat(((reportSource === "cumulative" 
                            ? logs.reduce((sum, l) => sum + l.energySaved, 0) 
                            : totals.energySaved) * 12).toFixed(0))}
                        </strong>{" "}
                        giờ thắp sáng bóng đèn chiếu sáng LED công suất 10W liên tục.
                      </li>
                    </ul>
                  </div>

                  {/* Active Content Table (Logs or Material Breakdown) */}
                  {reportSource === "cumulative" && includeDetailedLogs && logs.length > 0 ? (
                    <div className="space-y-1.5">
                      <h3 className="text-[11px] font-black uppercase text-slate-700 tracking-wider">III. Chi tiết nhật trình phân loại</h3>
                      <div className="border border-slate-100 rounded-lg overflow-hidden">
                        <table className="w-full text-left text-[9px] border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-extrabold">
                              <th className="p-1.5">Thời gian</th>
                              <th className="p-1.5 text-center">Số nhóm</th>
                              <th className="p-1.5 text-right">Tổng nặng</th>
                              <th className="p-1.5 text-right">Cắt giảm CO₂</th>
                              <th className="p-1.5 text-right">Nước tiết kiệm</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-600">
                            {logs.slice(0, 5).map((log, idx) => (
                              <tr key={log.id || idx}>
                                <td className="p-1.5 text-slate-500">{log.timestamp}</td>
                                <td className="p-1.5 text-center">{log.itemsCount} nhóm rác</td>
                                <td className="p-1.5 text-right font-bold text-slate-800">{log.weightKg.toFixed(2)} kg</td>
                                <td className="p-1.5 text-right text-emerald-600 font-semibold">-{log.co2Saved.toFixed(2)} kg CO₂e</td>
                                <td className="p-1.5 text-right text-sky-600 font-semibold">{log.waterSaved.toFixed(0)} Lít</td>
                              </tr>
                            ))}
                            {logs.length > 5 && (
                              <tr>
                                <td colSpan={5} className="p-1.5 bg-slate-50 text-[8px] text-slate-400 text-center italic">
                                  ... đã lưu trữ tổng cộng {logs.length} phiên hoạt động đầy đủ trong hệ thống ...
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <h3 className="text-[11px] font-black uppercase text-slate-700 tracking-wider">III. Chi tiết định lượng vật liệu phân lập</h3>
                      <div className="border border-slate-100 rounded-lg overflow-hidden font-sans">
                        <table className="w-full text-left text-[9px] border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-extrabold">
                              <th className="p-1.5">Tên nguyên liệu phế thải</th>
                              <th className="p-1.5 text-right">Khối lượng</th>
                              <th className="p-1.5 text-right">Hệ số CO₂/kg</th>
                              <th className="p-1.5 text-right">Tổng CO₂ tránh</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-600">
                            {materials
                              .filter(m => (quantities[m.id] || 0) > 0)
                              .map(m => {
                                const weightKg = (quantities[m.id] || 0) / 1000;
                                return (
                                  <tr key={m.id}>
                                    <td className="p-1.5 font-semibold text-slate-700">{m.nameVi.split(" (")[0]}</td>
                                    <td className="p-1.5 text-right font-bold text-slate-800">{weightKg.toFixed(2)} kg</td>
                                    <td className="p-1.5 text-right text-slate-400">{m.environmentalImpact.co2SavedPerKg.toFixed(1)}</td>
                                    <td className="p-1.5 text-right text-emerald-600 font-bold">
                                      -{(weightKg * m.environmentalImpact.co2SavedPerKg).toFixed(2)} kg
                                    </td>
                                  </tr>
                                );
                              })}
                            {materials.filter(m => (quantities[m.id] || 0) > 0).length === 0 && (
                              <tr>
                                <td colSpan={4} className="p-3 text-center text-slate-400 italic">
                                  Bộ giỏ rác mô phỏng rỗng. Hãy điều chỉnh khối lượng thanh trượt bên ngoài.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Commitment Section */}
                  <div className="space-y-1 bg-emerald-50/35 border-l-2 border-emerald-500 p-2.5 rounded-r-xl">
                    <h4 className="text-[9px] font-black uppercase text-emerald-800 tracking-wide">Lời hứa và Cam kết Hành động Sinh thái:</h4>
                    <p className="text-[9px] text-slate-600 italic leading-relaxed">
                      "{reportNotes || "Tôi cam kết thực hiện phân loại rác thải tại nguồn đúng quy chuẩn khoa học, thúc đẩy kinh tế tuần hoàn và nâng cao thói quen bảo vệ môi trường học đường lành mạnh."}"
                    </p>
                  </div>
                </div>

                {/* Signatures & Certification stamps */}
                <div className="border-t border-slate-100 pt-4 flex justify-between items-end text-[9px] text-slate-400 mt-4">
                  <div className="space-y-0.5">
                    <span className="block font-bold text-slate-500">Hệ thống Phân loại rác thông minh EcoVision</span>
                    <span className="block text-[8px] text-slate-400">Trình phát hành: Core AI v1.94 (Certified)</span>
                    <span className="block text-[8px] text-slate-350">Mã chứng thư: EV-{Date.now().toString().slice(-6)}</span>
                  </div>
                  
                  <div className="text-right space-y-6 relative pr-4">
                    <span className="block font-bold text-slate-500">Chữ ký Đại sứ môi trường</span>
                    
                    <div className="absolute right-0 bottom-4 text-emerald-600/10 transform rotate-12 scale-150 pointer-events-none no-print">
                      <Award className="h-10 w-10 stroke-[1.5]" />
                    </div>
                    
                    <span className="block text-slate-850 font-black italic border-t border-slate-200 pt-1 w-28 text-center ml-auto">
                      {reportName || "Đại Sứ Xanh"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
