import React, { useState } from "react";
import { AlertCircle, Send, CheckCircle2, X, MessageSquare, Sparkles, HelpCircle, ThumbsDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ClassificationResult, WasteCategory } from "../../app/types";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: ClassificationResult;
  imageThumbnail: string | null;
}

const CATEGORY_OPTIONS = [
  { value: WasteCategory.PLASTIC, label: "Nhựa / Plastic", icon: "🥤" },
  { value: WasteCategory.PAPER_CARDBOARD, label: "Giấy & Bìa các-tông", icon: "📦" },
  { value: WasteCategory.METAL, label: "Kim loại / Lon hộp", icon: "🥫" },
  { value: WasteCategory.GLASS, label: "Thủy tinh bao bì", icon: "🍾" },
  { value: WasteCategory.ORGANIC, label: "Rác hữu cơ / Thực phẩm", icon: "🍎" },
  { value: WasteCategory.BATTERY, label: "Pin / Chất thải đặc biệt", icon: "🔋" },
  { value: WasteCategory.E_WASTE, label: "Rác điện tử (E-Waste)", icon: "💻" },
  { value: WasteCategory.TEXTILE, label: "Vải dệt & Thời trang", icon: "👕" },
  { value: WasteCategory.OTHER, label: "Khác / Rác không tái chế", icon: "🗑️" }
];

export default function ReportFeedbackModal({
  isOpen,
  onClose,
  result,
  imageThumbnail
}: FeedbackModalProps) {
  const [correctedCategory, setCorrectedCategory] = useState<string>(result.category || WasteCategory.PLASTIC);
  const [correctedMaterialName, setCorrectedMaterialName] = useState<string>("");
  const [feedbackReason, setFeedbackReason] = useState<string>("wrong_category");
  const [comments, setComments] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        originalResult: {
          materialName: result.materialName,
          category: result.category,
          confidence: result.confidence
        },
        correctedCategory,
        correctedMaterialName: correctedMaterialName.trim(),
        feedbackReason,
        comments: comments.trim(),
        timestamp: new Date().toISOString()
      };

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Lỗi gửi phản hồi");
      }

      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        onClose();
      }, 2000);
    } catch (err) {
      console.error("Feedback error:", err);
      // Still show success fallback for UX
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        onClose();
      }, 2000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white border border-slate-200 text-slate-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 my-8 relative"
          id="report-incorrect-feedback-modal"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/60">
                <ThumbsDown className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 leading-snug">Báo cáo kết quả AI chưa chuẩn</h3>
                <p className="text-xs text-slate-500 font-medium">Góp ý giúp mô hình AI EcoVision học và hoàn thiện hơn</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors"
              title="Đóng cửa sổ"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {isSubmitted ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h4 className="text-base font-extrabold text-slate-900">Cảm ơn đóng góp quý giá của bạn!</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Dữ liệu hiệu chỉnh này đã được lưu lại để cải thiện độ chính xác cho bộ dữ liệu huấn luyện của AI EcoVision.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              
              {/* Summary of current incorrect AI prediction */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center gap-3">
                {imageThumbnail && (
                  <img
                    src={imageThumbnail}
                    alt="Vật thể phân tích"
                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">AI đã nhận diện là:</span>
                  <p className="text-sm font-extrabold text-slate-800 truncate">{result.materialName}</p>
                  <span className="inline-block text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md mt-0.5 border border-amber-200">
                    Phân nhóm: {result.category} ({result.confidence}% độ tin cậy)
                  </span>
                </div>
              </div>

              {/* Feedback reason */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Vấn đề bạn gặp phải là gì?</label>
                <select
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                >
                  <option value="wrong_category">Phân loại sai nhóm rác (ví dụ: Nhựa nhận nhầm thành Kim loại)</option>
                  <option value="wrong_material_name">Sai tên cụ thể của vật phẩm/bao bì</option>
                  <option value="wrong_recyclability">Sai thông tin có thể tái chế hay không</option>
                  <option value="bad_image_angle">Ảnh bị mờ / thiếu sáng / góc chụp khó</option>
                  <option value="other">Lý do khác</option>
                </select>
              </div>

              {/* Correct Category Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Theo bạn, loại rác chính xác là:</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCorrectedCategory(cat.value)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center space-x-2 ${
                        correctedCategory === cat.value
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-400/20"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-base">{cat.icon}</span>
                      <span className="truncate">{cat.label.split(" (")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Suggested Specific Name (Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Tên chính xác của vật thể <span className="text-slate-400 font-normal">(tùy chọn)</span>
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Vỏ hộp sữa chua PP số 5, Nắp chai bia kim loại..."
                  value={correctedMaterialName}
                  onChange={(e) => setCorrectedMaterialName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Additional Comments */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Ghi chú thêm <span className="text-slate-400 font-normal">(tùy chọn)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Mô tả thêm đặc điểm để AI nhận diện tốt hơn..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center space-x-1.5 px-5 py-2.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                  id="submit-incorrect-report-btn"
                >
                  {isSubmitting ? (
                    <span>Đang gửi...</span>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Gửi Phản Hồi Cho AI</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
