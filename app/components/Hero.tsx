"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const slides = [
  "/hero/1st.jpg",
  "/hero/2nd.jpg",
  "/hero/3rd.jpg",
];

const productTitles = [
  {
    name: "Vodafone UK",
    colorClass: "gradient-text",
  },
  {
    name: "T-Mobile USA",
    colorClass: "gradient-text-magenta",
  },
  {
    name: "USA TikTok RPM",
    colorClass: "bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent",
  },
];

export default function Hero({ onOrderClick }: { onOrderClick: () => void }) {
  const [current, setCurrent] = useState(0);
  const [productIndex, setProductIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 3000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  useEffect(() => {
    const productTimer = setInterval(() => {
      setProductIndex((prev) => (prev + 1) % productTitles.length);
    }, 2800);
    return () => clearInterval(productTimer);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[650px] md:min-h-[720px] pt-32 md:pt-40 pb-20 flex items-center justify-center overflow-hidden"
    >
      {/* Background Slideshow */}
      <AnimatePresence mode="sync">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 z-0"
        >
          <Image
            src={slides[current]}
            alt="SIM Card Hero Background"
            fill
            className="object-cover"
            priority
          />
        </motion.div>
      </AnimatePresence>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80 z-10" />

      {/* Content */}
      <div className="relative z-20 max-w-4xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Original Font Style Animated Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
            <span>Get Your </span>
            <span className="inline-block relative overflow-hidden align-bottom h-[1.2em] min-w-[210px] sm:min-w-[300px] md:min-w-[360px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={productTitles[productIndex].name}
                  initial={{ y: 35, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -35, opacity: 0 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className={`inline-block font-bold ${productTitles[productIndex].colorClass}`}
                >
                  {productTitles[productIndex].name}
                </motion.span>
              </AnimatePresence>
            </span>
            <br />
            <span>SIM Card in Pakistan</span>
          </h1>

          {/* Subheading & Verification Policy */}
          <div className="max-w-2xl mx-auto mb-8 space-y-2.5">
            <p className="text-sm md:text-base text-white font-bold leading-relaxed drop-shadow-sm">
              UK &amp; USA SIMs sirf legal aur legitimate use ke liye provide ki jati hain. SIM aapke apne valid ID card/identification document par required verification ke baad register hogi.
            </p>
            <p className="text-xs md:text-sm text-white font-bold drop-shadow-sm">
              Aapke business model aur requirements ke mutabiq suitable SIM provide ki jayegi.
            </p>
            <div className="pt-1">
              <span className="inline-block bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs md:text-xs px-3.5 py-1.5 rounded-lg font-medium shadow-xs">
                ⚠️ 2–3 months tak package ya usage na hone par network policy ke mutabiq SIM suspend/block ho sakti hai.
              </span>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/products">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="btn-ripple bg-brand-red hover:bg-brand-red-dark text-white px-8 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 shadow-lg shadow-red-500/25 flex items-center gap-2 cursor-pointer"
              >
                View Products &amp; Order
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 z-20 flex items-center gap-2 left-1/2 -translate-x-1/2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === current
                ? "w-8 bg-brand-red"
                : "w-3 bg-white/40 hover:bg-white/60"
              }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
