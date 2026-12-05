import React, { useState, useEffect } from "react";
import { KnowledgeArticle } from "../../app/types";
import { BookOpen, Plus, Edit2, Trash2 } from "lucide-react";

export default function ArticlesManager() {
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    title: "",
    category: "Chính sách & Lối sống",
    summary: "",
    content: "",
    thumbnail: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600"
  });

  const categories = [
    "Chính sách & Lối sống", "Công nghệ tuần hoàn", 
    "Sáng kiến học đường", "Khoa học môi trường"
  ];

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/articles");
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
      }
    } catch (err) {
      console.error("Failed to load articles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const showStatus = (msg: string, isError = false) => {
    setStatusMessage(isError ? `❌ ${msg}` : `✅ ${msg}`);
    setTimeout(() => setStatusMessage(""), 4000);
  };

  const handleEdit = (a: KnowledgeArticle) => {
    setEditingId(a.id);
    setForm({
      title: a.title,
      category: a.category,
      summary: a.summary,
      content: a.content,
      thumbnail: a.thumbnail || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600"
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      category: "Chính sách & Lối sống",
      summary: "",
      content: "",
      thumbnail: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600"
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      showStatus("Vui lòng điền tiêu đề và nội dung cẩm nang.", true);
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("ecovision_auth_token");
    const url = editingId ? `/api/articles/${editingId}` : "/api/articles";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        showStatus(editingId ? "Cập nhật bài viết thành công" : "Đăng bài viết mới thành công");
        resetForm();
        fetchArticles();
      } else {
        const errData = await res.json();
        showStatus(errData.error || "Gặp lỗi khi lưu bài viết", true);
      }
    } catch (err) {
      showStatus("Lỗi kết nối máy chủ", true);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn gỡ bỏ bài nghiên cứu này?")) return;

    setLoading(true);
    const token = localStorage.getItem("ecovision_auth_token");

    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        showStatus("Xóa bài viết thành công");
        fetchArticles();
      } else {
        showStatus("Lỗi khi xóa", true);
      }
    } catch (err) {
      showStatus("Lỗi kết nối", true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-400" />
            <span>Học Viện Tri Thức Sinh Thái ({articles.length})</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">Soạn thảo các cẩm nang, tài liệu tập huấn phân loại rác thải tại nguồn cho giáo viên và học sinh.</p>
        </div>
        {statusMessage && (
          <span className="text-xs font-bold text-slate-200 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl">
            {statusMessage}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Composition */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 bg-slate-950 border border-slate-800/80 p-6 rounded-2xl space-y-4 text-xs">
          <div className="border-b border-slate-800 pb-2.5">
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider">
              {editingId ? "✍ CHỈNH SỬA TÀI LIỆU" : "➕ ĐĂNG BÀI TRI THỨC MỚI"}
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Tiêu đề bài nghiên cứu / tập huấn *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ví dụ: Quy trình phân loại & tái chế nhựa rỗng PET học đường"
                className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Danh mục chuyên đề *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Ảnh bìa (Thumbnail URL)</label>
                <input
                  type="text"
                  value={form.thumbnail}
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-white text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Tóm tắt ngắn (Summary) *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Tóm tắt một đoạn ngắn giới thiệu tầm quan trọng của bài nghiên cứu..."
                className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-white text-xs focus:outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-slate-400 font-bold">Nội dung học thuật (Hỗ trợ Markdown) *</label>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Format rich text</span>
              </div>
              <textarea
                required
                rows={8}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="# Hướng dẫn phân loại nhựa PET... \n\nSử dụng các bước sau đây để làm sạch chai trước khi tái chế..."
                className="w-full bg-slate-900 border border-slate-800 px-3 py-3 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all cursor-pointer text-xs"
            >
              {loading ? "Đang xuất bản..." : editingId ? "Cập Nhật Bài Viết" : "Xuất Bản Bài Viết"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition-all cursor-pointer text-xs"
              >
                Hủy
              </button>
            )}
          </div>
        </form>

        {/* List View */}
        <div className="lg:col-span-6 space-y-4 max-h-[640px] overflow-y-auto pr-1">
          {articles.map((a) => (
            <div key={a.id} className="bg-slate-950 border border-slate-800/80 p-5 rounded-2xl flex gap-4 items-start hover:border-slate-700 transition-all">
              <img 
                src={a.thumbnail} 
                alt={a.title} 
                referrerPolicy="no-referrer"
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl object-cover border border-slate-850 bg-slate-900 flex-shrink-0" 
              />
              <div className="flex-grow min-w-0 space-y-1">
                <span className="px-2 py-0.5 bg-slate-900 text-slate-400 border border-slate-800 text-[9px] font-extrabold uppercase rounded-full">
                  {a.category}
                </span>
                <h4 className="text-white font-bold text-xs truncate mt-1">{a.title}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{a.summary}</p>
                
                <div className="flex items-center justify-between pt-2 border-t border-slate-900/60 mt-2">
                  <span className="text-[10px] text-slate-500">{a.publishedAt} · {a.readTime}</span>
                  
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEdit(a)}
                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-sky-400 rounded-lg cursor-pointer"
                      title="Sửa"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-rose-400 rounded-lg cursor-pointer"
                      title="Xóa"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
