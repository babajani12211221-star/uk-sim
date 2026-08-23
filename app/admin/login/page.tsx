"use client";

import { useState } from "react";
import { Lock, Mail, KeyRound, ShieldCheck, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: email.trim(), password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.location.replace("/admin/dashboard");
      } else {
        setErrorMsg(data.message || "Invalid email or password.");
      }
    } catch (err) {
      setErrorMsg("Network error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Subtle Ambient Red Background Accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-xl relative z-10 space-y-6">
        {/* Header Icon & Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-red-50 border border-red-200/80 rounded-2xl flex items-center justify-center mx-auto mb-3 text-[#E60000] shadow-2xs">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#E60000] bg-red-50 px-3 py-1 rounded-full border border-red-200/60 inline-block">
            Official Admin Portal
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Vodafone SIM Hub Admin
          </h1>
          <p className="text-xs font-semibold text-slate-400">
            Enter administrator credentials to access dashboard
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-[#E60000] text-xs font-bold animate-in fade-in">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 font-sans">
          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
              Admin Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=""
                className="w-full bg-slate-50 border border-slate-200/80 text-slate-900 text-xs font-bold rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:bg-white focus:border-[#E60000] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-4" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-50 border border-slate-200/80 text-slate-900 text-xs font-bold rounded-2xl pl-11 pr-11 py-3.5 focus:outline-none focus:bg-white focus:border-[#E60000] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-slate-500" />
                ) : (
                  <Eye className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white font-extrabold text-xs py-4 rounded-full shadow-lg shadow-red-600/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Lock className="w-4 h-4" />
              <span>{loading ? "Authenticating..." : "Sign In to Admin Dashboard"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
