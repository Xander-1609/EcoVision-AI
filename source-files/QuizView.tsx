import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Award, Check, X, ArrowRight, RefreshCw, Sparkles, BookOpen, Heart, HelpCircle, Trophy, Share2, CheckCircle2 } from "lucide-react";
import { QuizQuestion } from "../../app/types";
import { QUIZ_QUESTIONS } from "../../data/mockData";
import { fireQuizCompletedEffect, playChimeSound } from "../../lib/celebration";
import EcoBadgeEmblem from "../../components/badges/EcoBadgeEmblem";

export default function QuizView() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [quizHistory, setQuizHistory] = useState<{question: string, correct: boolean, userChoice: string, correctChoice: string}[]>([]);

  // Fetch quiz questions
  useEffect(() => {
    setLoading(true);
    fetch("/api/quiz")
      .then(res => res.json())
      .then(data => {
        setQuestions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching quiz questions:", err);
        setQuestions(QUIZ_QUESTIONS);
        setLoading(false);
      });
  }, []);

  const handleStartGame = () => {
    setGameStarted(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setIsFinished(false);
    setQuizHistory([]);
  };

  const handleSelectOption = (idx: number) => {
    if (isSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isSubmitted) return;

    setIsSubmitted(true);
    const currentQ = questions[currentIndex];
    const isCorrect = selectedOption === currentQ.correctAnswerIndex;

    let updatedScore = score;
    if (isCorrect) {
      updatedScore = score + 1;
      setScore(updatedScore);
      playChimeSound("correct");
    }

    setQuizHistory(prev => [
      ...prev,
      {
        question: currentQ.question,
        correct: isCorrect,
        userChoice: currentQ.options[selectedOption],
        correctChoice: currentQ.options[currentQ.correctAnswerIndex]
      }
    ]);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      setIsFinished(true);
      fireQuizCompletedEffect(score, questions.length);
    }
  };

  // Compute eco knight badge title
  const getBadgeTitle = (scoreValue: number) => {
    if (scoreValue === 5) return "Hiệp Sĩ Xanh Đại Sứ Net-Zero 🏆";
    if (scoreValue >= 3) return "Chiến Binh Phân Loại Xuất Sắc 🌟";
    return "Tình Nguyện Viên Xanh Tập Sự 🌱";
  };

  const getBadgeEmblemId = (scoreValue: number) => {
    if (scoreValue === 5) return "ambassador";
    if (scoreValue >= 3) return "knight";
    return "sprout";
  };

  const getBadgeDesc = (scoreValue: number) => {
    if (scoreValue === 5) return "Đạt điểm số tuyệt đối! Bạn nắm vững kiến thức chuyên sâu về chất thải nguy hại, các loại nhựa hữu cơ, và quy trình xử lý tại nguồn.";
    if (scoreValue >= 3) return "Rất xuất sắc! Bạn có kiến thức tốt về phân loại phế thải đô thị, hiểu rõ lợi ích khi tái sử dụng tài nguyên sinh học.";
    return "Khởi đầu rất tốt! Hãy tiếp tục rèn luyện kỹ năng đọc cẩm nang và trải nghiệm thực tế cùng EcoVision để nâng cấp hiểu biết sinh thái nhé.";
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center space-y-3 text-slate-400">
        <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
        <span className="text-sm">Đang tải câu hỏi trắc nghiệm xanh...</span>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto py-6" id="quiz-view-container">
      
      {/* CASE 1: WELCOME INTRO ENTRY SCREEN */}
      {!gameStarted && !isFinished && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm text-center space-y-6" 
          id="quiz-welcome-panel"
        >
          <motion.div 
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white mx-auto shadow-lg shadow-emerald-200 dark:shadow-none"
          >
            <Trophy className="h-10 w-10" />
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              Thử Thách Hiệp Sĩ Xanh!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Tham gia trả lời nhanh 5 câu hỏi kiến thức khoa học phân loại rác thải để kiểm tra hiểu biết của bạn và nhận chứng chỉ đại sứ môi trường.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl text-left border border-slate-100/50 dark:border-slate-800/80 space-y-2 text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            <span className="font-bold text-slate-800 dark:text-slate-100 block">Quy tắc thử thách:</span>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Gồm 5 câu hỏi trắc nghiệm chọn 1 đáp án đúng nhất.</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Hệ thống sẽ chấm điểm trực tiếp và giải thích cơ sở khoa học.</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Hiệu ứng pháo hoa chúc mừng và trao huy hiệu 3D khi hoàn thành!</span>
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleStartGame}
            className="w-full max-w-sm flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none transition-all mx-auto cursor-pointer"
            id="start-quiz-btn"
          >
            <Sparkles className="h-5 w-5 fill-white" />
            <span>Bắt đầu thử thách ngay</span>
          </motion.button>
        </motion.div>
      )}

      {/* CASE 2: ACTIVE PLAY SCREEN */}
      {gameStarted && !isFinished && currentQuestion && (
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -25 }}
            transition={{ duration: 0.25 }}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6" 
            id="quiz-play-panel"
          >
            {/* Progress stepper bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400 dark:text-slate-400 font-bold uppercase tracking-wider">
                <span>Thử thách phân loại</span>
                <span>Câu {currentIndex + 1} / {questions.length}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-emerald-500 h-full rounded-full" 
                  initial={{ width: `${(currentIndex / questions.length) * 100}%` }}
                  animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div className="bg-emerald-50/30 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/40 p-5 rounded-2xl">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base sm:text-lg leading-snug">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Option list choices */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                let btnClass = "border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-850";
                let iconElement = null;

                if (selectedOption === idx) {
                  btnClass = "border-emerald-500 dark:border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-300 font-bold ring-2 ring-emerald-500/30";
                }

                if (isSubmitted) {
                  if (idx === currentQuestion.correctAnswerIndex) {
                    btnClass = "border-emerald-500 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 font-bold shadow-xs";
                    iconElement = <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
                  } else if (selectedOption === idx) {
                    btnClass = "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-300";
                    iconElement = <X className="h-4 w-4 text-red-600 dark:text-red-400" />;
                  } else {
                    btnClass = "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-600 opacity-50";
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    whileHover={!isSubmitted ? { scale: 1.01, x: 2 } : {}}
                    whileTap={!isSubmitted ? { scale: 0.99 } : {}}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full p-4 border rounded-2xl text-left text-sm flex items-center justify-between gap-3 transition-all cursor-pointer ${btnClass}`}
                    disabled={isSubmitted}
                    id={`quiz-option-button-${idx}`}
                  >
                    <span className="leading-relaxed">{option}</span>
                    {iconElement}
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation layout below submitted */}
            <AnimatePresence>
              {isSubmitted && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-slate-50 dark:bg-slate-950/50 border border-slate-150 dark:border-slate-800 p-4 rounded-2xl text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2 overflow-hidden"
                >
                  <div className="flex items-center space-x-1.5 font-bold text-slate-700 dark:text-slate-200">
                    <BookOpen className="h-4 w-4 text-emerald-500" />
                    <span>Kiến thức sinh thái bổ trợ:</span>
                  </div>
                  <p>{currentQuestion.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Row controller */}
            <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              {!isSubmitted ? (
                <motion.button
                  whileHover={selectedOption !== null ? { scale: 1.03 } : {}}
                  whileTap={selectedOption !== null ? { scale: 0.97 } : {}}
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl text-sm shadow-sm transition-all cursor-pointer"
                  id="quiz-submit-answer-btn"
                >
                  Gửi đáp án
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNextQuestion}
                  className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold px-6 py-3 rounded-xl text-sm shadow-sm transition-all cursor-pointer"
                  id="quiz-next-question-btn"
                >
                  <span>{currentIndex + 1 === questions.length ? "Xem kết quả & Nhận Huy Hiệu" : "Câu tiếp theo"}</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              )}
            </div>

          </motion.div>
        </AnimatePresence>
      )}

      {/* CASE 3: COMPLETE FINISHED SUMMARY SCREEN */}
      {isFinished && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            transition: { type: "spring", stiffness: 300, damping: 20 }
          }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm text-center space-y-8 relative overflow-hidden" 
          id="quiz-result-panel"
        >
          {/* Confetti celebration glow background */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-3 relative z-10">
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="flex justify-center"
            >
              <EcoBadgeEmblem badgeId={getBadgeEmblemId(score)} size="lg" isUnlocked={true} />
            </motion.div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
              Thử Thách Hoàn Thành! 🎉
            </h2>
            
            <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-1.5 rounded-full">
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">
                {score} / {questions.length} câu đúng
              </span>
            </div>
          </div>

          {/* Certify Badge Card */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 max-w-sm mx-auto"
          >
            <span className="block text-[10px] uppercase font-black tracking-widest text-emerald-600 dark:text-emerald-400">DANH HIỆU ĐẠT ĐƯỢC</span>
            <span className="block text-xl font-black text-slate-900 dark:text-white">{getBadgeTitle(score)}</span>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{getBadgeDesc(score)}</p>
          </motion.div>

          {/* Historical detailed review */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Danh sách câu trả lời chi tiết</h4>
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {quizHistory.map((hist, idx) => (
                <div key={idx} className="p-3 border border-slate-100 dark:border-slate-800/60 rounded-xl text-xs space-y-1 bg-slate-50/50 dark:bg-slate-950/30">
                  <div className="flex justify-between items-start gap-3">
                    <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{idx+1}. {hist.question}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex-shrink-0 ${
                      hist.correct ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300" : "bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300"
                    }`}>
                      {hist.correct ? "Đúng" : "Sai"}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">Lựa chọn của bạn: <span className={hist.correct ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-red-500 dark:text-red-400"}>{hist.userChoice}</span></p>
                  {!hist.correct && <p className="text-slate-400 dark:text-slate-500 italic">Đáp án đúng: <span className="text-emerald-600 dark:text-emerald-400 font-medium">{hist.correctChoice}</span></p>}
                </div>
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStartGame}
              className="flex items-center justify-center space-x-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-3 px-6 rounded-xl text-xs transition-all cursor-pointer"
              id="retake-quiz-btn"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Thử thách lại</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                navigator.clipboard.writeText(`Tôi vừa hoàn thành thử thách trắc nghiệm phân loại rác EcoVision AI đạt ${score}/5 điểm và đạt danh hiệu ${getBadgeTitle(score)}! Hãy cùng thử thách tại đây.`);
                const event = new CustomEvent("ecovision_show_toast", {
                  detail: { text: "Đã sao chép vinh danh chứng chỉ của bạn vào clipboard! 🏆💚", type: "success" }
                });
                window.dispatchEvent(event);
              }}
              className="flex items-center justify-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl text-xs shadow-md shadow-emerald-100 dark:shadow-none transition-all cursor-pointer"
              id="share-certify-btn"
            >
              <Share2 className="h-4 w-4" />
              <span>Chia sẻ huy hiệu sinh thái</span>
            </motion.button>
          </div>

        </motion.div>
      )}

    </div>
  );
}

