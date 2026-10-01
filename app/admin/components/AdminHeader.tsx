"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Moon,
  Sun,
  RefreshCw,
  Bell,
  LogOut,
  X,
  Volume2,
  VolumeX,
  CheckCheck,
  Trash2,
  Menu,
} from "lucide-react";
import { AdminNotif } from "../AdminContext";

interface AdminHeaderProps {
  isDarkMode: boolean;
  onToggleTheme: () => void;
  loading: boolean;
  productLoading: boolean;
  onRefreshData: () => void;
  unreadNotifCount: number;
  showNotificationsModal: boolean;
  setShowNotificationsModal: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  voiceAlertEnabled: boolean;
  setVoiceAlertEnabled: (val: boolean) => void;
  notifications: AdminNotif[];
  setNotifications: React.Dispatch<React.SetStateAction<AdminNotif[]>>;
  onTestVoiceAlert: () => void;
  onSelectNotification: (notif: AdminNotif) => void;
  latestToast: AdminNotif | null;
  setLatestToast: (val: AdminNotif | null) => void;
  profileAvatarUrl: string;
  profileName: string;
  loginEmail: string;
  onOpenProfileTab: () => void;
  onOpenWhatsAppTab?: () => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  onLogout: () => void;
  onOpenMobileMenu?: () => void;
}

function groupNotificationsByTime(notifs: AdminNotif[]) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOfLast7Days = startOfToday - 6 * 86400000;
  const startOfLast30Days = startOfToday - 29 * 86400000;

  const groups: { title: string; items: AdminNotif[] }[] = [
    { title: "Today", items: [] },
    { title: "Yesterday", items: [] },
    { title: "Last 7 Days", items: [] },
    { title: "Last 30 Days", items: [] },
    { title: "Earlier", items: [] },
  ];

  notifs.forEach((n) => {
    const time = new Date(n.createdAt || Date.now()).getTime();
    if (time >= startOfToday) {
      groups[0].items.push(n);
    } else if (time >= startOfYesterday) {
      groups[1].items.push(n);
    } else if (time >= startOfLast7Days) {
      groups[2].items.push(n);
    } else if (time >= startOfLast30Days) {
      groups[3].items.push(n);
    } else {
      groups[4].items.push(n);
    }
  });

  return groups.filter((g) => g.items.length > 0);
}

