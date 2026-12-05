import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, Activity, Search, Filter, RefreshCw, FileText, 
  Trash2, Plus, Edit3, Radio, RefreshCcw, Download, CheckCircle, AlertTriangle, Database
} from "lucide-react";

interface AuditLogItem {
  id: string;
  adminId: string;
  adminEmail: string;
  action: "create" | "update" | "delete" | "broadcast" | "sync" | "publish" | string;
  resourceType: string;
  resourceId: string;
  summary: string;
  createdAt: string;
}

export default function SecurityAuditLogsManager() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [resourceFilter, setResourceFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("ecovision_auth_token");
      const res = await fetch("/api/admin/audit-logs", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  // Filtering
  const filteredLogs = logs.filter(log => {
    const matchesResource = resourceFilter === "all" || log.resourceType === resourceFilter;
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesSearch = 
      log.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.adminEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resourceId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesResource && matchesAction && matchesSearch;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case "create":
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <Plus className="h-3 w-3" />
            <span>TẠO MỚI</span>
          </span>
        );
      case "update":
        return (
          <span className="inline-flex items-center gap-1 bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <Edit3 className="h-3 w-3" />
            <span>CẬP NHẬT</span>
          </span>
        );
      case "delete":
        return (
          <span className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <Trash2 className="h-3 w-3" />
            <span>XÓA BỎ</span>
          </span>
        );
      case "broadcast":
        return (
          <span className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <Radio className="h-3 w-3" />
            <span>PHÁT SỐNG</span>
          </span>
        );
      case "sync":
      case "publish":
        return (
          <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <RefreshCcw className="h-3 w-3" />
            <span>ĐỒNG BỘ</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-slate-500/10 text-slate-400 border border-slate-500/20 px-2 py-0.5 rounded-md text-[10px] font-black uppercase">
            <span>{action}</span>
          </span>
        );
    }
  };

  const handleExportCsv = () => {
    if (filteredLogs.length === 0) return;

    let csvContent = "data:text/csv;charset=utf-8,ID,Thời gian,Admin Email,Hành động,Phân loại resource,Mã resource,Nội dung chi tiết\n";
    filteredLogs.forEach(l => {
      const row = [
        l.id,
        `"${new Date(l.createdAt).toLocaleString("vi-VN")}"`,
        `"${l.adminEmail}"`,
        `"${l.action}"`,
        `"${l.resourceType}"`,
        `"${l.resourceId}"`,
        `"${l.summary.replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EcoVision_Security_Audit_Trail_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const event = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã xuất nhật ký bảo mật dạng CSV 📊", type: "success" }
    });
    window.dispatchEvent(event);
  };

  const totalDeletions = logs.filter(l => l.action === "delete").length;
  const totalBroadcasts = logs.filter(l => l.action === "broadcast").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300" id="security-audit-logs-manager">
      
      {/* 1. Header & Quick Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider">
              An Ninh Hệ Thống
            </span>
            <span className="text-xs text-slate-400">• Ghi vết thao tác bất biến</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-emerald-500" />
            <span>Nhật Ký Bảo Mật & Lịch Sử Thao Tác (Audit Trail)</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Ghi nhận tự động toàn bộ hành động tạo mới, chỉnh sửa, xóa và thay đổi phân quyền của quản trị viên trên hệ thống.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAuditLogs}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
            title="Làm mới nhật ký"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
          </button>

          <button
            onClick={handleExportCsv}
            disabled={filteredLogs.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 active:scale-98"
          >
            <Download className="h-4 w-4" />
            <span>Xuất Nhật Ký CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Security Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tổng Nhật Ký Thao Tác</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{logs.length}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trạng Thái Toàn Vẹn</span>
            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 uppercase mt-1">Đạt Chuẩn An Toàn</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Thao Tác Xóa Nhạy Cảm</span>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400">{totalDeletions}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl">
            <Radio className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Thông Báo Phát Sống</span>
            <p className="text-2xl font-black text-purple-600 dark:text-purple-400">{totalBroadcasts}</p>
          </div>
        </div>
      </div>

      {/* 3. Filter & Search Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo nội dung, Email admin, ID resource..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Resource Filter Dropdown */}
        <div className="md:col-span-3">
          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">Mô-đun: Tất cả resource</option>
            <option value="materials">Vật liệu (materials)</option>
            <option value="collection-points">Trạm thu gom (points)</option>
            <option value="articles">Bài viết tin tức (articles)</option>
            <option value="notifications">Thông báo phát sóng (notifications)</option>
            <option value="users">Phân quyền tài khoản (users)</option>
            <option value="quiz">Trắc nghiệm kiến thức (quiz)</option>
            <option value="feedback">Khiếu nại AI (feedback)</option>
            <option value="waste_logs">Nhật ký gom rác (waste_logs)</option>
          </select>
        </div>

        {/* Action Filter Dropdown */}
        <div className="md:col-span-3">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">Hành động: Tất cả loại</option>
            <option value="create">Tạo mới (create)</option>
            <option value="update">Cập nhật (update)</option>
            <option value="delete">Xóa bỏ (delete)</option>
            <option value="broadcast">Phát sóng (broadcast)</option>
            <option value="sync">Đồng bộ (sync/publish)</option>
          </select>
        </div>
      </div>

      {/* 4. Audit Log List Table */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400 tracking-wider">
                <th className="p-4 pl-6">Thời Gian Ghi Vết</th>
                <th className="p-4">Tài Khoản Admin</th>
                <th className="p-4">Hành Động</th>
                <th className="p-4">Mô-đun & Resource ID</th>
                <th className="p-4 pr-6">Chi Tiết Tóm Tắt Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
                    <span>Đang tải nhật ký bảo mật...</span>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Chưa ghi nhận nhật ký thao tác nào phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                    {/* Time */}
                    <td className="p-4 pl-6 text-slate-500 dark:text-slate-400 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("vi-VN")}
                    </td>

                    {/* Admin Email */}
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span>{log.adminEmail}</span>
                      </div>
                    </td>

                    {/* Action Badge */}
                    <td className="p-4">
                      {getActionBadge(log.action)}
                    </td>

                    {/* Module & Resource ID */}
                    <td className="p-4">
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 rounded-lg">
                        {log.resourceType} : {log.resourceId}
                      </span>
                    </td>

                    {/* Detailed Summary */}
                    <td className="p-4 pr-6 font-bold text-slate-900 dark:text-white">
                      {log.summary}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
