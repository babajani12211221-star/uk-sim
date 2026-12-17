"use client";

import { useState, useEffect, useMemo } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Chatbot from "../../components/Chatbot";
import SalesToast from "../../components/SalesToast";
import CheckoutModal from "../../components/CheckoutModal";
import { useProducts } from "../../components/ProductsProvider";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "../../../lib/blogData";
import {
  Calendar,
  Clock,
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Sparkles,
  Copy,
  MessageCircle,
  ThumbsUp,
  Home,
  FileText,
  Smartphone,
  Check,
  ListOrdered,
} from "lucide-react";

interface BlogPostDetailClientProps {
  post: BlogPost;
  relatedPosts: BlogPost[];
}

interface TocItem {
  id: string;
  text: string;
  level: number;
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

const getInitialLikes = (postId?: string) => {
  if (!postId) return 148;
  const baseLikesMap: Record<string, number> = {
    "post-4": 189,
    "post-1": 245,
    "post-2": 142,
    "post-3": 98,
  };
  if (baseLikesMap[postId]) return baseLikesMap[postId];
  const hash = postId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return 110 + (hash % 90);
};

export default function BlogPostDetailClient({
  post,
  relatedPosts,
}: BlogPostDetailClientProps) {
  const { getProductPrice } = useProducts();
  const vodafonePrice = getProductPrice("vodafone-uk-official", 3700);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState("Vodafone UK 1 SIM Card");
  const [selectedPrice, setSelectedPrice] = useState(vodafonePrice);

  const [likesCount, setLikesCount] = useState<number>(() => getInitialLikes(post?.id));
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  // Initialize and Sync Likes from localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && post?.id) {
      const savedLikes = localStorage.getItem(`blog_likes_${post.id}`);
      const savedLikedState = localStorage.getItem(`blog_liked_${post.id}`);

      if (savedLikes !== null) {
        setLikesCount(parseInt(savedLikes, 10));
      } else {
        setLikesCount(getInitialLikes(post.id));
      }

      if (savedLikedState === "true") {
        setIsLiked(true);
      }
    }
  }, [post?.id]);

  // 1. EXTRACT MAIN SECTION HEADINGS (LEVEL 2 ONLY) FOR TABLE OF CONTENTS
  const tocItems: TocItem[] = useMemo(() => {
    if (!post?.content) return [];
    const items: TocItem[] = [];
    const paragraphs = post.content.split("\n\n");
    let headingCounter = 0;

    paragraphs.forEach((paragraph) => {
      const trimmed = paragraph.trim();
      if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
        const rawText = trimmed.startsWith("## ") ? trimmed.replace("## ", "") : trimmed.replace("# ", "");
        const text = rawText.replace(/\*\*(.*?)\*\*/g, "$1").trim();
        items.push({ id: `heading-${headingCounter++}`, text, level: 2 });
      } else if (/<h2[^>]*>(.*?)<\/h2>/i.test(trimmed)) {
        const match = trimmed.match(/<h2[^>]*>(.*?)<\/h2>/i);
        if (match) {
          const text = match[1].replace(/<[^>]+>/g, "").trim();
          items.push({ id: `heading-${headingCounter++}`, text, level: 2 });
        }
      }
    });

    return items;
  }, [post?.content]);

  // 2. SCROLL-SPY OBSERVER FOR ACTIVE HEADING
  const [activeTocId, setActiveTocId] = useState<string>("");

  useEffect(() => {
    if (tocItems.length === 0) return;

    setActiveTocId(tocItems[0].id);

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;

      for (let i = tocItems.length - 1; i >= 0; i--) {
        const element = document.getElementById(tocItems[i].id);
        if (element) {
          const top = element.getBoundingClientRect().top + window.scrollY;
          if (scrollPosition >= top - 50) {
            setActiveTocId(tocItems[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [tocItems]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -110;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      setActiveTocId(id);
    }
  };

  const openCheckout = (pkg?: string, price?: number) => {
    if (pkg) setSelectedPkg(pkg);
    if (price) setSelectedPrice(price);
    setModalOpen(true);
  };

  const handleLike = () => {
    if (typeof window === "undefined" || !post?.id) return;

    if (isLiked) {
      const newCount = Math.max(0, likesCount - 1);
      setLikesCount(newCount);
      setIsLiked(false);
      localStorage.setItem(`blog_likes_${post.id}`, newCount.toString());
      localStorage.setItem(`blog_liked_${post.id}`, "false");
    } else {
      const newCount = likesCount + 1;
      setLikesCount(newCount);
      setIsLiked(true);
      localStorage.setItem(`blog_likes_${post.id}`, newCount.toString());
      localStorage.setItem(`blog_liked_${post.id}`, "true");
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const renderFormattedInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-extrabold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <>
      <header>
        <Navbar onOrderClick={() => openCheckout()} />
      </header>

      <main className="min-h-screen bg-white text-slate-900 pt-28 pb-20 font-sans">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-6 font-sans">
            <Link href="/" className="hover:text-pink-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-pink-600 transition-colors">
              Blog
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-bold truncate max-w-xs sm:max-w-md">
              {post.title}
            </span>
          </nav>

          {/* 3-Column Grid */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* LEFT SIDEBAR */}
            <aside className="lg:col-span-3 space-y-6 hidden lg:block self-start">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider px-2 font-sans">
                  Navigation
                </span>
                <nav className="space-y-1 pt-1 font-sans">
                  <Link
                    href="/"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all"
                  >
                    <Home className="w-4 h-4 text-slate-500" />
                    <span>Home</span>
                  </Link>
                  <Link
                    href="/blog"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#E11D74] bg-pink-50 border border-pink-200/60"
                  >
                    <FileText className="w-4 h-4 text-[#E11D74]" />
                    <span>All Articles</span>
                  </Link>
                  <button
                    onClick={() => openCheckout("Vodafone UK 1 SIM Card", vodafonePrice)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all text-left cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4 text-slate-500" />
                    <span>Buy UK SIM</span>
                  </button>
                </nav>
              </div>

              {/* DYNAMIC STICKY TABLE OF CONTENTS SIDEBAR CARD */}
              {tocItems.length > 0 && (
                <div className="sticky top-28 z-30 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-3 font-sans transition-all">
                  <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                    <ListOrdered className="w-4 h-4 text-[#E11D74]" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                      IN THIS ARTICLE
                    </span>
                  </div>
                  <nav className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
                    {tocItems.map((item) => {
                      const isActive = activeTocId === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => scrollToHeading(item.id)}
                          className={`w-full text-left text-xs transition-all rounded-xl py-2 px-3 flex items-start gap-2 cursor-pointer ${
                            isActive
                              ? "bg-pink-50/90 text-[#E11D74] font-black border-l-4 border-[#E11D74] shadow-2xs"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium border-l-4 border-transparent"
                          }`}
                        >
                          <span className="leading-snug">{item.text}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              )}

              {/* Express Delivery Box */}
              <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200/80 text-slate-900 space-y-2 shadow-2xs font-sans">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#E11D74]">
                  EXPRESS COD SHIPPING
                </span>
                <h4 className="text-xs font-black text-slate-900 leading-snug">
                  Vodafone UK &amp; T-Mobile USA SIMs
                </h4>
                <button
                  onClick={() => openCheckout("Vodafone UK 1 SIM Card", vodafonePrice)}
                  className="w-full bg-[#E11D74] hover:bg-[#C01561] text-white text-[11px] font-black py-2 rounded-xl transition-all cursor-pointer shadow-2xs mt-2 uppercase tracking-wider"
                >
                  Order SIM Now
                </button>
              </div>
            </aside>

            {/* MIDDLE MAIN READING ARTICLE COLUMN (6 COLS) */}
            <div className="lg:col-span-6 bg-white space-y-6 font-sans">
              
              {/* Article Header */}
              <div className="space-y-4">
                <h1 className="text-2xl sm:text-4xl md:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.18]">
                  {post.title}
                </h1>

                {/* Author Avatar & Meta Line */}
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-9 h-9 rounded-full bg-[#E11D74] text-white font-black text-xs flex items-center justify-center shadow-2xs">
                    {(post.author || "Vodafone SIM Desk").charAt(0)}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <span className="text-slate-900 font-bold">{post.author || "Vodafone SIM Desk"}</span>
                    <span>•</span>
                    <span className="bg-pink-50 text-[#E11D74] border border-pink-200/60 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase">
                      {post.category}
                    </span>
                    <span>•</span>
                    <span>{post.date || "August 2026"}</span>
                  </div>
                </div>
              </div>

              {/* Main Featured Cover Image */}
              <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
                <Image
                  src={getValidImageUrl(post.coverImage)}
                  alt={post.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              {/* MOBILE TABLE OF CONTENTS WIDGET */}
              {tocItems.length > 0 && (
                <div className="lg:hidden p-4 rounded-3xl bg-slate-50/80 border border-slate-200/80 space-y-2.5 font-sans">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
                    <ListOrdered className="w-4 h-4 text-[#E11D74]" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                      IN THIS ARTICLE
                    </span>
                  </div>
                  <nav className="space-y-1">
                    {tocItems.map((item) => {
                      const isActive = activeTocId === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => scrollToHeading(item.id)}
                          className={`w-full text-left text-xs transition-all rounded-xl py-1.5 px-3 flex items-start gap-2 cursor-pointer ${
                            isActive
                              ? "bg-pink-50/90 text-[#E11D74] font-black border-l-4 border-[#E11D74]"
                              : "text-slate-700 hover:bg-slate-100/60 font-medium"
                          }`}
                        >
                          <span className="leading-snug">{item.text}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              )}

              {/* Structured Editorial Body Content */}
              <article className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-sm sm:text-base space-y-6 pt-2 font-sans">
                {(() => {
                  let hCounter = 0;
                  return post.content.split("\n\n").map((paragraph, pIdx) => {
                    const trimmed = paragraph.trim();

                    if (trimmed === "---") {
                      return <hr key={pIdx} className="my-6 border-slate-200" />;
                    }

                    if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
                      const hId = `heading-${hCounter++}`;
                      const titleText = trimmed.startsWith("## ") ? trimmed.replace("## ", "") : trimmed.replace("# ", "");
                      return (
                        <h2
                          key={pIdx}
                          id={hId}
                          className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight pt-6 pb-2.5 border-b border-slate-100 font-sans scroll-mt-28 flex items-center gap-3"
                        >
                          <span className="w-1.5 h-6 sm:h-7 bg-[#E11D74] rounded-full shrink-0 shadow-2xs" />
                          <span>{renderFormattedInline(titleText)}</span>
                        </h2>
                      );
                    }

                    if (trimmed.startsWith("### ") || trimmed.includes("Step ")) {
                      const cleaned = trimmed.replace(/^###\s*/, "");
                      const parts = cleaned.split(/\s*-\s+/);
                      const stepTitle = parts[0].trim();
                      const bullets = parts.slice(1).map((b) => b.trim()).filter(Boolean);

                      return (
                        <div key={pIdx} className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 my-5 space-y-3 font-sans shadow-2xs">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-[#E11D74] text-white text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                              ✓
                            </span>
                            <span>{renderFormattedInline(stepTitle)}</span>
                          </h3>
                          {bullets.length > 0 && (
                            <ul className="space-y-2 pl-2 text-xs sm:text-sm font-semibold text-slate-700">
                              {bullets.map((bItem, bIdx) => (
                                <li key={bIdx} className="flex items-start gap-2.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#E11D74] mt-2 shrink-0" />
                                  <span className="leading-relaxed">{renderFormattedInline(bItem)}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    }

                    if (trimmed.startsWith("- ")) {
                      const listItems = trimmed.split("\n");
                      return (
                        <ul key={pIdx} className="space-y-2.5 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200/80 font-sans">
                          {listItems.map((item, iIdx) => (
                            <li key={iIdx} className="text-xs sm:text-sm font-semibold text-slate-700 flex items-start gap-2.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#E11D74] mt-2 shrink-0" />
                              <span>{renderFormattedInline(item.replace("- ", ""))}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }

                    if (/^\d+\.\s/.test(trimmed)) {
                      const listItems = trimmed.split("\n");
                      return (
                        <ol key={pIdx} className="space-y-3 my-4 font-sans">
                          {listItems.map((item, iIdx) => {
                            const match = item.match(/^(\d+)\.\s*(.*)/);
                            const num = match ? match[1] : `${iIdx + 1}`;
                            const body = match ? match[2] : item;
                            return (
                              <li key={iIdx} className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-800">
                                <span className="w-6 h-6 rounded-full bg-[#E11D74] text-white text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                                  {num}
                                </span>
                                <span className="pt-0.5 leading-relaxed">{renderFormattedInline(body)}</span>
                              </li>
                            );
                          })}
                        </ol>
                      );
                    }

                    return (
                      <p key={pIdx} className="text-slate-700 leading-relaxed font-normal">
                        {renderFormattedInline(trimmed)}
                      </p>
                    );
                  });
                })()}
              </article>

              {/* Engagement Bar (Like & Share) */}
              <div className="flex items-center justify-between py-4 border-t border-b border-slate-200 my-8">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isLiked
                      ? "bg-pink-50 text-[#E11D74] border border-pink-200"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${isLiked ? "fill-[#E11D74]" : ""}`} />
                  <span>{likesCount} Helpful</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? "Link Copied!" : "Share Article"}</span>
                </button>
              </div>

              {/* Author Bio Box */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E11D74] text-white font-black text-base flex items-center justify-center shrink-0 shadow-md">
                  {(post.author || "V").charAt(0)}
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-900">{post.author || "Vodafone SIM Desk"}</h4>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Telecom &amp; Verification Specialist at uk-sims.pk. Guiding Pakistani freelancers, TikTok Live creators, and e-commerce sellers since 2026.
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT SIDEBAR (3 COLS) */}
            <aside className="lg:col-span-3 space-y-6">
              
              {/* Order Package Sticky Card */}
              <div className="bg-white text-slate-900 p-6 rounded-3xl space-y-4 shadow-xl border border-slate-200/80 lg:sticky lg:top-28">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#E11D74] bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-200/80">
                    Official Physical SIM
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 leading-tight">
                    Vodafone UK Pay-As-You-Go SIM
                  </h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#E11D74]">Rs. 3,700</span>
                    <span className="text-xs text-slate-400 line-through">Rs. 5,000</span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs font-semibold text-slate-700 border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Instant Free SMS OTP Reception</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>TikTok Live &amp; UK Banking Ready</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Cash on Delivery Nationwide</span>
                  </li>
                </ul>

                <button
                  onClick={() => openCheckout("Vodafone UK 1 SIM Card", vodafonePrice)}
                  className="w-full bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-black py-3.5 rounded-full transition-all shadow-lg shadow-pink-600/20 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Order SIM Card Now</span>
                </button>
              </div>

              {/* Related Articles List */}
              {relatedPosts.length > 0 && (
                <div className="bg-slate-50/70 p-5 rounded-3xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2">
                    Related Articles
                  </h3>

                  <div className="space-y-3">
                    {relatedPosts.map((rPost) => (
                      <Link
                        key={rPost.id}
                        href={`/blog/${rPost.slug}`}
                        className="flex items-start gap-3 group"
                      >
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <Image src={getValidImageUrl(rPost.coverImage)} alt={rPost.title} fill className="object-cover group-hover:scale-105 transition-transform" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-[#E11D74] transition-colors line-clamp-2 leading-snug">
                            {rPost.title}
                          </h4>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {rPost.category}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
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
