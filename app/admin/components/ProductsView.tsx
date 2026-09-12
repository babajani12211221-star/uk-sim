"use client";

import { useState } from "react";
import { ProductItem } from "../../../lib/productsStore";
import { PackageCheck, Plus, Edit3, Trash2, Tag } from "lucide-react";
import Image from "next/image";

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

  const categories = ["all", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

  const filteredProducts = products.filter((prod) => {
    if (selectedCategory === "all") return true;
    return prod.category === selectedCategory;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <PackageCheck className="w-6 h-6 text-[#E60000]" />
            Manage SIM Catalog &amp; Categories
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Storefront SIM packages catalog organized by carrier category ({products.length} Products Active).
          </p>
        </div>

        <button
          onClick={onOpenAddProduct}
          className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-6 py-3 rounded-full transition-all shadow-md shadow-red-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New SIM Package</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-extrabold text-slate-400 mr-1 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5 text-[#E60000]" /> Filter by Category:
        </span>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          const count = cat === "all" ? products.length : products.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer border shadow-2xs ${
                isSelected
                  ? "bg-[#E60000] text-white border-[#E60000] shadow-sm"
                  : isDarkMode
                  ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat === "all" ? "All Categories" : cat} ({count})
            </button>
          );
        })}
      </div>

      {/* 3 Columns SIM Packages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((prod) => (
          <div
            key={prod.id}
            className={`border rounded-3xl p-5 shadow-2xs space-y-4 transition-all duration-300 hover:shadow-md flex flex-col justify-between ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="space-y-3">
              <div className={`w-20 h-20 rounded-2xl relative overflow-hidden border shrink-0 ${
                isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"
              }`}>
                {prod.image && (prod.image.startsWith("http://") || prod.image.startsWith("https://")) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={prod.image && prod.image.startsWith("/") ? prod.image : "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg"}
                    alt={prod.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E60000] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200 inline-block">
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
                  className={`flex-1 font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-200" : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Edit Package</span>
                </button>

                <button
                  onClick={() => onDeleteProduct(prod.id, prod.name)}
                  className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl transition-all cursor-pointer"
                  title="Delete SIM Package"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
