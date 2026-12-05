import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trophy, CheckCircle, X, Award, Share2 } from "lucide-react";
import EcoBadgeEmblem from "../badges/EcoBadgeEmblem";
import { triggerCelebratoryConfetti, playChimeSound } from "../../lib/celebration";

interface CelebrationBadgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  badge: {
    id: string;
    name: string;
    description: string;
    criterionText?: string;
    subtitle?: string;
  } | null;
  onShare?: () => void;
}

export default function CelebrationBadgeModal({
  isOpen,
  onClose,
  badge,
  onShare
}: CelebrationBadgeModalProps) {
  useEffect(() => {
    if (isOpen && badge) {
      playChimeSound("badge");
      triggerCelebratoryConfetti("grand");
    }
  }, [isOpen, badge]);

  return (
    <AnimatePresence>
      {isOpen && badge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop with fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              y: 0,
              transition: { type: "spring", stiffness: 350, damping: 25 } 
            }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 text-center space-y-6 shadow-2xl overflow-hidden z-10"
          >
            {/* Ambient Background Rays */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-amber-500/15 rounded-full blur-3xl pointer-events-none"
            />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header Badge Pill */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: "spring" }}
              className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-4 py-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-xs"
            >
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400 animate-spin" />
              <span>MỞ KHÓA THÀNH TÍCH MỚI!</span>
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-1"
            >
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Vinh Danh Chiến Binh Xanh
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bạn đã đạt được cột mốc bảo vệ môi trường xuất sắc!
              </p>
            </motion.div>

            {/* 3D Badge Emblem with Spring Drop */}
            <motion.div
              initial={{ scale: 0.2, rotate: -20, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 20 }}
              className="py-3 flex items-center justify-center relative"
            >
              <EcoBadgeEmblem badgeId={badge.id} isUnlocked={true} size="xl" showGlow={true} />
            </motion.div>

            {/* Badge Title & Description */}
            <motion.div
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="space-y-2 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80"
            >
              <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center justify-center gap-1.5">
                <span>{badge.name}</span>
                <Sparkles className="h-4 w-4 text-amber-500" />
              </h3>
              {badge.subtitle && (
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block">
                  {badge.subtitle}
                </span>
              )}
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                {badge.description}
              </p>
            </motion.div>

            {/* Micro-interaction Action Buttons */}
            <motion.div
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-2.5 pt-1"
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (onShare) onShare();
                  else {
                    navigator.clipboard.writeText(`Tôi vừa mở khóa huy hiệu "${badge.name}" trên EcoVision AI! Hãy cùng chung tay bảo vệ môi trường.`);
                    const event = new CustomEvent("ecovision_show_toast", {
                      detail: { text: `Đã sao chép vinh danh "${badge.name}" vào bộ nhớ tạm! 🎉`, type: "success" }
                    });
                    window.dispatchEvent(event);
                  }
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Share2 className="h-4 w-4 text-slate-500" />
                <span>Chia sẻ huy hiệu</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-200 dark:shadow-none transition-all cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Tuyệt vời, tiếp tục!</span>
              </motion.button>
            </motion.div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
