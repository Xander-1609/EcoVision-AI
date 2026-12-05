import React, { useState, useRef, useEffect } from "react";
import { Leaf, Menu, X, Play, LogOut, CheckCircle, Database, Sun, Moon, Bell, ChevronDown, User, Award, Settings, Calendar, HelpCircle, MessageSquare, Trophy, Globe } from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: "user" | "admin" | null;
  userProfile: any | null;
  spreadsheetId: string | null;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onOpenNotifications: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  userRole,
  userProfile,
  spreadsheetId,
  onLogout,
  isDarkMode,
  toggleDarkMode,
  onOpenNotifications,
}: HeaderProps) {
  const { language, setLanguage, toggleLanguage, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const exploreRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(event.target as Node)) {
        setIsExploreOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Main 5 tabs
  const mainNavItems = [
    { id: "home", label: t("nav_home") },
    { id: "identify", label: t("nav_identify") },
    { id: "impact", label: t("nav_impact") },
    { id: "collection", label: t("nav_collection") },
    { id: "knowledge", label: t("nav_knowledge") },
  ];

  // Explore submenu items
  const exploreItems = [
    { id: "leaderboard", label: t("nav_leaderboard"), icon: <Trophy className="h-4 w-4" /> },
    { id: "progress", label: t("nav_progress"), icon: <Award className="h-4 w-4" /> },
    { id: "quiz", label: t("nav_quiz"), icon: <CheckCircle className="h-4 w-4" /> },
    { id: "chat", label: t("nav_chat"), icon: <MessageSquare className="h-4 w-4" /> },
    { id: "about", label: t("nav_about"), icon: <HelpCircle className="h-4 w-4" /> },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
    setIsExploreOpen(false);
    setIsProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-emerald-100 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md h-16 sm:h-20 flex items-center transition-all duration-200">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Logo and Branding */}
        <div 
          className="flex cursor-pointer items-center space-x-2.5 group" 
          onClick={() => handleNavClick("home")}
          id="header-logo-container"
        >
          <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-200/50 dark:shadow-none transition-transform group-hover:scale-105 duration-200">
            <Leaf className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-lg sm:text-xl font-bold text-transparent tracking-tight">
              EcoVision AI
            </span>
            <span className="hidden sm:block text-[9px] font-bold tracking-widest text-emerald-500 dark:text-emerald-400 uppercase leading-none mt-0.5">
              AI Waste Solutions
            </span>
          </div>
        </div>

        {/* Desktop Navigation Loop */}
        {userRole && (
          <nav className="hidden lg:flex items-center space-x-1" aria-label="Menu điều hướng chính">
            {mainNavItems.map((item) => {
              const isActive = activeTab === item.id || (item.id === "knowledge" && activeTab === "knowledge");
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-500 text-white shadow-sm shadow-emerald-200/40 dark:shadow-none"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-emerald-600"
                  }`}
                  id={`nav-tab-${item.id}`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Explore Menu Dropdown */}
            <div className="relative" ref={exploreRef}>
              <button
                onClick={() => setIsExploreOpen(!isExploreOpen)}
                className={`flex items-center space-x-1 px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  exploreItems.some(i => i.id === activeTab)
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-emerald-600"
                }`}
                aria-expanded={isExploreOpen}
                aria-haspopup="true"
              >
                <span>{t("nav_explore")}</span>
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isExploreOpen ? "rotate-180" : ""}`} />
              </button>

              {isExploreOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {exploreItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => handleNavClick(subItem.id)}
                      className={`w-full flex items-center space-x-2.5 px-4 py-2.5 text-left text-sm font-medium transition-all ${
                        activeTab === subItem.id
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="text-emerald-500">{subItem.icon}</span>
                      <span>{subItem.label}</span>
                    </button>
                  ))}
                  
                  {/* Dynamic addition of Collection Schedule */}
                  <button
                    onClick={() => {
                      onOpenNotifications();
                      setIsExploreOpen(false);
                    }}
                    className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-left text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all border-t border-slate-50 dark:border-slate-800/60 mt-1"
                  >
                    <span className="text-emerald-500"><Calendar className="h-4 w-4" /></span>
                    <span>{t("nav_schedule")}</span>
                  </button>

                  {userRole === "admin" && (
                    <button
                      onClick={() => handleNavClick("admin")}
                      className={`w-full flex items-center space-x-2.5 px-4 py-2.5 text-left text-sm font-bold transition-all border-t border-slate-50 dark:border-slate-800/60 mt-1 ${
                        activeTab === "admin"
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="text-emerald-500"><Database className="h-4 w-4" /></span>
                      <span>{t("nav_admin")}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </nav>
        )}

        {/* Header Actions & Utilities */}
        <div className="hidden lg:flex items-center space-x-2.5">
          
          {/* Language Switcher Pill */}
          <div className="flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 text-xs font-bold shadow-inner">
            <button
              onClick={() => setLanguage("vi")}
              className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                language === "vi"
                  ? "bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-sm font-black"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Tiếng Việt"
              id="lang-btn-vi"
            >
              <span>🇻🇳</span>
              <span>VI</span>
            </button>
            <button
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                language === "en"
                  ? "bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-sm font-black"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="English"
              id="lang-btn-en"
            >
              <span>🇬🇧</span>
              <span>EN</span>
            </button>
          </div>

          {/* Theme Mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            aria-label={isDarkMode ? t("theme_light") : t("theme_dark")}
            title={isDarkMode ? t("theme_light") : t("theme_dark")}
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-emerald-600" />}
          </button>

          {/* Direct Notifications bell */}
          {userRole && (
            <button
              onClick={onOpenNotifications}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer relative"
              title={t("notifications_title")}
              id="header-notifications-btn"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
            </button>
          )}

          {/* Avatar Profile Dropdown Menu */}
          {userRole ? (
            <div className="relative pl-2 border-l border-slate-100 dark:border-slate-800" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full cursor-pointer"
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
                id="profile-dropdown-trigger"
              >
                {userProfile?.picture ? (
                  <img 
                    src={userProfile.picture} 
                    alt={userProfile.name || "User Avatar"} 
                    className="h-9 w-9 rounded-full border border-emerald-100 dark:border-slate-700 object-cover shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-800 font-extrabold flex items-center justify-center text-sm uppercase">
                    {(userProfile?.name || "UR").substring(0, 2)}
                  </div>
                )}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden lg:block" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 pb-2.5 border-b border-slate-50 dark:border-slate-800/80 mb-2">
                    <span className="block text-sm font-bold text-slate-900 dark:text-white truncate">{userProfile?.name || "User"}</span>
                    <span className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase mt-0.5 tracking-wider">
                      {userRole === "admin" ? t("user_role_admin") : t("user_role_student")}
                    </span>
                  </div>

                  <button
                    onClick={() => handleNavClick("home")}
                    className="w-full flex items-center space-x-2.5 px-4 py-2 text-left text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <User className="h-4 w-4 text-emerald-500" />
                    <span>{t("nav_profile")}</span>
                  </button>

                  <button
                    onClick={() => handleNavClick("progress")}
                    className="w-full flex items-center space-x-2.5 px-4 py-2 text-left text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Award className="h-4 w-4 text-emerald-500" />
                    <span>{t("nav_my_badges")}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      onOpenNotifications();
                    }}
                    className="w-full flex items-center space-x-2.5 px-4 py-2 text-left text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Settings className="h-4 w-4 text-emerald-500" />
                    <span>{t("nav_notifications_config")}</span>
                  </button>

                  <div className="border-t border-slate-50 dark:border-slate-800/80 mt-2 pt-2">
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center space-x-2.5 px-4 py-2 text-left text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t("nav_logout")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleNavClick("home")}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 px-4.5 py-2 rounded-xl text-sm font-bold text-white hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-200/40 transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              <span>{t("nav_explore")}</span>
            </button>
          )}
        </div>

        {/* Mobile menu and accessibility button triggers */}
        <div className="flex lg:hidden items-center space-x-2">
          
          {/* Mobile Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-black bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 flex items-center gap-1"
            title="Đổi ngôn ngữ / Switch Language"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{language.toUpperCase()}</span>
          </button>

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-emerald-600" />}
          </button>

          {userRole && (
            <button
              onClick={onOpenNotifications}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 relative bg-white dark:bg-slate-900"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500" />
            </button>
          )}
          
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
            aria-label="Mở menu di động"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="absolute top-16 sm:top-20 left-0 w-full bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 px-4 py-4 space-y-1.5 shadow-xl z-50 animate-in slide-in-from-top duration-150 overflow-y-auto max-h-[calc(100vh-80px)]">
          {userRole && (
            <>
              {mainNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === item.id
                      ? "bg-emerald-500 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-900 my-2">
                <span className="block px-4 py-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  {language === "vi" ? "Tiểu học viện & Trò chơi" : "Academy & Games"}
                </span>
                {exploreItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center space-x-2.5 w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === item.id
                        ? "bg-emerald-500 text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                    }`}
                  >
                    <span className="text-emerald-500">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {userRole === "admin" && (
                <button
                  onClick={() => handleNavClick("admin")}
                  className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-bold border border-emerald-100 dark:border-slate-800 bg-emerald-50/40 dark:bg-slate-900/40 ${
                    activeTab === "admin"
                      ? "bg-emerald-500 text-white"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  💻 {t("nav_admin")}
                </button>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-900 flex flex-col space-y-2">
                <div className="bg-slate-50 dark:bg-slate-900 p-3.5 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    {userProfile?.picture && (
                      <img 
                        src={userProfile.picture} 
                        alt="Profile" 
                        className="h-8 w-8 rounded-full border border-slate-200" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div>
                      <span className="block text-xs font-bold text-slate-800 dark:text-white truncate max-w-[120px]">{userProfile?.name || "User"}</span>
                      <span className="block text-[9px] text-slate-400 capitalize">{userRole === "admin" ? t("user_role_admin") : t("user_role_student")}</span>
                    </div>
                  </div>
                  <button 
                    onClick={onLogout}
                    className="flex items-center space-x-1.5 text-xs text-red-500 font-bold bg-red-50 dark:bg-red-950/20 px-3.5 py-2 rounded-xl transition-all"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t("nav_logout")}</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}


