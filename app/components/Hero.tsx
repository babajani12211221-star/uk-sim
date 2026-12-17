"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const HERO_IMAGES = [
  {
    src: "https://res.cloudinary.com/taapos1s/image/upload/v1796805505/uk_sim_website/1001615779-1796805505051.jpg",
    alt: "Official Vodafone UK Pay-As-You-Go SIM Card in Pakistan",
  },
  {
    src: "https://res.cloudinary.com/taapos1s/image/upload/v1796805712/uk_sim_website/1001615711-1796805712380.jpg",
    alt: "Official Giffgaff UK SIM Card in Pakistan",
  },
  {
    src: "/WhatsApp Image 2026-08-04 at 3.28.43 AM.jpeg",
    alt: "UK & International SIM Cards Cash on Delivery Pakistan",
  },
];

export default function Hero({ onOrderClick }: { onOrderClick?: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[520px] md:min-h-[680px] lg:min-h-[760px] flex items-center justify-center overflow-hidden bg-slate-950"
    >
      {/* Background 2-Second Image Slideshow */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="sync">
          <motion.div
            key={HERO_IMAGES[currentIndex].src}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <img
              src={HERO_IMAGES[currentIndex].src}
              alt={HERO_IMAGES[currentIndex].alt}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle Overlay to blend with dark navbar and section transitions */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/65 pointer-events-none z-10" />

      {/* Visually hidden heading for SEO and accessibility */}
      <h1 className="sr-only">
        Vodafone UK, Giffgaff UK &amp; International SIM Cards in Pakistan
      </h1>

      {/* Slide Indicator Dots */}
      <div className="absolute bottom-3.5 right-4 z-20 flex items-center gap-1.5">
        {HERO_IMAGES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Show slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentIndex ? "w-6 bg-[#E11D74]" : "w-2 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>

      {/* View Products & Order CTA Button with 3D Animated Pointer */}
      <div className="absolute bottom-11 sm:bottom-10 md:bottom-12 left-1/2 -translate-x-1/2 z-20 max-w-[90vw]">
        <Link href="/products" className="relative inline-block group">
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 sm:gap-3 bg-[#E11D74] hover:bg-[#C01561] active:bg-[#9D174D] text-white font-black text-sm sm:text-lg md:text-xl px-5 sm:px-9 py-2.5 sm:py-3.5 md:px-10 md:py-4 rounded-full shadow-2xl shadow-pink-600/40 hover:shadow-pink-600/60 transition-all duration-200 cursor-pointer select-none whitespace-nowrap"
          >
            <span>View Products &amp; Order</span>
            <ArrowRight className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </motion.div>

          {/* 3D Animated Finger Pointing / Tapping CTA Indicator */}
          <motion.div
            className="absolute -bottom-5 -right-3 sm:-bottom-7 sm:-right-7 md:-bottom-8 md:-right-8 pointer-events-none select-none z-30 w-13 h-13 sm:w-20 sm:h-20 md:w-22 md:h-22"
            animate={{
              x: [0, -8, -2, -8, 0],
              y: [0, -8, -2, -8, 0],
              scale: [1, 0.92, 0.98, 0.92, 1],
              rotate: [0, -4, -1, -4, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Pulsing tap ripple at the index fingertip */}
            <motion.span
              className="absolute top-[12%] left-[22%] -translate-x-1/2 -translate-y-1/2 w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-white/75 pointer-events-none"
              animate={{
                scale: [0.3, 1.8, 0.3],
                opacity: [0.85, 0, 0.85],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
            <Image
              src="/3d finger for hover.png"
              alt="Click to View Products & Order"
              width={88}
              height={88}
              priority
              className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
            />
          </motion.div>
        </Link>
      </div>
    </section>
  );
}
