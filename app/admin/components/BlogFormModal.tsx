"use client";

import { useState, useEffect } from "react";
import { X, RefreshCw, Upload, CheckCircle2, AlertCircle, FileText } from "lucide-react";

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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans animate-in fade-in overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <div
        className={`w-full max-w-2xl rounded-[24px] sm:rounded-[28px] border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors ${
          isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Header */}
        <div className={`p-5 sm:p-6 border-b flex items-center justify-between shrink-0 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
          <div className="flex items-center gap-3">
            <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-[#E60000] stroke-[2.2] shrink-0" />
            <div>
              <h2 className={`text-lg sm:text-xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {editingArticle ? "Edit Blog Article" : "Upload New Blog Article"}
              </h2>
              <p className={`text-[11px] sm:text-xs font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                SEO Content Publishing & Blog Management
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isDarkMode ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden space-y-4 flex-1">
          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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

          {/* Metadata Row: Category, Author, Read Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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

            <div>
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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

          {/* Article Cover Image & Preview Container */}
          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Article Cover Image &amp; Preview
            </label>
            <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border ${
              isDarkMode ? "bg-slate-800/50 border-slate-700" : "bg-[#F8FAFC] border-slate-200"
            }`}>
              {/* Image Preview Thumbnail */}
              <div className={`w-20 h-20 rounded-2xl overflow-hidden border shrink-0 flex items-center justify-center relative shadow-xs ${
                isDarkMode ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"
              }`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={blogForm.coverImage || "/vodafone/vodafone_uk_sim_pakistan_blog_realistic.jpg"}
                  alt="Cover Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/vodafone/vodafone_uk_sim_pakistan_blog_realistic.jpg";
                  }}
                />
              </div>

              {/* Controls & Path */}
              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="/uploads/... or /vodafone/... or https://..."
                    value={blogForm.coverImage}
                    onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                    className={`flex-1 text-xs font-mono font-medium rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#E60000] focus:ring-2 focus:ring-red-500/10 shadow-2xs transition-all ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                    }`}
                  />
                  <label className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-black px-5 py-2.5 rounded-full cursor-pointer transition-all flex items-center justify-center gap-2 shrink-0 shadow-md shadow-red-600/25 active:scale-[0.98]">
                    {uploadingImage ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>

                {successMsg && (
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 px-3 py-1 rounded-lg inline-flex items-center gap-1.5">
                    <span>✓</span> {successMsg}
                  </p>
                )}
                {!successMsg && (
                  <p className={`text-[11px] font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    Supports JPG, PNG, WEBP, SVG up to 15MB. Image automatically saves to server storage.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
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

          {/* Action Buttons */}
          <div className={`flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-4 border-t shrink-0 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2.5 rounded-full border text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                isDarkMode ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-gradient-to-r from-[#E60000] to-[#CC0000] hover:from-[#CC0000] hover:to-[#B30000] text-white text-xs font-black px-8 py-2.5 rounded-full transition-all shadow-md shadow-red-500/25 uppercase tracking-wider cursor-pointer active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              <span>{saving ? "Publishing..." : (blogForm.id ? "Update Article" : "Publish Article")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

