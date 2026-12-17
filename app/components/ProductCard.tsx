"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Star, Plus, Minus, Lock, ShoppingCart, Check, Play, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";

function isVideo(src?: string): boolean {
  if (!src) return false;
  const clean = src.split("?")[0].toLowerCase();
  return clean.endsWith(".mp4") || clean.endsWith(".webm") || clean.endsWith(".ogg");
}

// ============================================================================
// TypeScript Interface for Product
// ============================================================================

export interface Product {
  id: string;
  title: string;
  name?: string;
  slug?: string;
  carrier: string; // "Vodafone UK", "T-Mobile USA", "Giffgaff UK", "EE UK", "Lebara UK", etc.
  originalPrice: number;
  salePrice: number;
  price?: number;
  rating?: number;
  reviewsCount?: number;
  image?: string;
  images?: string[];
  description?: string;
  features?: string[];
  badge?: string;
  isStock?: boolean;
  inStock?: boolean;
  stockText?: string;
}

export interface ProductCardProps {
  product: Product;
  onOrderClick: (pkgLabel: string, price: number, image?: string, id?: string, carrier?: string) => void;
  onAddToCart?: (item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    carrier: string;
  }) => void;
  layoutReverse?: boolean;
}

// ============================================================================
// Carrier Theme Configurations
// ============================================================================

interface CarrierTheme {
  primaryColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  btnGradient: string;
  btnShadow: string;
  accentBorder: string;
}

const defaultTheme: CarrierTheme = {
  primaryColor: "#E11D74",
  badgeBg: "bg-pink-50",
  badgeText: "text-pink-600",
  badgeBorder: "border-pink-200/60",
  btnGradient: "from-[#E11D74] to-[#C01561] hover:from-[#C01561] hover:to-[#9D174D]",
  btnShadow: "shadow-pink-500/25",
  accentBorder: "border-pink-600 ring-2 ring-pink-600/30",
};

function getCarrierTheme(carrierStr: string): CarrierTheme {
  const carrier = carrierStr.toLowerCase();

  if (carrier.includes("t-mobile")) {
    return {
      primaryColor: "#581c87",
      badgeBg: "bg-purple-50",
      badgeText: "text-purple-900",
      badgeBorder: "border-purple-200/60",
      btnGradient: "from-purple-900 to-purple-950 hover:from-purple-950 hover:to-purple-900",
      btnShadow: "shadow-purple-900/30",
      accentBorder: "border-purple-900 ring-2 ring-purple-900/30",
    };
  }

  if (carrier.includes("giffgaff")) {
    return {
      primaryColor: "#F2B705",
      badgeBg: "bg-amber-50",
      badgeText: "text-amber-700",
      badgeBorder: "border-amber-200/60",
      btnGradient: "from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700",
      btnShadow: "shadow-amber-500/25",
      accentBorder: "border-amber-500 ring-2 ring-amber-500/30",
    };
  }

  if (carrier.includes("ee")) {
    return {
      primaryColor: "#008080",
      badgeBg: "bg-teal-50",
      badgeText: "text-teal-700",
      badgeBorder: "border-teal-200/60",
      btnGradient: "from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800",
      btnShadow: "shadow-teal-500/25",
      accentBorder: "border-teal-600 ring-2 ring-teal-600/30",
    };
  }

  if (carrier.includes("lebara")) {
    return {
      primaryColor: "#00A3E0",
      badgeBg: "bg-sky-50",
      badgeText: "text-sky-600",
      badgeBorder: "border-sky-200/60",
      btnGradient: "from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700",
      btnShadow: "shadow-sky-500/25",
      accentBorder: "border-sky-500 ring-2 ring-sky-500/30",
    };
  }

  return defaultTheme;
}

// ============================================================================
// Unified Dynamic ProductCard Component
// ============================================================================

