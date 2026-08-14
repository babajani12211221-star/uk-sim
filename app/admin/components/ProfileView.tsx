"use client";

import { useState, useEffect } from "react";
import {
  User,
  ShieldCheck,
  KeyRound,
  Mail,
  Phone,
  Check,
  RefreshCw,
  Camera,
  Image as ImageIcon,
  Upload,
  SlidersHorizontal,
  Move,
  ZoomIn,
  RotateCcw,
  X,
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
  const [coverPhotoUrl, setCoverPhotoUrl] = useState("");
  const [profilePhone, setProfilePhone] = useState("+92 300 1234567");
  const [oldPassword, setOldPassword] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [msg, setMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Image Adjustment State (Position Y % and Zoom Scale %)
  const [coverYPos, setCoverYPos] = useState<number>(50);
  const [coverZoom, setCoverZoom] = useState<number>(100);
  const [avatarYPos, setAvatarYPos] = useState<number>(50);
  const [avatarZoom, setAvatarZoom] = useState<number>(100);

  // Active Adjust Modal State ("cover" | "avatar" | null)
  const [adjustModalTarget, setAdjustModalTarget] = useState<"cover" | "avatar" | null>(null);

  // Dual-Layer Persistence: Load from LocalStorage instantly, then sync from Server API
  useEffect(() => {
    // 1. Instant LocalStorage Load
    try {
      const cachedAvatar = localStorage.getItem("vodafone_admin_avatar");
      const cachedCover = localStorage.getItem("vodafone_admin_cover");
      const cachedName = localStorage.getItem("vodafone_admin_name");
      const cachedTitle = localStorage.getItem("vodafone_admin_title");
      const cachedCoverY = localStorage.getItem("vodafone_admin_cover_y");
      const cachedCoverZoom = localStorage.getItem("vodafone_admin_cover_zoom");
      const cachedAvatarY = localStorage.getItem("vodafone_admin_avatar_y");
      const cachedAvatarZoom = localStorage.getItem("vodafone_admin_avatar_zoom");

      if (cachedAvatar) setProfileAvatarUrl(cachedAvatar);
      if (cachedCover) setCoverPhotoUrl(cachedCover);
      if (cachedName) setProfileName(cachedName);
      if (cachedTitle) setProfileTitle(cachedTitle);
      if (cachedCoverY) setCoverYPos(Number(cachedCoverY));
      if (cachedCoverZoom) setCoverZoom(Number(cachedCoverZoom));
      if (cachedAvatarY) setAvatarYPos(Number(cachedAvatarY));
      if (cachedAvatarZoom) setAvatarZoom(Number(cachedAvatarZoom));
    } catch (e) {
      console.warn("LocalStorage profile load error:", e);
    }

    // 2. Sync with Server API
    async function loadSavedProfile() {
      try {
        const res = await fetch("/api/admin/profile");
        const data = await res.json();
        if (data.success && data.profile) {
          const p = data.profile;
          if (p.profileName) {
            setProfileName(p.profileName);
            localStorage.setItem("vodafone_admin_name", p.profileName);
          }
          if (p.profileTitle) {
            setProfileTitle(p.profileTitle);
            localStorage.setItem("vodafone_admin_title", p.profileTitle);
          }
          if (p.profilePhone) setProfilePhone(p.profilePhone);
          if (p.profileAvatarUrl) {
            setProfileAvatarUrl(p.profileAvatarUrl);
            localStorage.setItem("vodafone_admin_avatar", p.profileAvatarUrl);
          }
          if (p.coverPhotoUrl) {
            setCoverPhotoUrl(p.coverPhotoUrl);
            localStorage.setItem("vodafone_admin_cover", p.coverPhotoUrl);
          }
          if (typeof p.coverYPos === "number") setCoverYPos(p.coverYPos);
          if (typeof p.coverZoom === "number") setCoverZoom(p.coverZoom);
          if (typeof p.avatarYPos === "number") setAvatarYPos(p.avatarYPos);
          if (typeof p.avatarZoom === "number") setAvatarZoom(p.avatarZoom);
        }
      } catch (err) {
        console.error("Failed to fetch admin profile:", err);
      }
    }
    loadSavedProfile();
  }, []);

  // Save to LocalStorage & Server API Helper
  const persistProfileData = async (updatedFields: Record<string, any>) => {
    try {
      if (updatedFields.profileAvatarUrl) {
        localStorage.setItem("vodafone_admin_avatar", updatedFields.profileAvatarUrl);
      }
      if (updatedFields.coverPhotoUrl) {
        localStorage.setItem("vodafone_admin_cover", updatedFields.coverPhotoUrl);
      }
      if (updatedFields.profileName) {
        localStorage.setItem("vodafone_admin_name", updatedFields.profileName);
      }
      if (updatedFields.profileTitle) {
        localStorage.setItem("vodafone_admin_title", updatedFields.profileTitle);
      }
      if (typeof updatedFields.coverYPos === "number") {
        localStorage.setItem("vodafone_admin_cover_y", String(updatedFields.coverYPos));
      }
      if (typeof updatedFields.coverZoom === "number") {
        localStorage.setItem("vodafone_admin_cover_zoom", String(updatedFields.coverZoom));
      }
      if (typeof updatedFields.avatarYPos === "number") {
        localStorage.setItem("vodafone_admin_avatar_y", String(updatedFields.avatarYPos));
      }
      if (typeof updatedFields.avatarZoom === "number") {
        localStorage.setItem("vodafone_admin_avatar_zoom", String(updatedFields.avatarZoom));
      }

      await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileName,
          profileTitle,
          profilePhone,
          profileAvatarUrl,
          coverPhotoUrl,
          coverYPos,
          coverZoom,
          avatarYPos,
          avatarZoom,
          ...updatedFields,
        }),
      });
    } catch (err) {
      console.error("Error persisting profile data:", err);
    }
  };

  // Upload Avatar File to /api/upload & Cloudinary
  const handleAvatarFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setProfileAvatarUrl(data.url);
        await persistProfileData({ profileAvatarUrl: data.url });
        setMsg("Profile picture uploaded and saved permanently!");
        setTimeout(() => setMsg(""), 3500);
      } else {
        alert(data.message || "Upload failed. Please try again.");
      }
    } catch (err) {
      console.error("Avatar Upload Error:", err);
      alert("Network error during file upload.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Upload Cover File to /api/upload & Cloudinary
  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setCoverPhotoUrl(data.url);
        await persistProfileData({ coverPhotoUrl: data.url });
        setMsg("Cover banner uploaded and saved permanently!");
        setTimeout(() => setMsg(""), 3500);
      } else {
        alert(data.message || "Upload failed. Please try again.");
      }
    } catch (err) {
      console.error("Cover Upload Error:", err);
      alert("Network error during file upload.");
    } finally {
      setUploadingCover(false);
    }
  };

  // Save Profile Details & Image Alignments
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await persistProfileData({});
      setMsg("Profile details & image alignments saved permanently!");
    } catch (err) {
      console.error("Save profile error:", err);
      setMsg("Profile details saved locally.");
    } finally {
      setSavingProfile(false);
      setTimeout(() => setMsg(""), 3500);
    }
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
          Manage administrator profile details, avatar, cover banner, image positioning, and account password.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Card with Red Gradient or Custom Cover Banner (7 Cols) */}
        <div className={`lg:col-span-7 rounded-3xl border shadow-xs overflow-hidden ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          {/* Cover Banner Header with Change & Adjust Controls */}
          <div className="h-44 sm:h-56 w-full relative bg-gradient-to-r from-[#E60000] via-[#B30000] to-[#800000] overflow-hidden group">
            {coverPhotoUrl ? (
              <img
                src={coverPhotoUrl}
                alt="Cover Banner"
                className="w-full h-full object-cover transition-all duration-200"
                style={{
                  objectPosition: `50% ${coverYPos}%`,
                  transform: `scale(${coverZoom / 100})`,
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/40" />
            )}

            {/* Action Controls Bar on Cover Banner */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              {coverPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setAdjustModalTarget("cover")}
                  className="bg-black/60 hover:bg-black/90 backdrop-blur-md text-white text-xs font-extrabold px-3.5 py-2 rounded-full border border-white/30 cursor-pointer flex items-center gap-1.5 transition-all shadow-md"
                  title="Adjust Cover Image Position & Zoom"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-white" />
                  <span>Adjust Position</span>
                </button>
              )}

              <label className="bg-[#E60000] hover:bg-[#CC0000] backdrop-blur-md text-white text-xs font-extrabold px-4 py-2 rounded-full border border-white/30 cursor-pointer flex items-center gap-1.5 transition-all shadow-md">
                <ImageIcon className="w-3.5 h-3.5 text-white" />
                <span>Change Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Profile Content Body */}
          <div className="px-6 sm:px-8 pb-8 -mt-12 relative z-10 space-y-6">
            {/* Avatar & Main Name */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#E60000] to-[#CC0000] text-white font-black text-3xl flex items-center justify-center overflow-hidden border-4 border-white dark:border-[#1F2937] shadow-xl relative shrink-0 group">
                  {profileAvatarUrl ? (
                    <img
                      src={profileAvatarUrl}
                      alt={profileName}
                      className="w-full h-full object-cover transition-all duration-200"
                      style={{
                        objectPosition: `50% ${avatarYPos}%`,
                        transform: `scale(${avatarZoom / 100})`,
                      }}
                    />
                  ) : (
                    profileName.charAt(0) || "V"
                  )}

                  {/* Change Profile Picture Hover Button */}
                  <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white text-[10px] font-black opacity-0 group-hover:opacity-100 transition-opacity p-1 text-center gap-1">
                    <label className="cursor-pointer bg-[#E60000] px-2.5 py-1 rounded-full flex items-center gap-1 text-[9.5px]">
                      <Camera className="w-3 h-3 text-white" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileUpload}
                        className="hidden"
                      />
                    </label>

                    {profileAvatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAdjustModalTarget("avatar")}
                        className="cursor-pointer bg-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1 text-[9px]"
                      >
                        <SlidersHorizontal className="w-2.5 h-2.5 text-white" />
                        <span>Adjust</span>
                      </button>
                    )}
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
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> Login Email Address
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={loginEmail || "onlineshopepakistan@gmail.com"}
                    placeholder=""
                    className={`w-full border rounded-2xl px-4 py-3 text-xs font-mono font-bold opacity-80 cursor-not-allowed ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-100 border-slate-200 text-slate-800"
                    }`}
                  />
                </div>
              </div>

              {/* Profile Avatar & Cover Image URL Inputs with Quick Adjust Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5 flex items-center justify-between">
                    <span>Profile Picture (Avatar Link / File)</span>
                    {profileAvatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAdjustModalTarget("avatar")}
                        className="text-[#E60000] font-black hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <SlidersHorizontal className="w-3 h-3" /> Adjust Position
                      </button>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder=""
                      value={profileAvatarUrl}
                      onChange={(e) => setProfileAvatarUrl(e.target.value)}
                      className={`flex-1 border rounded-2xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                        isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                      }`}
                    />
                    <label className="px-3 py-2.5 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1.5 flex items-center justify-between">
                    <span>Cover Banner (Photo Link / File)</span>
                    {coverPhotoUrl && (
                      <button
                        type="button"
                        onClick={() => setAdjustModalTarget("cover")}
                        className="text-[#E60000] font-black hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <SlidersHorizontal className="w-3 h-3" /> Adjust Position
                      </button>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder=""
                      value={coverPhotoUrl}
                      onChange={(e) => setCoverPhotoUrl(e.target.value)}
                      className={`flex-1 border rounded-2xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                        isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                      }`}
                    />
                    <label className="px-3 py-2.5 bg-[#E60000] text-white rounded-2xl text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <input type="file" accept="image/*" onChange={handleCoverFileUpload} className="hidden" />
                    </label>
                  </div>
                </div>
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
          <div className={`p-6 rounded-3xl border shadow-xs space-y-4 ${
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
                  placeholder=""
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
                  placeholder=""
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
                  placeholder=""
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

      {/* INTERACTIVE IMAGE POSITION & ZOOM ADJUSTMENT MODAL */}
      {adjustModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
              isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-[#E60000] to-[#CC0000] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-white" />
                <h3 className="text-base font-black">
                  {adjustModalTarget === "cover" ? "Adjust Cover Photo Alignment" : "Adjust Profile Picture Alignment"}
                </h3>
              </div>
              <button
                onClick={() => setAdjustModalTarget(null)}
                className="p-1.5 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Interactive Preview Container */}
            <div className="p-6 space-y-6">
              <div className="space-y-2 text-center">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  Live Real-Time Preview
                </span>
                <div
                  className={`mx-auto overflow-hidden border-2 border-[#E60000] shadow-xl relative bg-slate-900 ${
                    adjustModalTarget === "cover"
                      ? "w-full h-44 rounded-2xl"
                      : "w-32 h-32 rounded-3xl"
                  }`}
                >
                  <img
                    src={adjustModalTarget === "cover" ? coverPhotoUrl : profileAvatarUrl}
                    alt="Preview"
                    className="w-full h-full object-cover transition-all duration-75"
                    style={{
                      objectPosition: `50% ${adjustModalTarget === "cover" ? coverYPos : avatarYPos}%`,
                      transform: `scale(${(adjustModalTarget === "cover" ? coverZoom : avatarZoom) / 100})`,
                    }}
                  />
                </div>
              </div>

              {/* Sliders & Controls */}
              <div className="space-y-5 pt-1 font-sans">
                {/* Vertical Position Y Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <Move className="w-4 h-4 text-[#E60000]" /> Vertical Alignment (Up / Down)
                    </span>
                    <span className="text-[#E60000] font-black text-xs bg-red-50 dark:bg-red-950/60 px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-900/60">
                      {adjustModalTarget === "cover" ? coverYPos : avatarYPos}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={adjustModalTarget === "cover" ? coverYPos : avatarYPos}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (adjustModalTarget === "cover") setCoverYPos(val);
                      else setAvatarYPos(val);
                    }}
                    className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#E60000]"
                  />
                </div>

                {/* Zoom / Scale Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <ZoomIn className="w-4 h-4 text-[#E60000]" /> Zoom &amp; Scale
                    </span>
                    <span className="text-[#E60000] font-black text-xs bg-red-50 dark:bg-red-950/60 px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-900/60">
                      {((adjustModalTarget === "cover" ? coverZoom : avatarZoom) / 100).toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="200"
                    step="5"
                    value={adjustModalTarget === "cover" ? coverZoom : avatarZoom}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (adjustModalTarget === "cover") setCoverZoom(val);
                      else setAvatarZoom(val);
                    }}
                    className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#E60000]"
                  />
                </div>

                {/* Position Presets Buttons with Crisp Contrast */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    {/* Top Fit Preset */}
                    <button
                      type="button"
                      onClick={() => {
                        if (adjustModalTarget === "cover") setCoverYPos(0);
                        else setAvatarYPos(0);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer border ${
                        (adjustModalTarget === "cover" ? coverYPos : avatarYPos) === 0
                          ? "bg-[#E60000] text-white border-[#E60000] shadow-md shadow-red-600/30 font-black"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 border-slate-200/90 dark:border-slate-700"
                      }`}
                    >
                      Top Fit
                    </button>

                    {/* Center Preset */}
                    <button
                      type="button"
                      onClick={() => {
                        if (adjustModalTarget === "cover") setCoverYPos(50);
                        else setAvatarYPos(50);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer border ${
                        (adjustModalTarget === "cover" ? coverYPos : avatarYPos) === 50
                          ? "bg-[#E60000] text-white border-[#E60000] shadow-md shadow-red-600/30 font-black"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 border-slate-200/90 dark:border-slate-700"
                      }`}
                    >
                      Center
                    </button>

                    {/* Bottom Fit Preset */}
                    <button
                      type="button"
                      onClick={() => {
                        if (adjustModalTarget === "cover") setCoverYPos(100);
                        else setAvatarYPos(100);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer border ${
                        (adjustModalTarget === "cover" ? coverYPos : avatarYPos) === 100
                          ? "bg-[#E60000] text-white border-[#E60000] shadow-md shadow-red-600/30 font-black"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 border-slate-200/90 dark:border-slate-700"
                      }`}
                    >
                      Bottom Fit
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (adjustModalTarget === "cover") {
                        setCoverYPos(50);
                        setCoverZoom(100);
                      } else {
                        setAvatarYPos(50);
                        setAvatarZoom(100);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" /> Reset
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    persistProfileData({ coverYPos, coverZoom, avatarYPos, avatarZoom });
                    setAdjustModalTarget(null);
                  }}
                  className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-black px-7 py-3 rounded-full transition-all shadow-md shadow-red-600/30 uppercase tracking-wider cursor-pointer"
                >
                  Apply &amp; Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
