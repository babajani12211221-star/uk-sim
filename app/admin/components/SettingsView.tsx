"use client";

import { useState } from "react";
import { Settings, ShieldCheck, Check, KeyRound } from "lucide-react";

interface SettingsViewProps {
  isDarkMode?: boolean;
}

export default function SettingsView({ isDarkMode }: SettingsViewProps) {
  const [storeName, setStoreName] = useState("UK SIMs Pakistan");
  const [currency, setCurrency] = useState("PKR");
  const [enableVoice, setEnableVoice] = useState(true);
  const [saved, setSaved] = useState(false);

  // Password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passMsg, setPassMsg] = useState("");

  // Password validation
  const hasMinLength = newPass.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(newPass);
  const hasNumber = /[0-9]/.test(newPass);
  const hasSpecial = /[!@#$%^&*()_+\-={}[\]|;':",./<>?`~]/.test(newPass);
  const isPasswordStrong = hasMinLength && hasLetter && hasNumber && hasSpecial;

  const [isSubmittingPass, setIsSubmittingPass] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordStrong) {
      setPassMsg("Password must be 8+ characters with letters, numbers & special characters.");
      setTimeout(() => setPassMsg(""), 4000);
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg("New passwords do not match!");
      setTimeout(() => setPassMsg(""), 3000);
      return;
    }

    setIsSubmittingPass(true);
    setPassMsg("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-profile-password",
          currentPassword: oldPassword,
          newPassword: newPass,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPassMsg("Security password updated successfully!");
        setOldPassword("");
        setNewPass("");
        setConfirmPass("");
      } else {
        setPassMsg(data.message || "Failed to update password. Check current password.");
      }
    } catch (err) {
      setPassMsg("Network error. Could not reach security server.");
    } finally {
      setIsSubmittingPass(false);
      setTimeout(() => setPassMsg(""), 4000);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="border-b border-slate-200/80 pb-4">
        <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          <Settings className="w-6 h-6 text-[#E60000]" />
          System Configuration &amp; Global Operational Rules
        </h1>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Configure store parameters, currency formatting, sound defaults, and API integration endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Global Portal Preferences */}
        <div
          className={`p-6 rounded-none border shadow-2xs space-y-5 ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}
        >
          <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
            <ShieldCheck className="w-4 h-4" /> Global Portal Preferences
          </h3>

          {saved && (
            <div className="p-3 rounded-none bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Settings saved successfully!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                Store / Portal Brand Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className={`w-full border rounded-none px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Display Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className={`w-full border rounded-none px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                >
                  <option value="PKR">PKR (Pakistani Rupee)</option>
                  <option value="USD">USD (US Dollar)</option>
                  <option value="GBP">GBP (British Pound)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Voice Alert Default
                </label>
                <select
                  value={enableVoice ? "yes" : "no"}
                  onChange={(e) => setEnableVoice(e.target.value === "yes")}
                  className={`w-full border rounded-none px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                >
                  <option value="yes">Enabled (AI Voice Synthesizer)</option>
                  <option value="no">Disabled</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-8 py-3 rounded-none transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer"
              >
                Save Configuration Settings
              </button>
            </div>
          </form>
        </div>

        {/* Right: Change Admin Password */}
        <div
          className={`p-6 rounded-none border shadow-2xs space-y-5 ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}
        >
          <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
            <KeyRound className="w-4 h-4" /> Change Admin Password
          </h3>

          {passMsg && (
            <div className={`p-3 rounded-none text-xs font-bold flex items-center gap-2 ${
              passMsg.includes("successfully")
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}>
              <Check className="w-4 h-4" />
              <span>{passMsg}</span>
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                placeholder=""
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className={`w-full border rounded-none px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                placeholder=""
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className={`w-full border rounded-none px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
              {/* Professional Password Strength Meter */}
              {newPass.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex gap-1">
                    <div className={`h-1 flex-1 rounded-none transition-all ${hasMinLength ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                    <div className={`h-1 flex-1 rounded-none transition-all ${hasLetter ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                    <div className={`h-1 flex-1 rounded-none transition-all ${hasNumber ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                    <div className={`h-1 flex-1 rounded-none transition-all ${hasSpecial ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                  </div>
                  <p className={`text-[10px] font-bold ${isPasswordStrong ? "text-emerald-600" : "text-slate-400"}`}>
                    {isPasswordStrong ? "Strong password ✓" : "Requires 8+ chars, letter, number & special character"}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                placeholder=""
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className={`w-full border rounded-none px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingPass}
              className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold py-3.5 rounded-none transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer mt-2 disabled:opacity-50"
            >
              {isSubmittingPass ? "Updating Password..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
