import React from "react";
import Header from "./Header";
import Footer from "./Footer";

interface UserLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: "user" | "admin" | null;
  userProfile: any | null;
  spreadsheetId: string | null;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
}

export default function UserLayout({
  children,
  activeTab,
  setActiveTab,
  userRole,
  userProfile,
  spreadsheetId,
  onLogout,
  isDarkMode,
  toggleDarkMode,
  isNotificationsOpen,
  setIsNotificationsOpen
}: UserLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-900" id="user-portal-shell">
      
      {/* 1. Global Student Portal Header */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={userRole}
        userProfile={userProfile}
        spreadsheetId={spreadsheetId}
        onLogout={onLogout}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* 2. Main Student Portal Workspace */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic Inner Tab Router */}
        <div className="animate-in fade-in duration-500" id="tab-view-host">
          {children}
        </div>
      </main>

      {/* 3. Student Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}
