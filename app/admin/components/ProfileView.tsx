"use client";

import { useState } from "react";
import {
  User,
  ShieldCheck,
  KeyRound,
  Mail,
  Phone,
  MapPin,
  Lock,
  Check,
  RefreshCw,
  Camera,
  Globe,
} from "lucide-react";

interface ProfileViewProps {
  profileName: string;
  setProfileName: (val: string) => void;
  profileTitle: string;
  setProfileTitle: (val: string) => void;
  profileAvatarUrl: string;
  setProfileAvatarUrl: (val: string) => void;
  loginEmail: string;
  isDarkMode?: boolean;
}

export default function ProfileView({
  profileName,
  setProfileName,
  profileTitle,
  setProfileTitle,
  profileAvatarUrl,
  setProfileAvatarUrl,
  loginEmail,
  isDarkMode,
}: ProfileViewProps) {
  const [profilePhone, setProfilePhone] = useState("+92 300 1234567");
  const [profileLocation, setProfileLocation] = useState("Vodafone Hub, Main Shahrah-e-Faisal, Karachi");
  const [oldPassword, setOldPassword] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [msg, setMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setTimeout(() => {
      setSavingProfile(false);
      setMsg("Profile details updated successfully!");
      setTimeout(() => setMsg(""), 3000);
    }, 600);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setMsg("New passwords do not match!");
      return;
    }
    setMsg("Security password updated successfully!");
    setOldPassword("");
    setNewPass("");
    setConfirmPass("");
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="border-b border-slate-200/80 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <User className="w-6 h-6 text-[#E60000]" />
            Executive Admin Profile &amp; Security Console
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Manage administrator credentials, 2FA security, location preferences, and access logs.
          </p>
        </div>

        <span className="text-xs font-black uppercase text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 shadow-2xs self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Super Admin Access</span>
        </span>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identity & Contact Card (6 Cols) */}
        <div className={`lg:col-span-6 p-6 rounded-3xl border shadow-2xs space-y-5 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
              <ShieldCheck className="w-4 h-4" /> Personal Identity &amp; Contact
            </h3>
            <span className="text-[10px] font-mono font-bold text-slate-400">ID: ADM-78601</span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            {/* Avatar Header */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#E60000] to-[#CC0000] text-white font-black text-2xl flex items-center justify-center overflow-hidden border-2 border-white dark:border-slate-800 shadow-xl relative shrink-0">
                {profileAvatarUrl ? (
                  <img src={profileAvatarUrl} alt={profileName} className="w-full h-full object-cover" />
                ) : (
                  profileName.charAt(0) || "V"
                )}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400">
                  Avatar Image Link
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={profileAvatarUrl}
                  onChange={(e) => setProfileAvatarUrl(e.target.value)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                Administrator Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                Executive Title / Role
              </label>
              <input
                type="text"
                required
                value={profileTitle}
                onChange={(e) => setProfileTitle(e.target.value)}
                className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            {/* Phone & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" /> Phone Number
                </label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" /> Login Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={loginEmail || "agha.irtiza.rizvi@gmail.com"}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-mono font-bold opacity-75 cursor-not-allowed ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" /> Regional Hub Office Address
              </label>
              <input
                type="text"
                value={profileLocation}
                onChange={(e) => setProfileLocation(e.target.value)}
                className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-6 py-3 rounded-full transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer flex items-center gap-2"
            >
              {savingProfile ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save Profile Details"}
            </button>
          </form>
        </div>

        {/* Right Column: Security, 2FA & Password Update (6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Security & 2FA Status Card */}
          <div className={`p-6 rounded-3xl border shadow-2xs space-y-4 ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
            <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
              <Lock className="w-4 h-4" /> Account Security &amp; 2FA Authentication
            </h3>

            <div className="space-y-3 text-xs">
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                isDarkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200/80"
              }`}>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block">2-Factor Authentication (OTP)</span>
                  <span className="text-[10px] text-slate-400 font-semibold">Resend Email OTP Verification Active</span>
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-200">
                  ENABLED
                </span>
              </div>

              <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                isDarkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200/80"
              }`}>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block">Active Edge Session IP</span>
                  <span className="text-[10px] font-mono text-slate-400 font-bold">182.185.241.10 (Karachi, Pakistan)</span>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600">
                  <Globe className="w-3.5 h-3.5" /> Live Session
                </span>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className={`p-6 rounded-3xl border shadow-2xs space-y-4 ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
            <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
              <KeyRound className="w-4 h-4" /> Change Admin Password
            </h3>

            <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your existing password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold py-3.5 rounded-full transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer"
              >
                Update Password &amp; Invalidate Sessions
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
