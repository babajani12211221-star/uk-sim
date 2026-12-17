"use client";

import { useState, useMemo } from "react";
import { ProductItem } from "../../../lib/productsStore";
import { PackageCheck, Plus, Edit3, Trash2, Tag, Search, X } from "lucide-react";

interface ProductsViewProps {
  products: ProductItem[];
  onOpenAddProduct: () => void;
  onOpenEditProduct: (product: ProductItem) => void;
  onDeleteProduct: (id: string, name: string) => void;
  isDarkMode: boolean;
}

export default function ProductsView({
  products,
  onOpenAddProduct,
  onOpenEditProduct,
  onDeleteProduct,
  isDarkMode,
}: ProductsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(() => {
    return ["all", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory = selectedCategory === "all" || prod.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (prod.name || "").toLowerCase().includes(q) ||
        (prod.category || "").toLowerCase().includes(q) ||
        (prod.description || "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <PackageCheck className="w-6 h-6 text-[#E11D74]" />
            Manage SIM Catalog &amp; Categories
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Storefront SIM packages catalog organized by carrier category ({products.length} Products Active).
          </p>
        </div>

        <button
          onClick={onOpenAddProduct}
          className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-6 py-3 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New SIM Package</span>
        </button>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-slate-400 mr-1 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-[#E11D74]" /> Category:
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = cat === "all" ? products.length : products.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-none text-xs font-extrabold transition-all cursor-pointer border shadow-2xs ${
                  isSelected
                    ? "bg-[#E11D74] text-white border-[#E11D74] shadow-sm"
                    : isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {cat === "all" ? "All" : cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Live Search Input */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search catalog..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs font-medium pl-9 pr-8 py-2 rounded-none border transition-all focus:outline-none focus:border-[#E11D74] ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 ? (
        <div className={`p-12 text-center rounded-none border ${isDarkMode ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
          <PackageCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-black text-slate-700 dark:text-slate-200 mb-1">No SIM Products Found</h3>
          <p className="text-xs text-slate-400 mb-4">No catalog packages match your current filter or search criteria.</p>
          {(selectedCategory !== "all" || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="text-xs font-bold text-[#E11D74] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* 3 Columns SIM Packages Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              className={`border rounded-none p-5 shadow-2xs space-y-4 transition-all duration-300 hover:shadow-md flex flex-col justify-between ${
                isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
              }`}
            >
              <div className="space-y-3">
                <div className={`w-20 h-20 rounded-none relative overflow-hidden border shrink-0 ${
                  isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"
                }`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prod.image || "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg"}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
                    }}
                  />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#E11D74] bg-pink-50 px-2.5 py-0.5 rounded-none border border-pink-200 inline-block">
                    {prod.category}
                  </span>
                  <h3 className={`text-base font-black mt-1.5 leading-snug ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {prod.description}
                  </p>
                </div>
              </div>

              <div className={`pt-3 border-t space-y-3 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    Rs. {prod.price.toLocaleString()}
                  </span>
                  {prod.originalPrice > prod.price && (
                    <span className="text-xs text-slate-400 line-through font-semibold">
                      Rs. {prod.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => onOpenEditProduct(prod)}
                    className={`flex-1 font-bold text-xs py-2.5 rounded-none transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-200" : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Edit Package</span>
                  </button>

                  <button
                    onClick={() => onDeleteProduct(prod.id, prod.name)}
                    className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-none transition-all cursor-pointer"
                    title="Delete SIM Package"
                  >
                    <Trash2 className="w-4 h-4" />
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
