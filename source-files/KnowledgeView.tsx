import React, { useState, useEffect } from "react";
import { 
  Search, BookOpen, Clock, Calendar, ArrowLeft, ArrowRight, 
  Share2, Bookmark, CheckCircle, Eye, Globe, ExternalLink, 
  Maximize2, Minimize2, RefreshCw, Copy, Check, Sparkles, 
  ShieldCheck, Layers, HelpCircle, Compass
} from "lucide-react";
import { KnowledgeArticle } from "../../app/types";
import { DEFAULT_ARTICLES } from "../../data/mockData";
import { ONLINE_ENVIRONMENTAL_LIBRARIES, OnlineLibrary } from "../../data/onlineLibrariesData";
import { motion, AnimatePresence } from "motion/react";

export default function KnowledgeView() {
  // Navigation Tabs: internal articles vs online live libraries
  const [activeTab, setActiveTab] = useState<"articles" | "online_libraries">("online_libraries");

  // Articles state
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [articleSearchQuery, setArticleSearchQuery] = useState("");
  const [selectedArticleCategory, setSelectedArticleCategory] = useState<string>("all");
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle | null>(null);

  // Online Libraries state
  const [librarySearchQuery, setLibrarySearchQuery] = useState("");
  const [selectedLibraryCategory, setSelectedLibraryCategory] = useState<string>("all");
  const [activeEmbeddedLibrary, setActiveEmbeddedLibrary] = useState<OnlineLibrary | null>(null);
  const [isIframeExpanded, setIsIframeExpanded] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [iframeLoading, setIframeLoading] = useState<boolean>(true);

  // Load articles from API or fallback
  useEffect(() => {
    fetch("/api/articles")
      .then(res => res.json())
      .then(data => {
        setArticles(data);
      })
      .catch(err => {
        console.error("Error loading articles:", err);
        setArticles(DEFAULT_ARTICLES);
      });
  }, []);

  const articleCategories = ["all", "Chính sách & Lối sống", "Chất thải nguy hại", "Kinh tế xanh"];
  const libraryCategories = [
    "all",
    "Kinh tế tuần hoàn",
    "Ô nhiễm nhựa & Đại dương",
    "Dữ liệu toàn cầu",
    "Chính sách & Quy chuẩn",
    "Giáo dục môi trường"
  ];

  // Filtered Articles
  const filteredArticles = articles.filter(art => {
    const matchesCategory = selectedArticleCategory === "all" || art.category === selectedArticleCategory;
    const matchesSearch = articleSearchQuery === "" || 
      art.title.toLowerCase().normalize("NFC").includes(articleSearchQuery.toLowerCase().normalize("NFC")) ||
      art.summary.toLowerCase().normalize("NFC").includes(articleSearchQuery.toLowerCase().normalize("NFC"));
    return matchesCategory && matchesSearch;
  });

  const featuredArticle = articles.length > 0 ? articles[0] : null;
  const standardArticles = articles.length > 1 ? filteredArticles.filter(a => a.id !== featuredArticle?.id) : filteredArticles;

  // Filtered Online Libraries
  const filteredLibraries = ONLINE_ENVIRONMENTAL_LIBRARIES.filter(lib => {
    const matchesCategory = selectedLibraryCategory === "all" || lib.category === selectedLibraryCategory;
    const matchesSearch = librarySearchQuery === "" || 
      lib.name.toLowerCase().normalize("NFC").includes(librarySearchQuery.toLowerCase().normalize("NFC")) ||
      lib.organization.toLowerCase().normalize("NFC").includes(librarySearchQuery.toLowerCase().normalize("NFC")) ||
      lib.description.toLowerCase().normalize("NFC").includes(librarySearchQuery.toLowerCase().normalize("NFC"));
    return matchesCategory && matchesSearch;
  });

  const handleReadArticle = (art: KnowledgeArticle) => {
    setActiveArticle(art);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseArticleReader = () => {
    setActiveArticle(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenEmbeddedLibrary = (lib: OnlineLibrary) => {
    setActiveEmbeddedLibrary(lib);
    setIframeLoading(true);
    setIframeKey(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseEmbeddedLibrary = () => {
    setActiveEmbeddedLibrary(null);
    setIsIframeExpanded(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyLibraryUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    const event = new CustomEvent("ecovision_show_toast", {
      detail: { text: "Đã sao chép liên kết thư viện vào khay nhớ tạm! 🔗", type: "success" }
    });
    window.dispatchEvent(event);
  };

  const handleReloadIframe = () => {
    setIframeLoading(true);
    setIframeKey(prev => prev + 1);
  };

  // Convert custom markdown headings and dividers into custom HTML safely
  const renderArticleContent = (content: string) => {
    const parseInlineBold = (text: string) => {
      const parts = [];
      const boldRegex = /\*\*(.*?)\*\*/g;
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          parts.push(text.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-extrabold text-slate-900 dark:text-white">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < text.length) {
        parts.push(text.substring(lastIndex));
      }
      return parts.length > 0 ? parts : text;
    };

    return content.split("\n\n").map((block, idx) => {
      if (block.startsWith("### ")) {
        const headingText = block.replace("### ", "");
        return (
          <h3 key={idx} className="text-lg font-black text-slate-800 dark:text-slate-100 mt-6 mb-3 border-l-4 border-emerald-500 pl-3">
            {parseInlineBold(headingText)}
          </h3>
        );
      }
      if (block.match(/^\d+\.\s/)) {
        const items = block.split("\n");
        return (
          <ol key={idx} className="list-decimal pl-5 mb-4 space-y-2 text-slate-600 dark:text-slate-300 text-sm">
            {items.map((item, i) => {
              const cleanItem = item.replace(/^\d+\.\s+/, "");
              return <li key={i}>{parseInlineBold(cleanItem)}</li>;
            })}
          </ol>
        );
      }
      if (block.startsWith("* ")) {
        const items = block.split("\n");
        return (
          <ul key={idx} className="list-disc pl-5 mb-4 space-y-2 text-slate-600 dark:text-slate-300 text-sm">
            {items.map((item, i) => {
              const cleanItem = item.replace(/^\*\s+/, "");
              return (
                <li key={i}>
                  {cleanItem.includes(": ") ? (
                    <span>
                      <strong className="font-extrabold text-slate-900 dark:text-white">{parseInlineBold(cleanItem.split(": ")[0])}: </strong>
                      {parseInlineBold(cleanItem.substring(cleanItem.indexOf(": ") + 2))}
                    </span>
                  ) : parseInlineBold(cleanItem)}
                </li>
              );
            })}
          </ul>
        );
      }
      if (block === "---") {
        return <hr key={idx} className="border-slate-150 dark:border-slate-800 my-6" />;
      }
      const isItalic = block.startsWith("*") && block.endsWith("*");
      const cleanBlock = isItalic ? block.substring(1, block.length - 1) : block;
      return (
        <p key={idx} className={`text-slate-600 dark:text-slate-350 text-sm leading-relaxed mb-4 ${isItalic ? "italic font-medium text-emerald-600 dark:text-emerald-450 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-100/30 dark:border-emerald-900/30" : ""}`}>
          {parseInlineBold(cleanBlock)}
        </p>
      );
    });
  };

  return (
    <div className="space-y-8 py-4 max-w-7xl mx-auto" id="knowledge-hub-container">
      
      {/* Top Level Main Tab Bar (Articles vs Online Embedded Libraries) */}
      {!activeArticle && !activeEmbeddedLibrary && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setActiveTab("online_libraries")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                activeTab === "online_libraries"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              id="tab-online-libraries"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Thư Viện Môi Trường Trực Tuyến</span>
              <span className="text-[10px] bg-emerald-400/30 text-white px-1.5 py-0.2 rounded font-bold">Nhúng Live</span>
            </button>

            <button
              onClick={() => setActiveTab("articles")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                activeTab === "articles"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              id="tab-internal-articles"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Cẩm Nang Phân Loại EcoVision</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="font-medium text-[11px]">Nguồn dữ liệu chuẩn: LHQ, WWF, Our World In Data & EPA</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. EMBEDDED LIVE ONLINE LIBRARY READER                                   */}
      {/* ========================================================================= */}
      {activeEmbeddedLibrary && (
        <div className={`space-y-4 animate-in fade-in duration-300 ${isIframeExpanded ? "fixed inset-0 z-50 bg-slate-950/95 p-4 overflow-y-auto" : ""}`}>
          {/* Top Control Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={handleCloseEmbeddedLibrary}
                className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Quay lại danh sách thư viện"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Quay lại danh sách</span>
              </button>

              <div className="border-l border-slate-200 dark:border-slate-800 pl-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {activeEmbeddedLibrary.organization}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">• {activeEmbeddedLibrary.category}</span>
                </div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate max-w-md sm:max-w-xl">
                  {activeEmbeddedLibrary.name}
                </h2>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleReloadIframe}
                className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                title="Tải lại nội dung"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleCopyLibraryUrl(activeEmbeddedLibrary.url)}
                className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                title="Sao chép link gốc"
              >
                {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsIframeExpanded(!isIframeExpanded)}
                className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                title={isIframeExpanded ? "Thu nhỏ giao diện" : "Phóng to toàn màn hình"}
              >
                {isIframeExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <a
                href={activeEmbeddedLibrary.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                title="Mở trong tab trình duyệt mới"
              >
                <span>Mở Tab Riêng</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick study highlights banner */}
          <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-extrabold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Nội dung chính trong thư viện này:</span>
              </div>
              <div className="flex flex-wrap gap-2 text-slate-600 dark:text-slate-300 text-[11px]">
                {activeEmbeddedLibrary.highlights.map((item, idx) => (
                  <span key={idx} className="bg-white/80 dark:bg-slate-900/80 px-2.5 py-1 rounded-lg border border-emerald-200/50 dark:border-emerald-800/40 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <span className="text-[10px] text-slate-400 shrink-0">
              Ngôn ngữ: <strong>{activeEmbeddedLibrary.language}</strong>
            </span>
          </div>

          {/* Embedded Frame Viewport */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-lg">
            {iframeLoading && (
              <div className="absolute inset-0 bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center gap-3 z-10">
                <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Đang tải nội dung trực tiếp từ {activeEmbeddedLibrary.organization}...
                </p>
              </div>
            )}

            <iframe
              key={iframeKey}
              src={activeEmbeddedLibrary.embedUrl}
              title={activeEmbeddedLibrary.name}
              className={`w-full border-0 transition-all ${
                isIframeExpanded ? "h-[calc(100vh-180px)]" : "h-[680px] sm:h-[760px]"
              }`}
              onLoad={() => setIframeLoading(false)}
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads"
              loading="lazy"
            />
          </div>

          {/* Frame footer notice */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
            <span>
              💡 <em>Lưu ý: Bạn có thể tương tác trực tiếp với các biểu đồ, bản đồ và dữ liệu bên trong khung đọc.</em>
            </span>
            <a
              href={activeEmbeddedLibrary.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1"
            >
              Xem trang gốc tại {activeEmbeddedLibrary.organization} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ONLINE LIBRARIES DIRECTORY VIEW                                       */}
      {/* ========================================================================= */}
      {!activeArticle && !activeEmbeddedLibrary && activeTab === "online_libraries" && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-800/30 shadow-md">
            <div className="relative z-10 max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                <Globe className="w-3 h-3" /> Cổng Tri Thức Môi Trường Mở
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
                Thư Viện Kiến Thức Môi Trường Trực Tuyến
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Khám phá và đọc trực tiếp các cơ sở dữ liệu quốc tế, cẩm nang giảm nhựa, báo cáo khoa học từ Liên Hợp Quốc (UNEP), WWF, Our World In Data và US EPA ngay trong trang web của bạn.
              </p>
            </div>

            {/* Background vector accents */}
            <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-x-10 translate-y-10">
              <Globe className="w-80 h-80 text-emerald-400" />
            </div>
          </div>

          {/* Search & Categories */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {libraryCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedLibraryCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedLibraryCategory === cat
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {cat === "all" ? "Tất cả chủ đề" : cat}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Tìm thư viện, báo cáo..."
                value={librarySearchQuery}
                onChange={(e) => setLibrarySearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-800 dark:text-slate-200 text-xs shadow-2xs"
              />
            </div>
          </div>

          {/* Grid of Online Environmental Libraries */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLibraries.map((lib) => (
              <div
                key={lib.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                id={`online-lib-card-${lib.id}`}
              >
                <div>
                  {/* Thumbnail Banner */}
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={lib.thumbnail}
                      alt={lib.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-[10px] font-black bg-emerald-500 text-white px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                        {lib.badge}
                      </span>
                      <span className="text-[10px] font-semibold bg-black/60 backdrop-blur-xs text-white px-2 py-0.5 rounded-md">
                        {lib.language}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="text-[10px] font-bold text-emerald-300 block">
                        {lib.organization}
                      </span>
                      <span className="text-xs text-white/90 font-bold line-clamp-1">
                        {lib.category}
                      </span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 space-y-3">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                      {lib.name}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {lib.description}
                    </p>

                    {/* Highlights bullet tags */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                        Tài liệu nổi bật:
                      </span>
                      <ul className="space-y-1">
                        {lib.highlights.slice(0, 2).map((item, idx) => (
                          <li key={idx} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5 leading-tight">
                            <span className="text-emerald-500 font-bold shrink-0">•</span>
                            <span className="line-clamp-1">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="p-5 pt-0 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEmbeddedLibrary(lib)}
                    className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-98"
                    id={`btn-embed-read-${lib.id}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Đọc Trực Tiếp (Nhúng)</span>
                  </button>

                  <a
                    href={lib.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
                    title="Mở trong tab riêng"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. INTERNAL ARTICLE READER VIEW                                          */}
      {/* ========================================================================= */}
      {activeArticle && (
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300" id="article-reader-view">
          {/* Back Action Header */}
          <button
            onClick={handleCloseArticleReader}
            className="flex items-center space-x-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
            id="close-article-reader"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Cẩm nang</span>
          </button>

          {/* Featured Header Photo */}
          <div className="relative h-[280px] sm:h-[380px] rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
            <img 
              src={activeArticle.thumbnail} 
              alt={activeArticle.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 inset-x-6 space-y-2">
              <span className="text-xs bg-emerald-500 text-white font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                {activeArticle.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {activeArticle.title}
              </h1>
            </div>
          </div>

          {/* Meta specs row */}
          <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-4 text-xs text-slate-400 dark:text-slate-500">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
                <span>{activeArticle.readTime}</span>
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
                <span>Xuất bản: {activeArticle.publishedAt}</span>
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer" title="Lưu nhãn">
                <Bookmark className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Formatted body article content */}
          <article className="prose prose-emerald dark:prose-invert max-w-none">
            {renderArticleContent(activeArticle.content)}
          </article>

          {/* Footer Action Card */}
          <div className="p-6 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-3xl flex flex-col sm:flex-row items-center gap-4 justify-between mt-12">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">Bạn thấy bài viết này hữu ích?</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Chia sẻ cẩm nang này tới bạn bè để cùng chung tay phân loại rác bảo vệ Trái Đất!</p>
            </div>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                const event = new CustomEvent("ecovision_show_toast", {
                  detail: { text: "Đã sao chép liên kết bài viết vào khay nhớ tạm! 🔗💚", type: "success" }
                });
                window.dispatchEvent(event);
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-emerald-100/10 dark:shadow-none cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Chia sẻ liên kết</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. INTERNAL ARTICLES LIST VIEW                                           */}
      {/* ========================================================================= */}
      {!activeArticle && !activeEmbeddedLibrary && activeTab === "articles" && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Header and Search bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white">Cẩm Nang Phân Loại Rác Thực Hành</h1>
              <p className="text-xs text-slate-400 dark:text-slate-500">Tài liệu, hướng dẫn chi tiết về luật bảo vệ môi trường và cách phân loại rác tại nguồn.</p>
            </div>

            {/* Live Search bar */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Tìm nội dung cẩm nang..."
                value={articleSearchQuery}
                onChange={(e) => setArticleSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-200 text-sm"
                id="search-knowledge-input"
              />
            </div>
          </div>

          {/* Category Quick Filter Selectors */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            {articleCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedArticleCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  selectedArticleCategory === cat
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-100/10"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
                id={`article-category-filter-${cat}`}
              >
                {cat === "all" ? "Tất cả" : cat}
              </button>
            ))}
          </div>

          {/* FEATURED ARTICLE */}
          {featuredArticle && articleSearchQuery === "" && selectedArticleCategory === "all" && (
            <div 
              className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              id="featured-article-card"
            >
              <div className="lg:col-span-6 h-[260px] sm:h-[320px] overflow-hidden relative">
                <img 
                  src={featuredArticle.thumbnail} 
                  alt={featuredArticle.title} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-4 left-4 text-[10px] bg-emerald-500 text-white font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  BÀI VIẾT NỔI BẬT
                </span>
              </div>

              <div className="lg:col-span-6 p-6 space-y-4">
                <div className="flex items-center space-x-3 text-xs text-slate-400 dark:text-slate-500">
                  <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold">{featuredArticle.category}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {featuredArticle.readTime}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                  {featuredArticle.title}
                </h3>

                <p className="text-slate-500 dark:text-slate-450 text-xs sm:text-sm leading-relaxed">{featuredArticle.summary}</p>

                <button
                  onClick={() => handleReadArticle(featuredArticle)}
                  className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-600 dark:text-emerald-450 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 border-b-2 border-transparent hover:border-emerald-500 pb-0.5 cursor-pointer"
                  id="featured-article-read-btn"
                >
                  <span>Khám phá bài viết</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ARTICLES GRID */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {articleSearchQuery === "" && selectedArticleCategory === "all" ? "Tài liệu học thuật khác" : `Kết quả tìm kiếm (${filteredArticles.length})`}
            </h3>

            {filteredArticles.length === 0 ? (
              <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 dark:text-slate-650">
                <BookOpen className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Không tìm thấy bài viết nào</h4>
                <p className="text-xs">Vui lòng kiểm tra lại từ khóa tìm kiếm của bạn.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(articleSearchQuery === "" && selectedArticleCategory === "all" ? standardArticles : filteredArticles).map((art) => (
                  <div 
                    key={art.id}
                    onClick={() => handleReadArticle(art)}
                    className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                    id={`article-grid-card-${art.id}`}
                  >
                    <div>
                      <div className="h-48 overflow-hidden relative">
                        <img 
                          src={art.thumbnail} 
                          alt={art.title} 
                          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-3 left-3 text-[9px] bg-slate-900/80 text-white font-bold px-2 py-0.5 rounded-md">
                          {art.category}
                        </span>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center space-x-3 text-[10px] text-slate-400 dark:text-slate-500">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {art.readTime}</span>
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {art.publishedAt}</span>
                        </div>
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                          {art.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {art.summary}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 border-t border-slate-50 dark:border-slate-800/60 flex justify-between items-center text-xs">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold group-hover:underline">Đọc ngay</span>
                      <Eye className="h-4 w-4 text-slate-300 dark:text-slate-700 group-hover:text-emerald-500" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
