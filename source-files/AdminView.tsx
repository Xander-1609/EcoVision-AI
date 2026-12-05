import React, { useState, useEffect } from "react";
import SystemDashboard from "./SystemDashboard";
import MaterialsManager from "./MaterialsManager";
import CollectionPointsManager from "./CollectionPointsManager";
import ArticlesManager from "./ArticlesManager";
import UserRolesManager from "./UserRolesManager";
import SecurityAuditLogsManager from "./SecurityAuditLogsManager";
import NotificationBroadcastManager from "./NotificationBroadcastManager";
import QuizManager from "./QuizManager";
import { MessageSquare, ThumbsDown, CheckCircle, XCircle, RefreshCw, Sparkles, FileText } from "lucide-react";

interface AdminViewProps {
  activeSubTab: string;
}

interface AiFeedback {
  id: string;
  originalResult: {
    materialName: string;
    category: string;
  };
  reportedCorrectMaterial: string;
  reportedCorrectCategory: string;
  userComment: string;
  userEmail: string;
  status: "pending" | "resolved_approved" | "resolved_rejected";
  createdAt: string;
}

export default function AdminView({ activeSubTab }: AdminViewProps) {
  const [feedbackList, setFeedbackList] = useState<AiFeedback[]>([]);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackActionLoading, setFeedbackActionLoading] = useState<string | null>(null);

  const fetchFeedback = async () => {
    setIsLoadingFeedback(true);
    try {
      const token = localStorage.getItem("ecovision_auth_token");
      const res = await fetch("/api/admin/ai-feedback", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setFeedbackList(data);
      }
    } catch (e) {
      console.error("Error fetching AI feedback list:", e);
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === "feedback") {
      fetchFeedback();
    }
  }, [activeSubTab]);

  const handleResolveFeedback = async (id: string, decision: "approve" | "reject") => {
    setFeedbackActionLoading(id);
    try {
      const token = localStorage.getItem("ecovision_auth_token");
      const res = await fetch(`/api/admin/ai-feedback/${id}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ decision })
      });

      if (res.ok) {
        // Refresh feedback list
        await fetchFeedback();
      }
    } catch (e) {
      console.error("Error resolving feedback complaint:", e);
    } finally {
      setFeedbackActionLoading(null);
    }
  };

  switch (activeSubTab) {
    case "dashboard":
      return <SystemDashboard />;
    case "materials":
      return <MaterialsManager />;
    case "points":
      return <CollectionPointsManager />;
    case "articles":
      return <ArticlesManager />;
    case "quiz":
      return <QuizManager />;
    case "users":
      return <UserRolesManager />;
    case "audit":
      return <SecurityAuditLogsManager />;
    case "notifications":
      return <NotificationBroadcastManager />;
    case "feedback":
      return (
        <div className="space-y-6" id="admin-feedback-manager">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ThumbsDown className="h-5 w-5 text-amber-500" />
                <span>Khiếu nại phân loại sai sót của AI</span>
              </h2>
              <p className="text-xs text-slate-450 mt-1">
                Duyệt hoặc từ chối các báo cáo gắn thẻ sai từ cộng đồng để làm sạch bộ dữ liệu tinh chỉnh mô hình học máy.
              </p>
            </div>
            <button
              onClick={fetchFeedback}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Làm mới danh sách"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {isLoadingFeedback ? (
            <div className="py-20 text-center text-slate-400">Đang tải danh sách khiếu nại...</div>
          ) : feedbackList.length === 0 ? (
            <div className="bg-slate-850 border border-slate-800 rounded-3xl p-12 text-center text-slate-500">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="font-bold text-slate-300 text-sm">Hệ thống trong sạch!</h3>
              <p className="text-xs text-slate-450 mt-1 max-w-xs mx-auto">Chưa có khiếu nại phân loại sai sót từ học sinh nào được ghi nhận.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className={`bg-slate-850 border rounded-3xl p-6 transition-all ${
                    fb.status === "pending"
                      ? "border-amber-500/30"
                      : fb.status === "resolved_approved"
                      ? "border-emerald-500/20 bg-emerald-950/5"
                      : "border-slate-800 bg-slate-900/40"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-slate-800 text-slate-400 font-bold px-2 py-0.5 rounded-md">
                          ID: {fb.id.slice(-6)}
                        </span>
                        <span className="text-[10px] text-slate-500">{new Date(fb.createdAt).toLocaleString("vi-VN")}</span>
                        <span className="text-slate-400 text-xs">| Người báo cáo: <strong className="text-slate-300">{fb.userEmail}</strong></span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 bg-slate-900/60 p-3 rounded-2xl">
                        <div className="space-y-1">
                          <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">AI phân loại sai</span>
                          <span className="text-xs text-slate-300 font-bold">{fb.originalResult.materialName} ({fb.originalResult.category})</span>
                        </div>
                        <div className="space-y-1 border-l border-slate-800 pl-4">
                          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">Người dùng đính chính</span>
                          <span className="text-xs text-emerald-400 font-bold">{fb.reportedCorrectMaterial} ({fb.reportedCorrectCategory})</span>
                        </div>
                      </div>

                      {fb.userComment && (
                        <div className="flex gap-2 text-xs bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/80 text-slate-400 italic">
                          <MessageSquare className="h-4 w-4 text-slate-500 flex-shrink-0" />
                          <span>"{fb.userComment}"</span>
                        </div>
                      )}
                    </div>

                    <div className="flex md:flex-col items-center gap-2 flex-shrink-0">
                      {fb.status === "pending" ? (
                        <>
                          <button
                            onClick={() => handleResolveFeedback(fb.id, "approve")}
                            disabled={feedbackActionLoading !== null}
                            className="flex items-center space-x-1.5 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer w-full justify-center"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Chấp thuận & Sửa mẫu</span>
                          </button>
                          <button
                            onClick={() => handleResolveFeedback(fb.id, "reject")}
                            disabled={feedbackActionLoading !== null}
                            className="flex items-center space-x-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition-all cursor-pointer w-full justify-center"
                          >
                            <XCircle className="h-3.5 w-3.5 text-slate-400" />
                            <span>Bác bỏ</span>
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold py-1 px-3 rounded-xl">
                          {fb.status === "resolved_approved" ? (
                            <span className="text-emerald-500 flex items-center gap-1">
                              <CheckCircle className="h-4 w-4" />
                              <span>Đã duyệt sửa</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 flex items-center gap-1">
                              <XCircle className="h-4 w-4" />
                              <span>Đã bác bỏ</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    default:
      return <SystemDashboard />;
  }
}
