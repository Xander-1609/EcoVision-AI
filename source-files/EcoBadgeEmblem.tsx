import React from "react";
import { 
  Leaf, 
  Flame, 
  Award, 
  Zap, 
  Trophy, 
  Sparkles, 
  Crown, 
  Shield, 
  Activity, 
  Droplet, 
  Lock,
  Star,
  CheckCircle2,
  TreePine,
  SunMedium,
  Globe2
} from "lucide-react";

export type BadgeTier = "bronze" | "silver" | "gold" | "platinum" | "diamond" | "cosmic" | "emerald" | "amber" | "sky" | "teal" | "purple";

export interface EcoBadgeEmblemProps {
  badgeId: string;
  tier?: BadgeTier;
  isUnlocked?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  showGlow?: boolean;
  className?: string;
  animate?: boolean;
}

/**
 * Returns distinct colors and theme assets for each badge type
 */
function getBadgeVisualConfig(badgeId: string) {
  switch (badgeId) {
    case "sprout":
      return {
        tierName: "Hạt Giống Xanh",
        gradientStart: "#10B981",
        gradientMid: "#059669",
        gradientEnd: "#047857",
        rimColor: "#34D399",
        gemColor: "#064E3B",
        glowColor: "rgba(16, 185, 129, 0.4)",
        icon: <Leaf className="w-full h-full text-emerald-100 drop-shadow-md" />,
        stars: 1,
        ribbonText: "TIER I"
      };
    case "recruit":
      return {
        tierName: "Chiến Sĩ Tập Sự",
        gradientStart: "#14B8A6",
        gradientMid: "#0D9488",
        gradientEnd: "#0F766E",
        rimColor: "#2DD4BF",
        gemColor: "#134E4A",
        glowColor: "rgba(20, 184, 166, 0.4)",
        icon: <Flame className="w-full h-full text-teal-100 drop-shadow-md" />,
        stars: 2,
        ribbonText: "TIER II"
      };
    case "ranger":
      return {
        tierName: "Eco Ranger",
        gradientStart: "#0EA5E9",
        gradientMid: "#0284C7",
        gradientEnd: "#0369A1",
        rimColor: "#38BDF8",
        gemColor: "#0C4A6E",
        glowColor: "rgba(14, 165, 233, 0.45)",
        icon: <Award className="w-full h-full text-sky-100 drop-shadow-md" />,
        stars: 3,
        ribbonText: "RANGER"
      };
    case "expert":
      return {
        tierName: "Recycling Expert",
        gradientStart: "#F59E0B",
        gradientMid: "#D97706",
        gradientEnd: "#B45309",
        rimColor: "#FCD34D",
        gemColor: "#78350F",
        glowColor: "rgba(245, 158, 11, 0.5)",
        icon: <Zap className="w-full h-full text-amber-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "EXPERT"
      };
    case "knight":
      return {
        tierName: "Hiệp Sĩ Tuần Hoàn",
        gradientStart: "#6366F1",
        gradientMid: "#4F46E5",
        gradientEnd: "#4338CA",
        rimColor: "#818CF8",
        gemColor: "#312E81",
        glowColor: "rgba(99, 102, 241, 0.5)",
        icon: <Trophy className="w-full h-full text-indigo-100 drop-shadow-md" />,
        stars: 5,
        ribbonText: "KNIGHT"
      };
    case "ambassador":
      return {
        tierName: "Đại Sứ Net-Zero",
        gradientStart: "#A855F7",
        gradientMid: "#9333EA",
        gradientEnd: "#7E22CE",
        rimColor: "#C084FC",
        gemColor: "#581C87",
        glowColor: "rgba(168, 85, 247, 0.6)",
        icon: <Sparkles className="w-full h-full text-purple-100 drop-shadow-md animate-pulse" />,
        stars: 6,
        ribbonText: "NET-ZERO"
      };
    case "eco_hero":
      return {
        tierName: "Dũng Sĩ Sinh Thái",
        gradientStart: "#F59E0B",
        gradientMid: "#D97706",
        gradientEnd: "#78350F",
        rimColor: "#FDE68A",
        gemColor: "#451A03",
        glowColor: "rgba(245, 158, 11, 0.6)",
        icon: <Crown className="w-full h-full text-amber-200 drop-shadow-md" />,
        stars: 5,
        ribbonText: "HERO"
      };
    case "zero_waste_pro":
      return {
        tierName: "Zero Waste Pro",
        gradientStart: "#10B981",
        gradientMid: "#047857",
        gradientEnd: "#064E3B",
        rimColor: "#6EE7B7",
        gemColor: "#022C22",
        glowColor: "rgba(16, 185, 129, 0.5)",
        icon: <Shield className="w-full h-full text-emerald-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "ZERO WASTE"
      };
    case "carbon_warrior":
      return {
        tierName: "Chiến Binh Carbon",
        gradientStart: "#0D9488",
        gradientMid: "#115E59",
        gradientEnd: "#134E4A",
        rimColor: "#5EEAD4",
        gemColor: "#042F2E",
        glowColor: "rgba(13, 148, 136, 0.5)",
        icon: <Activity className="w-full h-full text-teal-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "CARBON"
      };
    case "water_preserver":
      return {
        tierName: "Bảo Hộ Nguồn Nước",
        gradientStart: "#0284C7",
        gradientMid: "#0369A1",
        gradientEnd: "#075985",
        rimColor: "#7DD3FC",
        gemColor: "#082F49",
        glowColor: "rgba(2, 132, 199, 0.55)",
        icon: <Droplet className="w-full h-full text-sky-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "AQUA"
      };
    case "habit_champion":
      return {
        tierName: "Nhà Vô Địch Bền Bỉ",
        gradientStart: "#EA580C",
        gradientMid: "#C2410C",
        gradientEnd: "#9A3412",
        rimColor: "#FDBA74",
        gemColor: "#431407",
        glowColor: "rgba(234, 88, 12, 0.55)",
        icon: <Flame className="w-full h-full text-orange-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "STREAK"
      };
    case "master_sorter":
      return {
        tierName: "Bậc Thầy Nhật Ký",
        gradientStart: "#8B5CF6",
        gradientMid: "#7C3AED",
        gradientEnd: "#6D28D9",
        rimColor: "#DDD6FE",
        gemColor: "#4C1D95",
        glowColor: "rgba(139, 92, 246, 0.55)",
        icon: <Award className="w-full h-full text-purple-100 drop-shadow-md" />,
        stars: 4,
        ribbonText: "MASTER"
      };
    case "ecowarrior_bronze":
      return {
        tierName: "Warrior Đồng",
        gradientStart: "#D97706",
        gradientMid: "#B45309",
        gradientEnd: "#78350F",
        rimColor: "#FCD34D",
        gemColor: "#451A03",
        glowColor: "rgba(217, 119, 6, 0.45)",
        icon: <Leaf className="w-full h-full text-amber-100 drop-shadow-md" />,
        stars: 1,
        ribbonText: "BRONZE"
      };
    case "ecowarrior_silver":
      return {
        tierName: "Warrior Bạc",
        gradientStart: "#64748B",
        gradientMid: "#475569",
        gradientEnd: "#334155",
        rimColor: "#CBD5E1",
        gemColor: "#0F172A",
        glowColor: "rgba(148, 163, 184, 0.5)",
        icon: <Zap className="w-full h-full text-slate-100 drop-shadow-md" />,
        stars: 2,
        ribbonText: "SILVER"
      };
    case "ecowarrior_gold":
      return {
        tierName: "Warrior Vàng",
        gradientStart: "#EAB308",
        gradientMid: "#CA8A04",
        gradientEnd: "#A16207",
        rimColor: "#FEF08A",
        gemColor: "#713F12",
        glowColor: "rgba(234, 179, 8, 0.6)",
        icon: <Crown className="w-full h-full text-yellow-100 drop-shadow-md" />,
        stars: 3,
        ribbonText: "GOLD"
      };
    case "ecowarrior_ultimate":
      return {
        tierName: "Warrior Tối Thượng",
        gradientStart: "#EC4899",
        gradientMid: "#8B5CF6",
        gradientEnd: "#3B82F6",
        rimColor: "#F472B6",
        gemColor: "#500724",
        glowColor: "rgba(236, 72, 153, 0.65)",
        icon: <Trophy className="w-full h-full text-pink-100 drop-shadow-md animate-bounce" />,
        stars: 5,
        ribbonText: "ULTIMATE"
      };
    default:
      return {
        tierName: "Chiến Binh Xanh",
        gradientStart: "#10B981",
        gradientMid: "#059669",
        gradientEnd: "#047857",
        rimColor: "#34D399",
        gemColor: "#064E3B",
        glowColor: "rgba(16, 185, 129, 0.4)",
        icon: <TreePine className="w-full h-full text-emerald-100 drop-shadow-md" />,
        stars: 3,
        ribbonText: "ECO"
      };
  }
}

