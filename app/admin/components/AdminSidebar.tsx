"use client";

import {
  Wifi,
  ChevronLeft,
  LayoutDashboard,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  Package,
  MessageCircle,
  User,
  Settings,
  Globe,
  LogOut,
  TrendingUp,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  isDarkMode: boolean;
  ordersCount: number;
  pendingCount: number;
  dispatchedCount: number;
  deliveredCount: number;
  productsCount: number;
  blogsCount: number;
  profileName: string;
  profileTitle: string;
  profileAvatarUrl: string;
  onLogout: () => void;
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  sidebarCollapsed,
  setSidebarCollapsed,
  isDarkMode,
  ordersCount,
  pendingCount,
  dispatchedCount,
  deliveredCount,
  productsCount,
  blogsCount = 0,
  onLogout,
}: AdminSidebarProps) {
  // Helper to render navigation item: INACTIVE items use simple clean icons, ACTIVE items get red circle icon + indicator line + pink pill background
  const renderNavItem = (
    tabKey: string,
    label: string,
    IconComponent: any,
    badge?: React.ReactNode
  ) => {
    const isActive = activeTab === tabKey;
    return (
      <div key={tabKey} className="relative group">
        <button
          onClick={() => setActiveTab(tabKey)}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer relative outline-none focus:outline-none select-none ${isActive
              ? isDarkMode
                ? "bg-slate-800 text-white shadow-xs font-black"
                : "bg-red-50/90 text-[#E60000] shadow-2xs border border-red-200/60 font-black"
              : isDarkMode
                ? "text-slate-300 hover:bg-red-950/30 hover:text-red-400"
                : "text-slate-700 hover:bg-red-50/70 hover:text-[#E60000]"
            }`}
        >
          {isActive && (
            <span className="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full bg-[#E60000]" />
          )}
          <div className="flex items-center gap-3 min-w-0">
            {isActive ? (
              <div className="w-7 h-7 rounded-xl bg-[#E60000] text-white flex items-center justify-center shrink-0 shadow-xs">
                <IconComponent className="w-4 h-4" />
              </div>
            ) : (
              <IconComponent className={`w-4 h-4 shrink-0 transition-colors ${isDarkMode
                  ? "text-slate-400 group-hover:text-red-400"
                  : "text-slate-500 group-hover:text-[#E60000]"
                }`} />
            )}
            {!sidebarCollapsed && <span className="truncate">{label}</span>}
          </div>
          {!sidebarCollapsed && badge && <div className="shrink-0 ml-1">{badge}</div>}
        </button>

        {/* When collapsed, show tooltip pill on hover */}
        {sidebarCollapsed && (
          <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
            <div className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-xl border flex items-center gap-2 ${
              isDarkMode
                ? "bg-slate-900 text-slate-100 border-slate-700"
                : "bg-slate-900 text-white border-slate-800"
            }`}>
              <span>{label}</span>
              {badge}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={`h-full overflow-y-auto transition-all duration-300 shrink-0 font-sans flex flex-col justify-between rounded-[36px] p-4 border shadow-2xs [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${sidebarCollapsed ? "w-20" : "w-[270px]"
        } ${isDarkMode
          ? "bg-[#111827] border-slate-800 text-white"
          : "bg-white border-slate-200/80 text-slate-900"
        }`}
    >
      <div className="space-y-6">
        {/* Logo & Sidebar Toggle Header (Gemini Style with Hover Pill) */}
        <div className="relative flex items-center justify-between px-1 pt-1">
          {sidebarCollapsed ? (
            /* Collapsed Header: Toggle Icon Button with "Open sidebar" hover pill */
            <div className="relative group w-full flex justify-center">
              <button
                onClick={() => setSidebarCollapsed(false)}
                aria-label="Open sidebar"
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all cursor-pointer border shadow-xs ${
                  isDarkMode
                    ? "bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white"
                    : "bg-slate-100 border-slate-200/90 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                <PanelLeftOpen className="w-5 h-5" />
              </button>

              {/* Hover Tooltip Pill "Open sidebar" */}
              <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                <div className={`px-4 py-2 rounded-2xl text-xs font-extrabold shadow-2xl border flex items-center gap-1.5 ${
                  isDarkMode
                    ? "bg-slate-900 text-slate-100 border-slate-700"
                    : "bg-slate-900 text-white border-slate-800"
                }`}>
                  Open sidebar
                </div>
              </div>
            </div>
          ) : (
            /* Expanded Header: Logo + "Close sidebar" icon button with hover pill */
            <>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#E60000] text-white flex items-center justify-center font-black shadow-md shadow-red-600/30 shrink-0">
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`text-lg font-black tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    Vodafone
                  </h2>
                  <span className="text-[9px] font-extrabold text-[#E60000] tracking-widest uppercase block mt-0.5">
                    PAKISTAN HUB
                  </span>
                </div>
              </div>

              <div className="relative group">
                <button
                  onClick={() => setSidebarCollapsed(true)}
                  aria-label="Close sidebar"
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer border ${
                    isDarkMode
                      ? "bg-slate-800/80 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700"
                      : "bg-slate-100 border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>

                {/* Hover Tooltip Pill "Close sidebar" */}
                <div className="pointer-events-none absolute right-0 top-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                  <div className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-lg border ${
                    isDarkMode
                      ? "bg-slate-900 text-slate-100 border-slate-700"
                      : "bg-slate-900 text-white border-slate-800"
                  }`}>
                    Close sidebar
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* SECTION 1: CORE OPERATIONS */}
        <div className="space-y-1.5">
          {!sidebarCollapsed && (
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3 py-1">
              CORE OPERATIONS
            </h3>
          )}

          {renderNavItem("dashboard", "Dashboard", LayoutDashboard)}

          {renderNavItem(
            "orders",
            "All SIM Orders",
            ShoppingBag,
            <span className="bg-slate-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
              {ordersCount}
            </span>
          )}

          {renderNavItem(
            "pending",
            "Pending COD",
            Clock,
            <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-200">
              {pendingCount}
            </span>
          )}

          {renderNavItem(
            "dispatched",
            "Courier In-Transit",
            Truck,
            <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-blue-200">
              {dispatchedCount}
            </span>
          )}

          {renderNavItem(
            "delivered",
            "Completed Deliveries",
            CheckCircle2,
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-200">
              {deliveredCount}
            </span>
          )}
        </div>

        {/* SECTION 2: SIM CATALOG & INVENTORY */}
        <div className="space-y-1.5">
          {!sidebarCollapsed && (
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3 py-1">
              SIM CATALOG &amp; INVENTORY
            </h3>
          )}

          {renderNavItem(
            "catalog",
            "Manage SIM Catalog",
            Package,
            <span className="bg-[#E60000] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
              {productsCount}
            </span>
          )}

          {renderNavItem("analytics", "Sales & Analytics", TrendingUp)}

          {renderNavItem(
            "blog",
            "Blog Articles",
            FileText,
            <span className="bg-purple-100 text-purple-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-purple-200">
              {blogsCount}
            </span>
          )}
        </div>

        {/* SECTION 3: CUSTOMER & SYSTEM */}
        <div className="space-y-1.5">
          {!sidebarCollapsed && (
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3 py-1">
              CUSTOMER &amp; SYSTEM
            </h3>
          )}

          {renderNavItem("whatsapp", "WhatsApp Console", MessageCircle)}

          {renderNavItem("profile", "Admin Profile", User)}

          {renderNavItem("settings", "System Settings", Settings)}

          {/* Live Storefront Link */}
          <Link
            href="/"
            target="_blank"
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all group outline-none focus:outline-none select-none ${isDarkMode
                ? "text-slate-300 hover:bg-red-950/30 hover:text-red-400"
                : "text-slate-700 hover:bg-red-50/70 hover:text-[#E60000]"
              }`}
          >
            <Globe className={`w-4 h-4 shrink-0 transition-colors ${isDarkMode
                ? "text-slate-400 group-hover:text-red-400"
                : "text-slate-500 group-hover:text-[#E60000]"
              }`} />
            {!sidebarCollapsed && <span>Live Storefront</span>}
          </Link>

          {/* Logout */}
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer group outline-none focus:outline-none select-none ${isDarkMode
                ? "text-slate-300 hover:bg-red-950/30 hover:text-red-400"
                : "text-slate-700 hover:bg-red-50/70 hover:text-[#E60000]"
              }`}
          >
            <LogOut className={`w-4 h-4 shrink-0 transition-colors ${isDarkMode
                ? "text-slate-400 group-hover:text-red-400"
                : "text-slate-500 group-hover:text-[#E60000]"
              }`} />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Bottom Dark Rider Console Widget */}
      {!sidebarCollapsed && (
        <div className="bg-[#0E141D] text-white p-4 rounded-3xl mt-6 space-y-3 relative overflow-hidden shadow-lg border border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#E60000] text-white flex items-center justify-center font-bold">
              <Wifi className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black tracking-tight text-white leading-tight">
                Vodafone Rider Console
              </h4>
              <p className="text-[9.5px] font-medium text-slate-400 mt-0.5">
                TCS &amp; Leopard Dispatch Network Active
              </p>
            </div>
          </div>

          <button className="w-full bg-[#E60000] hover:bg-[#CC0000] text-white text-[10.5px] font-black py-2.5 rounded-2xl transition-all shadow-md shadow-red-600/30 uppercase tracking-wider cursor-pointer">
            Download Dispatch App
          </button>
        </div>
      )}
    </aside>
  );
}
