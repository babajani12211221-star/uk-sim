"use client";

import { useState, useEffect } from "react";
import { ProductItem } from "../../../lib/productsStore";
import { Package, Upload, RefreshCw, X } from "lucide-react";

interface ProductFormModalProps {
  isOpen: boolean;
  editingProductId: string | null;
  initialData?: ProductItem | null;
  onClose: () => void;
  onSaveSuccess: () => void;
  isDarkMode?: boolean;
}

const PREDEFINED_CATEGORIES = [
  "Vodafone UK",
  "T-Mobile USA",
  "Giffgaff UK",
  "EE UK",
  "Lebara UK",
];

export default function ProductFormModal({
  isOpen,
  editingProductId,
  initialData,
  onClose,
  onSaveSuccess,
  isDarkMode = false,
}: ProductFormModalProps) {
  const [productForm, setProductForm] = useState({
    name: "",
    category: "Vodafone UK",
    price: 3700,
    originalPrice: 6000,
    rating: 5.0,
    reviewsCount: 100,
    image: "/product pictures/Vodafone_img1_202304.jpg",
    description: "",
    isBestSeller: false,
  });

  const [featurePoints, setFeaturePoints] = useState<string[]>([
    "Pre-activated physical SIM card — ready for immediate use.",
    "100% Free Incoming Verification SMS (Bank OTP, Wise, PayPal, TikTok).",
    "No monthly contracts or hidden subscription fees.",
  ]);

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (initialData) {
      const cat = initialData.category || "Vodafone UK";
      const isCustom = Boolean(cat) && !PREDEFINED_CATEGORIES.includes(cat);
      const feats = initialData.features && initialData.features.length > 0
        ? [initialData.features[0] || "", initialData.features[1] || "", initialData.features[2] || ""]
        : [
            "Pre-activated physical SIM card — ready for immediate use.",
            "100% Free Incoming Verification SMS (Bank OTP, Wise, PayPal, TikTok).",
            "No monthly contracts or hidden subscription fees.",
          ];

      setProductForm({
        name: initialData.name || "",
        category: cat,
        price: initialData.price || 3700,
        originalPrice: initialData.originalPrice || 6000,
        rating: initialData.rating || 5.0,
        reviewsCount: initialData.reviewsCount || 100,
        image: initialData.image || "/product pictures/Vodafone_img1_202304.jpg",
        description: initialData.description || "",
        isBestSeller: Boolean(initialData.isBestSeller),
      });
      setFeaturePoints(feats);
      setIsCustomCategory(isCustom);
      setCustomCategoryText(isCustom ? cat : "");
    } else {
      setProductForm({
        name: "",
        category: "Vodafone UK",
        price: 0,
        originalPrice: 0,
        rating: 5.0,
        reviewsCount: 0,
        image: "",
        description: "",
        isBestSeller: false,
      });
      setFeaturePoints(["", "", ""]);
      setIsCustomCategory(false);
      setCustomCategoryText("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("File size exceeds 15MB limit. Please upload a smaller image.");
      return;
    }

    setUploadingImage(true);
    setErrorMsg("");
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setProductForm((prev) => ({ ...prev, image: data.url }));
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 4000);
      } else {
        setErrorMsg(data.message || data.error || "Failed to upload image.");
      }
    } catch {
      setErrorMsg("Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
      if (e.target) {
        e.target.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isCustomCategory && !customCategoryText.trim()) {
      setErrorMsg("Please enter a custom carrier category name.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";
      const method = editingProductId ? "PATCH" : "POST";

      const finalForm = {
        ...productForm,
        category: isCustomCategory ? customCategoryText.trim() : productForm.category,
        features: featurePoints.map((f) => f.trim()).filter(Boolean),
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onSaveSuccess();
        onClose();
      } else {
        setErrorMsg(data.message || "Failed to save product.");
      }
    } catch {
      setErrorMsg("Failed to connect to server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden font-sans">
      <div className={`max-w-2xl w-full rounded-none p-5 sm:p-7 md:p-8 border shadow-2xl space-y-5 my-4 sm:my-8 transition-colors max-h-[92vh] flex flex-col ${
        isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200/90 text-slate-900"
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between border-b pb-4 shrink-0 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
          <div className="flex items-center gap-3">
            <Package className="w-7 h-7 sm:w-8 sm:h-8 text-[#E11D74] stroke-[2.2] shrink-0" />
            <div>
              <h3 className={`text-lg sm:text-xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {editingProductId ? "Edit SIM Product" : "Add New SIM Product"}
              </h3>
              <p className={`text-[11px] sm:text-xs font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Configure SIM offer, description, carrier branding, and dynamic price
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-none transition-colors cursor-pointer shrink-0 ${
              isDarkMode ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-none bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-900/50 text-pink-600 dark:text-pink-400 text-xs font-bold flex items-center gap-2 shrink-0">
            <span>⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex-1 pr-1">
          {/* SIM Package Name */}
          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              SIM Package Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Official Vodafone UK Pay-As-You-Go SIM Card"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              className={`w-full text-xs font-semibold rounded-none px-4 py-3 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500"
                  : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
              }`}
            />
          </div>

          {/* Carrier, Sale Price, and Discount Offer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div>
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Carrier Category
              </label>
              <select
                value={isCustomCategory ? "Other" : productForm.category}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "Other") {
                    setIsCustomCategory(true);
                    const defaultCustom = PREDEFINED_CATEGORIES.includes(productForm.category) ? "" : productForm.category;
                    setCustomCategoryText(defaultCustom);
                    setProductForm((prev) => ({ ...prev, category: defaultCustom }));
                  } else {
                    setIsCustomCategory(false);
                    setProductForm((prev) => ({ ...prev, category: val }));
                  }
                }}
                className={`w-full text-xs font-bold rounded-none px-4 py-3 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all cursor-pointer ${
                  isDarkMode ? "bg-slate-800/80 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <option value="Vodafone UK">Vodafone UK</option>
                <option value="T-Mobile USA">T-Mobile USA</option>
                <option value="Giffgaff UK">Giffgaff UK</option>
                <option value="Other">Other / Custom Category</option>
              </select>

              {isCustomCategory && (
                <input
                  type="text"
                  required
                  placeholder="e.g. O2 UK, AT&T USA..."
                  value={customCategoryText}
                  onChange={(e) => {
                    const text = e.target.value;
                    setCustomCategoryText(text);
                    setProductForm((prev) => ({ ...prev, category: text }));
                  }}
                  className={`w-full mt-2 rounded-none px-4 py-2.5 text-xs font-bold focus:outline-none focus:border-[#E11D74] shadow-2xs ${
                    isDarkMode ? "bg-slate-800/80 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                  }`}
                />
              )}
            </div>

            <div>
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Sale Price (PKR)
              </label>
              <input
                type="number"
                required
                min={100}
                placeholder="e.g. 3700"
                value={productForm.price || ""}
                onChange={(e) => {
                  const newPrice = Number(e.target.value);
                  const currentPct = productForm.originalPrice > productForm.price
                    ? Math.round(((productForm.originalPrice - productForm.price) / productForm.originalPrice) * 100)
                    : 30;
                  const factor = 1 - currentPct / 100;
                  const calculatedOriginal = factor > 0 ? Math.round(newPrice / factor) : newPrice;
                  setProductForm((prev) => ({
                    ...prev,
                    price: newPrice,
                    originalPrice: calculatedOriginal > newPrice ? calculatedOriginal : Math.round(newPrice * 1.5),
                  }));
                }}
                className={`w-full text-xs font-bold rounded-none px-4 py-3 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all font-mono ${
                  isDarkMode ? "bg-slate-800/80 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                }`}
              />
            </div>

            <div>
              <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Discount Offer (% OFF)
              </label>
              <select
                value={
                  productForm.originalPrice > productForm.price
                    ? Math.min(80, Math.max(0, Math.round(((productForm.originalPrice - productForm.price) / productForm.originalPrice) * 10) * 10))
                    : 0
                }
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  const price = productForm.price || 3700;
                  const factor = 1 - pct / 100;
                  const newOriginal = pct > 0 && factor > 0 ? Math.round(price / factor) : price;
                  setProductForm((prev) => ({
                    ...prev,
                    originalPrice: newOriginal,
                  }));
                }}
                className={`w-full border text-[#E11D74] text-xs font-black rounded-none px-4 py-3 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all cursor-pointer ${
                  isDarkMode ? "bg-pink-950/30 border-pink-900/50" : "bg-pink-50/60 border-pink-200"
                }`}
              >
                <option value={0}>0% OFF (No Discount)</option>
                <option value={10}>10% OFF</option>
                <option value={20}>20% OFF</option>
                <option value={30}>30% OFF</option>
                <option value={40}>40% OFF</option>
                <option value={50}>50% OFF</option>
                <option value={60}>60% OFF</option>
                <option value={70}>70% OFF</option>
                <option value={80}>80% OFF</option>
              </select>

              {/* Original Price Helper */}
              {productForm.originalPrice > productForm.price && (
                <div className="mt-1.5 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  <span>Original:</span>
                  <span className={`line-through font-bold font-mono ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                    Rs. {productForm.originalPrice.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* SIM Package Description */}
          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Product Description
            </label>
            <textarea
              rows={2}
              placeholder="Enter detailed description of the SIM package (e.g. OTP verification support, roaming features, compatibility, delivery notes)..."
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className={`w-full text-xs font-medium rounded-none px-4 py-3 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all resize-y ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500"
                  : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
              }`}
            />
          </div>

          {/* 3 Checkmark Feature Bullet Points */}
          <div className="space-y-2">
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              3 Feature Highlight Bullet Points (Checkmarks)
            </label>
            <div className="space-y-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-none bg-[#E11D74] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    ✓
                  </span>
                  <input
                    type="text"
                    placeholder={`Point ${idx + 1} (e.g. Pre-activated physical SIM card)...`}
                    value={featurePoints[idx] || ""}
                    onChange={(e) => {
                      const updated = [...featurePoints];
                      updated[idx] = e.target.value;
                      setFeaturePoints(updated);
                    }}
                    className={`flex-1 text-xs font-semibold rounded-none px-4 py-2.5 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all ${
                      isDarkMode
                        ? "bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500"
                        : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Product Image & Preview */}
          <div>
            <label className={`block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Product Image &amp; Preview
            </label>
            <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-none border ${
              isDarkMode ? "bg-slate-800/50 border-slate-700" : "bg-[#F8FAFC] border-slate-200"
            }`}>
              {/* Image Preview Thumbnail */}
              <div className={`w-20 h-20 rounded-none overflow-hidden border shrink-0 flex items-center justify-center relative shadow-xs ${
                isDarkMode ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"
              }`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={productForm.image || "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg"}
                  alt="Product Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
                  }}
                />
              </div>

              {/* Controls & Path */}
              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="/uploads/my-sim.jpg or https://..."
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className={`flex-1 text-xs font-mono font-medium rounded-none px-4 py-2.5 focus:outline-none focus:border-[#E11D74] focus:ring-2 focus:ring-pink-500/10 shadow-2xs transition-all ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                    }`}
                  />
                  <label className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-black px-5 py-2.5 rounded-none cursor-pointer transition-all flex items-center justify-center gap-2 shrink-0 shadow-md shadow-pink-600/25 active:scale-[0.98]">
                    {uploadingImage ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>

                {uploadSuccess && (
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 px-3 py-1 rounded-none inline-flex items-center gap-1.5">
                    <span>✓</span> Image uploaded and updated successfully!
                  </p>
                )}
                {!uploadSuccess && (
                  <p className={`text-[11px] font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    Supports JPG, PNG, WEBP, SVG up to 15MB. Image automatically saves to server storage.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={`flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-4 border-t shrink-0 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2.5 rounded-none border text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                isDarkMode ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-gradient-to-r from-[#E11D74] to-[#C01561] hover:from-[#C01561] hover:to-[#9D174D] text-white text-xs font-black px-8 py-2.5 rounded-none transition-all shadow-md shadow-pink-500/25 uppercase tracking-wider cursor-pointer active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              <span>{saving ? "Saving..." : "Save Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
