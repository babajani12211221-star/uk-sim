"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Plus, Minus, Lock, ShoppingCart, MessageCircle, Check } from "lucide-react";
import Image from "next/image";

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
  onOrderClick: (pkgLabel: string, price: number) => void;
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
  primaryColor: "#E60000",
  badgeBg: "bg-red-50",
  badgeText: "text-red-600",
  badgeBorder: "border-red-200/60",
  btnGradient: "from-[#E60000] to-[#CC0000] hover:from-[#CC0000] hover:to-[#B30000]",
  btnShadow: "shadow-red-500/25",
  accentBorder: "border-red-600 ring-2 ring-red-600/30",
};

function getCarrierTheme(carrierStr: string): CarrierTheme {
  const carrier = carrierStr.toLowerCase();

  if (carrier.includes("t-mobile")) {
    return {
      primaryColor: "#E20074",
      badgeBg: "bg-pink-50",
      badgeText: "text-[#E20074]",
      badgeBorder: "border-pink-200/60",
      btnGradient: "from-[#E20074] to-[#C70067] hover:from-[#C70067] hover:to-[#AC0059]",
      btnShadow: "shadow-pink-500/25",
      accentBorder: "border-[#E20074] ring-2 ring-[#E20074]/30",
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
  const unitSalePrice = product.salePrice ?? product.price ?? 3500;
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

  // Auto-rotate thumbnails if multiple exist
  useEffect(() => {
    if (thumbnails.length <= 1) return;
    const interval = setInterval(() => {
      setActiveThumb((prev) => (prev + 1) % thumbnails.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [thumbnails.length]);

  const handleOrder = () => {
    const pkgLabel = `${productTitle} (Qty: ${quantity})`;
    onOrderClick(pkgLabel, currentSalePrice);
  };

  const handleCartClick = () => {
    if (onAddToCart) {
      onAddToCart({
        id: product.id,
        name: productTitle,
        price: unitSalePrice,
        quantity,
        image: thumbnails[0],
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

  return (
    <section id={sectionId} className="py-12 sm:py-16 md:py-20 bg-white">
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
            {/* Main Image Display */}
            <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gray-100 shadow-lg border border-gray-100 flex items-center justify-center">
              {product.badge || discountPercent > 0 ? (
                <div className="absolute top-4 left-4 z-10 flex gap-2">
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

              <div className="relative w-full h-full min-h-[260px]">
                <Image
                  src={thumbnails[activeThumb] || thumbnails[0]}
                  alt={productTitle}
                  fill
                  className="object-cover transition-all duration-300"
                  priority
                />
              </div>
            </div>

            {/* Thumbnail Navigation Row */}
            {thumbnails.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 w-full mt-4">
                {thumbnails.map((imgSrc, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveThumb(idx)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeThumb === idx
                        ? `${theme.accentBorder} scale-105 shadow-md`
                        : "border-transparent opacity-80 hover:opacity-100 hover:border-gray-200"
                    }`}
                  >
                    <Image
                      src={imgSrc}
                      alt={`${productTitle} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Details & Purchase Controls Column */}
          <motion.div
            initial={{ opacity: 0, x: layoutReverse ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`lg:col-span-6 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl shadow-gray-200/50 ${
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
                <span className="text-xs font-semibold text-gray-500">
                  {rating.toFixed(1)} ({reviewsCount.toLocaleString()} Reviews)
                </span>
              </div>
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full shadow-2xs ${
                  isStock
                    ? "bg-red-50/90 text-[#E60000] border border-red-200/80"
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
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              {product.carrier}
            </div>

            {/* Title */}
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-snug mb-3">
              {productTitle}
            </h2>

            {/* Description */}
            <p className="text-sm md:text-base text-slate-700 font-medium leading-relaxed mb-4">
              {product.description ||
                "Genuine physical SIM card pre-activated for OTP verification, PayPal, Wise, TikTok Live streaming, and international roaming without monthly contracts."}
            </p>

            {/* Features Bullet List */}
            {product.features && product.features.length > 0 && (
              <ul className="space-y-2 mb-6">
                {product.features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs md:text-sm font-semibold text-slate-700">
                    <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    {feat}
                  </li>
                ))}
              </ul>
            )}

            {/* Price Display Row */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl md:text-4xl font-black text-[#0F172A] tracking-tight" style={{ color: theme.primaryColor }}>
                Rs. {currentSalePrice.toLocaleString()}
              </span>
              {unitOriginalPrice > unitSalePrice && (
                <span className="text-sm md:text-base text-slate-400 line-through font-medium">
                  Rs. {currentOriginalPrice.toLocaleString()}
                </span>
              )}
              {discountPercent > 0 && (
                <span className={`${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} border text-xs font-extrabold px-2.5 py-1 rounded-md`}>
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Quantity Stepper & Buttons */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  Select Quantity
                </label>
                <div className="flex items-center gap-3">
                  {/* Stepper */}
                  <div className="inline-flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-extrabold text-gray-900">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={handleCartClick}
                    className="flex-1 border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 py-3 px-6 rounded-xl text-xs md:text-sm font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    ADD TO CART
                  </button>
                </div>
              </div>

              {/* Primary Action Button (Cash on Delivery) */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleOrder}
                className={`w-full bg-gradient-to-r ${theme.btnGradient} text-white py-4 rounded-2xl text-xs md:text-sm font-black uppercase tracking-wider shadow-xl ${theme.btnShadow} transition-all text-center cursor-pointer`}
              >
                BUY NOW - CASH ON DELIVERY (Rs. {currentSalePrice.toLocaleString()})
              </motion.button>

              {/* Secondary Action: Direct WhatsApp Order */}
              <a
                href={`https://wa.me/923000000000?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full border border-emerald-500/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-3 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                Quick Order via WhatsApp
              </a>
            </div>

            {/* Trust Footer */}
            <div className="mt-4 text-center border-t border-gray-100 pt-4">
              <span className="text-xs text-gray-500 font-medium inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                100% Guaranteed Genuine SIM | Pay on Delivery Across Pakistan
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
