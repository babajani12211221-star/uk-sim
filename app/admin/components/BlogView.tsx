"use client";

import { useState, useMemo } from "react";
import { FileText, Plus, Trash2, Edit3, Globe, Search, Calendar, Clock, Filter, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface BlogViewProps {
  blogs: any[];
  onOpenBlogModal: (articleToEdit?: any) => void;
  onDeleteBlog: (id: string, title: string) => void;
  isDarkMode: boolean;
}

const getValidImageUrl = (src?: string) => {
  if (!src || typeof src !== "string" || src.trim() === "") {
    return "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.45 AM.jpeg";
  }
  const trimmed = src.trim().replace(/\/t mobile\//gi, "/t-mobile/");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
};

export default function BlogView({
  blogs,
  onOpenBlogModal,
  onDeleteBlog,
  isDarkMode,
}: BlogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(() => {
    const set = new Set(["All", "TikTok Live", "UK Banking", "US Verification", "SIM Guide"]);
    if (Array.isArray(blogs)) {
      blogs.forEach((b) => {
        if (b.category) set.add(b.category);
      });
    }
    return Array.from(set);
  }, [blogs]);

  const filteredBlogs = blogs.filter((article) => {
    const matchesCategory = selectedCategory === "All" || article.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      (article.title && article.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (article.excerpt && article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <FileText className="w-6 h-6 text-[#E11D74]" />
            Blog Articles &amp; SEO Content Manager
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Publish guide articles, TikTok Live tutorials, and ranking guides ({blogs.length} Total Articles).
          </p>
        </div>

        <button
          onClick={() => onOpenBlogModal(null)}
          className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-6 py-3 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Article</span>
        </button>
      </div>

      {/* Category Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {categories.map((cat) => {
            const count = cat === "All" ? blogs.length : blogs.filter((b) => b.category === cat).length;
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#E11D74] text-white shadow-xs"
                    : isDarkMode
                    ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-none text-[10px] font-black ${
                    isActive
                      ? "bg-white/20 text-white"
                      : isDarkMode
                      ? "bg-slate-700 text-slate-300"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-9 pr-4 py-2 rounded-none border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#E11D74]/20 ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400"
                : "bg-white border-slate-200/80 text-slate-900 placeholder-slate-400"
            }`}
          />
        </div>
      </div>

      {/* Grid of Articles */}
      {filteredBlogs.length === 0 ? (
        <div className={`p-12 text-center rounded-none border ${isDarkMode ? "bg-slate-800/40 border-slate-800 text-slate-400" : "bg-slate-50 border-slate-200/80 text-slate-500"}`}>
          <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <h3 className="text-sm font-bold">No articles found</h3>
          <p className="text-xs text-slate-400 mt-1">Try changing category filter or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((article) => (
            <div
              key={article.id}
              className={`border rounded-none p-5 shadow-2xs space-y-4 transition-all duration-300 hover:shadow-md flex flex-col justify-between ${
                isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
              }`}
            >
              <div className="space-y-3">
                <div className="relative aspect-[16/9] rounded-none overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <span className="absolute top-3 left-3 z-10 bg-[#E11D74] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-none shadow-md">
                    {article.category || "SIM Guide"}
                  </span>
                  <Image
                    src={getValidImageUrl(article.coverImage)}
                    alt={article.title}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{article.date || "August 2026"}</span>
                  <span>•</span>
                  <span>{article.readTime || "5 min read"}</span>
                </div>

                <h3 className={`font-extrabold text-base leading-snug line-clamp-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {article.title}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-3 font-medium">
                  {article.excerpt}
                </p>
              </div>

              {/* Action Buttons: Preview, Edit, Delete (Matching Clean Pill Style) */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <Link
                  href={`/blog/${article.slug || article.id}`}
                  target="_blank"
                  className={`px-3.5 py-1.5 rounded-none text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-2xs border ${
                    isDarkMode
                      ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80"
                  }`}
                  title="Preview Article Live"
                >
                  <Eye className="w-3.5 h-3.5 text-[#E11D74]" />
                  <span>Preview</span>
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenBlogModal(article)}
                    className={`px-3.5 py-1.5 rounded-none text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs border ${
                      isDarkMode
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80"
                    }`}
                    title="Edit Article"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => onDeleteBlog(article.id, article.title)}
                    className={`px-3.5 py-1.5 rounded-none text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs border ${
                      isDarkMode
                        ? "bg-pink-950/40 hover:bg-pink-900/60 text-pink-400 border-pink-900/60"
                        : "bg-pink-50 hover:bg-pink-100 text-[#E11D74] border-pink-200/80"
                    }`}
                    title="Delete Article"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#E11D74]" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
