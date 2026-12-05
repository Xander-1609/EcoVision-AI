import React, { useState, useEffect } from "react";
import { 
  Users, Shield, Award, User, Search, Filter, RefreshCw, 
  CheckCircle2, Key, Lock, Unlock, Mail, Sparkles, UserPlus, Info, Check, ShieldAlert
} from "lucide-react";

interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "ambassador" | "user";
  avatar?: string;
  status?: "active" | "locked";
  createdAt?: string;
}

export default function UserRolesManager() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [showRoleMatrix, setShowRoleMatrix] = useState(true);

  // Invite/Add User Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserFullName, setNewUserFullName] = useState("");
  const [newUserRole, setNewUserRole] = useState<"admin" | "ambassador" | "user">("user");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("ecovision_auth_token");
      const res = await fetch("/api/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error("Error fetching users list:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = async (userId: string, newRole: "admin" | "ambassador" | "user") => {
    setUpdatingUserId(userId);
    try {
      const token = localStorage.getItem("ecovision_auth_token");
      const res = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ userId, role: newRole })
      });

      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
        
        const roleLabel = newRole === "admin" ? "Quản Trị Viên" : newRole === "ambassador" ? "Đại Sứ Xanh" : "Học Sinh & Thành Viên";
        const event = new CustomEvent("ecovision_show_toast", {
          detail: { text: `Đã cập nhật quyền thành công: ${roleLabel} 🛡️`, type: "success" }
        });
        window.dispatchEvent(event);
      } else {
        const errData = await res.json();
        alert(`Lỗi: ${errData.error || "Không thể cập nhật phân quyền."}`);
      }
    } catch (err) {
      console.error("Failed to update user role:", err);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleLockStatus = (userId: string, currentEmail: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === "locked" ? "active" : "locked";
        const event = new CustomEvent("ecovision_show_toast", {
          detail: { 
            text: nextStatus === "locked" ? `Đã tạm khóa tài khoản ${currentEmail}` : `Đã mở khóa tài khoản ${currentEmail}`, 
            type: nextStatus === "locked" ? "error" : "success" 
          }
        });
        window.dispatchEvent(event);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail || !newUserFullName) return;

    const createdUser: UserAccount = {
      id: `usr_${Date.now()}`,
      email: newUserEmail,
      fullName: newUserFullName,
      role: newUserRole,
      status: "active"
    };

    setUsers(prev => [createdUser, ...prev]);
    setShowAddModal(false);
    setNewUserEmail("");
    setNewUserFullName("");

    const event = new CustomEvent("ecovision_show_toast", {
      detail: { text: `Đã khởi tạo tài khoản mới: ${createdUser.fullName} (${createdUser.role})`, type: "success" }
    });
    window.dispatchEvent(event);
  };

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesSearch = 
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const totalAdmins = users.filter(u => u.role === "admin").length;
  const totalAmbassadors = users.filter(u => u.role === "ambassador").length;
  const totalStudents = users.filter(u => u.role === "user").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300" id="user-roles-manager-module">
      
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-extrabold uppercase tracking-wider">
              Bảo Mật & Phân Quyền
            </span>
            <span className="text-xs text-slate-400">• Chuẩn ISO/IEC 27001 RBAC</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
            <Shield className="h-6 w-6 text-emerald-500" />
            <span>Phân Quyền Thành Viên & Quản Lý Vai Trò</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Thiết lập vai trò quản trị viên, đại sứ xanh và học sinh. Đảm bảo an toàn bảo mật và kiểm soát truy cập hệ thống EcoVision.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer active:scale-98"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tạo Tài Khoản Mới</span>
          </button>
        </div>
      </div>

      {/* 2. Key Role Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tổng Thành Viên</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{users.length}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quản Trị Viên (Admin)</span>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400">{totalAdmins}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Đại Sứ Xanh</span>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{totalAmbassadors}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-sky-500/10 text-sky-600 dark:text-sky-400 rounded-xl">
            <User className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Học Sinh & Người Dùng</span>
            <p className="text-2xl font-black text-sky-600 dark:text-sky-400">{totalStudents}</p>
          </div>
        </div>
      </div>

      {/* 3. Official Role Matrix Guide Collapsible */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-100 relative overflow-hidden shadow-sm">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowRoleMatrix(!showRoleMatrix)}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <span>Bảng Quy Chuẩn Phân Quyền Vai Trò (Role-Based Access Control)</span>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">Chuẩn EcoVision</span>
              </h3>
              <p className="text-xs text-slate-400">Xem quy định chi tiết phạm vi quyền hạn của từng cấp độ thành viên trong dự án</p>
            </div>
          </div>
          <button className="text-xs text-emerald-400 hover:underline font-bold">
            {showRoleMatrix ? "Thu gọn ▲" : "Chi tiết ▼"}
          </button>
        </div>

        {showRoleMatrix && (
          <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Admin */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs">
                <Shield className="h-4 w-4" />
                <span>QUẢN TRỊ VIÊN (admin)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 pl-2 list-disc list-inside">
                <li>Toàn quyền quản lý kho vật liệu & trạm thu gom</li>
                <li>Duyệt / Từ chối khiếu nại phân loại AI</li>
                <li>Xuất báo cáo PDF tổng hợp & nhật ký bảo mật</li>
                <li>Thay đổi quyền thành viên & phát sóng thông báo</li>
              </ul>
            </div>

            {/* Ambassador */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs">
                <Award className="h-4 w-4" />
                <span>ĐẠI SỨ XANH (ambassador)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 pl-2 list-disc list-inside">
                <li>Xác nhận lượng rác gom tại điểm thu gom</li>
                <li>Hướng dẫn học sinh phân loại rác đúng quy chuẩn</li>
                <li>Tạo sự kiện gom rác & thử thách xanh học đường</li>
                <li>Quyền xem báo cáo thống kê chuyên sâu</li>
              </ul>
            </div>

            {/* User/Student */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-sky-500/30 space-y-2">
              <div className="flex items-center gap-2 text-sky-400 font-extrabold text-xs">
                <User className="h-4 w-4" />
                <span>HỌC SINH & THÀNH VIÊN (user)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 pl-2 list-disc list-inside">
                <li>Sử dụng AI Gemini chụp ảnh nhận diện rác thải</li>
                <li>Ghi nhật ký tích điểm Eco & giảm thiểu CO₂</li>
                <li>Tham gia trắc nghiệm kiến thức & đổi huy hiệu</li>
                <li>Tra cứu bản đồ điểm thu gom rác tái chế</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* 4. Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, email, ID..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Role Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
          {[
            { id: "all", label: "Tất cả" },
            { id: "admin", label: "Admin" },
            { id: "ambassador", label: "Đại Sứ Xanh" },
            { id: "user", label: "Học Sinh / User" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                roleFilter === tab.id
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Users List Table */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400 tracking-wider">
                <th className="p-4 pl-6">Thành Viên</th>
                <th className="p-4">Email Liên Hệ</th>
                <th className="p-4">Trạng Thái</th>
                <th className="p-4">Vai Trò Hiện Tại</th>
                <th className="p-4 text-right pr-6">Thay Đổi Phân Quyền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
                    <span>Đang tải danh sách thành viên...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Không tìm thấy tài khoản nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isLocked = u.status === "locked";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                      {/* Name & Avatar */}
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-white shrink-0 shadow-xs ${
                            u.role === "admin"
                              ? "bg-gradient-to-tr from-amber-600 to-yellow-400"
                              : u.role === "ambassador"
                              ? "bg-gradient-to-tr from-emerald-600 to-teal-400"
                              : "bg-gradient-to-tr from-indigo-600 to-sky-400"
                          }`}>
                            {u.fullName ? u.fullName.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span>{u.fullName || "Thành viên"}</span>
                              {u.email === "admin@ecovision.vn" && (
                                <span className="text-[9px] bg-amber-500/20 text-amber-500 border border-amber-500/30 px-1.5 py-0.2 rounded font-black">
                                  SUPERADMIN
                                </span>
                              )}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono block">ID: {u.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-300">
                        {u.email}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleLockStatus(u.id, u.email)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border transition-all cursor-pointer ${
                            isLocked
                              ? "bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500/20"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                          }`}
                          title="Bấm để thay đổi trạng thái khóa tài khoản"
                        >
                          {isLocked ? (
                            <>
                              <Lock className="h-3 w-3" />
                              <span>ĐÃ KHÓA</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                              <span>HOẠT ĐỘNG</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Current Role Badge */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                          u.role === "admin"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                            : u.role === "ambassador"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30"
                        }`}>
                          {u.role === "admin" ? (
                            <>
                              <Shield className="h-3.5 w-3.5" />
                              <span>Quản Trị Viên</span>
                            </>
                          ) : u.role === "ambassador" ? (
                            <>
                              <Award className="h-3.5 w-3.5" />
                              <span>Đại Sứ Xanh</span>
                            </>
                          ) : (
                            <>
                              <User className="h-3.5 w-3.5" />
                              <span>Học Sinh / User</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Action Dropdown */}
                      <td className="p-4 text-right pr-6">
                        <select
                          value={u.role}
                          disabled={updatingUserId === u.id || u.email === "admin@ecovision.vn"}
                          onChange={(e) => handleUpdateRole(u.id, e.target.value as any)}
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-50"
                        >
                          <option value="user">Gán quyền: Học Sinh</option>
                          <option value="ambassador">Gán quyền: Đại Sứ Xanh</option>
                          <option value="admin">Gán quyền: Quản Trị Viên</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Modal Create / Invite User */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-500" />
                <span>Thêm Tài Khoản Mới</span>
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Họ và tên thành viên:
                </label>
                <input
                  type="text"
                  required
                  value={newUserFullName}
                  onChange={(e) => setNewUserFullName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Địa chỉ Email:
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="email@truonghoc.edu.vn"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">
                  Phân quyền vai trò khởi tạo:
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="user">Học Sinh & Thành Viên (user)</option>
                  <option value="ambassador">Đại Sứ Xanh (ambassador)</option>
                  <option value="admin">Quản Trị Viên (admin)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
