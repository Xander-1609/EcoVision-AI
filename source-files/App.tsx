import React, { useState, useEffect } from "react";
import HomeView from "../features/home/HomeView";
import IdentifyView from "../features/ai/IdentifyView";
import ImpactView from "../features/environmental/ImpactView";
import CollectionView from "../features/map/CollectionView";
import KnowledgeView from "../features/knowledge/KnowledgeView";
import QuizView from "../features/quiz/QuizView";
import AboutView from "../features/about/AboutView";
import AdminView from "../features/admin/AdminView";
import ChatView from "../features/chat/ChatView";
import UserProgressView from "../features/progress/UserProgressView";
import EcoLeaderboard from "../features/progress/EcoLeaderboard";
import LoginView from "../features/auth/LoginView";
import NotificationHub from "../features/notifications/NotificationHub";
import InAppToast from "../features/notifications/InAppToast";
import UserLayout from "../layouts/UserLayout";
import AdminLayout from "../layouts/AdminLayout";
import FloatingChatWidget from "../features/chat/FloatingChatWidget";
import { Award, Eye, Info, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  
  // Authentication & Google Sheets Database States
  const [userRole, setUserRole] = useState<"user" | "admin" | null>(() => {
    return (localStorage.getItem("ecovision_role") as "user" | "admin" | null) || null;
  });
  const [authToken, setAuthToken] = useState<string | null>(() => {
    return localStorage.getItem("ecovision_auth_token") || null;
  });
  const [userProfile, setUserProfile] = useState<any | null>(() => {
    const profile = localStorage.getItem("ecovision_user_profile");
    return profile ? JSON.parse(profile) : null;
  });
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(() => {
    return localStorage.getItem("ecovision_spreadsheet_id") || null;
  });

  // Coordination states for Leaflet Map routing
  const [selectedCollectorId, setSelectedCollectorId] = useState<string | null>(null);
  const [collectorFilterCategory, setCollectorFilterCategory] = useState<string>("");

  // Auto scroll to top on tab change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  // Window event listener to open the Notifications Drawer from anywhere
  useEffect(() => {
    const handleOpenNotifications = () => {
      setIsNotificationsOpen(true);
    };
    window.addEventListener("ecovision_open_notifications", handleOpenNotifications);
    return () => {
      window.removeEventListener("ecovision_open_notifications", handleOpenNotifications);
    };
  }, []);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("ecovision_theme");
    return saved ? saved === "dark" : true;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("ecovision_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("ecovision_theme", "light");
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleLoginSuccess = (role: "user" | "admin", token: string, profile: any, id: string | null) => {
    setUserRole(role);
    setAuthToken(token);
    setUserProfile(profile);
    setSpreadsheetId(id);
    localStorage.setItem("ecovision_role", role);
    localStorage.setItem("ecovision_auth_token", token);
    localStorage.setItem("ecovision_user_profile", JSON.stringify(profile));
    if (id) {
      localStorage.setItem("ecovision_spreadsheet_id", id);
    } else {
      localStorage.removeItem("ecovision_spreadsheet_id");
    }
    setActiveTab("home");
  };

  const handleLogout = () => {
    setUserRole(null);
    setAuthToken(null);
    setUserProfile(null);
    setSpreadsheetId(null);
    localStorage.removeItem("ecovision_role");
    localStorage.removeItem("ecovision_auth_token");
    localStorage.removeItem("ecovision_user_profile");
    localStorage.removeItem("ecovision_spreadsheet_id");
    setActiveTab("home");
  };

  const [activeSubTab, setActiveSubTab] = useState<string>("dashboard");

  const renderActiveUserView = () => {
    switch (activeTab) {
      case "home":
        return <HomeView setActiveTab={setActiveTab} />;
      case "identify":
        return (
          <IdentifyView 
            setActiveTab={setActiveTab} 
            setSelectedCollectorId={setSelectedCollectorId} 
            setCollectorFilterCategory={setCollectorFilterCategory} 
          />
        );
      case "impact":
        return <ImpactView />;
      case "leaderboard":
        return <EcoLeaderboard />;
      case "progress":
        return <UserProgressView />;
      case "chat":
        return <ChatView />;
      case "collection":
        return (
          <CollectionView 
            selectedCollectorId={selectedCollectorId} 
            setSelectedCollectorId={setSelectedCollectorId} 
            collectorFilterCategory={collectorFilterCategory} 
            setCollectorFilterCategory={setCollectorFilterCategory} 
          />
        );
      case "knowledge":
        return <KnowledgeView />;
      case "quiz":
        return <QuizView />;
      case "about":
        return <AboutView />;
      default:
        return <HomeView setActiveTab={setActiveTab} />;
    }
  };

  // 1. Unauthenticated Login Gate
  if (!userRole) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans" id="auth-gate-wrapper">
        <main className="flex-grow flex items-center justify-center">
          <LoginView onLoginSuccess={handleLoginSuccess} />
        </main>
        <InAppToast />
      </div>
    );
  }

  // 2. High-security Admin Portal (Totally distinct, no public headers/footers)
  if (userRole === "admin") {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans" id="admin-shell">
        <AdminLayout
          activeSubTab={activeSubTab}
          setActiveSubTab={setActiveSubTab}
          adminProfile={userProfile}
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
        >
          <AdminView activeSubTab={activeSubTab} />
        </AdminLayout>
        <NotificationHub isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
        <FloatingChatWidget />
        <InAppToast />
      </div>
    );
  }

  // 3. Engaging Gamified Student Portal
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans" id="student-shell">
      <UserLayout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        userProfile={userProfile}
        spreadsheetId={spreadsheetId}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        isNotificationsOpen={isNotificationsOpen}
        setIsNotificationsOpen={setIsNotificationsOpen}
      >
        {renderActiveUserView()}
      </UserLayout>
      <NotificationHub isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
      <FloatingChatWidget />
      <InAppToast />
    </div>
  );
}
