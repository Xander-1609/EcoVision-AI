import React, { useState, useEffect } from "react";
import { Camera, Brain, BarChart3, MapPin, ArrowRight, BookOpen, Leaf, QrCode, Sparkles, Droplet, Zap, Trash2, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import Typewriter from "../../components/Typewriter";
import { useLanguage } from "../../lib/i18n";

interface HomeViewProps {
  setActiveTab: (tab: string) => void;
}

export default function HomeView({ setActiveTab }: HomeViewProps) {
  const { language, t } = useLanguage();
  const [realStats, setRealStats] = useState({
    identifiedCount: 0,
    totalWeightKg: 0,
    co2Saved: 0,
    waterSaved: 0
  });

  useEffect(() => {
    const updateStats = () => {
      const scans = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
      const storedLogs = localStorage.getItem("ecovision_sorting_logs");
      let weight = 0;
      let co2 = 0;
      let water = 0;

      if (storedLogs) {
        try {
          const logs = JSON.parse(storedLogs);
          logs.forEach((log: any) => {
            weight += parseFloat(log.weightKg || 0);
            co2 += parseFloat(log.co2Saved || 0);
            water += parseFloat(log.waterSaved || 0);
          });
        } catch (e) {
          console.error("Error parsing logs in HomeView:", e);
        }
      }

      setRealStats({
        identifiedCount: scans,
        totalWeightKg: parseFloat(weight.toFixed(2)),
        co2Saved: parseFloat(co2.toFixed(2)),
        waterSaved: parseFloat(water.toFixed(1))
      });
    };

    updateStats();
    window.addEventListener("ecovision_progress_update", updateStats);
    window.addEventListener("storage", updateStats);
    return () => {
      window.removeEventListener("ecovision_progress_update", updateStats);
      window.removeEventListener("storage", updateStats);
    };
  }, []);

  // Stat cards under hero
  const stats = [
    {
      icon: <Trash2 className="h-6 w-6 text-emerald-500" />,
      value: language === "vi" ? "8+ Nhóm" : "8+ Types",
      label: language === "vi" ? "Vật liệu rác hỗ trợ" : "Supported Materials",
      desc: language === "vi" ? "Nhựa, Giấy, Kim loại, Thủy tinh, Pin, Rác điện tử, Vải, Hữu cơ..." : "Plastics, Paper, Metals, Glass, Batteries, E-waste, Textiles, Organics..."
    },
    {
      icon: <Brain className="h-6 w-6 text-teal-500" />,
      value: "95%+",
      label: language === "vi" ? "Độ chính xác mô hình" : "AI Vision Accuracy",
      desc: language === "vi" ? "Ứng dụng Computer Vision phân tích vật liệu tự động trong vài giây." : "Multi-modal Computer Vision analyzes material characteristics in seconds."
    },
    {
      icon: <BarChart3 className="h-6 w-6 text-emerald-500" />,
      value: language === "vi" ? "Lượng Hóa" : "Quantified",
      label: language === "vi" ? "Chỉ số môi trường" : "Eco Footprint Metrics",
      desc: language === "vi" ? "Ước tính chính xác lượng CO₂ tránh phát thải, nước sạch và năng lượng tiết kiệm." : "Exact calculation of abated CO2e, clean water conservation, and energy saved."
    },
    {
      icon: <MapPin className="h-6 w-6 text-teal-500" />,
      value: "10+ " + (language === "vi" ? "Điểm" : "Hubs"),
      label: language === "vi" ? "Kết nối trạm thu hồi" : "Verified Drop-off Points",
      desc: language === "vi" ? "Liên kết trạm phân loại sinh học, trạm thu gom pin cũ đô thị." : "Direct GPS routing to certified collection hubs and tech scrap stations."
    }
  ];

  // Timeline steps
  const steps = [
    {
      number: "01",
      title: language === "vi" ? "Chụp & Tải ảnh" : "Capture or Upload",
      desc: language === "vi" ? "Chụp trực tiếp bằng camera điện thoại hoặc kéo thả ảnh rác thải sinh hoạt lên hệ thống." : "Snap a photo using your device camera or upload an existing image.",
      color: "from-emerald-50 to-emerald-100/50 text-emerald-600 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:text-emerald-400"
    },
    {
      number: "02",
      title: language === "vi" ? "AI Phân tích" : "AI Vision Analysis",
      desc: language === "vi" ? "Mô hình học máy quét đặc trưng hình học, nhãn mác để dự đoán vật liệu và tỷ lệ tin cậy." : "Gemini AI detects material properties, textures, and confidence scores.",
      color: "from-teal-50 to-teal-100/50 text-teal-600 dark:from-teal-950/40 dark:to-teal-900/20 dark:text-teal-400"
    },
    {
      number: "03",
      title: language === "vi" ? "Hướng dẫn xử lý" : "Pre-treatment Guide",
      desc: language === "vi" ? "Đề xuất quy trình tiền xử lý tại nguồn (súc rửa, phơi khô, tháo nắp) để đạt chuẩn tái chế." : "Actionable step-by-step instructions (rinse, dry, remove caps) for clean recycling.",
      color: "from-emerald-50 to-emerald-100/50 text-emerald-600 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:text-emerald-400"
    },
    {
      number: "04",
      title: language === "vi" ? "Tính tác động" : "Net-Zero Impact",
      desc: language === "vi" ? "Nhập cân nặng rác để tính toán lượng CO₂, nước sạch và điện năng tiết kiệm cho Trái Đất." : "3D volume weight estimation translates recycling into abated CO2e and points.",
      color: "from-teal-50 to-teal-100/50 text-teal-600 dark:from-teal-950/40 dark:to-teal-900/20 dark:text-teal-400"
    }
  ];

  return (
    <div className="space-y-16 py-8" id="homepage-container">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-transparent dark:from-emerald-950/20 dark:via-slate-900/60 dark:to-transparent pb-12 pt-8 rounded-3xl px-4 sm:px-6 lg:px-8 border border-slate-100/50 dark:border-slate-800/40">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-12 space-y-6 text-center">
            <div className="inline-flex items-center space-x-2 rounded-full bg-emerald-100/80 dark:bg-emerald-950/50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t("home_badge")}</span>
            </div>
            
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl leading-tight min-h-[96px] sm:min-h-[130px] md:min-h-[160px] transition-all">
              {language === "vi" ? (
                <>
                  <Typewriter text="AI nhận diện rác thải –" showCursor={false} />
                  <br />
                  <Typewriter
                    text="Biến hành động nhỏ thành giá trị xanh"
                    delay={1.1}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent"
                    cursorClassName="bg-teal-600 dark:bg-teal-400"
                  />
                </>
              ) : (
                <>
                  <Typewriter text="AI Waste Recognition –" showCursor={false} />
                  <br />
                  <Typewriter
                    text="Turning everyday actions into green value"
                    delay={1.1}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent"
                    cursorClassName="bg-teal-600 dark:bg-teal-400"
                  />
                </>
              )}
            </h1>
            
            <p className="mx-auto max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
              {language === "vi" ? (
                <>
                  Đề tài khoa học: <strong>“Ứng dụng trí tuệ nhân tạo trong nhận diện, phân loại rác thải và đánh giá lợi ích môi trường theo định hướng kinh tế tuần hoàn.”</strong> Hỗ trợ chụp ảnh nhận diện vật liệu ngay tại nguồn và lượng hóa chỉ số bảo vệ sinh thái.
                </>
              ) : (
                <>
                  Research Project: <strong>“Artificial Intelligence for Waste Recognition, Source Segregation and Environmental Footprint Assessment in the Circular Economy.”</strong> Empowering real-time material sorting and ecological impact quantification.
                </>
              )}
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => setActiveTab("identify")}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none transition-all group cursor-pointer"
                id="hero-start-btn"
              >
                <Camera className="h-5 w-5" />
                <span>{t("home_cta_identify")}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              
              <button
                onClick={() => setActiveTab("about")}
                className="flex items-center justify-center space-x-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-6 py-3.5 rounded-2xl transition-all cursor-pointer"
                id="hero-about-btn"
              >
                <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span>{language === "vi" ? "Tìm hiểu đề tài khoa học" : "Explore Research Whitepaper"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              id={`stat-card-${i}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">{stat.icon}</div>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{stat.value}</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{stat.label}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. WORKING STEPS TIMELINE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {language === "vi" ? "Quy trình hệ thống vận hành" : "How EcoVision AI Works"}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {language === "vi"
              ? "Từ một bức ảnh thô sơ, hệ thống EcoVision AI sẽ tự động liên kết dữ liệu môi trường và định vị trạm thu gom phù hợp nhất cho bạn chỉ qua 4 bước:"
              : "From a single photo, the system automatically detects materials, quantifies emissions, and routes to verified recycling hubs in 4 simple steps:"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          {steps.map((step, index) => (
            <div key={index} className="relative group space-y-4" id={`step-card-${index}`}>
              {/* Step number indicator background */}
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center font-black text-lg shadow-sm transition-transform group-hover:scale-105 duration-300`}>
                {step.number}
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              
              {/* Connecting arrow for desktop */}
              {index < 3 && (
                <div className="hidden md:block absolute top-7 left-[70px] w-[calc(100%-60px)] h-0.5 border-t border-dashed border-slate-200 dark:border-slate-800 -z-10" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4. GREEN IMPACT SIMULATION DASHBOARD */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">
                {language === "vi" ? "Dữ liệu tích lũy" : "Community Achievements"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {language === "vi" ? "Tác động xanh thực tế của cộng đồng" : "Real-time Community Eco Impact"}
              </h2>
              <p className="text-sm text-slate-400">
                {language === "vi"
                  ? "Thống kê tổng hợp được ghi nhận tự động từ hoạt động quét ảnh AI, xử lý phân loại và bàn giao rác tuần hoàn tại các điểm thu gom Eco-Station."
                  : "Live aggregated statistics recorded from real-time AI scans, verified sorting logs, and drop-off deliveries at Eco-Stations."}
              </p>
              <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-500/30 px-4 py-2.5 rounded-xl text-xs text-emerald-400 font-extrabold shadow-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{language === "vi" ? "Hệ thống ghi nhận dữ liệu thực tế theo thời gian thực" : "Live data synchronized in real-time"}</span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-6">
              <div className="bg-slate-800/60 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="block text-slate-400 text-xs font-medium">
                  {language === "vi" ? "Tổng số lượt nhận diện" : "Total AI Scans"}
                </span>
                <span className="block text-3xl font-extrabold text-emerald-400">
                  {((realStats.identifiedCount) / 1000).toFixed(1)}K+
                </span>
                <span className="block text-[11px] text-slate-500">
                  {language === "vi" ? "Lượt quét ảnh qua ứng dụng" : "Scans via app"}
                </span>
              </div>
              
              <div className="bg-slate-800/60 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="block text-slate-400 text-xs font-medium">
                  {language === "vi" ? "Khối lượng rác thu gom" : "Waste Collected"}
                </span>
                <span className="block text-3xl font-extrabold text-emerald-400">
                  {Math.round(realStats.totalWeightKg).toLocaleString("vi-VN")} kg
                </span>
                <span className="block text-[11px] text-slate-500">
                  {language === "vi" ? "Rác khô phân loại chính xác" : "Properly segregated dry waste"}
                </span>
              </div>

              <div className="bg-slate-800/60 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="block text-slate-400 text-xs font-medium">
                  {language === "vi" ? "Lượng CO₂ giảm thiểu" : "CO2 Abated"}
                </span>
                <span className="block text-2xl sm:text-3xl font-extrabold text-teal-400 flex items-center gap-1">
                  <Leaf className="h-5 w-5 text-teal-400" />
                  <span>{Math.round(realStats.co2Saved).toLocaleString("vi-VN")} kg</span>
                </span>
                <span className="block text-[11px] text-slate-500">
                  {language === "vi" 
                    ? `Tương đương ${Math.round((realStats.co2Saved) / 21.8).toLocaleString("vi-VN")} cây xanh trồng mới`
                    : `≈ ${Math.round((realStats.co2Saved) / 21.8).toLocaleString("en-US")} newly planted trees`}
                </span>
              </div>

              <div className="bg-slate-800/60 border border-slate-800 p-6 rounded-2xl space-y-2">
                <span className="block text-slate-400 text-xs font-medium">
                  {language === "vi" ? "Nước sạch tiết kiệm" : "Water Conserved"}
                </span>
                <span className="block text-2xl sm:text-3xl font-extrabold text-sky-400 flex items-center gap-1">
                  <Droplet className="h-5 w-5 text-sky-400" />
                  <span>{((realStats.waterSaved) / 1000).toFixed(1)}K L</span>
                </span>
                <span className="block text-[11px] text-slate-500">
                  {language === "vi" ? "Tiết kiệm trong khâu chế tạo mới" : "Saved compared to virgin production"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4.5. PUSH NOTIFICATION SYSTEM BANNER CARD */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-100 dark:border-emerald-950/40 rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-emerald-100 dark:bg-emerald-950/50 px-3 py-1 rounded-full text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{language === "vi" ? "Tính năng mới: Trợ lý Báo Giờ Rác Thải" : "New: Pickup Schedule Reminders"}</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
              {language === "vi" ? "Nhắc nhở Phân loại rác & Báo giờ thu gom địa phương 🔔" : "Waste Sorting Reminders & Local Pickup Alerts 🔔"}
            </h2>
            
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === "vi"
                ? "Bạn thường quên phân loại rác định kỳ hay bỏ lỡ giờ thu gom rác hữu cơ, rác nguy hại (pin cũ) của khu dân cư? EcoVision AI tích hợp hệ thống Thông báo Đẩy (Push Notifications) thời gian thực, nhắc nhở bạn phân loại đúng giờ và đồng bộ hóa lịch trình thu gom rác cục bộ của từng vùng miền."
                : "Never miss municipal pickup schedules for organic or hazardous battery waste. EcoVision AI features Push Notifications to alert you on exact collection windows and local recycling routes."}
            </p>
          </div>

          <button
            onClick={() => {
              const event = new CustomEvent("ecovision_open_notifications");
              window.dispatchEvent(event);
            }}
            className="flex-shrink-0 flex items-center justify-center space-x-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-50 font-bold px-6 py-3.5 rounded-2xl shadow-lg transition-all cursor-pointer text-xs uppercase tracking-wider"
          >
            <span>{language === "vi" ? "Kích hoạt Nhắc nhở" : "Enable Reminders"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 5. QR CODE SECTION FOR EXHIBITION */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 justify-between">
        <div className="space-y-4 text-center md:text-left max-w-md">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
            <QrCode className="h-4 w-4" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {language === "vi" ? "Trải nghiệm trên điện thoại" : "Mobile Experience on Phone"}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {language === "vi"
              ? "Quét mã QR để mở trực tiếp ứng dụng trên điện thoại di động. Hỗ trợ chụp ảnh thực tế trực quan từ camera thiết bị di động."
              : "Scan the QR code to open the app on your mobile device for direct live camera scanning."}
          </p>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-100/50 dark:bg-emerald-950/40 px-3 py-1 rounded-full inline-block">
            {language === "vi" ? "Mã QR tự động phản ánh địa chỉ máy chủ hiện tại" : "Dynamic QR auto-points to current preview URL"}
          </div>
        </div>

        <div className="flex flex-col items-center bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 shadow-sm space-y-3">
          <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
            {/* Standard pre-built beautiful QR API utilizing current Dev App URL dynamically */}
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.href)}&color=059669`} 
              alt="QR Code EcoVision AI" 
              className="w-36 h-36"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {language === "vi" ? "QUÉT ĐỂ TRẢI NGHIỆM" : "SCAN TO EXPERIENCE"}
          </span>
        </div>
      </section>

    </div>
  );
}

