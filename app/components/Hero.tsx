"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";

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
  const [productIndex, setProductIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const inViewRef = useRef(true);

  useEffect(() => {
    const productTimer = setInterval(() => {
      setProductIndex((prev) => (prev + 1) % productTitles.length);
    }, 2800);
    return () => clearInterval(productTimer);
  }, []);

  // Autoplay with sound on load + user gesture fallback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = 1;

    // Try starting unmuted
    const attemptUnmutedPlay = async () => {
      try {
        video.muted = false;
        await video.play();
        setIsMuted(false);
      } catch {
        // Browser blocked audio autoplay -> start muted and wait for first user gesture
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      }
    };

    attemptUnmutedPlay();

    // Enable sound on first user gesture anywhere (click, touch, scroll)
    const handleFirstGesture = () => {
      if (inViewRef.current && videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.play().catch(() => {});
        setIsMuted(false);
      }
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("scroll", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };

    window.addEventListener("click", handleFirstGesture, { passive: true });
    window.addEventListener("touchstart", handleFirstGesture, { passive: true });
    window.addEventListener("scroll", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("scroll", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };
  }, []);

  // Scroll detection: when hero leaves viewport, mute sound immediately!
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isInView = entry.isIntersecting && entry.intersectionRatio > 0.2;
        inViewRef.current = isInView;

        if (videoRef.current) {
          if (isInView) {
            // Re-entering Hero section: resume sound
            videoRef.current.muted = false;
            setIsMuted(false);
            videoRef.current.play().catch(() => {});
          } else {
            // Leaving Hero section: mute sound so lower videos can play clean
            videoRef.current.muted = true;
            setIsMuted(true);
          }
        }
      },
      { threshold: [0, 0.2, 0.5, 0.8] }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  const toggleSound = () => {
    if (!videoRef.current) return;
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative min-h-[650px] md:min-h-[720px] pt-32 md:pt-40 pb-20 flex items-center justify-center overflow-hidden"
    >
      {/* Background Video */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          loop
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/hero%20section%20video/hero%20section%20video.mp4" type="video/mp4" />
          <source src="/hero section video/hero section video.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80 z-10" />

      {/* Floating Sound Toggle Button */}
      <motion.button
        type="button"
        onClick={toggleSound}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="absolute bottom-6 right-6 z-30 flex items-center gap-2 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-2 rounded-full border border-white/20 shadow-lg cursor-pointer transition-all"
        aria-label={isMuted ? "Unmute video sound" : "Mute video sound"}
      >
        {isMuted ? (
          <>
            <VolumeX className="w-4 h-4 text-red-400" />
            <span>Sound Off</span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 text-green-400 animate-pulse" />
            <span>Sound On</span>
          </>
        )}
      </motion.button>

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
    </section>
  );
}
