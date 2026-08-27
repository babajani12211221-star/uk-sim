"use client";

import { useState, useEffect } from "react";
import { X, RefreshCw, Upload, CheckCircle2, AlertCircle } from "lucide-react";

interface BlogFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: () => void;
  editingArticle?: any | null;
  isDarkMode?: boolean;
}

const STANDARD_CATEGORIES = ["TikTok Live", "UK Banking", "US Verification", "SIM Guide"];

export default function BlogFormModal({
  isOpen,
  onClose,
  onSaveSuccess,
  editingArticle,
  isDarkMode,
}: BlogFormModalProps) {
  const [blogForm, setBlogForm] = useState({
    id: "",
    title: "",
    category: "TikTok Live",
    author: "Vodafone SIM Desk",
    coverImage: "/vodafone/vodafone_uk_sim_pakistan_blog_realistic.jpg",
    readTime: "8 min read",
    excerpt: "",
    content: "",
    keywords: "Vodafone UK SIM Pakistan, Wise OTP Pakistan, TikTok Live",
  });
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    setErrorMsg("");
    setSuccessMsg("");
    if (editingArticle) {
      const existingCat = editingArticle.category || "TikTok Live";
      const isStd = STANDARD_CATEGORIES.includes(existingCat);

      setBlogForm({
        id: editingArticle.id || "",
        title: editingArticle.title || "",
        category: isStd ? existingCat : "Other",
        author: editingArticle.author || "Vodafone SIM Desk",
        coverImage: editingArticle.coverImage || "/vodafone/vodafone_uk_sim_pakistan_blog_realistic.jpg",
        readTime: editingArticle.readTime || "5 min read",
        excerpt: editingArticle.excerpt || "",
        content: editingArticle.content || "",
        keywords: Array.isArray(editingArticle.keywords) ? editingArticle.keywords.join(", ") : (editingArticle.keywords || ""),
      });
      setIsCustomCategory(!isStd);
      setCustomCategoryText(isStd ? "" : existingCat);
    } else {
      setBlogForm({
        id: "",
        title: "",
        category: "TikTok Live",
        author: "Vodafone SIM Desk",
        coverImage: "/vodafone/vodafone_uk_sim_pakistan_blog_realistic.jpg",
        readTime: "8 min read",
        excerpt: "",
        content: "",
        keywords: "Vodafone UK SIM Pakistan, Wise OTP Pakistan, TikTok Live",
      });
      setIsCustomCategory(false);
      setCustomCategoryText("");
    }
  }, [editingArticle, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (res.ok && data.url) {
        setBlogForm((prev) => ({ ...prev, coverImage: data.url }));
        setSuccessMsg("Image uploaded successfully!");
      } else {
        setErrorMsg(data.message || data.error || "Failed to upload image.");
      }
    } catch (err: any) {
      console.error("Image upload failed:", err);
      setErrorMsg(err.message || "Failed to connect to upload server.");
    } finally {
      setUploadingImage(false);
      if (e.target) {
        e.target.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const isEditing = Boolean(blogForm.id);
      const finalCategory = isCustomCategory ? (customCategoryText.trim() || "General") : blogForm.category;

      const payload = {
        ...blogForm,
        category: finalCategory,
      };

      const res = await fetch("/api/blogs", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onSaveSuccess();
        onClose();
      } else {
        setErrorMsg(data.error || "Failed to save blog post.");
      }
    } catch (err: any) {
      console.error("Failed to publish article:", err);
      setErrorMsg("Failed to save article to server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in">
      <div
        className={`w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
          isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="p-6 bg-gradient-to-r from-[#E60000] to-[#CC0000] text-white flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-white/80">SEO Content Publishing</div>
            <h2 className="text-xl font-black">{editingArticle ? "Edit Blog Article" : "Upload New Blog Article"}</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
              Article Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Official Vodafone UK SIM Card in Pakistan (2026)..."
              value={blogForm.title}
              onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
              className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
                Category
              </label>
              <select
                value={blogForm.category}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "Other") {
                    setIsCustomCategory(true);
                    setBlogForm((prev) => ({ ...prev, category: "Other" }));
                  } else {
                    setIsCustomCategory(false);
                    setBlogForm((prev) => ({ ...prev, category: val }));
                  }
                }}
                className={`w-full border rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              >
                <option value="TikTok Live">TikTok Live</option>
                <option value="UK Banking">UK Banking</option>
                <option value="US Verification">US Verification</option>
                <option value="SIM Guide">SIM Guide</option>
                <option value="Other">Other (Custom Category...)</option>
              </select>

              {isCustomCategory && (
                <div className="mt-2">
                  <input
                    type="text"
                    required
                    placeholder="Type custom category name..."
                    value={customCategoryText}
                    onChange={(e) => setCustomCategoryText(e.target.value)}
                    className={`w-full border rounded-2xl px-4 py-2.5 text-xs font-bold focus:outline-none focus:border-[#E60000] animate-in fade-in slide-in-from-top-1 ${
                      isDarkMode
                        ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400"
                        : "bg-white border-red-300 text-slate-900 placeholder-slate-400 shadow-xs"
                    }`}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
                Author Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Vodafone SIM Desk"
                value={blogForm.author}
                onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
                Cover Image URL / Upload
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="/uploads/... or /vodafone/... or https://..."
                  value={blogForm.coverImage}
                  onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                  className={`flex-1 border rounded-2xl px-3.5 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
                <label className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-bold px-3.5 py-3 rounded-2xl cursor-pointer transition-all flex items-center gap-1.5 shrink-0 shadow-sm">
                  {uploadingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{uploadingImage ? "Uploading..." : "Upload File"}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>

              {successMsg && (
                <p className="mt-1.5 text-[11px] font-bold text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{successMsg}</span>
                </p>
              )}

              {blogForm.coverImage && (
                <div className="mt-2.5 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
                  <div className="w-16 h-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border relative">
                    <img
                      src={blogForm.coverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black uppercase text-slate-400">Image Preview</p>
                    <p className="text-xs font-mono font-medium truncate text-slate-600 dark:text-slate-300">
                      {blogForm.coverImage}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
                Read Time
              </label>
              <input
                type="text"
                placeholder="e.g. 8 min read"
                value={blogForm.readTime}
                onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
              Short Excerpt (Summary for Cards)
            </label>
            <textarea
              rows={2}
              required
              placeholder="Brief 1-2 sentence overview of the article..."
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className={`w-full border rounded-2xl p-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">
              Article Content
            </label>
            <textarea
              rows={6}
              required
              placeholder="Write your article content here..."
              value={blogForm.content}
              onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
              className={`w-full border rounded-2xl p-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/40">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-full border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-8 py-3 rounded-full transition-all shadow-lg shadow-red-600/30 uppercase tracking-wider cursor-pointer flex items-center gap-2"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : "PUBLISH ARTICLE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

