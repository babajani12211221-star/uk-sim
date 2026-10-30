"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Hero({ onOrderClick }: { onOrderClick?: () => void }) {
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const inViewRef = useRef(true);

  // Helper to attempt unmuted playback
  const tryPlayWithSound = useCallback(() => {
    const video = videoRef.current;
    if (!video || !inViewRef.current) return;

    video.volume = 1;
    video.muted = false;

    const promise = video.play();
    if (promise !== undefined) {
      promise
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay -> keep video playing muted until user interacts
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
    }
  }, []);

  // Autoplay with sound on load + user gesture fallback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // 1. Try starting unmuted immediately
    tryPlayWithSound();

    // 2. Unlock sound on FIRST user interaction anywhere on the screen
    const handleFirstInteraction = () => {
      const v = videoRef.current;
      if (inViewRef.current && v) {
        v.muted = false;
        v.volume = 1;
        v.play().then(() => {
          setIsMuted(false);
        }).catch(() => {});
      }
      removeInteractionListeners();
    };

    const removeInteractionListeners = () => {
      window.removeEventListener("pointerdown", handleFirstInteraction, true);
      window.removeEventListener("click", handleFirstInteraction, true);
      window.removeEventListener("touchstart", handleFirstInteraction, true);
      window.removeEventListener("keydown", handleFirstInteraction, true);
      window.removeEventListener("wheel", handleFirstInteraction, true);
      window.removeEventListener("scroll", handleFirstInteraction, true);
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("click", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("wheel", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("scroll", handleFirstInteraction, { capture: true, passive: true });

    return () => {
      removeInteractionListeners();
    };
  }, [tryPlayWithSound]);

  // Scroll detection: when hero leaves viewport, mute sound immediately!
  // When hero returns to viewport, resume sound automatically!
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const handleVisibilityChange = (visible: boolean) => {
      if (inViewRef.current === visible) return;
      inViewRef.current = visible;

      const video = videoRef.current;
      if (!video) return;

      if (visible) {
        // User returned to Hero section: resume sound automatically!
        video.muted = false;
        video.volume = 1;
        video.play().then(() => {
          setIsMuted(false);
        }).catch(() => {
          // If browser policy blocks unmuted, stay muted
          video.muted = true;
          setIsMuted(true);
        });
      } else {
        // User left Hero section (scrolled down): stop sound immediately!
        video.muted = true;
        setIsMuted(true);
      }
    };

    // IntersectionObserver for viewport tracking
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        handleVisibilityChange(isVisible);
      },
      { threshold: [0, 0.1, 0.2, 0.4, 0.7] }
    );

    observer.observe(heroEl);

    // Fast scroll check: ensures instant mute/unmute even during fast scrolling
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (heroRef.current) {
            const rect = heroRef.current.getBoundingClientRect();
            // Hero is considered visible if bottom is at least 80px into view and top is above bottom of screen
            const isVisible = rect.bottom > 80 && rect.top < window.innerHeight - 80;
            handleVisibilityChange(isVisible);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const toggleSound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted) {
      video.volume = 1;
      video.play().catch(() => {});
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      onClick={() => {
        // Tapping anywhere on the hero unmutes video if muted
        if (videoRef.current?.muted) {
          toggleSound();
        }
      }}
      className="relative min-h-[520px] md:min-h-[680px] lg:min-h-[760px] flex items-center justify-center overflow-hidden cursor-pointer"
    >
      {/* Background Video */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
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

      {/* Subtle Overlay to blend with dark navbar and section transitions */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60 pointer-events-none z-10" />

      {/* Visually hidden heading for SEO and accessibility */}
      <h1 className="sr-only">
        Vodafone UK, T-Mobile USA &amp; USA TikTok RPM SIM Cards in Pakistan
      </h1>

      {/* View Products & Order CTA Button */}
      <div className="absolute bottom-12 sm:bottom-10 md:bottom-12 left-1/2 -translate-x-1/2 z-20">
        <Link
          href="/products"
          onClick={(e) => e.stopPropagation()}
          className="inline-block group"
        >
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2.5 sm:gap-3 bg-[#E60000] hover:bg-[#CC0000] active:bg-[#B30000] text-white font-bold text-base sm:text-lg md:text-xl px-7 py-3 sm:px-9 sm:py-3.5 md:px-10 md:py-4 rounded-full shadow-2xl shadow-red-600/40 hover:shadow-red-600/60 transition-all duration-200 cursor-pointer select-none whitespace-nowrap"
          >
            <span>View Products &amp; Order</span>
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </motion.div>
        </Link>
      </div>

      {/* Floating Sound Toggle Button */}
      <motion.button
        type="button"
        onClick={toggleSound}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex items-center gap-2 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-2 rounded-full border border-white/20 shadow-lg cursor-pointer transition-all"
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
    </section>
  );
}
