"use client";

import { FileText, Plus, Trash2, Calendar, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface BlogViewProps {
  blogs: any[];
  onOpenBlogModal: () => void;
  onDeleteBlog: (id: string, title: string) => void;
  isDarkMode: boolean;
}

export default function BlogView({
  blogs,
  onOpenBlogModal,
  onDeleteBlog,
  isDarkMode,
}: BlogViewProps) {
  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <FileText className="w-6 h-6 text-[#E60000]" />
            Blog Articles &amp; SEO Content Manager
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Publish guide articles, TikTok Live tutorials, and ranking guides ({blogs.length} Articles).
          </p>
        </div>

        <button
          onClick={onOpenBlogModal}
          className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-6 py-3 rounded-full transition-all shadow-md shadow-red-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Article</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((article) => (
          <div
            key={article.id}
            className={`border rounded-3xl p-5 shadow-2xs space-y-4 transition-all duration-300 hover:shadow-md flex flex-col justify-between ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="space-y-3">
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                <span className="absolute top-3 left-3 z-10 bg-[#E60000] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
                  {article.category || "SIM Guide"}
                </span>
                <Image
                  src={article.coverImage || "/reviews/WhatsApp Image 2026-08-01 at 10.00.16 AM (2).jpeg"}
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

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Link
                href={`/blog/${article.slug || article.id}`}
                target="_blank"
                className="text-xs font-extrabold text-[#E60000] hover:underline flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Preview Article</span>
              </Link>

              <button
                onClick={() => onDeleteBlog(article.id, article.title)}
                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl transition-all cursor-pointer"
                title="Delete Article"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
