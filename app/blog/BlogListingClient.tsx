"use client";

import { useState, useMemo } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Chatbot from "../components/Chatbot";
import SalesToast from "../components/SalesToast";
import CheckoutModal from "../components/CheckoutModal";
import { useProducts } from "../components/ProductsProvider";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "../../lib/blogData";
import {
  Search,
  Calendar,
  Clock,
  User,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";

interface BlogListingClientProps {
  initialPosts: BlogPost[];
}

const getValidImageUrl = (src?: string) => {
  if (!src || typeof src !== "string" || src.trim() === "") {
    return "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80";
  }
  const trimmed = src.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
};

export default function BlogListingClient({ initialPosts }: BlogListingClientProps) {
  const { getProductPrice } = useProducts();
  const vodafonePrice = getProductPrice("vodafone-uk-official", 3700);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState("Vodafone UK 1 SIM Card");
  const [selectedPrice, setSelectedPrice] = useState(vodafonePrice);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);

  const categories = ["All", "TikTok Live", "UK Banking", "US Verification", "SIM Guide"];

  const openCheckout = (pkg?: string, price?: number) => {
    if (pkg) setSelectedPkg(pkg);
    if (price) setSelectedPrice(price);
    setModalOpen(true);
  };

  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      const matchesSearch =
        searchQuery === "" ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (post.keywords && post.keywords.some((k: string) => k.toLowerCase().includes(searchQuery.toLowerCase())));

      const matchesCategory =
        activeCategory === "All" || post.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [initialPosts, searchQuery, activeCategory]);

  return (
    <>
      <header>
        <Navbar onOrderClick={() => openCheckout()} />
      </header>

      <main className="min-h-screen bg-white text-slate-900 pt-28 pb-20 font-sans">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Title Section */}
          <div className="text-center space-y-3 mb-10">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#E11D74] bg-pink-50 px-3.5 py-1 rounded-full border border-pink-200/80 inline-block">
              Vodafone &amp; International SIM Guides
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Latest Ranking Guides &amp; Verification Tutorials
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 max-w-2xl mx-auto">
              Learn how to enable TikTok Live streaming, receive Wise/Revolut bank OTPs, and verify US PayPal accounts using physical SIM cards in Pakistan.
            </p>
          </div>

          {/* Simple Clean Control Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between py-6 border-b border-slate-200 gap-4 mb-10">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
              {categories.map((cat) => {
                const count = cat === "All" ? initialPosts.length : initialPosts.filter((b) => b.category === cat).length;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-[#E11D74] text-white shadow-md shadow-pink-600/20"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Clean Search Input */}
            <div className="flex-1 max-w-md w-full sm:w-auto">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-4" />
                <input
                  type="text"
                  placeholder="Search SIM guides, OTP tutorials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#E11D74] transition-all font-sans"
                />
              </div>
            </div>
          </div>

          {/* Grid of Pre-Rendered Articles */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-3xl border border-slate-200/80">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 mb-1">No articles found</h3>
              <p className="text-xs text-slate-500 mb-4">
                No guides matched "{searchQuery}". Try clearing your search query.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-full cursor-pointer hover:bg-black transition-all"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full bg-[#F6F7F9] overflow-hidden border-b border-slate-100">
                      <Image
                        src={getValidImageUrl(post.coverImage)}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 right-3 bg-[#E11D74] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {post.date || "August 2026"}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {post.readTime || "5 min read"}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#E11D74] transition-colors">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>

                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-normal">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" /> {post.author || "Vodafone SIM Desk"}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs font-black text-[#E11D74] hover:underline flex items-center gap-1 transition-all"
                    >
                      Read Article <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
      <Chatbot onOrderClick={() => openCheckout()} />
      <SalesToast />

      <CheckoutModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedPackage={selectedPkg}
        selectedPrice={selectedPrice}
      />
    </>
  );
}
