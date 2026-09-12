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

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (initialData) {
      const cat = initialData.category || "Vodafone UK";
      const isCustom = Boolean(cat) && !PREDEFINED_CATEGORIES.includes(cat);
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
      setIsCustomCategory(isCustom);
      setCustomCategoryText(isCustom ? cat : "");
    } else {
      setProductForm({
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
      setIsCustomCategory(false);
      setCustomCategoryText("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setProductForm((prev) => ({ ...prev, image: data.url }));
      } else {
        setErrorMsg(data.error || "Failed to upload image.");
      }
    } catch {
      setErrorMsg("Image upload failed.");
    } finally {
      setUploadingImage(false);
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
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`max-w-2xl w-full rounded-[32px] p-6 sm:p-8 border space-y-6 shadow-2xl ${isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
        <div className="flex items-center justify-between border-b pb-4 border-slate-200/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-[#E60000] font-black text-sm flex items-center justify-center">
              <Package className="w-5 h-5 text-[#E60000]" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">{editingProductId ? "Edit SIM Product" : "Add New SIM Product"}</h3>
              <p className="text-xs text-slate-400 font-medium">Configure SIM offer, carrier branding, and dynamic price</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">SIM Package Name</label>
            <input type="text" required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">Carrier Category</label>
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
                className="w-full border rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#E60000] cursor-pointer"
              >
                <option value="Vodafone UK">Vodafone UK</option>
                <option value="T-Mobile USA">T-Mobile USA</option>
                <option value="Giffgaff UK">Giffgaff UK</option>
                <option value="EE UK">EE UK</option>
                <option value="Lebara UK">Lebara UK</option>
                <option value="Other">Other / Add Custom Category</option>
              </select>

              {isCustomCategory && (
                <input
                  type="text"
                  required
                  placeholder="Type custom category (e.g. O2 UK, AT&T USA)..."
                  value={customCategoryText}
                  onChange={(e) => {
                    const text = e.target.value;
                    setCustomCategoryText(text);
                    setProductForm((prev) => ({ ...prev, category: text }));
                  }}
                  className="w-full mt-2 border rounded-2xl px-4 py-2.5 text-xs font-bold focus:outline-none focus:border-[#E60000]"
                />
              )}
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">Sale Price (PKR)</label>
              <input
                type="number"
                required
                min={100}
                value={productForm.price}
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
                className="w-full border rounded-2xl px-4 py-3 text-xs font-mono font-bold focus:outline-none focus:border-[#E60000]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">Discount Offer (% OFF)</label>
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
                className="w-full border rounded-2xl px-4 py-3 text-xs font-extrabold focus:outline-none focus:border-[#E60000] cursor-pointer text-[#E60000]"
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

              {/* Clean Helper Display for Original Price */}
              {productForm.originalPrice > productForm.price && (
                <div className="mt-1.5 text-[10px] font-bold text-slate-400 flex items-center gap-1.5">
                  <span>Original:</span>
                  <span className="line-through text-slate-500 font-mono font-black">Rs. {productForm.originalPrice.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5 text-slate-400">Product Image</label>
            <div className="flex items-center gap-3">
              <input type="text" required value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} className="flex-1 border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000]" />
              <label className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-3 rounded-2xl cursor-pointer transition-all flex items-center gap-2">
                {uploadingImage ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>Upload File</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/40">
            <button type="button" onClick={onClose} className="px-6 py-3 rounded-full border text-xs font-bold cursor-pointer">Cancel</button>
            <button type="submit" disabled={saving} className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-8 py-3 rounded-full transition-all shadow-lg uppercase cursor-pointer">
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
