import React, { useState, useRef, useEffect } from "react";
import { 
  Send, Leaf, Sparkles, RefreshCw, Bot, User, 
  Mic, MicOff, Camera, Upload, Volume2, VolumeX, 
  X, Loader2, SwitchCamera, Image as ImageIcon, MapPin, Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id?: string;
  sender: "user" | "bot";
  text: string;
  image?: string;
  time: string;
}

const QUICK_SUGGESTIONS = [
  "📍 Tìm trạm thu gom rác gần vị trí của tôi nhất",
  "Pin cũ xử lý ở đâu & trạm thu hồi pin gần đây?",
  "Tôi có vỏ hộp giấy & chai nhựa PET, trạm nào gần tiếp nhận?",
  "Chai nhựa PET số 1 có tái chế được không?",
  "Cách ủ rác thực phẩm hữu cơ tại nhà không mùi"
];

export default function ChatView() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init-1",
      sender: "bot",
      text: "Xin chào! Tôi là **Trợ lý Sinh thái Thông minh EcoVision AI** 🍃.\n\nTôi có thể **chỉ đường đến trạm thu gom rác gần bạn nhất**, giải đáp khoa học về phân loại rác thải, ủ phân hữu cơ tại gia. Bạn cũng có thể **bấm Mic** để nói, **Chia sẻ GPS vị trí** hoặc **Gửi ảnh rác thải** để tôi nhận diện ngay tức thì!",
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Geolocation state & auto-location persistence
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number; name?: string } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const LOCAL_STORAGE_LOC_KEY = "ecovision_user_location";

  // Auto-locate silently on component mount (uses cached location or silent browser permission)
  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem(LOCAL_STORAGE_LOC_KEY);
      if (savedLoc) {
        const parsed = JSON.parse(savedLoc);
        if (parsed && typeof parsed.latitude === "number" && typeof parsed.longitude === "number") {
          setUserLocation(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to load cached location:", e);
    }

    // Trigger silent GPS update if supported
    if (navigator.geolocation) {
      silentGetLocation();
    }
  }, []);

  const silentGetLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          name: `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`
        };
        setUserLocation(loc);
        try {
          localStorage.setItem(LOCAL_STORAGE_LOC_KEY, JSON.stringify(loc));
        } catch (e) {}
      },
      (err) => {
        console.warn("Silent geolocation update skipped:", err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt của bạn không hỗ trợ định vị GPS.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          name: `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`
        };
        setUserLocation(loc);
        try {
          localStorage.setItem(LOCAL_STORAGE_LOC_KEY, JSON.stringify(loc));
        } catch (e) {}
        setIsLocating(false);
      },
      (err) => {
        console.warn("Geolocation error:", err);
        const fallbackLoc = {
          latitude: 10.7769,
          longitude: 106.7009,
          name: "TP. Hồ Chí Minh (Trung tâm)"
        };
        setUserLocation(fallbackLoc);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClearLocation = () => {
    setUserLocation(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_LOC_KEY);
    } catch (e) {}
  };

  // Voice recording states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // Text-to-speech states
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  // Camera in view
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, attachedImage]);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "vi-VN";

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInputValue((prev) => (prev ? prev + " " + transcript : transcript));
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      stopCamera();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleListening = () => {
    if (!speechSupported) {
      alert("Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói tiếng Việt.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech start error:", err);
      }
    }
  };

  // Camera handling
  const startCamera = async (mode = facingMode) => {
    try {
      stopCamera();
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setIsCameraActive(false);
      alert("Không thể mở camera. Vui lòng cấp quyền truy cập máy ảnh hoặc tải ảnh từ máy tính.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const switchCamera = () => {
    const newMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(newMode);
    startCamera(newMode);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setAttachedImage(canvas.toDataURL("image/jpeg", 0.85));
    }
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file hình ảnh hợp lệ (PNG, JPEG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAttachedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Text-To-Speech audio
  const handleSpeak = (idx: number, rawText: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Trình duyệt không hỗ trợ Text-to-Speech.");
      return;
    }

    if (speakingIndex === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = rawText
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#/g, "")
      .replace(/`/g, "")
      .replace(/\[.*?\]\(.*?\)/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "vi-VN";
    utterance.rate = 1.0;

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);

    setSpeakingIndex(idx);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    const imageToSend = attachedImage;

    if ((!text && !imageToSend) || isSending) return;

    setInputValue("");
    setAttachedImage(null);
    setIsSending(true);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    if (isCameraActive) {
      stopCamera();
    }

    const timeStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: text || (imageToSend ? "📷 [Đã gửi ảnh rác thải để phân tích]" : ""),
        image: imageToSend || undefined,
        time: timeStr
      }
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          image: imageToSend || undefined,
          location: userLocation || undefined
        })
      });

      if (!response.ok) {
        throw new Error("Lỗi máy chủ.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.reply || "Tôi gặp trục trặc kỹ thuật tạm thời. Bạn vui lòng thử lại nhé!",
          time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ Không thể kết nối với trí tuệ nhân tạo. Hãy kiểm tra kết nối mạng hoặc thử lại sau.",
          time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Bạn có muốn dọn sạch lịch sử hội thoại hiện tại không?")) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingIndex(null);
      setMessages([
        {
          id: "welcome-reset",
          sender: "bot",
          text: "Lịch sử hội thoại đã được dọn sạch. Bạn muốn tìm hiểu về quy trình xử lý rác tái chế hay chỉ số carbon của loại vật liệu nào? 🌿",
          time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  };

  const renderMessageContent = (text: string) => {
    const parseInlineBold = (str: string) => {
      const parts = [];
      const boldRegex = /\*\*(.*?)\*\*/g;
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(str)) !== null) {
        if (match.index > lastIndex) {
          parts.push(str.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-extrabold text-emerald-850 dark:text-emerald-400">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < str.length) {
        parts.push(str.substring(lastIndex));
      }
      return parts.length > 0 ? parts : str;
    };

    const lines = text.split("\n");
    return lines.map((line, index) => {
      if (line.startsWith("### ")) {
        return (
          <h4 key={index} className="font-black text-sm text-emerald-900 dark:text-emerald-300 mt-2 mb-1">
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={index} className="font-black text-base text-emerald-950 dark:text-emerald-200 mt-3 mb-1.5 border-b border-emerald-100 dark:border-emerald-900/50 pb-1">
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <div key={index} className="flex items-start gap-2 my-0.5 ml-1">
            <span className="text-emerald-500 font-bold mt-1 text-xs">•</span>
            <span className="text-xs leading-relaxed">{parseInlineBold(line.substring(2))}</span>
          </div>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        const dotIndex = line.indexOf(". ");
        const num = line.substring(0, dotIndex + 1);
        const rest = line.substring(dotIndex + 2);
        return (
          <div key={index} className="flex items-start gap-2 my-1 ml-1">
            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs shrink-0">{num}</span>
            <span className="text-xs leading-relaxed">{parseInlineBold(rest)}</span>
          </div>
        );
      }
      if (!line.trim()) {
        return <div key={index} className="h-1.5" />;
      }
      return (
        <p key={index} className="text-xs leading-relaxed my-0.5">
          {parseInlineBold(line)}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-12rem)] min-h-[550px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/85 p-6 shadow-sm overflow-hidden" id="chat-container">
      {/* Hidden File Picker */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Trợ lý Sinh thái AI EcoVision</h2>
              <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Voice & Multimodal
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hỗ trợ phân loại rác, tư vấn vật liệu và các mẹo kinh tế tuần hoàn thực tế
            </p>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          title="Dọn lịch sử chat"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Chat Messages area */}
      <div className="flex-grow overflow-y-auto py-6 px-1 space-y-4 custom-scrollbar">
        {messages.map((msg, index) => {
          const isUser = msg.sender === "user";
          const isSpeaking = speakingIndex === index;

          return (
            <div
              key={index}
              className={`flex items-start gap-3.5 max-w-[85%] ${
                isUser ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div
                className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? "bg-emerald-500 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 shadow-xs"
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div className="space-y-1.5">
                {msg.image && (
                  <div className={`overflow-hidden rounded-2xl border ${isUser ? "border-emerald-400/40" : "border-slate-200 dark:border-slate-800"} shadow-sm bg-black/5`}>
                    <img
                      src={msg.image}
                      alt="Ảnh rác thải"
                      className="max-h-60 w-auto object-cover rounded-2xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                {msg.text && (
                  <div
                    className={`p-4 rounded-2xl text-slate-800 dark:text-slate-200 shadow-xs border ${
                      isUser
                        ? "bg-emerald-50 border-emerald-100/40 rounded-tr-none dark:bg-emerald-950/30 dark:border-emerald-900/40"
                        : "bg-slate-50 border-slate-100 rounded-tl-none dark:bg-slate-950/30 dark:border-slate-800/80"
                    }`}
                  >
                    <div className="space-y-1.5">{renderMessageContent(msg.text)}</div>
                  </div>
                )}

                <div className={`flex items-center gap-2 text-[9px] text-slate-400 ${isUser ? "justify-end" : "justify-start"}`}>
                  <span>{msg.time}</span>
                  {!isUser && (
                    <button
                      onClick={() => handleSpeak(index, msg.text)}
                      className={`p-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                        isSpeaking 
                          ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 font-bold" 
                          : "hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                      title={isSpeaking ? "Dừng đọc" : "Đọc bằng giọng nói"}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3 h-3 text-red-500 animate-pulse" />
                          <span className="text-red-500 font-bold">Dừng đọc</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Đọc to</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-3.5 max-w-[80%] mr-auto">
            <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-400">
              <Bot className="h-4 w-4 animate-bounce" />
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-2xl rounded-tl-none p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                <span>EcoVision AI đang phân tích dữ liệu...</span>
              </div>
            </div>
          </div>
        )}

        {messages.length <= 2 && (
          <div className="pt-2">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">
              Gợi ý câu hỏi phổ biến:
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_SUGGESTIONS.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(suggestion)}
                  className="text-xs bg-slate-50 hover:bg-emerald-50 dark:bg-slate-800/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200/80 dark:border-slate-700/80 px-3 py-1.5 rounded-xl transition-all shadow-2xs text-left cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* In-view Camera Viewfinder */}
      <AnimatePresence>
        {isCameraActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-slate-900 border border-slate-800 rounded-2xl mb-3 flex flex-col items-center gap-2"
          >
            <div className="relative w-full max-w-sm aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-2 border-dashed border-emerald-400/60 m-3 rounded-lg pointer-events-none flex items-center justify-center">
                <span className="text-[10px] text-emerald-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                  Căn chỉnh rác thải vào khung hình
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={switchCamera}
                className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-full transition-colors cursor-pointer"
                title="Đổi camera"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer transition-all active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>Chụp ảnh này</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="p-2 bg-slate-800 text-slate-300 hover:text-red-400 rounded-full transition-colors cursor-pointer"
                title="Hủy camera"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Listening Bar */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 py-2 mb-3 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300"
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <span className="font-semibold animate-pulse">Đang lắng nghe giọng nói của bạn...</span>
            </div>
            <button
              type="button"
              onClick={toggleListening}
              className="text-[10px] bg-red-100 hover:bg-red-200 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
            >
              Dừng ghi âm
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attached Image Bar */}
      {attachedImage && !isCameraActive && (
        <div className="p-3 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={attachedImage} alt="Đã chọn" className="w-12 h-12 object-cover rounded-xl border border-emerald-400/50 shadow-xs" />
            <div>
              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 block">Đã đính kèm ảnh rác thải</span>
              <span className="text-[11px] text-slate-500">AI sẽ nhận diện vật liệu & hướng dẫn phân loại</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAttachedImage(null)}
            className="p-1.5 hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
            title="Xóa ảnh"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Location GPS Status & Trigger Bar */}
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        {userLocation ? (
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 px-3 py-1 rounded-full w-fit shadow-2xs">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 animate-bounce" />
            <span className="font-bold">Đã định vị: {userLocation.name}</span>
            <button
              type="button"
              onClick={handleClearLocation}
              className="ml-1 text-slate-400 hover:text-red-500 font-bold"
              title="Tắt tự động định vị"
            >
              ×
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGetLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full cursor-pointer transition-all shadow-2xs"
          >
            {isLocating ? (
              <Loader2 className="h-3.5 w-3.5 text-emerald-500 animate-spin" />
            ) : (
              <Compass className="h-3.5 w-3.5 text-emerald-500" />
            )}
            <span className="font-semibold">{isLocating ? "Đang dò GPS..." : "📍 Định vị vị trí của tôi để tìm trạm gần nhất"}</span>
          </button>
        )}
      </div>

      {/* Form message sender input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => (isCameraActive ? stopCamera() : startCamera())}
          title="Chụp ảnh trực tiếp từ Camera"
          className={`p-3 rounded-xl transition-all cursor-pointer ${
            isCameraActive
              ? "bg-emerald-600 text-white"
              : "text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
          }`}
        >
          <Camera className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Tải ảnh từ máy"
          className="p-3 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-all cursor-pointer"
        >
          <Upload className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleListening}
          title={isListening ? "Dừng ghi âm giọng nói" : "Nhập bằng giọng nói (Voice)"}
          className={`p-3 rounded-xl transition-all cursor-pointer ${
            isListening
              ? "bg-red-500 text-white animate-pulse"
              : "text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
          }`}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={attachedImage ? "Thêm câu hỏi hoặc bấm Gửi để AI phân tích ảnh..." : "Hỏi về phân loại rác, tái chế, mẹo ủ phân..."}
          className="flex-grow text-xs border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 font-medium placeholder:text-slate-400"
          disabled={isSending}
        />

        <button
          type="submit"
          disabled={(!inputValue.trim() && !attachedImage) || isSending}
          className="p-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-100 dark:disabled:bg-slate-800 text-white disabled:text-slate-400 rounded-xl transition-all shadow-md shadow-emerald-200/20 dark:shadow-none cursor-pointer shrink-0 disabled:cursor-not-allowed"
          title="Gửi"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
