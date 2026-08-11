"use client";

import { useState } from "react";
import {
  User,
  ShieldCheck,
  KeyRound,
  Mail,
  Phone,
  Check,
  RefreshCw,
  Camera,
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
      {/* Header Title */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
          <User className="w-6 h-6 text-[#E60000]" />
          Executive Admin Profile &amp; Account Settings
        </h1>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Manage administrator profile details, avatar, and account password.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Card with Red Gradient Cover Banner (7 Cols) */}
        <div className={`lg:col-span-7 rounded-3xl border shadow-2xs overflow-hidden ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          {/* Stylish Cover Banner Header */}
          <div className="h-40 sm:h-48 w-full relative bg-gradient-to-r from-[#E60000] via-[#B30000] to-[#800000] overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/40" />
            <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/20">
              Super Admin Portal
            </div>
          </div>

          {/* Profile Content Body */}
          <div className="px-6 sm:px-8 pb-8 -mt-12 relative z-10 space-y-6">
            {/* Avatar & Main Name */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#E60000] to-[#CC0000] text-white font-black text-3xl flex items-center justify-center overflow-hidden border-4 border-white dark:border-[#1F2937] shadow-xl relative shrink-0">
                  {profileAvatarUrl ? (
                    <img src={profileAvatarUrl} alt={profileName} className="w-full h-full object-cover" />
                  ) : (
                    profileName.charAt(0) || "V"
                  )}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </div>

                <div className="mb-1">
                  <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {profileName}
                  </h2>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">
                    {profileTitle}
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-slate-400 self-start sm:self-auto bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-700">
                ID: ADM-78601
              </span>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSaveProfile} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                    Administrator Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className={`w-full border rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                    Executive Title / Role
                  </label>
                  <input
                    type="text"
                    required
                    value={profileTitle}
                    onChange={(e) => setProfileTitle(e.target.value)}
                    className={`w-full border rounded-2xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#E60000] ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
                  </label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className={`w-full border rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#E60000] ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> Login Email
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={loginEmail || "agha.irtiza.rizvi@gmail.com"}
                    className={`w-full border rounded-2xl px-4 py-3 text-xs font-mono font-bold opacity-75 cursor-not-allowed ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-600"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                  Avatar Image Link (URL)
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={profileAvatarUrl}
                  onChange={(e) => setProfileAvatarUrl(e.target.value)}
                  className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-7 py-3.5 rounded-full transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer flex items-center gap-2"
                >
                  {savingProfile ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save Profile Details"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Change Admin Password Card (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-3xl border shadow-2xs space-y-4 ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
            <h3 className="text-sm font-black flex items-center gap-2 text-[#E60000]">
              <KeyRound className="w-4 h-4" /> Change Admin Password
            </h3>

            <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your existing password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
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
                  minLength={6}
                  placeholder="Min 6 characters"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className={`w-full border rounded-2xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold py-3.5 rounded-full transition-all shadow-md shadow-red-600/20 uppercase tracking-wider cursor-pointer mt-2"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