export default function AdminHeader({
  isDarkMode,
  onToggleTheme,
  loading,
  productLoading,
  onRefreshData,
  unreadNotifCount,
  showNotificationsModal,
  setShowNotificationsModal,
  soundEnabled,
  setSoundEnabled,
  voiceAlertEnabled,
  setVoiceAlertEnabled,
  notifications,
  setNotifications,
  onTestVoiceAlert,
  onSelectNotification,
  profileAvatarUrl,
  profileName,
  loginEmail,
  onOpenProfileTab,
  searchQuery,
  setSearchQuery,
  onLogout,
  onOpenMobileMenu,
}: AdminHeaderProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const displayEmail = loginEmail || "admin@vodafone.pk";
  const displayName = profileName || "Vodafone Admin";
  const userInitial = displayName.charAt(0).toUpperCase() || "V";
  const groupedNotifs = groupNotificationsByTime(notifications);

  return (
    <header className="w-full font-sans">
      {/* 1. OUTER CONTAINER CARD (Floating Navbar Frame) */}
      <div
        className={`w-full rounded-2xl sm:rounded-[28px] border p-2.5 sm:p-4 lg:p-5 flex items-center justify-between gap-2 sm:gap-4 shadow-xs transition-all duration-300 ${
          isDarkMode
            ? "bg-[#111827] border-slate-800 text-white"
            : "bg-white border-slate-200/80 text-slate-900"
        }`}
      >
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open Mobile Menu"
          className={`lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 border shadow-2xs transition-all cursor-pointer ${
            isDarkMode
              ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
              : "bg-white border-slate-200/80 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        {/* 2. SEARCH PILL INPUT (Left / Center) */}
        <div className="relative flex-1 min-w-0 max-w-full sm:max-w-md flex items-center">
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-3 sm:left-4 pointer-events-none z-10" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded-full pl-9 sm:pl-11 pr-3 sm:pr-12 py-2 sm:py-2.5 text-xs font-semibold shadow-2xs border focus:outline-none focus:ring-2 focus:ring-red-500 transition-all ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400 focus:bg-slate-800"
                : "bg-white border-slate-200/80 text-slate-900 placeholder-slate-400 focus:bg-white"
            }`}
          />
          <kbd className="hidden sm:inline-block absolute right-4 text-[10px] font-mono font-black text-slate-400 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 px-2 py-0.5 rounded-md pointer-events-none">
            ⌘F
          </kbd>
        </div>

        {/* 3. RIGHT ACTION CONTROLS & PROFILE STACK */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Data Refresh Sync Button */}
          <button
            onClick={onRefreshData}
            title="Refresh Orders Data"
            className={`w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading || productLoading ? "animate-spin text-[#E60000]" : ""}`} />
          </button>

          {/* Notifications Bell Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationsModal(!showNotificationsModal)}
              title="Live Order Notifications"
              className={`w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer relative border shadow-2xs ${
                isDarkMode
                  ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {mounted && unreadNotifCount > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 absolute -top-0.5 -right-0.5 border border-white dark:border-slate-800 animate-pulse" />
              )}
            </button>

            {/* Notifications Popover Drawer - Pure White Theme with Perfect Alignment */}
            {showNotificationsModal && (
              <div className="fixed inset-x-3 top-20 sm:absolute sm:inset-auto sm:-right-16 sm:top-14 w-auto sm:w-96 bg-white border border-slate-200/90 rounded-3xl shadow-2xl z-50 overflow-hidden font-sans animate-in fade-in slide-in-from-top-2 max-h-[80vh] flex flex-col">
                <div className="p-4 bg-[#E60000] text-white flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-white" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-white">Live Order Alerts</h3>
                    {unreadNotifCount > 0 && (
                      <span className="bg-white text-[#E60000] text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                        {unreadNotifCount} New
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      title={soundEnabled ? "Sound Ring Chime Enabled" : "Sound Muted"}
                      className={`p-1.5 rounded-xl transition-all flex items-center gap-1 text-[10px] font-bold ${
                        soundEnabled ? "bg-white/20 text-white hover:bg-white/30" : "bg-black/20 text-white/60"
                      }`}
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span>Ring</span>
                    </button>

                    <button
                      onClick={() => setVoiceAlertEnabled(!voiceAlertEnabled)}
                      title={voiceAlertEnabled ? "AI Voice Alert Enabled" : "Voice Alert Muted"}
                      className={`px-2 py-1 rounded-xl transition-all flex items-center gap-1 text-[10px] font-extrabold border ${
                        voiceAlertEnabled ? "bg-white text-[#E60000] border-white shadow-xs" : "bg-black/20 text-white/60 border-transparent"
                      }`}
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Voice {voiceAlertEnabled ? "ON" : "OFF"}</span>
                    </button>

                    <button
                      onClick={() => setShowNotificationsModal(false)}
                      className="text-white/80 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between text-[11px] font-extrabold">
                  <button
                    onClick={onTestVoiceAlert}
                    className="bg-red-50 hover:bg-red-100 text-[#E60000] px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer transition-all border border-red-200/80 shadow-2xs"
                  >
                    <Volume2 className="w-3 h-3 text-[#E60000]" />
                    <span>▶ Test Voice Alert</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                      className="text-[#E60000] hover:text-[#CC0000] flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-[#E60000]" />
                      <span>Mark Read</span>
                    </button>

                    <button
                      onClick={() => setNotifications([])}
                      className="text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto bg-white [scrollbar-width:none]">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 bg-white">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#E60000]" />
                      <p className="text-xs font-black text-slate-700">No notifications yet</p>
                    </div>
                  ) : (
                    groupedNotifs.map((group) => (
                      <div key={group.title} className="border-b border-slate-100 last:border-b-0">
                        {/* Instagram-style Section Header */}
                        <div className="sticky top-0 bg-slate-50/95 backdrop-blur-xs px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 border-y border-slate-100 flex items-center justify-between z-10">
                          <span>{group.title}</span>
                          <span className="text-[9px] font-bold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded-full font-mono">
                            {group.items.length}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100">
                          {group.items.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => onSelectNotification(n)}
                              className={`p-3.5 hover:bg-red-50/50 transition-all cursor-pointer flex items-start gap-3 relative bg-white ${
                                !n.read ? "bg-red-50/60 border-l-4 border-l-[#E60000]" : ""
                              }`}
                            >
                              <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-br from-red-500 to-[#E60000] text-white flex items-center justify-center text-xs font-black shrink-0 shadow-2xs">
                                {n.customerName.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-black text-slate-900 truncate">{n.customerName}</span>
                                  <span className="text-[10px] font-bold text-slate-400 font-mono">{n.timestamp}</span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-600 truncate mt-0.5">
                                  {n.packageName} &bull; <span className="font-extrabold text-[#E60000]">Rs. {n.amount?.toLocaleString()}</span>
                                </p>
                                {n.city && (
                                  <p className="text-[10px] text-slate-400 font-medium pt-0.5">📍 {n.city}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Dark / Light Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700"
                : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />}
          </button>

          {/* User Profile Section with subtle left border line */}
          <div className="pl-1.5 sm:pl-3 border-l border-slate-200 dark:border-slate-800 flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={onOpenProfileTab}
              className="flex items-center gap-2 sm:gap-3 text-left cursor-pointer hover:opacity-90 transition-all group"
            >
              {/* Circular Avatar */}
              <div className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full bg-[#E60000] text-white font-black text-xs flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                {profileAvatarUrl ? (
                  <img src={profileAvatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  userInitial
                )}
              </div>

              <div className="hidden md:block text-left">
                <div className={`text-xs font-black leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {displayName}
                </div>
                <div className="text-[10px] text-slate-400 font-semibold leading-tight truncate max-w-[140px]">
                  {displayEmail}
                </div>
              </div>
            </button>

            {/* Logout Sign Out Button */}
            <button
              onClick={onLogout}
              title="Sign Out of Admin Console"
              className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all cursor-pointer border shadow-2xs ${
                isDarkMode
                  ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
