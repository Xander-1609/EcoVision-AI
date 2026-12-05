import React from "react";
import { Sparkles, Leaf, Shield, Award, MapPin, BarChart3, HelpCircle, CheckCircle, User, Mail, Phone, Code2, GraduationCap, Copy, Check } from "lucide-react";
import { useState } from "react";

export default function AboutView() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    const event = new CustomEvent("ecovision_show_toast", {
      detail: { text: `Đã sao chép ${field}: ${text}`, type: "success" }
    });
    window.dispatchEvent(event);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-12 py-6 max-w-4xl mx-auto" id="about-us-view">
      
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-3 py-1 rounded-full uppercase tracking-wider">Hệ sinh thái EcoVision AI</span>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Đổi Mới Sáng Tạo Vì Việt Nam Xanh 🍃
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
          Ứng dụng trí tuệ nhân tạo nhận diện vật liệu, lượng hóa tác động khí nhà kính CO₂e và tối ưu hóa quy trình phân loại rác thải tại nguồn cho cộng đồng đô thị và trường học.
        </p>
      </div>

      {/* Developer & Creator Profile Card */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-900/5 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 border-2 border-emerald-500/20 dark:border-emerald-800/40 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {/* Avatar / Emblem */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[22px] flex flex-col items-center justify-center text-white">
                  <User className="h-8 w-8 text-emerald-400 mb-1" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-emerald-300">Tác giả</span>
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 bg-amber-400 text-amber-950 p-1 rounded-full shadow-xs">
                <Sparkles className="h-3.5 w-3.5 fill-amber-950" />
              </div>
            </div>

            {/* Author Name & Role */}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-black border border-emerald-200 dark:border-emerald-800">
                <Code2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>TÁC GIẢ & NHÀ PHÁT TRIỂN DỰ ÁN</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Nguyễn Trung Kiên
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-emerald-500" />
                <span>Nghiên cứu Khoa học Kỹ thuật & Công nghệ Xanh</span>
              </p>
            </div>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-6 border-t border-emerald-500/10 dark:border-slate-800">
          {/* Email */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div className="truncate">
                <span className="text-[10px] text-slate-400 font-bold block">Email liên hệ:</span>
                <a 
                  href="mailto:kien160909@gmail.com" 
                  className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors truncate block"
                >
                  kien160909@gmail.com
                </a>
              </div>
            </div>
            <button
              onClick={() => handleCopy("kien160909@gmail.com", "Email")}
              className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Sao chép Email"
            >
              {copiedField === "Email" ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          {/* Phone */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4" />
              </div>
              <div className="truncate">
                <span className="text-[10px] text-slate-400 font-bold block">Số điện thoại / Hotline:</span>
                <a 
                  href="tel:0859156969" 
                  className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors truncate block"
                >
                  0859 156 969
                </a>
              </div>
            </div>
            <button
              onClick={() => handleCopy("0859156969", "Số điện thoại")}
              className="p-2 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Sao chép Số điện thoại"
            >
              {copiedField === "Số điện thoại" ? <Check className="h-4 w-4 text-teal-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl space-y-3">
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Nhận diện Computer Vision</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Sử dụng mô hình ngôn ngữ lớn đa phương thức Gemini 3.6 Flash để quét, nhận diện phân lớp rác thải cực nhạy và phát hiện các mối nguy hại tiềm tàng.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl space-y-3">
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
            <BarChart3 className="h-5 w-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Lượng hóa tác động EPA</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Tích hợp cơ sở dữ liệu WARM của EPA để tính toán chính xác lượng carbon cắt giảm, nước sạch tiết kiệm và năng lượng bảo tồn từ hành vi tái chế của bạn.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl space-y-3">
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Bản đồ Thu gom Xanh</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Kết nối chặt chẽ cộng đồng với các điểm thu gom, trạm tái chế rác thải nguy hại và rác công nghệ xung quanh đô thị thông minh.
          </p>
        </div>
      </div>

      {/* Philosophy Section */}
      <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Tại sao cần phân loại rác thải tại nguồn?</h2>
        <div className="space-y-4 text-xs text-slate-650 dark:text-slate-350 leading-relaxed">
          <p>
            Tại Việt Nam, rác thải sinh hoạt phần lớn vẫn đang được chôn lấp thô sơ hoặc đốt không kiểm soát, dẫn đến ô nhiễm nguồn nước ngầm và phát tán hàng triệu tấn CO₂e vào bầu khí quyển mỗi năm. Việc phân loại rác hữu cơ, rác tái chế cứng (Nhựa, Giấy, Kim loại, Thủy tinh) và chất thải nguy hại (Pin, Linh kiện điện tử) là giải pháp tiên quyết để xây dựng một <strong>Kinh tế Tuần hoàn</strong> khép kín.
          </p>
          <p>
            Với cam kết đưa mức phát thải ròng bằng không <strong>(Net-Zero)</strong> vào năm 2050, mỗi bước tiến nhỏ của bạn trong việc làm sạch, ép dẹp và phân chia rác tái chế ngày hôm nay chính là hạt mầm bảo vệ bờ biển, rừng xanh và hành tinh của chúng ta trong tương lai.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Giảm 95% phát thải CO₂ nhựa</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Tiết kiệm 60% năng lượng giấy</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Tiết kiệm 95% CO₂ lon nhôm</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Thu hồi 100% thủy tinh vô hạn</span>
          </div>
        </div>
      </div>

    </div>
  );
}
