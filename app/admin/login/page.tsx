"use client";

import { useState } from "react";
import { Lock, Mail, KeyRound, ShieldCheck, Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function AdminLoginPage() {
  const [mode, setMode] = useState<"login" | "forgot" | "reset">("login");

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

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
    } catch {
      setErrorMsg("Network error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "forgot-password", email: email.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMsg(data.message || `Security OTP sent to ${email}. Please check your inbox.`);
        setMode("reset");
      } else {
        setErrorMsg(data.message || "Failed to send OTP code.");
      }
    } catch {
      setErrorMsg("Network error sending OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset-password", otp: otp.trim(), newPassword }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMsg("Password reset successfully! Please sign in with your new password.");
        setPassword("");
        setOtp("");
        setNewPassword("");
        setMode("login");
      } else {
        setErrorMsg(data.message || "Failed to reset password. Check your OTP.");
      }
    } catch {
      setErrorMsg("Network error resetting password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Ambient Red Background Accent */}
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
            {mode === "login"
              ? "Vodafone SIM Hub Admin"
              : mode === "forgot"
              ? "Reset Admin Password"
              : "Enter OTP Verification"}
          </h1>
          <p className="text-xs font-semibold text-slate-400">
            {mode === "login"
              ? "Enter administrator credentials to access dashboard"
              : mode === "forgot"
              ? "Enter registered admin email to receive 6-digit OTP code"
              : "Enter OTP code from your email & set a new password"}
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-[#E60000] text-xs font-bold animate-in fade-in">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. LOGIN FORM */}
        {mode === "login" && (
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
                  placeholder="sweetsameer135@gmail.com"
                  className="w-full bg-slate-50 border border-slate-200/80 text-slate-900 text-xs font-bold rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:bg-white focus:border-[#E60000] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-extrabold uppercase text-slate-400">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setMode("forgot");
                  }}
                  className="text-xs font-bold text-[#E60000] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative flex items-center">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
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
        )}

        {/* 2. FORGOT PASSWORD REQUEST FORM */}
        {mode === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4 font-sans">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
                Registered Admin Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sweetsameer135@gmail.com"
                  className="w-full bg-slate-50 border border-slate-200/80 text-slate-900 text-xs font-bold rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:bg-white focus:border-[#E60000] transition-all"
                />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white font-extrabold text-xs py-4 rounded-full shadow-lg shadow-red-600/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                <span>{loading ? "Sending Security Code..." : "Send Verification OTP"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setMode("login");
                }}
                className="w-full text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Admin Sign In</span>
              </button>
            </div>
          </form>
        )}

        {/* 3. RESET PASSWORD FORM (OTP + NEW PASSWORD) */}
        {mode === "reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4 font-sans">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
                6-Digit Security OTP Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full bg-slate-50 border border-slate-200/80 text-slate-900 text-center tracking-widest text-lg font-mono font-bold rounded-2xl py-3 focus:outline-none focus:bg-white focus:border-[#E60000] transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
                New Admin Password
              </label>
              <div className="relative flex items-center">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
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

            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white font-extrabold text-xs py-4 rounded-full shadow-lg shadow-red-600/20 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                <span>{loading ? "Updating Password..." : "Reset Password & Sign In"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setMode("login");
                }}
                className="w-full text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Admin Sign In</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
