import React, { useState, useEffect } from "react";
import { Check, Flame, Trophy, Award, Sparkles } from "lucide-react";

interface Habit {
  id: string;
  name: string;
  description: string;
  co2Reward: number; // Simulated CO2 reward (g)
  points: number;
}

const DEFAULT_HABITS: Habit[] = [
  { id: "h-1", name: "Súc rửa & Ép bẹp chai nhựa/lon nước", description: "Rửa sạch và ép bẹp vật chứa rác trước khi bỏ vào thùng phân loại rác tái chế để tối ưu thể tích.", co2Reward: 50, points: 15 },
  { id: "h-2", name: "Dùng bình cá nhân & Túi vải mua sắm", description: "Hạn chế tối đa việc sử dụng chai nhựa xài 1 lần và túi nilon thô khi đi học, đi chơi.", co2Reward: 120, points: 25 },
  { id: "h-3", name: "Thu gom pin cũ đúng quy chuẩn", description: "Không vứt pin bừa bãi vào thùng rác thường, tập hợp pin khô vào lọ để mang đến điểm thu hồi.", co2Reward: 200, points: 30 },
  { id: "h-4", name: "Ủ phân hữu cơ từ rác nhà bếp", description: "Sử dụng bã trà, bã cà phê hoặc vỏ rau củ quả thừa làm phân bón tự nhiên cho cây xanh.", co2Reward: 80, points: 20 }
];

export default function DailyHabitsModule() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [totalPoints, setTotalPoints] = useState<number>(120); // default starting points

  // Load state from localStorage on mount
  useEffect(() => {
    const todayStr = new Date().toDateString();
    const savedCompleted = localStorage.getItem(`ecovision_habits_completed_${todayStr}`);
    if (savedCompleted) {
      try {
        setCompletedIds(JSON.parse(savedCompleted));
      } catch (e) {
        console.error("Error loading completed habits:", e);
      }
    }

    const savedStreak = localStorage.getItem("ecovision_habits_streak");
    if (savedStreak) {
      setStreak(parseInt(savedStreak, 10));
    } else {
      setStreak(3); // Start with a nice default streak of 3 days to look encouraging!
      localStorage.setItem("ecovision_habits_streak", "3");
    }

    const savedPoints = localStorage.getItem("ecovision_user_points");
    if (savedPoints) {
      setTotalPoints(parseInt(savedPoints, 10));
    } else {
      localStorage.setItem("ecovision_user_points", "120");
    }
  }, []);

  const handleToggleHabit = (id: string, points: number) => {
    const todayStr = new Date().toDateString();
    let updatedCompleted: string[];

    if (completedIds.includes(id)) {
      updatedCompleted = completedIds.filter((cid) => cid !== id);
      setTotalPoints((prev) => {
        const next = Math.max(0, prev - points);
        localStorage.setItem("ecovision_user_points", next.toString());
        return next;
      });
    } else {
      updatedCompleted = [...completedIds, id];
      setTotalPoints((prev) => {
        const next = prev + points;
        localStorage.setItem("ecovision_user_points", next.toString());
        return next;
      });

      // Simple alert event for showing success toast
      const event = new CustomEvent("ecovision_show_toast", {
        detail: { text: `Chúc mừng! Bạn nhận được +${points} Điểm Sen Xanh và đã đóng góp giảm phát thải carbon! 💚`, type: "success" }
      });
      window.dispatchEvent(event);
    }

    setCompletedIds(updatedCompleted);
    localStorage.setItem(`ecovision_habits_completed_${todayStr}`, JSON.stringify(updatedCompleted));

    // Handle dynamic streak adjustment
    if (updatedCompleted.length === DEFAULT_HABITS.length) {
      setStreak((prev) => {
        const next = prev + 1;
        localStorage.setItem("ecovision_habits_streak", next.toString());
        return next;
      });
      const streakEvent = new CustomEvent("ecovision_show_toast", {
        detail: { text: "🎉 Tuyệt vời! Bạn đã hoàn thành xuất sắc tất cả thử thách xanh hôm nay! Chuỗi ngày xanh tăng thêm 1 ngày.", type: "success" }
      });
      window.dispatchEvent(streakEvent);
    }
  };

  const progressPercent = Math.round((completedIds.length / DEFAULT_HABITS.length) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-6" id="daily-habits-module">
      
      {/* Header section with streak */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800/85 pb-4">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Trophy className="h-5 w-5 text-amber-500" />
            <span>Thử Thách Xanh Mỗi Ngày</span>
          </h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Tích lũy Điểm Sen Xanh bằng cách thực hành lối sống tuần hoàn không rác thải.
          </p>
        </div>

        {/* Streak & points badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center space-x-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900/50 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-800 dark:text-amber-400">
            <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
            <span>Chuỗi: {streak} ngày</span>
          </div>
          <div className="flex items-center space-x-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800 dark:text-emerald-400">
            <Award className="h-4 w-4 text-emerald-500" />
            <span>Sen Xanh: {totalPoints}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Tiến trình hôm nay</span>
          <span>{completedIds.length} / {DEFAULT_HABITS.length} ({progressPercent}%)</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Habits Chores list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEFAULT_HABITS.map((habit) => {
          const isCompleted = completedIds.includes(habit.id);
          return (
            <button
              key={habit.id}
              onClick={() => handleToggleHabit(habit.id, habit.points)}
              className={`p-4 border rounded-2xl text-left transition-all cursor-pointer flex gap-3.5 items-start ${
                isCompleted
                  ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20"
                  : "border-slate-100 hover:border-slate-200 dark:border-slate-800 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
              }`}
            >
              <div
                className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  isCompleted
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-300 dark:border-slate-700"
                }`}
              >
                {isCompleted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </div>

              <div className="space-y-1">
                <span className={`block text-xs font-bold leading-relaxed ${isCompleted ? "text-slate-500 dark:text-slate-400 line-through" : "text-slate-850 dark:text-slate-200"}`}>
                  {habit.name}
                </span>
                <span className="block text-[10px] text-slate-450 dark:text-slate-500 leading-normal">
                  {habit.description}
                </span>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">+{habit.points} Sen Xanh</span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">|</span>
                  <span className="text-[9px] text-sky-600 dark:text-sky-400 font-bold">-{habit.co2Reward}g CO₂e</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
}
