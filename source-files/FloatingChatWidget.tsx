import React, { useState, useRef, useEffect } from "react";
import { 
  MessageCircle, X, Send, Mic, MicOff, Camera, Upload, 
  Sparkles, RefreshCw, Volume2, VolumeX, Bot, User, 
  ChevronDown, Maximize2, Minimize2, Image as ImageIcon,
  CheckCircle2, AlertCircle, Loader2, Play, Square, SwitchCamera,
  MapPin, Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  image?: string;
  time: string;
  isStreaming?: boolean;
}

const QUICK_PROMPTS = [
  "📍 Trạm thu gom rác gần tôi nhất",
  "Trạm thu hồi pin cũ gần đây?",
  "Mẹo ủ rác hữu cơ tại nhà",
  "Cách nhận biết nhựa PET số 1"
];

export default function FloatingChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: "Xin chào! Tôi là **Trợ lý Sinh thái EcoVision AI** 🍃.\n\nBạn có thể **tìm trạm thu gom gần nhất**, **nhắn tin**, **nói qua Micro** hoặc **chụp/gửi ảnh rác thải** để tôi phân tích và chỉ đường ngay!",
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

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
      alert("Trình duyệt không hỗ trợ định vị GPS.");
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

  // Voice recording / Speech-to-Text states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // Text-to-Speech speaking state
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // In-widget Camera Capture state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen, attachedImage]);

  // Setup Speech Recognition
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
      alert("Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói trực tiếp.");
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

  // Camera Functions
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
      console.error("Camera access error in widget:", err);
      setIsCameraActive(false);
      alert("Không thể truy cập máy ảnh. Vui lòng cấp quyền máy ảnh hoặc tải ảnh từ máy.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const switchCameraMode = () => {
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
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setAttachedImage(dataUrl);
    }
    stopCamera();
  };

  // File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file hình ảnh hợp lệ (JPEG, PNG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAttachedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Text-To-Speech Playback
  const handleSpeakText = (messageId: string, rawText: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Trình duyệt không hỗ trợ đọc âm thanh Text-to-Speech.");
      return;
    }

    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown characters for pleasant listening
    const cleanText = rawText
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#/g, "")
      .replace(/`/g, "")
      .replace(/\[.*?\]\(.*?\)/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "vi-VN";
    utterance.rate = 1.0;

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  // Send Message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    const imageToSend = attachedImage;

    if ((!text && !imageToSend) || isSending) return;

    // Reset input states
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

    const userMsgId = "user-" + Date.now();
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: text || (imageToSend ? "📷 [Đã gửi một hình ảnh rác thải để phân tích]" : ""),
      image: imageToSend || undefined,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);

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
        throw new Error("Lỗi phản hồi từ máy chủ AI.");
      }

      const data = await response.json();
      const botMsgId = "bot-" + Date.now();
      const botMsg: ChatMessage = {
        id: botMsgId,
        sender: "bot",
        text: data.reply || "Tôi gặp sự cố nhỏ khi xử lý câu hỏi này. Bạn hãy thử lại nhé!",
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, botMsg]);

      // If chat is minimized, highlight unread
      if (!isOpen) {
        setHasUnread(true);
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const botErrorMsg: ChatMessage = {
        id: "bot-err-" + Date.now(),
        sender: "bot",
        text: "⚠️ Không thể kết nối với trí tuệ nhân tạo. Vui lòng kiểm tra lại đường truyền mạng.",
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, botErrorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Bạn có chắc muốn dọn sạch lịch sử hội thoại hiện tại không?")) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingMessageId(null);
      setMessages([
        {
          id: "welcome-reset",
          sender: "bot",
          text: "Lịch sử hội thoại đã được dọn sạch. Bạn muốn tìm hiểu cách phân loại, tái chế hoặc giảm thiểu rác thải nào hôm nay? 🌿",
          time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  };

  // Simple clean markdown renderer
  const renderMessageContent = (text: string) => {
    return text.split("\n").map((line, idx) => {
      if (line.startsWith("### ")) {
        return <h5 key={idx} className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 mb-1">{line.replace("### ", "")}</h5>;
      }
      if (line.startsWith("## ")) {
        return <h4 key={idx} className="font-extrabold text-sm text-slate-900 dark:text-white mt-2 mb-1">{line.replace("## ", "")}</h4>;
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        const itemText = line.substring(2);
        return (
          <li key={idx} className="ml-4 list-disc text-xs leading-relaxed my-0.5">
            {formatBoldText(itemText)}
          </li>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        return (
          <div key={idx} className="ml-2 text-xs leading-relaxed my-0.5">
            {formatBoldText(line)}
          </div>
        );
      }
      return (
        <p key={idx} className="text-xs leading-relaxed min-h-[1.1rem]">
          {formatBoldText(line)}
        </p>
      );
    });
  };

  const formatBoldText = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold text-emerald-950 dark:text-emerald-300">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <>
      {/* Hidden File Input for Image Selection */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Floating Widget Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end pointer-events-none">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className={`pointer-events-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-3xl flex flex-col overflow-hidden mb-3 transition-all duration-200 ${
                isExpanded
                  ? "w-[92vw] sm:w-[540px] h-[82vh] max-h-[750px]"
                  : "w-[92vw] sm:w-[400px] h-[540px] max-h-[85vh]"
              }`}
              id="ecovision-floating-chat-window"
            >
              {/* Header */}
              <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white flex items-center justify-between shadow-xs select-none">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white border border-white/30">
                      <Bot className="w-4 h-4" />
                    </div>
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-300 border-2 border-emerald-700 rounded-full animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-black tracking-tight">EcoVision AI Chat</h3>
                      <span className="text-[9px] bg-white/20 backdrop-blur-xs px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Voice & Ảnh</span>
                    </div>
                    <p className="text-[10px] text-emerald-100/90 font-medium">Trực tuyến 24/7 • Gemini 3.7 Flash</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handleClearChat}
                    title="Dọn sạch đoạn chat"
                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? "Thu nhỏ cửa sổ" : "Phóng to cửa sổ"}
                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer hidden sm:block"
                  >
                    {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    title="Đóng bong bóng chat"
                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Body & Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60 dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 custom-scrollbar">
                {messages.map((msg) => {
                  const isUser = msg.sender === "user";
                  const isSpeaking = speakingMessageId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-full bg-emerald-600 dark:bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                      )}

                      <div className={`space-y-1 max-w-[85%] ${isUser ? "items-end text-right" : "items-start text-left"}`}>
                        {/* User Attached Image Bubble */}
                        {msg.image && (
                          <div className={`overflow-hidden rounded-2xl border ${isUser ? "border-emerald-500/30" : "border-slate-200 dark:border-slate-800"} shadow-sm bg-black/5`}>
                            <img
                              src={msg.image}
                              alt="Ảnh đính kèm"
                              className="max-h-48 w-auto object-cover rounded-2xl"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}

                        {/* Text Message Bubble */}
                        {msg.text && (
                          <div
                            className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                              isUser
                                ? "bg-emerald-600 text-white rounded-br-xs"
                                : "bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700/60 rounded-bl-xs"
                            }`}
                          >
                            {renderMessageContent(msg.text)}
                          </div>
                        )}

                        {/* Message Metadata & Audio Listen Button */}
                        <div className={`flex items-center gap-1.5 text-[10px] text-slate-400 px-1 ${isUser ? "justify-end" : "justify-start"}`}>
                          <span>{msg.time}</span>
                          {!isUser && (
                            <button
                              onClick={() => handleSpeakText(msg.id, msg.text)}
                              title={isSpeaking ? "Dừng đọc" : "Đọc to bằng giọng nói"}
                              className={`p-1 rounded-md transition-colors flex items-center gap-0.5 cursor-pointer ${
                                isSpeaking 
                                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 font-bold" 
                                  : "hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              {isSpeaking ? (
                                <>
                                  <VolumeX className="w-3 h-3 text-red-500 animate-pulse" />
                                  <span className="text-[9px] text-red-500">Dừng</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span className="text-[9px]">Đọc</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {isUser && (
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Sending / Thinking Indicator */}
                {isSending && (
                  <div className="flex gap-2.5 justify-start items-center">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 dark:bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 rounded-2xl rounded-bl-xs flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shadow-xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                      <span>EcoVision AI đang suy nghĩ & phân tích...</span>
                    </div>
                  </div>
                )}

                {/* Quick Prompts Suggestions if 1 message */}
                {messages.length <= 2 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
                      Gợi ý câu hỏi nhanh:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((prompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSendMessage(prompt)}
                          className="text-[11px] bg-white dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 border border-slate-200 dark:border-slate-700/80 px-2.5 py-1 rounded-xl transition-all shadow-2xs text-left cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* In-Widget Camera Viewfinder Overlay */}
              <AnimatePresence>
                {isCameraActive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-slate-900 border-t border-slate-800 relative z-10 flex flex-col items-center gap-2"
                  >
                    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 border-2 border-dashed border-emerald-400/60 m-3 rounded-lg pointer-events-none flex items-center justify-center">
                        <span className="text-[10px] text-emerald-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                          Căn chỉnh rác thải vào khung hình
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full px-2">
                      <button
                        type="button"
                        onClick={switchCameraMode}
                        className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-full transition-colors cursor-pointer"
                        title="Đổi camera trước/sau"
                      >
                        <SwitchCamera className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer transition-all active:scale-95"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Chụp ảnh này</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="p-2 bg-slate-800 text-slate-300 hover:text-red-400 rounded-full transition-colors cursor-pointer"
                        title="Đóng camera"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Voice Listening Active Wave Banner */}
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/70 border-t border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300"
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
                      className="text-[10px] bg-red-100 hover:bg-red-200 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold px-2 py-0.5 rounded cursor-pointer transition-colors"
                    >
                      Dừng ghi âm
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Attached Image Preview Bar */}
              {attachedImage && !isCameraActive && (
                <div className="p-2.5 bg-emerald-50/70 dark:bg-emerald-950/40 border-t border-emerald-100 dark:border-emerald-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={attachedImage}
                      alt="Đã chọn"
                      className="w-10 h-10 object-cover rounded-lg border border-emerald-400/40 shadow-2xs"
                    />
                    <div className="text-[11px]">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 block">Đã đính kèm ảnh</span>
                      <span className="text-slate-500 text-[10px]">AI sẽ nhận diện & phân tích rác</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                    title="Gỡ ảnh"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Location GPS Status Bar */}
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                {userLocation ? (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 px-2.5 py-0.5 rounded-full shadow-2xs">
                    <MapPin className="h-3 w-3 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                    <span className="font-bold">Vị trí: {userLocation.name}</span>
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
                    className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-full cursor-pointer transition-all shadow-2xs"
                  >
                    {isLocating ? (
                      <Loader2 className="h-3 w-3 text-emerald-500 animate-spin" />
                    ) : (
                      <Compass className="h-3 w-3 text-emerald-500" />
                    )}
                    <span className="font-semibold">{isLocating ? "Đang dò GPS..." : "📍 Định vị GPS để tìm trạm gần nhất"}</span>
                  </button>
                )}
              </div>

              {/* Input Form & Action Controls */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5"
              >
                {/* Camera Snap button */}
                <button
                  type="button"
                  onClick={() => (isCameraActive ? stopCamera() : startCamera())}
                  title="Chụp ảnh trực tiếp từ Camera"
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    isCameraActive
                      ? "bg-emerald-600 text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Camera className="w-4 h-4" />
                </button>

                {/* Upload Image button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Tải ảnh rác thải từ thiết bị"
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                </button>

                {/* Microphone Speech button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  title={isListening ? "Dừng ghi âm giọng nói" : "Nói bằng giọng nói (Voice)"}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    isListening
                      ? "bg-red-500 text-white animate-pulse"
                      : "text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* Text Input */}
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={attachedImage ? "Thêm câu hỏi về ảnh hoặc bấm Gửi..." : "Hỏi về phân loại, tái chế rác..."}
                  className="flex-1 bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs px-3 py-2 rounded-xl border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all"
                />

                {/* Send button */}
                <button
                  type="submit"
                  disabled={(!inputValue.trim() && !attachedImage) || isSending}
                  className="p-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-xl transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                  title="Gửi tin nhắn"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Bubble Trigger Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            setIsOpen(!isOpen);
            setHasUnread(false);
          }}
          className="pointer-events-auto relative group bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white p-3.5 sm:p-4 rounded-full shadow-xl hover:shadow-emerald-500/25 border-2 border-white dark:border-slate-800 flex items-center justify-center cursor-pointer transition-all duration-300"
          id="ecovision-floating-chat-bubble-btn"
          aria-label="Mở Trợ lý AI EcoVision"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <div className="relative">
              <MessageCircle className="w-6 h-6" />
              {/* Pulsing indicator badge */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-80"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 border border-white"></span>
              </span>
            </div>
          )}

          {/* Tooltip / Label preview for new users on hover */}
          {!isOpen && (
            <div className="absolute right-full mr-3 bg-slate-900 text-white text-[11px] font-semibold py-1.5 px-3 rounded-xl shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center gap-1.5 border border-slate-700">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Trợ lý AI • Voice & Chụp ảnh</span>
            </div>
          )}
        </motion.button>
      </div>
    </>
  );
}
