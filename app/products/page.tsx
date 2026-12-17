"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import CheckoutModal from "../components/CheckoutModal";
import { useCart } from "../components/CartProvider";
import Footer from "../components/Footer";
import Chatbot from "../components/Chatbot";
import SalesToast from "../components/SalesToast";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Heart,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  X,
  Search,
  ShoppingCart,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  features?: string[];
  isBestSeller?: boolean;
}

const fallbackProductsList: ProductItem[] = [
  {
    id: "vodafone-uk-official",
    name: "Official Vodafone UK Pay-As-You-Go SIM Card",
    category: "Vodafone UK",
    price: 4000,
    originalPrice: 5970,
    rating: 5.0,
    reviewsCount: 8500,
    image: "https://res.cloudinary.com/taapos1s/image/upload/v1796805505/uk_sim_website/1001615779-1796805505051.jpg",
    description:
      "Factory sealed physical Vodafone UK SIM. Zero monthly contract. Guaranteed UK OTPs, Wise, Monzo, and PayPal UK accounts.",
    isBestSeller: true,
  },
  {
    id: "giffgaff-uk-sim",
    name: "Giffgaff UK SIM Card in Pakistan",
    category: "Giffgaff UK",
    price: 1700,
    originalPrice: 3400,
    rating: 4.8,
    reviewsCount: 95,
    image: "https://res.cloudinary.com/taapos1s/image/upload/v1796805712/uk_sim_website/1001615711-1796805712380.jpg",
    description:
      "Official Giffgaff UK SIM Card delivered across Pakistan. Ideal for TikTok Live, UK banking OTPs, and PayPal verification.",
    isBestSeller: true,
  },
  {
    id: "vodafone-uk-tiktok",
    name: "TikTok Live & TikTok Monetization For Earnings Purpose",
    category: "Lebara, lyca, 3 network, EE, O2",
    price: 2000,
    originalPrice: 2985,
    rating: 4.9,
    reviewsCount: 7000,
    image: "https://res.cloudinary.com/taapos1s/image/upload/v1796805647/uk_sim_website/1001615705-1796805646951.jpg",
    description:
      "Designed exclusively for LIVE streaming (TikTok LIVE, YouTube LIVE, BIGO LIVE) and TikTok Monetization. Note: This SIM card does not receive OTP or SMS verification codes.",
    isBestSeller: true,
  },
];

