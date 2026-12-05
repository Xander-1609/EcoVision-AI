import React, { useState } from "react";
import { KeyRound, Mail, Sparkles, LogIn, ShieldCheck, UserCheck, ShieldAlert, ArrowRight, X, User, CheckCircle2 } from "lucide-react";
import { requestGoogleAccessToken } from "../../lib/googleAuth";

interface LoginViewProps {
  onLoginSuccess: (role: "user" | "admin", token: string, profile: any, spreadsheetId: string | null) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [role, setRole] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Google Modal State for choosing / entering any custom Google account
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState("");
  const [customGoogleName, setCustomGoogleName] = useState("");

  // Auto-fill mock credentials for easy presentation
  const handleQuickFill = (targetRole: "user" | "admin") => {
    setRole(targetRole);
    setError(null);
    if (targetRole === "admin") {
      setEmail("admin@ecovision.vn");
      setPassword("123");
    } else {
      setEmail("user@ecovision.vn");
      setPassword("123");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Email hoặc mật khẩu không chính xác.");
      }

      const data = await response.json();
      if (data.success) {
        // Double check matched role
        if (data.user.role !== role) {
          throw new Error(`Tài khoản này có quyền là "${data.user.role === "admin" ? "Quản trị viên" : "Cá nhân"}". Vui lòng chọn đúng vai trò ở thanh công cụ phía trên.`);
        }

        const toastEvent = new CustomEvent("ecovision_show_toast", {
          detail: { text: `Đăng nhập thành công với tư cách ${role === "admin" ? "Quản trị viên" : "Công dân"}! 🌿`, type: "success" }
        });
        window.dispatchEvent(toastEvent);

        onLoginSuccess(
          data.user.role,
          data.token,
          data.user,
          localStorage.getItem("ecovision_spreadsheet_id")
        );
      } else {
        throw new Error("Đăng nhập thất bại.");
      }
    } catch (err: any) {
      setError(err.message || "Đã xảy ra sự cố kết nối máy chủ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Perform Google Authentication with specific email & display name (support any user)
  const executeGoogleLogin = async (targetEmail: string, targetName?: string) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Authenticate with Google / Token Generator
      const { token, profile: googleProfile } = await requestGoogleAccessToken(targetEmail);

      // 2. Exchange with backend for JWT session token
      const response = await fetch("/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          accessToken: token,
          email: targetEmail,
          fullName: targetName || googleProfile.name
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Không thể đồng bộ tài khoản Google với hệ thống.");
      }

      const data = await response.json();
      if (data.success) {
        setIsGoogleModalOpen(false);

        const toastEvent = new CustomEvent("ecovision_show_toast", {
          detail: { text: `Đã kết nối tài khoản Google: ${data.user.email} 🌱`, type: "success" }
        });
        window.dispatchEvent(toastEvent);

        onLoginSuccess(
          data.user.role,
          data.token,
          data.user,
          localStorage.getItem("ecovision_spreadsheet_id")
        );
      } else {
        throw new Error("Đăng nhập bằng Google thất bại.");
      }
    } catch (err: any) {
      console.error("[AUTH] Google login error:", err);
      setError(err.message || "Quá trình đăng nhập Google gặp sự cố.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenGoogleOptions = () => {
    if (role === "admin") {
      setError("Đăng nhập bằng Google hiện áp dụng cho tài khoản Cá nhân/Công dân.");
      return;
    }
    setIsGoogleModalOpen(true);
  };

  return (
    <div className="w-full max-w-5xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 min-h-[580px] relative" id="login-container">
      
      {/* LEFT COLUMN: Clean modern eco-green illustration with key messages */}
      <div className="md:col-span-5 bg-gradient-to-br from-emerald-800 to-teal-950 text-white p-8 flex flex-col justify-between relative overflow-hidden" id="login-banner">
        {/* Subtle decorative background pattern */}
        <div className="absolute inset-0 opacity-10 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=1000" 
            alt="Nature pattern background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        {/* Absolute top decorative badge */}
        <div className="relative z-10 flex items-center gap-2 self-start bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
          <Sparkles className="h-4 w-4 text-emerald-300 animate-pulse" />
          <span className="text-[10px] font-black tracking-widest uppercase text-emerald-100">Kinh Tế Tuần Hoàn 2.0</span>
        </div>

        {/* Dynamic graphics and text section */}
        <div className="relative z-10 space-y-6 my-auto pt-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-black tracking-tight leading-tight">
              Kiến Tạo <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-100">
                Tương Lai Xanh
              </span>
            </h1>
            <p className="text-xs text-emerald-100/80 leading-relaxed max-w-[280px]">
              EcoVision AI đồng hành cùng hàng ngàn hộ gia đình phân loại rác thông minh, tối ưu tái chế và hướng tới phong cách phát triển bền vững.
            </p>
          </div>

          {/* Actual high-quality environmental preview image mock */}
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-emerald-950/40 p-2 group transition-all duration-350 hover:scale-[1.02]">
            <img 
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600" 
              alt="Ecosystem illustration" 
              className="w-full h-40 object-cover rounded-xl grayscale-20 opacity-90 group-hover:grayscale-0 transition-all duration-350"
              referrerPolicy="no-referrer"
            />
            <div className="flex items-center justify-between mt-2.5 px-1.5 pb-0.5">
              <span className="text-[10px] text-emerald-200 font-bold">Giao diện Eco-Dashboard trực quan</span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-bold">Live Preview</span>
            </div>
          </div>
        </div>

        {/* Footer citation on left side */}
        <div className="relative z-10 border-t border-white/10 pt-4 text-[11px] text-emerald-100/60 font-medium">
          "Tương lai xanh tuần hoàn bắt đầu từ hành động phân loại rác nhỏ nhất hôm nay."
        </div>
      </div>

      {/* RIGHT COLUMN: Professional Login & Registration area */}
      <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center space-y-6 bg-slate-50/50 dark:bg-slate-900/40">
        
        {/* App Title Section */}
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            Chào mừng bạn đến với <span className="text-emerald-600 dark:text-emerald-400">EcoVision AI</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hệ thống quản lý phân loại rác, kết nối thu gom và tra cứu tri thức môi trường thông minh.
          </p>
        </div>

        {/* ROLE SELECTOR (PHÂN QUYỀN TRỰC QUAN) */}
        <div className="bg-slate-100 dark:bg-slate-950 p-1 rounded-xl grid grid-cols-2 border border-slate-200/40 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setRole("user");
              setEmail("");
              setPassword("");
              setError(null);
            }}
            className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === "user"
                ? "bg-white dark:bg-slate-850 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Cá nhân / Công dân</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("admin");
              setEmail("");
              setPassword("");
              setError(null);
            }}
            className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === "admin"
                ? "bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm border border-slate-100/10"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
            <span>Thu gom / Quản trị viên</span>
          </button>
        </div>

        {/* Quick Credentials Sandbox Assist */}
        <div className="p-3 bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/15 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-black text-emerald-600 dark:text-emerald-400 tracking-wider">Tài khoản Sandbox mẫu</span>
              <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono px-1.5 py-0.5 rounded font-bold">Mật khẩu: 123</span>
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
              {role === "admin" ? (
                <span>Email Admin: <strong className="text-slate-900 dark:text-white font-mono">admin@ecovision.vn</strong></span>
              ) : (
                <span>Email Công dân: <strong className="text-slate-900 dark:text-white font-mono">user@ecovision.vn</strong></span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleQuickFill(role)}
            className="self-start sm:self-center bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-black text-[10px] px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all shadow-xs uppercase tracking-wider"
          >
            <span>Tự điền nhanh</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-red-800 dark:text-red-300 text-xs font-semibold rounded-2xl flex gap-2 items-start animate-in fade-in slide-in-from-top-1">
            <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Địa chỉ Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm pl-11 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 font-medium shadow-2xs"
                placeholder={role === "admin" ? "admin@ecovision.vn" : "username@ecovision.vn"}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Mật khẩu bảo mật</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm pl-11 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 font-medium shadow-2xs"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-extrabold text-sm py-3 px-4 rounded-xl shadow-md shadow-emerald-200/20 transition-all cursor-pointer active:scale-[0.99]"
          >
            {isSubmitting ? (
              <span className="animate-pulse">Đang kết nối hệ thống...</span>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Đăng Nhập {role === "admin" ? "Ban Quản Trị" : "Công Dân"}</span>
              </>
            )}
          </button>
        </form>

        {/* Divider & Social integration (Only for public citizens) */}
        {role === "user" && (
          <>
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 uppercase font-bold tracking-widest">Hoặc kết nối trực tiếp với</span>
              <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
            </div>

            <button
              type="button"
              onClick={() => executeGoogleLogin("vovedutruongcaodangphatthanhth@gmail.com")}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center space-x-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-sm py-3 px-4 rounded-xl shadow-2xs transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50"
              id="google-login-btn"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isSubmitting ? "Đang mở cửa sổ Google OAuth..." : "Đăng nhập bằng Tài khoản Google của bạn"}</span>
            </button>
          </>
        )}

      </div>

    </div>
  );
}

