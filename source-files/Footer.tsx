import React from "react";
import { Leaf, GraduationCap, Mail, Phone, User } from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  const { language, t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800" id="app-footer">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: About */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
                <Leaf className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-white">EcoVision AI</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              {language === "vi"
                ? "Hệ thống tích hợp trí tuệ nhân tạo nhằm tự động hóa nhận diện, phân loại rác thải tại nguồn và lượng hóa lợi ích môi trường dưới lăng kính kinh tế tuần hoàn."
                : "AI-integrated platform automating waste recognition and source segregation, quantifying environmental benefits through a circular economy lens."}
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-400 pt-2">
              <GraduationCap className="h-4 w-4 text-emerald-400" />
              <span>
                {language === "vi" 
                  ? "Đề tài Nghiên cứu Khoa học Kỹ thuật Học sinh / Sinh viên" 
                  : "Science & Engineering Fair Research Project"}
              </span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {language === "vi" ? "Danh mục" : "Navigation"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => setActiveTab("identify")} className="hover:text-emerald-400 transition-colors">
                  {t("nav_identify")}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("impact")} className="hover:text-emerald-400 transition-colors">
                  {t("nav_impact")}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("collection")} className="hover:text-emerald-400 transition-colors">
                  {t("nav_collection")}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("knowledge")} className="hover:text-emerald-400 transition-colors">
                  {t("nav_knowledge")}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("quiz")} className="hover:text-emerald-400 transition-colors">
                  {t("nav_quiz")}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Admin & Project info */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {language === "vi" ? "Tác giả & Liên hệ" : "Author & Contact"}
            </h3>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center space-x-2 font-bold text-white">
                <User className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Nguyễn Trung Kiên</span>
              </div>
              <a 
                href="mailto:kien160909@gmail.com" 
                className="flex items-center space-x-2 text-slate-400 hover:text-emerald-400 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <span className="truncate">kien160909@gmail.com</span>
              </a>
              <a 
                href="tel:0859156969" 
                className="flex items-center space-x-2 text-slate-400 hover:text-teal-400 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <span>0859 156 969</span>
              </a>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 space-y-1">
              <button 
                onClick={() => setActiveTab("about")} 
                className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>{language === "vi" ? "Xem hồ sơ dự án & tác giả →" : "View project & author profile →"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 text-center sm:text-left">
            &copy; {new Date().getFullYear()} EcoVision AI — Tác giả: <strong>Nguyễn Trung Kiên</strong>. {language === "vi" ? "Thiết kế phục vụ nghiên cứu Khoa học Kỹ thuật." : "Designed for Science & Technology Research."}
          </p>
          <div className="flex items-center space-x-2 text-center text-[11px] font-medium tracking-wide bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-800 text-emerald-400">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Developed for educational and scientific research purposes.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