export default function ProductCard({
  product,
  onOrderClick,
  onAddToCart,
  layoutReverse = false,
}: ProductCardProps) {
  const [activeThumb, setActiveThumb] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const productTitle = product.title || product.name || "Official SIM Card";
  const unitSalePrice = product.salePrice ?? product.price ?? 3700;
  const unitOriginalPrice = product.originalPrice || unitSalePrice * 1.5;
  const rating = product.rating || 5.0;
  const reviewsCount = product.reviewsCount || 100;
  const isStock = product.isStock !== false && product.inStock !== false;

  // Calculate discount percentage
  const discountPercent =
    unitOriginalPrice > unitSalePrice
      ? Math.round(((unitOriginalPrice - unitSalePrice) / unitOriginalPrice) * 100)
      : 0;

  const currentSalePrice = unitSalePrice * quantity;
  const currentOriginalPrice = unitOriginalPrice * quantity;

  const theme = getCarrierTheme(product.carrier);

  // Gallery thumbnails
  const thumbnails: string[] =
    product.images && product.images.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : ["/product pictures/Vodafone_img1_202304.jpg"];

  // Auto-rotate thumbnails if multiple exist (skip auto-rotate when viewing video)
  useEffect(() => {
    if (thumbnails.length <= 1) return;
    const interval = setInterval(() => {
      setActiveThumb((prev) => {
        if (isVideo(thumbnails[prev])) return prev;
        return (prev + 1) % thumbnails.length;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, [thumbnails]);

  const defaultCartImage = thumbnails.find((t) => !isVideo(t)) || thumbnails[0];

  const handleOrder = () => {
    const pkgLabel = `${productTitle} (Qty: ${quantity})`;
    onOrderClick(pkgLabel, currentSalePrice, defaultCartImage, product.id, product.carrier);
  };

  const handleCartClick = () => {
    if (onAddToCart) {
      onAddToCart({
        id: product.id,
        name: productTitle,
        price: unitSalePrice,
        quantity,
        image: defaultCartImage,
        carrier: product.carrier,
      });
    } else {
      handleOrder();
    }
  };

  const sectionId = product.carrier.toLowerCase().replace(/[^a-z0-9]/g, "-");

  const whatsappMessage = encodeURIComponent(
    `Hi, I want to order ${productTitle} (Qty: ${quantity}) for Rs. ${currentSalePrice.toLocaleString()}. Please assist me.`
  );

  const currentMedia = thumbnails[activeThumb] || thumbnails[0];
  const activeIsVideo = isVideo(currentMedia);

  const videoRef = useRef<HTMLVideoElement>(null);
  const cardSectionRef = useRef<HTMLElement>(null);
  const [isCardMuted, setIsCardMuted] = useState(false);

  // IntersectionObserver: when user scrolls to this card section, play WITH SOUND!
  // When scrolled away, MUTE sound immediately so it stops!
  useEffect(() => {
    const sectionEl = cardSectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.3;

        const video = videoRef.current;
        if (!video) return;

        if (isVisible) {
          video.volume = 1;
          video.muted = false;
          setIsCardMuted(false);
          video.play().catch(() => {
            // Fallback if browser requires interaction first
            video.muted = true;
            setIsCardMuted(true);
            video.play().catch(() => {});
          });
        } else {
          // Scrolled out of view: mute sound immediately
          video.muted = true;
          setIsCardMuted(true);
        }
      },
      { threshold: [0, 0.2, 0.35, 0.6, 1.0] }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [activeThumb, currentMedia]);

  const toggleCardSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsCardMuted(nextMuted);
    if (!nextMuted) {
      video.play().catch(() => {});
    }
  };

  return (
    <section ref={cardSectionRef} id={sectionId} className="py-12 sm:py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Product Image Showcase Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`lg:col-span-6 flex flex-col items-center ${
              layoutReverse ? "order-1 lg:order-2" : "order-1"
            }`}
          >
            {/* Main Media Display (Image or Video) */}
            <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-white shadow-lg border border-gray-100 flex items-center justify-center p-2 sm:p-3">
              {product.badge || discountPercent > 0 ? (
                <div className="absolute top-4 left-4 z-10 flex gap-2 pointer-events-none">
                  {product.badge && (
                    <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {product.badge}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className={`${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} border text-xs font-black px-3 py-1 rounded-full shadow-xs`}>
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>
              ) : null}

              <div className="relative w-full h-full flex items-center justify-center">
                {activeIsVideo ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <video
                      ref={videoRef}
                      key={currentMedia}
                      src={currentMedia}
                      autoPlay
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain rounded-2xl bg-black/5"
                    />
                    {/* Sound Control Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardSound();
                      }}
                      className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-black/70 hover:bg-black/90 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 shadow-md cursor-pointer transition-all"
                      aria-label={isCardMuted ? "Unmute video" : "Mute video"}
                    >
                      {isCardMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-pink-400" />
                          <span>Muted</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-green-400 animate-pulse" />
                          <span>Sound On</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <Image
                    src={currentMedia}
                    alt={productTitle}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="lazy"
                    className="object-contain transition-all duration-300"
                  />
                )}
              </div>
            </div>

            {/* Thumbnail Navigation Row */}
            {thumbnails.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 w-full mt-4">
                {thumbnails.map((mediaSrc, idx) => {
                  const isVid = isVideo(mediaSrc);
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveThumb(idx)}
                      aria-label={`${productTitle} media ${idx + 1}`}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeThumb === idx
                          ? `${theme.accentBorder} scale-105 shadow-md`
                          : "border-transparent opacity-80 hover:opacity-100 hover:border-gray-200"
                      }`}
                    >
                      {isVid ? (
                        <div className="relative w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden">
                          {defaultCartImage ? (
                            <Image
                              src={defaultCartImage}
                              alt={`${productTitle} video preview ${idx + 1}`}
                              fill
                              sizes="80px"
                              className="object-cover opacity-60 pointer-events-none"
                            />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950" />
                          )}
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <div className="w-7 h-7 rounded-full bg-[#E11D74] text-white flex items-center justify-center shadow-md">
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            </div>
                          </div>
                          <span className="absolute bottom-1 right-1 text-[8px] font-black uppercase tracking-wider bg-black/85 text-white px-1 py-0.5 rounded-xs pointer-events-none">
                            Video
                          </span>
                        </div>
                      ) : (
                        <Image
                          src={mediaSrc}
                          alt={`${productTitle} thumbnail ${idx + 1}`}
                          fill
                          className="object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Product Details & Purchase Controls Column */}
          <motion.div
            initial={{ opacity: 0, x: layoutReverse ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`lg:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-gray-100 shadow-xl shadow-gray-200/50 ${
              layoutReverse ? "order-2 lg:order-1" : "order-2"
            }`}
          >
            {/* Rating & Stock Status */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-gray-500">
                  {rating.toFixed(1)} ({reviewsCount.toLocaleString()} Reviews)
                </span>
              </div>
              <span
                className={`text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full shadow-2xs ${
                  isStock
                    ? "bg-pink-50/90 text-[#E11D74] border border-pink-200/80"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {isStock
                  ? product.stockText ||
                    (product.carrier?.toLowerCase().includes("vodafone") || product.id?.toLowerCase().includes("vodafone")
                      ? "Limited Stock (Only 5 Left)"
                      : "Limited Stock (Only 3 Left)")
                  : "Out of Stock"}
              </span>
            </div>

            {/* Carrier Label */}
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              {product.carrier}
            </div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-snug mb-3">
              {productTitle}
            </h2>

            {/* Description */}
            <p className="text-xs sm:text-sm md:text-base text-slate-700 font-medium leading-relaxed mb-4 whitespace-pre-line">
              {product.description ||
                "Genuine physical SIM card pre-activated for OTP verification, PayPal, Wise, TikTok Live streaming, and international roaming without monthly contracts."}
            </p>

            {/* Features Bullet List */}
            <ul className="space-y-2 mb-5 sm:mb-6">
              {(product.features && product.features.length > 0
                ? product.features
                : [
                    "Pre-activated physical SIM card — ready for immediate use.",
                    "100% Free Incoming Verification SMS (Bank OTP, Wise, PayPal, TikTok).",
                    "No monthly contracts or hidden subscription fees.",
                  ]
              ).map((feat, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs md:text-sm font-semibold text-slate-700">
                  <span className="w-4 h-4 rounded-full bg-[#E11D74] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* Price Display Row */}
            <div className="flex items-center gap-2.5 sm:gap-3 mb-5 sm:mb-6">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0F172A] tracking-tight" style={{ color: theme.primaryColor }}>
                Rs. {currentSalePrice.toLocaleString()}
              </span>
              {unitOriginalPrice > unitSalePrice && (
                <span className="text-xs sm:text-sm md:text-base text-slate-400 line-through font-medium">
                  Rs. {currentOriginalPrice.toLocaleString()}
                </span>
              )}
              {discountPercent > 0 && (
                <span className={`${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} border text-[10px] sm:text-xs font-extrabold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md`}>
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Quantity Stepper & Buttons */}
            <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 sm:mb-2">
                  Select Quantity
                </label>
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* Stepper */}
                  <div className="inline-flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white shrink-0">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-9 sm:w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <span className="w-9 sm:w-12 text-center text-xs sm:text-sm font-extrabold text-gray-900">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-9 sm:w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={handleCartClick}
                    className="flex-1 border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 py-2.5 sm:py-3 px-3 sm:px-6 rounded-xl text-xs md:text-sm font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>ADD TO CART</span>
                  </button>
                </div>
              </div>

              {/* Primary Action Button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOrder}
                className={`w-full bg-gradient-to-r ${theme.btnGradient} text-white py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg ${theme.btnShadow} transition-all text-center cursor-pointer`}
              >
                BUY NOW - ORDER SIM ONLINE
              </motion.button>
            </div>

            {/* Trust Footer */}
            <div className="mt-4 text-center border-t border-gray-100 pt-3 sm:pt-4">
              <span className="text-[11px] sm:text-xs text-gray-500 font-medium inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>100% Guaranteed Genuine SIM | Express Delivery Across Pakistan</span>
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
