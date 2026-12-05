import React, { useRef } from "react";
import { Award, CheckCircle2, Download, Printer, QrCode, Sparkles, X, Leaf, ShieldCheck } from "lucide-react";
import EcoBadgeEmblem from "./EcoBadgeEmblem";

interface EcoCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  badgeName: string;
  badgeId: string;
  identifiedCount: number;
  totalCO2Saved: number;
  totalWeightKg: number;
}

export default function EcoCertificateModal({
  isOpen,
  onClose,
  userName,
  badgeName,
  badgeId,
  identifiedCount,
  totalCO2Saved,
  totalWeightKg
}: EcoCertificateModalProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const todayFormatted = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());

  const certificateCode = `ECO-${Math.abs(badgeName.split("").reduce((acc, c) => acc + c.charCodeAt(0), 1024))}-${new Date().getFullYear()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-200">
              Chứng Nhận Vinh Danh Sinh Thái
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Certificate Display Canvas */}
        <div className="overflow-y-auto p-4 sm:p-8 flex items-center justify-center">
          <div 
            ref={certificateRef}
            className="w-full bg-gradient-to-br from-amber-50 via-white to-emerald-50 text-slate-900 rounded-2xl p-6 sm:p-10 border-8 border-double border-emerald-800/60 shadow-xl relative overflow-hidden space-y-6"
            id="printable-eco-certificate"
          >
            {/* Background watermarks */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Top Certificate Header */}
            <div className="text-center space-y-2 border-b-2 border-emerald-900/10 pb-4">
              <div className="flex items-center justify-center gap-2 text-emerald-800 font-black text-[11px] tracking-widest uppercase">
                <Leaf className="h-4 w-4" />
                <span>ECOVISION AI • CHƯƠNG TRÌNH KINH TẾ TUẦN HOÀN</span>
                <Leaf className="h-4 w-4" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight uppercase">
                CHỨNG NHẬN ĐẠI SỨ XANH
              </h2>
              <p className="text-xs font-serif italic text-slate-600 max-w-md mx-auto">
                Vinh danh cá nhân đã có đóng góp xuất sắc trong phong trào phân loại rác khoa học và bảo tồn môi trường học đường.
              </p>
            </div>

            {/* Recipient & Badge Display */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
              <div className="text-center sm:text-left space-y-1">
                <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest block">
                  Trân trọng trao tặng cho:
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-serif text-emerald-900 underline decoration-amber-400 decoration-2 underline-offset-4">
                  {userName || "Võ Về Dư"}
                </h3>
                <p className="text-xs text-slate-600 font-sans pt-1">
                  Đã đạt danh hiệu vinh dự: <strong className="text-emerald-700 font-bold">{badgeName}</strong>
                </p>
              </div>

              {/* 3D Emblem Graphic */}
              <div className="shrink-0 flex flex-col items-center">
                <EcoBadgeEmblem badgeId={badgeId} size="lg" isUnlocked={true} />
              </div>
            </div>

            {/* Impact Metric Chips */}
            <div className="grid grid-cols-3 gap-2 bg-emerald-900/5 p-3 rounded-xl border border-emerald-900/10 text-center text-xs">
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase block">Đã nhận diện</span>
                <strong className="text-emerald-800 font-extrabold">{identifiedCount} vật phẩm</strong>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase block">Tiết kiệm CO₂</span>
                <strong className="text-emerald-800 font-extrabold">{totalCO2Saved.toFixed(1)} kg CO₂e</strong>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase block">Tuần hoàn rác</span>
                <strong className="text-emerald-800 font-extrabold">{totalWeightKg.toFixed(1)} kg</strong>
              </div>
            </div>

            {/* Footer Signatures & QR Code */}
            <div className="flex items-end justify-between pt-4 border-t border-emerald-900/10 text-[10px] font-sans">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-white border border-emerald-900/20 rounded-lg shadow-2xs">
                  <QrCode className="h-10 w-10 text-slate-800" />
                </div>
                <div>
                  <div className="font-mono font-bold text-slate-700">{certificateCode}</div>
                  <div className="text-slate-400">Ngày cấp: {todayFormatted}</div>
                  <div className="text-emerald-700 font-semibold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Xác thực bởi EcoVision AI System</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-slate-500 mb-2">Ban Quản Trị Hệ Thống</div>
                <div className="font-serif font-black text-xs text-emerald-900 tracking-wider uppercase">
                  EcoVision Council
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Action Controls */}
        <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Mã định danh: <span className="font-mono text-emerald-400">{certificateCode}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>In & Xuất PDF Chứng Nhận</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
