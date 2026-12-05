import React, { useState, useEffect } from "react";
import { 
  Shield, Menu, X, LayoutDashboard, Layers, MapPin, 
  BookOpen, Award, Users, Bell, MessageSquare, Cloud, 
  Database, Sun, Moon, LogOut, Settings, RefreshCw, Activity, Globe
} from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface AdminLayoutProps {
  children: React.ReactNode;
  activeSubTab: string;
  setActiveSubTab: (tab: any) => void;
  adminProfile: any;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export default function AdminLayout({
  children,
  activeSubTab,
  setActiveSubTab,
  adminProfile,
  onLogout,
  isDarkMode,
  toggleDarkMode
}: AdminLayoutProps) {
  const { language, setLanguage, t } = useLanguage();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Load system stats on mount to display in topbar
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/database/status");
      if (res.ok) {
        const data = await res.json();
        setSystemStats(data);
      }
    } catch (err) {
      console.error("Error loading system stats:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: "dashboard", label: t("admin_tab_dashboard"), icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "materials", label: t("admin_tab_materials"), icon: <Layers className="h-4 w-4" /> },
    { id: "points", label: t("admin_tab_points"), icon: <MapPin className="h-4 w-4" /> },
    { id: "articles", label: t("admin_tab_articles"), icon: <BookOpen className="h-4 w-4" /> },
    { id: "quiz", label: t("admin_tab_quiz"), icon: <Award className="h-4 w-4" /> },
    { id: "feedback", label: t("admin_tab_feedback"), icon: <MessageSquare className="h-4 w-4" /> },
    { id: "users", label: t("admin_tab_users"), icon: <Users className="h-4 w-4" /> },
    { id: "audit", label: t("admin_tab_audit"), icon: <Activity className="h-4 w-4" /> },
    { id: "notifications", label: t("admin_tab_notifications"), icon: <Bell className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans flex transition-colors duration-300" id="admin-portal-shell">
      
      {/* 1. SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 shrink-0 h-screen sticky top-0 transition-colors duration-300">
        
        {/* Sidebar Header Branding */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800/60 bg-slate-50/80 dark:bg-slate-950/80 gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight leading-none">ECOVISION ADMIN</h1>
            <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase mt-1 block">Control Center</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSubTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive 
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Account Details */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center border border-slate-300 dark:border-slate-700 text-xs font-black text-emerald-600 dark:text-emerald-400">
              {adminProfile?.fullName?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="min-w-0 flex-grow">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-none">{adminProfile?.fullName || "Admin"}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-500 truncate mt-1">{adminProfile?.email || "admin@ecovision.vn"}</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-rose-500 dark:hover:text-rose-400 transition-colors cursor-pointer"
              title={t("nav_logout")}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN LAYOUT SHELL */}
      <div className="flex-grow flex flex-col min-w-0 h-screen overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        
        {/* TOPBAR */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800/60 bg-white/80 dark:bg-slate-950/40 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 transition-colors duration-300">
          
          {/* Mobile hamburger & brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="lg:hidden flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-500" />
              <span className="font-extrabold text-xs text-slate-900 dark:text-white">ADMIN PORTAL</span>
            </div>

            {/* Desktop Status HUD Indicators */}
            <div className="hidden md:flex items-center gap-4 text-xs font-bold text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-800/80 pl-4">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Server: online</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Cloud className={`h-3.5 w-3.5 ${systemStats ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-400'}`} />
                <span>Gemini API: {systemStats?.counts?.aiFeedback !== undefined ? 'active' : 'fallback'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
                <span>JSON Stores: online</span>
              </div>
            </div>
          </div>

          {/* Action Center Center (Language switch, Light/Dark toggling, manual refresh, logout) */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Language Switcher Pill */}
            <div className="flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 text-xs font-bold shadow-inner">
              <button
                onClick={() => setLanguage("vi")}
                className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  language === "vi"
                    ? "bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-sm font-black"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                title="Tiếng Việt"
              >
                <span>🇻🇳</span>
                <span>VI</span>
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  language === "en"
                    ? "bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-sm font-black"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                title="English"
              >
                <span>🇬🇧</span>
                <span>EN</span>
              </button>
            </div>

            <button
              onClick={fetchStats}
              disabled={loadingStats}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-150 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              title={t("admin_btn_sync")}
            >
              <RefreshCw className={`h-4 w-4 ${loadingStats ? 'animate-spin text-emerald-500' : ''}`} />
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-150 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              title={isDarkMode ? t("theme_light") : t("theme_dark")}
            >
              {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
            </button>

            {/* Quick stats indicator badge */}
            {systemStats && (
              <div className="hidden sm:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 px-3 py-1.5 rounded-xl text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                <span className="text-emerald-600 dark:text-emerald-400">{systemStats?.counts?.materials || 0}</span>
                <span>{language === "vi" ? "Vật liệu" : "Materials"}</span>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <span className="text-emerald-600 dark:text-emerald-400">{systemStats?.counts?.collectionPoints || 0}</span>
                <span>{language === "vi" ? "Trạm thu" : "Drop-offs"}</span>
              </div>
            )}
          </div>
        </header>

        {/* WORKSPACE CONTENT BODY */}
        <main className="p-4 sm:p-6 lg:p-8 flex-grow" id="admin-workspace-inner-content">
          {children}
        </main>
      </div>

      {/* 3. MOBILE SIDEBAR OVERLAY DRAWER */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-in fade-in duration-200">
          {/* Backdrop dismiss */}
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Drawer container */}
          <aside className="relative flex flex-col w-72 bg-white dark:bg-slate-950 h-full max-w-xs border-r border-slate-200 dark:border-slate-800 shadow-2xl animate-in slide-in-from-left duration-300">
            {/* Close button */}
            <div className="absolute top-4 right-4">
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950 gap-3">
              <Shield className="h-6 w-6 text-emerald-500" />
              <div>
                <h1 className="font-black text-xs text-slate-900 dark:text-white uppercase tracking-wider">Control Center</h1>
                <p className="text-[9px] text-slate-500 dark:text-slate-400">EcoVision AI System</p>
              </div>
            </div>

            <nav className="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const isActive = activeSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSubTab(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive 
                        ? "bg-emerald-500 text-white" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center border border-slate-300 dark:border-slate-700 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                  {adminProfile?.fullName?.charAt(0).toUpperCase() || "A"}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{adminProfile?.fullName || "Admin"}</p>
                </div>
                <button 
                  onClick={onLogout}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-500 cursor-pointer"
                  title={t("nav_logout")}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