export default function EcoBadgeEmblem({
  badgeId,
  isUnlocked = true,
  size = "md",
  showGlow = true,
  className = "",
  animate = true
}: EcoBadgeEmblemProps) {
  const config = getBadgeVisualConfig(badgeId);

  // Size dimensions
  const dimensionClasses = {
    sm: "w-12 h-12",
    md: "w-20 h-20",
    lg: "w-32 h-32",
    xl: "w-44 h-44"
  }[size];

  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16"
  }[size];

  const starSizes = {
    sm: "w-2 h-2",
    md: "w-2.5 h-2.5",
    lg: "w-3.5 h-3.5",
    xl: "w-4 h-4"
  }[size];

  if (!isUnlocked) {
    return (
      <div className={`relative flex items-center justify-center select-none ${dimensionClasses} ${className}`}>
        {/* Dark locked circular frame */}
        <div className="w-full h-full rounded-2xl bg-slate-100 dark:bg-slate-800/80 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-2 text-slate-400 dark:text-slate-500 shadow-inner group">
          <div className="p-2 rounded-xl bg-slate-200 dark:bg-slate-700/60 mb-1">
            <Lock className={`${iconSizes} text-slate-400 dark:text-slate-400`} />
          </div>
          {size !== "sm" && (
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Chưa mở</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center select-none group ${dimensionClasses} ${className}`}>
      
      {/* 1. Ambient Glow Layer */}
      {showGlow && (
        <div 
          className={`absolute inset-0 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${animate ? "animate-pulse" : ""}`}
          style={{ backgroundColor: config.glowColor }}
        />
      )}

      {/* 2. Laurel Wreath / Wings background for Large/XL badges */}
      {(size === "lg" || size === "xl") && (
        <div className="absolute -inset-2.5 pointer-events-none flex items-center justify-between opacity-70">
          <svg className="w-6 h-full text-amber-400/80 -scale-x-100" viewBox="0 0 24 64" fill="currentColor">
            <path d="M12 0 C18 10, 24 20, 20 32 C24 44, 18 54, 12 64 C14 52, 8 42, 10 32 C8 22, 14 12, 12 0 Z" />
          </svg>
          <svg className="w-6 h-full text-amber-400/80" viewBox="0 0 24 64" fill="currentColor">
            <path d="M12 0 C18 10, 24 20, 20 32 C24 44, 18 54, 12 64 C14 52, 8 42, 10 32 C8 22, 14 12, 12 0 Z" />
          </svg>
        </div>
      )}

      {/* 3. Main Outer Metallic Emblem Shell */}
      <div 
        className="w-full h-full rounded-2xl relative flex items-center justify-center p-1.5 shadow-xl transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1"
        style={{
          background: `linear-gradient(135deg, ${config.rimColor} 0%, #FFFFFF 30%, ${config.gradientStart} 70%, ${config.gradientEnd} 100%)`,
          boxShadow: `0 8px 24px -4px ${config.glowColor}, inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.4)`
        }}
      >
        {/* Geometric Beveled Inner Frame */}
        <div 
          className="w-full h-full rounded-xl flex flex-col items-center justify-center relative overflow-hidden p-1"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${config.gradientStart} 0%, ${config.gradientMid} 60%, ${config.gemColor} 100%)`,
            border: `1.5px solid ${config.rimColor}`
          }}
        >
          {/* Glass Highlight Arc */}
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none rounded-t-xl" />

          {/* Central Vector Icon */}
          <div className={`${iconSizes} relative z-10 flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]`}>
            {config.icon}
          </div>

          {/* Tier Stars on bottom (md, lg, xl) */}
          {size !== "sm" && (
            <div className="relative z-10 flex items-center justify-center gap-0.5 mt-1">
              {Array.from({ length: config.stars }).map((_, i) => (
                <Star 
                  key={i} 
                  className={`${starSizes} fill-amber-300 text-amber-400 filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]`} 
                />
              ))}
            </div>
          )}

          {/* Sparkle Glint Dot */}
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-white rounded-full blur-[0.5px] shadow-sm animate-ping" />
        </div>
      </div>

      {/* 4. Bottom Metallic Ribbon for Medium/Large */}
      {size !== "sm" && (
        <div 
          className="absolute -bottom-2 z-20 px-2 py-0.5 rounded-full border shadow-md flex items-center justify-center"
          style={{
            background: `linear-gradient(90deg, ${config.gradientMid}, ${config.gradientStart}, ${config.gradientMid})`,
            borderColor: config.rimColor
          }}
        >
          <span className="text-[8px] font-black uppercase tracking-widest text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] whitespace-nowrap">
            {config.ribbonText}
          </span>
        </div>
      )}

    </div>
  );
}
