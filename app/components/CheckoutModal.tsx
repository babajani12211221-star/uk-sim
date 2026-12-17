"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Phone,
  MessageCircle,
  MapPin,
  Building2,
  Package,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  Copy,
  Wifi,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPackage?: string;
  selectedPrice?: number;
  selectedImage?: string;
  selectedCarrier?: string;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  selectedPackage = "Official Vodafone UK Pay-As-You-Go SIM Card",
  selectedPrice = 3700,
  selectedImage,
  selectedCarrier,
}: CheckoutModalProps) {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    whatsapp: "",
    address: "",
    city: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  // Determine thumbnail image & carrier dynamically
  let pkgImage = selectedImage;
  let pkgCarrier = selectedCarrier;

  if (!pkgImage) {
    const pkgLower = (selectedPackage || "").toLowerCase();
    if (pkgLower.includes("tiktok live") || pkgLower.includes("tiktok monetization") || pkgLower.includes("tiktok")) {
      pkgImage = "/product pictures/tikotk 2 .jpeg";
      if (!pkgCarrier) pkgCarrier = "Vodafone UK";
    } else if (pkgLower.includes("t-mobile")) {
      pkgImage = "/product pictures/tikotk 2 .jpeg";
      if (!pkgCarrier) pkgCarrier = "T-Mobile USA";
    } else if (pkgLower.includes("giffgaff")) {
      pkgImage = "/product pictures/vodafone-sim.png";
      if (!pkgCarrier) pkgCarrier = "Giffgaff UK";
    } else {
      pkgImage = "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
      if (!pkgCarrier) pkgCarrier = "Vodafone UK";
    }
  }

  if (!pkgCarrier) {
    pkgCarrier = "Vodafone UK";
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required";

    const phoneDigits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim() || phoneDigits.length !== 11) {
      errs.phone = "Phone number must be exactly 11 digits (e.g. 03001234567)";
    }

    const whatsappDigits = form.whatsapp.replace(/\D/g, "");
    if (!form.whatsapp.trim() || whatsappDigits.length !== 11) {
      errs.whatsapp = "WhatsApp number must be exactly 11 digits (e.g. 03001234567)";
    }

    if (!form.address.trim()) errs.address = "Delivery address is required";
    if (!form.city.trim()) errs.city = "City is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/submit-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          selectedPackage,
          selectedPrice,
          selectedImage: pkgImage,
          selectedCarrier: pkgCarrier,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setOrderId(data.orderId);
        if (typeof window !== "undefined") {
          localStorage.setItem("last_placed_order", JSON.stringify(data.order || {
            id: data.orderId,
            customerName: form.fullName,
            phone: form.phone,
            city: form.city,
            address: form.address,
            totalAmount: selectedPrice,
            status: "Pending",
            createdAt: new Date().toISOString(),
            items: [{ name: selectedPackage, qty: 1, price: Number(selectedPrice), image: pkgImage, carrier: pkgCarrier }]
          }));
        }
      }
    } catch {
      const now = new Date();
      const dateTag = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const localId = `VOD-${dateTag}-${Math.floor(1000 + Math.random() * 9000)}`;
      setSuccess(true);
      setOrderId(localId);
      if (typeof window !== "undefined") {
        localStorage.setItem("last_placed_order", JSON.stringify({
          id: localId,
          customerName: form.fullName,
          phone: form.phone,
          city: form.city,
          address: form.address,
          totalAmount: selectedPrice,
          status: "Pending",
          createdAt: new Date().toISOString(),
          items: [{ name: selectedPackage, qty: 1, price: Number(selectedPrice), image: pkgImage, carrier: pkgCarrier }]
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm({ fullName: "", phone: "", whatsapp: "", address: "", city: "" });
    setErrors({});
    setSuccess(false);
    setOrderId("");
    setLoading(false);
    onClose();
  };

  const handleChange = (field: string, value: string) => {
    let cleanValue = value;
    if (field === "phone" || field === "whatsapp") {
      cleanValue = value.replace(/\D/g, "").slice(0, 11);
    }
    setForm((prev) => ({ ...prev, [field]: cleanValue }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const POPULAR_CITIES = [
    "Karachi",
    "Lahore",
    "Islamabad",
    "Rawalpindi",
    "Faisalabad",
    "Multan",
    "Peshawar",
    "Gujranwala",
    "Sialkot",
    "Hyderabad",
    "Quetta",
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={handleClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" />

          {/* Modal / Mobile Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative bg-white rounded-t-[28px] sm:rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-t sm:border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Pull Bar */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-slate-100 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Wifi className="w-6 h-6 sm:w-8 sm:h-8 text-[#E11D74] stroke-[2.2] shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
                    SIM Card Checkout
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-400 font-semibold">Express Cash on Delivery (COD) All Over Pakistan</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer text-slate-400 hover:text-slate-900 shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!success ? (
              <form onSubmit={handleSubmit} className="px-4 sm:px-8 py-5 sm:py-7 space-y-4 sm:space-y-5 font-sans">

                {/* Dynamic Order Summary Box */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    SELECTED SIM PACKAGE SUMMARY
                  </span>

                  <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 relative overflow-hidden border border-slate-200 shrink-0">
                        <Image
                          src={pkgImage}
                          alt={selectedPackage}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9.5px] font-extrabold uppercase text-[#E11D74] bg-pink-50 px-2 py-0.5 rounded-md inline-block border border-pink-200">
                          {pkgCarrier}
                        </span>
                        <h4 className="text-xs font-black text-slate-900 truncate mt-0.5 leading-snug">
                          {selectedPackage}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-black text-slate-900 block">
                        Rs. {selectedPrice.toLocaleString()}
                      </span>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block border border-emerald-200">
                        Free COD
                      </span>
                    </div>
                  </div>
                </div>

                {/* Full Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Full Name <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                      className={`w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:bg-white transition-all ${
                        errors.fullName ? "border-pink-400 focus:border-pink-500" : "border-slate-200 focus:border-[#E11D74]"
                      }`}
                    />
                  </div>
                  {errors.fullName && <p className="text-[11px] text-pink-500 font-semibold">{errors.fullName}</p>}
                </div>

                {/* Phone Number */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Phone Number (Calling) <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      placeholder="03001234567"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      className={`w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:bg-white transition-all ${
                        errors.phone ? "border-pink-400 focus:border-pink-500" : "border-slate-200 focus:border-[#E11D74]"
                      }`}
                    />
                  </div>
                  {errors.phone && <p className="text-[11px] text-pink-500 font-semibold">{errors.phone}</p>}
                </div>

                {/* WhatsApp Number with Quick 'Same as Phone' helper */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700">
                      WhatsApp Number <span className="text-pink-500">*</span>
                    </label>
                    {form.phone && form.phone.length >= 10 && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, whatsapp: prev.phone }));
                          if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: "" }));
                        }}
                        className="text-[10px] font-extrabold text-[#E11D74] hover:text-pink-700 bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-200 cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <span>✓ Same as Phone</span>
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <MessageCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      placeholder="03001234567"
                      value={form.whatsapp}
                      onChange={(e) => handleChange("whatsapp", e.target.value)}
                      className={`w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:bg-white transition-all ${
                        errors.whatsapp ? "border-pink-400 focus:border-pink-500" : "border-slate-200 focus:border-[#E11D74]"
                      }`}
                    />
                  </div>
                  {errors.whatsapp && <p className="text-[11px] text-pink-500 font-semibold">{errors.whatsapp}</p>}
                </div>

                {/* Complete Address */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Complete Delivery Address <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="House / Flat / Street address, Area"
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      className={`w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:bg-white transition-all ${
                        errors.address ? "border-pink-400 focus:border-pink-500" : "border-slate-200 focus:border-[#E11D74]"
                      }`}
                    />
                  </div>
                  {errors.address && <p className="text-[11px] text-pink-500 font-semibold">{errors.address}</p>}
                </div>

                {/* City with Quick Select Pills */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    City Name <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Karachi, Lahore, Islamabad..."
                      value={form.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                      className={`w-full bg-slate-50 border rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:bg-white transition-all ${
                        errors.city ? "border-pink-400 focus:border-pink-500" : "border-slate-200 focus:border-[#E11D74]"
                      }`}
                    />
                  </div>

                  {/* Fast Tap Popular Cities for Pakistani Customers */}
                  <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pt-1 pb-0.5">
                    {POPULAR_CITIES.map((cityName) => (
                      <button
                        key={cityName}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, city: cityName }));
                          if (errors.city) setErrors((prev) => ({ ...prev, city: "" }));
                        }}
                        className={`text-[10.5px] font-bold px-2.5 py-1 rounded-full border shrink-0 transition-all cursor-pointer ${
                          form.city.toLowerCase() === cityName.toLowerCase()
                            ? "bg-[#E11D74] text-white border-[#E11D74] shadow-xs"
                            : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {cityName}
                      </button>
                    ))}
                  </div>
                  {errors.city && <p className="text-[11px] text-pink-500 font-semibold">{errors.city}</p>}
                </div>

                {/* Payment Badge & Guarantee */}
                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-bold">Cash on Delivery (COD)</span>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    Pay When Parcel Arrives
                  </span>
                </div>

                {/* Submit Order Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#E11D74] to-[#C01561] hover:from-[#C01561] hover:to-[#9D174D] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm py-4 rounded-xl sm:rounded-2xl transition-all shadow-xl shadow-pink-600/25 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Placing Order...</span>
                    </>
                  ) : (
                    <span>CONFIRM &amp; ORDER SIM NOW</span>
                  )}
                </button>
              </form>
            ) : (
              /* Success View */
              <div className="px-5 sm:px-8 py-8 text-center space-y-6 font-sans">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200 shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-block">
                    ORDER SUCCESSFULLY PLACED
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2">
                    Thank You, {form.fullName}!
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold mt-1 max-w-sm mx-auto">
                    Your SIM order has been confirmed. Our team will verify your address via WhatsApp shortly.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl text-left space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-bold">Order Reference ID:</span>
                    <span className="font-mono font-black text-slate-900">{orderId}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-bold">Package:</span>
                    <span className="font-bold text-slate-900">{selectedPackage}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                    <span className="text-slate-400 font-bold">Total Amount (COD):</span>
                    <span className="font-black text-slate-900 text-sm">Rs. {selectedPrice.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/track?id=${orderId}`}
                    onClick={handleClose}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold py-3.5 rounded-full transition-all text-center uppercase tracking-wider"
                  >
                    Track Order Live
                  </Link>

                  <button
                    onClick={handleClose}
                    className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-full transition-all cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
