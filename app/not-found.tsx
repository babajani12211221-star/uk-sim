"use client";

import { motion } from "framer-motion";
import { Home, ShoppingCart } from "lucide-react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between selection:bg-[#E11D74] selection:text-white">
      {/* Header */}
      <header>
        <Navbar />
      </header>

      {/* Main Content Container */}
      <main className="flex-1 relative flex items-center justify-center py-20 sm:py-28 px-4 overflow-hidden">
        {/* Subtle Architectural Dot Pattern Background */}
        <div
          className="absolute inset-0 opacity-[0.35] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#cbd5e1 1.2px, transparent 1.2px)`,
            backgroundSize: `24px 24px`,
          }}
        />

        <div className="relative z-10 max-w-xl mx-auto text-center space-y-7">


          {/* 404 Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-2 select-none"
          >
            <h1 className="text-7xl sm:text-8xl md:text-9xl font-black text-slate-900 tracking-tight leading-none">
              404
            </h1>
          </motion.div>

          {/* Title & Description */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-3"
          >
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              We couldn&apos;t find that page
            </h2>
            <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
              The page you are looking for might have been removed, renamed, or is temporarily unavailable.
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"
          >
            <Link
              href="/"
              className="w-full sm:w-auto bg-[#E11D74] hover:bg-[#C01561] text-white px-7 py-3.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 group cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Return to Homepage
            </Link>

            <Link
              href="/products"
              className="w-full sm:w-auto bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 px-7 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#E11D74]" />
              Browse SIM Cards
            </Link>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
