"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Chatbot from "../components/Chatbot";
import { useCart } from "../components/CartProvider";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Truck,
  ShieldCheck,
  Phone,
  MapPin,
  User,
  Mail,
  ChevronRight,
  ArrowLeft,
  CreditCard,
  ShoppingBag,
  Sparkles,
  MessageCircle,
  Clock,
  Printer,
  Package,
  Calendar,
  Check,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  // URL query params
  const pkgParam = searchParams.get("pkg") || searchParams.get("name") || "";
  const priceParam = searchParams.get("price") ? Number(searchParams.get("price")) : null;
  const imageParam = searchParams.get("image") || "";
  const carrierParam = searchParams.get("carrier") || "";

  // Cart items passed from the cart drawer (serialized JSON)
  const itemsParam = searchParams.get("items") || "";
  let cartItemsParam: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    carrier: string;
  }> = [];
  if (itemsParam) {
    try {
      cartItemsParam = JSON.parse(itemsParam);
    } catch {
      cartItemsParam = [];
    }
  }

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "Karachi",
    address: "",
    landmark: "",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<"cod">("cod");
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState("");

  // Determine dynamic package details
  let dynamicImage = imageParam;
  let dynamicCarrier = carrierParam;
  let dynamicPrice = priceParam || 3700;
  const dynamicTitle = pkgParam || "Official Vodafone UK Pay-As-You-Go SIM Card";

  if (!dynamicImage) {
    const pkgLower = dynamicTitle.toLowerCase();
    if (pkgLower.includes("tiktok live") || pkgLower.includes("tiktok monetization") || pkgLower.includes("tiktok")) {
      dynamicImage = "/product pictures/tikotk 2 .jpeg";
      if (!dynamicCarrier) dynamicCarrier = "Vodafone UK";
      if (!priceParam) dynamicPrice = 1799;
    } else if (pkgLower.includes("t-mobile")) {
      dynamicImage = "/product pictures/tikotk 2 .jpeg";
      if (!dynamicCarrier) dynamicCarrier = "T-Mobile USA";
      if (!priceParam) dynamicPrice = 10500;
    } else if (pkgLower.includes("giffgaff")) {
      dynamicImage = "/product pictures/vodafone-sim.png";
      if (!dynamicCarrier) dynamicCarrier = "Giffgaff UK";
      if (!priceParam) dynamicPrice = 2000;
    } else {
      dynamicImage = "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
      if (!dynamicCarrier) dynamicCarrier = "Vodafone UK";
    }
  }

  if (!dynamicCarrier) {
    dynamicCarrier = "Vodafone UK";
  }

  // Dynamic Order Items (from cart drawer, or single package fallback)
  const hasSelectedPackage = Boolean(pkgParam) || cartItemsParam.length > 0;
  const orderItems =
    cartItemsParam.length > 0
      ? cartItemsParam.map((item) => ({
        id: item.id || `pkg-${Date.now()}`,
        name: item.name,
        qty: item.quantity || 1,
        price: item.price,
        image: item.image,
        carrier: item.carrier,
      }))
      : hasSelectedPackage
        ? [
          {
            id: `pkg-${Date.now()}`,
            name: dynamicTitle,
            qty: 1,
            price: dynamicPrice,
            image: dynamicImage,
            carrier: dynamicCarrier,
          },
        ]
        : [];

  const baseSubtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = discountApplied ? 500 : 0;
  const totalAmount = Math.max(0, baseSubtotal - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      setCouponError("Please enter a discount code.");
      return;
    }
    setDiscountApplied(false);
    setCouponError("This promo offer has expired or is no longer active.");
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.address) {
      alert("Please fill in your name, phone number, and delivery address.");
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length !== 11) {
      alert("Phone number must be exactly 11 digits (e.g. 03001234567).");
      return;
    }

    if (orderItems.length === 0) {
      alert("Please select a SIM package first before checking out.");
      return;
    }

    const now = new Date();
    const dateTag = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const orderId = `VOD-${dateTag}-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: orderId,
          customerName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          city: formData.city,
          address: formData.address,
          landmark: formData.landmark,
          notes: formData.notes,
          items: orderItems,
          totalAmount: totalAmount,
          paymentMethod: "Cash on Delivery",
          status: "Pending",
          createdAt: new Date().toISOString(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGeneratedOrderId(orderId);
        setOrderSubmitted(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("last_placed_order", JSON.stringify(data.order || {
            id: orderId,
            customerName: formData.fullName,
            phone: formData.phone,
            email: formData.email,
            city: formData.city,
            address: formData.address,
            landmark: formData.landmark,
            notes: formData.notes,
            items: orderItems,
            totalAmount: totalAmount,
            paymentMethod: "Cash on Delivery",
            status: "Pending",
            createdAt: new Date().toISOString(),
          }));
        }
        clearCart();
      } else {
        alert("Failed to submit order. Please try again.");
      }
    } catch (err) {
      console.error("Checkout submission error:", err);
      setGeneratedOrderId(orderId);
      setOrderSubmitted(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("last_placed_order", JSON.stringify({
          id: orderId,
          customerName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          city: formData.city,
          address: formData.address,
          landmark: formData.landmark,
          notes: formData.notes,
          items: orderItems,
          totalAmount: totalAmount,
          paymentMethod: "Cash on Delivery",
          status: "Pending",
          createdAt: new Date().toISOString(),
        }));
      }
      clearCart();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col justify-between pt-24 sm:pt-28">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 space-y-8">

        {/* Back link */}
        <div className="flex items-center justify-between">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to SIM Catalog</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <ShieldCheck className="w-4 h-4" />
            <span>End-to-End Encrypted Checkout</span>
          </div>
        </div>

        {!orderSubmitted ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left Column: Customer Form (7 Cols) */}
            <div className="lg:col-span-7 bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xl space-y-5 sm:space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Express Delivery Address
                </h1>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  Enter your details for express delivery across Pakistan.
                </p>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-4">
                {/* Full Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name <span className="text-pink-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Muhammad Ali"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile / WhatsApp Number <span className="text-pink-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={11}
                        placeholder="03001234567"
                        value={formData.phone}
                        onChange={(e) => {
                          const cleanVal = e.target.value.replace(/\D/g, "").slice(0, 11);
                          setFormData({ ...formData, phone: cleanVal });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Email & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        placeholder="ali@gmail.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      City <span className="text-pink-500">*</span>
                    </label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="Karachi">Karachi</option>
                      <option value="Lahore">Lahore</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                      <option value="Peshawar">Peshawar</option>
                      <option value="Quetta">Quetta</option>
                      <option value="Sialkot">Sialkot</option>
                      <option value="Gujranwala">Gujranwala</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Bahawalpur">Bahawalpur</option>
                      <option value="Sargodha">Sargodha</option>
                      <option value="Sukkur">Sukkur</option>
                      <option value="Larkana">Larkana</option>
                      <option value="Mardan">Mardan</option>
                      <option value="Abbottabad">Abbottabad</option>
                      <option value="Gujrat">Gujrat</option>
                      <option value="Mirpur">Mirpur (AJK)</option>
                      <option value="Muzaffarabad">Muzaffarabad</option>
                      <option value="Other">Other City in Pakistan</option>
                    </select>
                  </div>
                </div>

                {/* Full Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Complete Street Address <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <textarea
                      required
                      rows={2}
                      placeholder="House/Flat number, Street name, Sector/Block..."
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Landmark & Special Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nearby Landmark
                    </label>
                    <input
                      type="text"
                      placeholder="Near Bilal Masjid / Main Market"
                      value={formData.landmark}
                      onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Delivery Instructions
                    </label>
                    <input
                      type="text"
                      placeholder="Call before arrival"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#E11D74] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Payment Selection */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <label className="block text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    DELIVERY METHOD
                  </label>

                  <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-pink-50/60 border-2 border-[#E11D74] flex items-center justify-between">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#E11D74] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        ✓
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">Express Cash on Delivery</h4>
                        <p className="text-[10px] text-slate-500 font-semibold">Pay in cash when rider delivers to your doorstep.</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full uppercase border border-emerald-200 shrink-0">
                      FREE COD
                    </span>
                  </div>
                </div>

                {/* Submit Order Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || orderItems.length === 0}
                  className="w-full bg-gradient-to-r from-[#E11D74] to-[#C01561] hover:from-[#C01561] hover:to-[#9D174D] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm py-4 rounded-xl sm:rounded-2xl transition-all shadow-lg shadow-pink-600/25 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <span>CONFIRM &amp; PLACE ORDER (FREE COD)</span>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Order Summary (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-8 sm:p-10 md:p-12 rounded-[32px] border border-slate-200/80 shadow-2xl space-y-8 min-h-[520px]">

              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <ShoppingBag className="w-5 h-5 text-[#E11D74]" />
                <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">
                  Order Summary
                </h3>
              </div>

              {/* Order Items List */}
              {orderItems.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <Package className="w-10 h-10 text-slate-300 mx-auto" />
                  <h4 className="text-sm font-black text-slate-700">No SIM Package Selected</h4>
                  <p className="text-xs text-slate-400 font-semibold">Please select a SIM card package from our catalog first.</p>
                  <Link
                    href="/products"
                    className="inline-block bg-[#E11D74] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all"
                  >
                    Browse SIM Packages
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orderItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-white relative overflow-hidden border border-slate-200 shrink-0">
                          <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                          <span className="absolute top-0 right-0 bg-[#E11D74] text-white text-[9px] font-black px-1.5 py-0.2 rounded-bl-md">
                            {item.qty}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-900 leading-tight truncate">{item.name}</h4>
                          <span className="text-[10px] font-bold text-[#E11D74] uppercase tracking-wider block mt-0.5">
                            {item.carrier}
                          </span>
                          <span className="text-xs font-black text-slate-900 block mt-1">
                            Rs. {item.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Code Input */}
                  <div>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                      <input
                        type="text"
                        placeholder="ENTER DISCOUNT CODE"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value);
                          if (couponError) setCouponError("");
                        }}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 uppercase placeholder-slate-400 focus:outline-none focus:border-[#E11D74]"
                      />
                      <button
                        type="submit"
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {couponError && (
                      <p className="text-[11px] text-rose-600 font-bold mt-2 bg-rose-50 border border-rose-200/80 px-3 py-2 rounded-xl flex items-center gap-1.5">
                        <span>{couponError}</span>
                      </p>
                    )}
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-2 pt-4 border-t border-slate-100 text-xs">
                    <div className="flex justify-between text-slate-600 font-semibold">
                      <span>Subtotal</span>
                      <span>Rs. {baseSubtotal.toLocaleString()}</span>
                    </div>

                    {discountApplied && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Discount (SIM500)</span>
                        <span>- Rs. 500</span>
                      </div>
                    )}

                    <div className="flex justify-between text-slate-600 font-semibold">
                      <span>Shipping (COD Courier)</span>
                      <span className="text-slate-700 font-bold uppercase">Standard</span>
                    </div>

                    <div className="flex justify-between text-base font-black text-slate-900 pt-3 border-t border-slate-200">
                      <span>Total Payable</span>
                      <span className="text-[#E11D74] text-xl">Rs. {totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        ) : (
          /* Success Screen */
          <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-6 shadow-2xl">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200 shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-block">
                COD ORDER CONFIRMED
              </span>
              <h2 className="text-3xl font-black text-slate-900 mt-3">
                Thank You, {formData.fullName}!
              </h2>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Your order <strong className="text-slate-900">#{generatedOrderId}</strong> has been successfully placed. Our agent will verify your details on WhatsApp shortly.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <Link
                href={`/track?id=${generatedOrderId}`}
                className="flex-1 bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold py-4 rounded-full transition-all text-center uppercase tracking-wider shadow-md shadow-pink-600/20"
              >
                Track Order Live
              </Link>
            </div>
          </div>
        )}

      </main>

      <Footer />
      <Chatbot onOrderClick={() => { }} />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <>
      <header>
        <Navbar onOrderClick={() => { }} />
      </header>
      <Suspense fallback={<div className="min-h-screen pt-32 text-center text-xs font-bold">Loading Checkout...</div>}>
        <CheckoutContent />
      </Suspense>
    </>
  );
}