function ProductsContent() {
  const [products, setProducts] = useState<ProductItem[]>(fallbackProductsList);

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          setProducts(data.products);
        }
      })
      .catch((err) => console.error("Failed to fetch products:", err));
  }, []);

  const searchParams = useSearchParams();
  const searchFromUrl = searchParams.get("search") || "";

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState("");
  const [selectedPrice, setSelectedPrice] = useState(0);

  // Active applied filters
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [sortBy, setSortBy] = useState<string>("best-selling");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [bestSellersOnly, setBestSellersOnly] = useState<boolean>(false);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [priceMin, setPriceMin] = useState<number>(0);
  const [priceMax, setPriceMax] = useState<number>(20000);

  // Filter Drawer state + draft values (applied when user clicks APPLY)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>("category");
  const [draftCategory, setDraftCategory] = useState<string>("all");
  const [draftBestSellers, setDraftBestSellers] = useState<boolean>(false);
  const [draftRating, setDraftRating] = useState<number>(0);
  const [draftPriceMin, setDraftPriceMin] = useState<number>(0);
  const [draftPriceMax, setDraftPriceMax] = useState<number>(20000);
  const [draftSortBy, setDraftSortBy] = useState<string>("best-selling");

  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const { addToCart, toggleWishlist, wishlistItems } = useCart();

  // Dynamic categories from loaded products
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const cat = (p.category || "Other").trim();
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [products]);

  const openFilterDrawer = () => {
    setDraftCategory(selectedCategory);
    setDraftBestSellers(bestSellersOnly);
    setDraftRating(selectedRating);
    setDraftPriceMin(priceMin);
    setDraftPriceMax(priceMax);
    setDraftSortBy(sortBy);
    setFilterDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    setSelectedCategory(draftCategory);
    setBestSellersOnly(draftBestSellers);
    setSelectedRating(draftRating);
    setPriceMin(draftPriceMin);
    setPriceMax(draftPriceMax);
    setSortBy(draftSortBy);
    setFilterDrawerOpen(false);
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setBestSellersOnly(false);
    setSelectedRating(0);
    setPriceMin(0);
    setPriceMax(20000);
    setSortBy("best-selling");

    setDraftCategory("all");
    setDraftBestSellers(false);
    setDraftRating(0);
    setDraftPriceMin(0);
    setDraftPriceMax(20000);
    setDraftSortBy("best-selling");
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    searchQuery.trim() !== "" ||
    bestSellersOnly ||
    selectedRating > 0 ||
    priceMin > 0 ||
    priceMax < 20000;

  const router = useRouter();
  const openCheckout = (pkg?: string, price?: number, image?: string, carrier?: string, id?: string) => {
    if (pkg && price) {
      const imgQuery = image ? `&image=${encodeURIComponent(image)}` : "";
      const carrierQuery = carrier ? `&carrier=${encodeURIComponent(carrier)}` : "";
      const idQuery = id ? `&id=${encodeURIComponent(id)}` : "";
      router.push(`/checkout?pkg=${encodeURIComponent(pkg)}&price=${price}${imgQuery}${carrierQuery}${idQuery}`);
    } else {
      router.push(`/checkout`);
    }
  };

  const handleAddToCart = (product: ProductItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image,
      carrier: product.category,
    });
  };

  const handleToggleWishlist = (product: ProductItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      carrier: product.category,
    });
  };

  const processedProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (bestSellersOnly) {
      result = result.filter((p) => p.isBestSeller);
    }

    if (selectedRating > 0) {
      result = result.filter((p) => p.rating >= selectedRating);
    }

    if (priceMin > 0) {
      result = result.filter((p) => p.price >= priceMin);
    }

    if (priceMax < 20000) {
      result = result.filter((p) => p.price <= priceMax);
    }

    if (sortBy === "best-selling") {
      result.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
    } else if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "top-rated") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, searchQuery, selectedCategory, bestSellersOnly, selectedRating, priceMin, priceMax, sortBy]);

  return (
    <>
      <main className="min-h-screen bg-[#FAF8F9] text-slate-900 pt-28 sm:pt-32 pb-20 font-sans">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

          {/* Page Title & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 sm:mb-7">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Products
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Pre-activated UK &amp; International SIM cards with Cash on Delivery nationwide
              </p>
            </div>

            {/* Clean Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SIM or network..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#E11D74] shadow-2xs transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Filter & Sort Toolbar (Matches Reference Screenshot) */}
          <div className="flex items-center justify-between gap-3 py-3 border-y border-slate-200/80 mb-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openFilterDrawer}
                className="inline-flex items-center gap-2 bg-white hover:bg-pink-50/50 border border-slate-300 hover:border-[#E11D74] text-slate-800 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#E11D74]" />
                <span>Filter and sort</span>
              </button>

              {/* Desktop inline quick sort */}
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
                <span>Sort:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-white border border-slate-200 text-slate-800 font-semibold text-xs pl-3 pr-7 py-2 rounded-xl focus:outline-none focus:border-[#E11D74] cursor-pointer"
                  >
                    <option value="best-selling">Best selling</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="top-rated">Top Rated</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <span className="text-xs sm:text-sm font-medium text-slate-600 whitespace-nowrap">
              <strong className="text-slate-900 font-bold">{processedProducts.length}</strong> of{" "}
              <strong className="text-slate-900 font-bold">{products.length}</strong> products
            </span>
          </div>

          {/* Active Filter Chips Row */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {(priceMin > 0 || priceMax < 20000) && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full">
                  PKR {priceMin.toLocaleString()} - PKR {priceMax.toLocaleString()}
                  <button
                    type="button"
                    onClick={() => {
                      setPriceMin(0);
                      setPriceMax(20000);
                    }}
                    className="hover:text-[#E11D74] cursor-pointer"
                    aria-label="Remove price filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {selectedCategory !== "all" && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full">
                  TYPE: {selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className="hover:text-[#E11D74] cursor-pointer"
                    aria-label="Remove category filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {bestSellersOnly && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full">
                  BEST SELLERS
                  <button
                    type="button"
                    onClick={() => setBestSellersOnly(false)}
                    className="hover:text-[#E11D74] cursor-pointer"
                    aria-label="Remove best sellers filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {selectedRating > 0 && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full">
                  {selectedRating}★ &amp; Above
                  <button
                    type="button"
                    onClick={() => setSelectedRating(0)}
                    className="hover:text-[#E11D74] cursor-pointer"
                    aria-label="Remove rating filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {searchQuery.trim() !== "" && (
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full">
                  Search: &ldquo;{searchQuery}&rdquo;
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="hover:text-[#E11D74] cursor-pointer"
                    aria-label="Remove search filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#E11D74] hover:underline ml-1 cursor-pointer"
              >
                Remove all
              </button>
            </div>
          )}

          {/* 2-Column Mobile / 3-Column Tablet / 4-Column Desktop Product Grid */}
          {processedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-slate-200 shadow-2xs mt-4">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 mb-1">No SIM products found</h3>
              <p className="text-xs text-slate-500 mb-4">
                No items matched your selected filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-bold px-6 py-2.5 rounded-full cursor-pointer transition-all"
              >
                Remove all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-4">
              {processedProducts.map((product) => {
                const isWishlisted = wishlistItems.some((item) => item.id === product.id);
                const discountPercent =
                  product.originalPrice > product.price
                    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                    : 0;

                return (
                  <div
                    key={product.id}
                    className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-2xs hover:shadow-md hover:border-pink-200 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Card Image Container */}
                      <Link
                        href={`/products/${product.id}`}
                        className="block relative aspect-square w-full rounded-xl sm:rounded-2xl bg-slate-50 overflow-hidden mb-2.5 sm:mb-3 border border-slate-100"
                      >
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        {discountPercent > 0 && (
                          <div className="absolute top-2 left-2 z-10">
                            <span className="bg-[#E11D74] text-white text-[9px] sm:text-[10px] font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full uppercase tracking-wider shadow-sm">
                              {discountPercent}% OFF
                            </span>
                          </div>
                        )}

                        {/* Top-Right Quick Actions */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10">
                          <button
                            type="button"
                            onClick={(e) => handleToggleWishlist(product, e)}
                            title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-md shadow-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:border-[#E11D74] hover:text-[#E11D74] transition-all cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                                isWishlisted ? "text-[#E11D74] fill-[#E11D74]" : "text-slate-700"
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setQuickViewProduct(product);
                            }}
                            title="Quick View"
                            className="hidden sm:flex w-8 h-8 rounded-full bg-white/90 backdrop-blur-md shadow-sm border border-slate-200 items-center justify-center text-slate-700 hover:border-[#E11D74] hover:text-[#E11D74] transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </Link>

                      {/* Category & Rating */}
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 truncate">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-0.5 text-[10px] sm:text-[11px] font-extrabold text-slate-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 shrink-0">
                          <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400 text-amber-400" />
                          <span>{product.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      {/* Product Title */}
                      <Link href={`/products/${product.id}`}>
                        <h2 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-[#E11D74] transition-colors cursor-pointer min-h-[2.25rem] sm:min-h-[2.5rem]">
                          {product.name}
                        </h2>
                      </Link>

                      {/* Prices */}
                      <div className="flex flex-wrap items-baseline gap-1.5 mb-2.5 sm:mb-3">
                        <span className="text-[#E11D74] font-black text-sm sm:text-base">
                          Rs. {product.price.toLocaleString()}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-slate-400 line-through font-medium text-[10px] sm:text-xs">
                            Rs. {product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-extrabold py-2 px-1.5 sm:px-2 rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 border border-slate-200/80"
                      >
                        <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700 shrink-0" />
                        <span className="truncate">Cart</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openCheckout(product.name, product.price, product.image, product.category, product.id)
                        }
                        className="w-full bg-[#E11D74] hover:bg-[#C01561] text-white text-[10px] sm:text-xs font-extrabold py-2 px-1.5 sm:px-2 rounded-lg sm:rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-sm"
                      >
                        <span className="truncate">Buy Now</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ================= SLIDE-OVER FILTER AND SORT DRAWER ================= */}
      <AnimatePresence>
        {filterDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilterDrawerOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 w-full max-w-sm bg-white h-full flex flex-col shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <div className="w-6" />
                <div className="text-center">
                  <h2 className="text-base font-bold text-slate-900">Filter and sort</h2>
                  <p className="text-xs text-slate-500">
                    {processedProducts.length} of {products.length} products
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filter drawer"
                  className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-slate-100">
                {/* Availability / Best Sellers */}
                <div className="py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSection(expandedSection === "availability" ? null : "availability")
                    }
                    className="w-full flex items-center justify-between text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>Availability</span>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        expandedSection === "availability" ? "rotate-90" : ""
                      }`}
                    />
                  </button>
                  {expandedSection === "availability" && (
                    <div className="mt-3 space-y-2">
                      <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draftBestSellers}
                          onChange={(e) => setDraftBestSellers(e.target.checked)}
                          className="accent-[#E11D74] w-4 h-4 rounded"
                        />
                        <span>Best Sellers Only</span>
                      </label>
                      <div className="pt-1 flex items-center gap-2">
                        {[0, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setDraftRating(r)}
                            className={`text-[11px] font-bold px-3 py-1.5 rounded-full border cursor-pointer transition-all ${
                              draftRating === r
                                ? "bg-[#E11D74] text-white border-[#E11D74]"
                                : "bg-slate-50 text-slate-700 border-slate-200"
                            }`}
                          >
                            {r === 0 ? "All Ratings" : `${r}★+`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === "price" ? null : "price")}
                    className="w-full flex items-center justify-between text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>Price</span>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        expandedSection === "price" ? "rotate-90" : ""
                      }`}
                    />
                  </button>
                  {expandedSection === "price" && (
                    <div className="mt-3 space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                            Min (PKR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={draftPriceMax}
                            value={draftPriceMin}
                            onChange={(e) => setDraftPriceMin(Number(e.target.value) || 0)}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#E11D74]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                            Max (PKR)
                          </label>
                          <input
                            type="number"
                            min={draftPriceMin}
                            max={20000}
                            value={draftPriceMax}
                            onChange={(e) => setDraftPriceMax(Number(e.target.value) || 20000)}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#E11D74]"
                          />
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20000}
                        step={500}
                        value={draftPriceMax}
                        onChange={(e) => setDraftPriceMax(Number(e.target.value))}
                        className="w-full accent-[#E11D74] cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Product Type / Network */}
                <div className="py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSection(expandedSection === "category" ? null : "category")
                    }
                    className="w-full flex items-center justify-between text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>Product type</span>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        expandedSection === "category" ? "rotate-90" : ""
                      }`}
                    />
                  </button>
                  {expandedSection === "category" && (
                    <div className="mt-3 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setDraftCategory("all")}
                        className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl cursor-pointer transition-all ${
                          draftCategory === "all"
                            ? "bg-pink-50 text-[#E11D74] font-bold border border-pink-200"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              draftCategory === "all"
                                ? "bg-[#E11D74] border-[#E11D74] text-white"
                                : "border-slate-300"
                            }`}
                          >
                            {draftCategory === "all" && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          All SIM Types
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{products.length}</span>
                      </button>

                      {categories.map((cat) => {
                        const active = draftCategory === cat.name;
                        return (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => setDraftCategory(cat.name)}
                            className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl cursor-pointer transition-all text-left ${
                              active
                                ? "bg-pink-50 text-[#E11D74] font-bold border border-pink-200"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center ${
                                  active
                                    ? "bg-[#E11D74] border-[#E11D74] text-white"
                                    : "border-slate-300"
                                }`}
                              >
                                {active && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                              <span className="truncate">{cat.name}</span>
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold ml-2 shrink-0">
                              {cat.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Sort by */}
                <div className="py-4 flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-800">Sort by:</span>
                  <div className="relative flex-1 max-w-[190px]">
                    <select
                      value={draftSortBy}
                      onChange={(e) => setDraftSortBy(e.target.value)}
                      className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold pl-3 pr-8 py-2 rounded-xl focus:outline-none focus:border-[#E11D74] cursor-pointer"
                    >
                      <option value="best-selling">Best selling</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="top-rated">Top Rated</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Drawer Sticky Footer */}
              <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-sm font-semibold text-[#E11D74] underline cursor-pointer"
                >
                  Remove all
                </button>
                <button
                  type="button"
                  onClick={applyDrawerFilters}
                  className="flex-1 max-w-[180px] bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold uppercase tracking-wider py-3 px-6 rounded-xl cursor-pointer transition-all shadow-md"
                >
                  APPLY
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* QUICK VIEW MODAL */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 relative shadow-2xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-100 mb-4 border border-slate-200">
                <Image
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  fill
                  className="object-cover"
                />
              </div>

              <h3 className="text-base font-bold text-slate-900 mb-2">
                {quickViewProduct.name}
              </h3>
              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                {quickViewProduct.description}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Price
                  </span>
                  <span className="text-xl font-bold text-[#E11D74]">
                    Rs. {quickViewProduct.price.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const prod = quickViewProduct;
                    setQuickViewProduct(null);
                    handleAddToCart(prod);
                  }}
                  className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-bold px-6 py-3 rounded-full cursor-pointer transition-all shadow-md"
                >
                  Add to Cart
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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

export default function ProductsPage() {
  return (
    <>
      <header>
        <Navbar onOrderClick={() => {}} />
      </header>
      <Suspense fallback={<div className="min-h-screen pt-32 text-center text-xs font-bold">Loading SIM Store...</div>}>
        <ProductsContent />
      </Suspense>
    </>
  );
}
