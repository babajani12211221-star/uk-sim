"use client";

import { useState, useEffect, useMemo } from "react";
import { Order } from "../../../lib/ordersStore";
import { getWhatsAppConfirmationUrl } from "../../../lib/whatsapp";
import { ProductItem, INITIAL_MOCK_PRODUCTS } from "../../../lib/productsStore";
import {
  Plus,
  Download,
  ArrowUpRight,
  TrendingUp,
  Package,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  LayoutDashboard,
} from "lucide-react";
import Image from "next/image";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface DashboardViewProps {
  orders: Order[];
  products: ProductItem[];
  totalRevenue: number;
  dispatchedCount: number;
  pendingCount: number;
  deliveredCount: number;
  filteredOrders: Order[];
  onOpenAddProduct: () => void;
  onExportCSV: () => void;
  onSelectOrderDetails: (order: Order) => void;
  onStatusChange: (id: string, status: Order["status"]) => void;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
}

export default function DashboardView({
  orders,
  products,
  totalRevenue,
  dispatchedCount,
  pendingCount,
  deliveredCount,
  filteredOrders,
  onOpenAddProduct,
  onExportCSV,
  onSelectOrderDetails,
  onStatusChange,
  setActiveTab,
  isDarkMode,
}: DashboardViewProps) {
  const [rankFilter, setRankFilter] = useState<"all" | "sales" | "demand">("all");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  // Real-time Courier Dispatch Timer State with localStorage persistence
  const [timerSeconds, setTimerSeconds] = useState<number>(4983); // default 01:23:03
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [showTimerEdit, setShowTimerEdit] = useState<boolean>(false);
  const [customHoursInput, setCustomHoursInput] = useState<string>("01");
  const [customMinsInput, setCustomMinsInput] = useState<string>("23");

  useEffect(() => {
    // Read saved target from localStorage for real-time accuracy across page reloads
    const savedTarget = localStorage.getItem("vodafone_admin_dispatch_target_ts");
    const savedPaused = localStorage.getItem("vodafone_admin_dispatch_paused");
    if (savedTarget) {
      const targetTs = parseInt(savedTarget, 10);
      const now = Date.now();
      const diffSecs = Math.max(0, Math.floor((targetTs - now) / 1000));
      setTimerSeconds(diffSecs);
    }
    if (savedPaused === "true") {
      setTimerPaused(true);
    }
  }, []);

  // Real-time interval ticker
  useEffect(() => {
    if (timerPaused) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerPaused]);

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSetCustomTimer = (hours: number, mins: number) => {
    const totalSecs = hours * 3600 + mins * 60;
    setTimerSeconds(totalSecs);
    setTimerPaused(false);
    const targetTs = Date.now() + totalSecs * 1000;
    localStorage.setItem("vodafone_admin_dispatch_target_ts", targetTs.toString());
    localStorage.setItem("vodafone_admin_dispatch_paused", "false");
    setShowTimerEdit(false);
  };

  const handleResetTimer = () => {
    const totalSecs = parseInt(customHoursInput || "1", 10) * 3600 + parseInt(customMinsInput || "23", 10) * 60;
    setTimerSeconds(totalSecs || 4983);
    setTimerPaused(false);
    const targetTs = Date.now() + (totalSecs || 4983) * 1000;
    localStorage.setItem("vodafone_admin_dispatch_target_ts", targetTs.toString());
    localStorage.setItem("vodafone_admin_dispatch_paused", "false");
  };

  const handleTogglePause = () => {
    setTimerPaused((prev) => {
      const next = !prev;
      localStorage.setItem("vodafone_admin_dispatch_paused", next.toString());
      if (!next && timerSeconds > 0) {
        const targetTs = Date.now() + timerSeconds * 1000;
        localStorage.setItem("vodafone_admin_dispatch_target_ts", targetTs.toString());
      }
      return next;
    });
  };

  const handleRemoveTimer = () => {
    setTimerSeconds(0);
    setTimerPaused(true);
    localStorage.removeItem("vodafone_admin_dispatch_target_ts");
    localStorage.setItem("vodafone_admin_dispatch_paused", "true");
  };

  // Compute day-by-day sales trend dynamically from live orders (last 7 days)
  const weeklyAnalyticsData = useMemo(() => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayShorts = ["S", "M", "T", "W", "T", "F", "S"];
    const now = new Date();

    // Helper for YYYY-MM-DD in local time
    const getLocalDateKey = (d: Date) => {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    };

    // Robust multi-layered date extractor (VOD-YYMMDD-xxxx ID tag fallback + ISO / local timestamp)
    const getOrderDateKey = (o: Order) => {
      if (o.id) {
        const match = o.id.match(/VOD-(\d{2})(\d{2})(\d{2})-/i);
        if (match) {
          return `20${match[1]}-${match[2]}-${match[3]}`;
        }
      }
      if (o.createdAt) {
        const isoMatch = String(o.createdAt).match(/^(\d{4}-\d{2}-\d{2})/);
        if (isoMatch) return isoMatch[1];
        const d = new Date(o.createdAt);
        if (!isNaN(d.getTime())) return getLocalDateKey(d);
      }
      return "";
    };

    // Generate array for last 7 days (ending today)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      const dateStr = getLocalDateKey(d);
      const dayIdx = d.getDay();
      return {
        dateStr,
        day: dayNames[dayIdx],
        short: dayShorts[dayIdx],
        orders: 0,
        revenue: 0,
      };
    });

    // Populate counts and revenue strictly for matching days in the last 7 days
    (orders || []).forEach((o) => {
      const oDateStr = getOrderDateKey(o);
      if (!oDateStr) return;

      const found = last7Days.find((d) => d.dateStr === oDateStr);
      if (found) {
        found.orders += 1;
        found.revenue += Number(o.totalAmount) || 0;
      }
    });

    return last7Days;
  }, [orders]);

  // Processed chart data matching exact colors, proportions, capsule shapes & sizes from reference image
  const processedWeeklyAnalytics = useMemo(() => {
    const maxOrders = Math.max(...weeklyAnalyticsData.map((d) => d.orders), 0);
    return weeklyAnalyticsData.map((d, i) => {
      let barValue = d.orders;
      let fillColor = isDarkMode ? "#374151" : "#FDE4E4";

      if (maxOrders > 0) {
        if (d.orders === maxOrders) {
          fillColor = "#700000"; // Deep Dark Burgundy Maroon Red
          barValue = d.orders;
        } else if (d.orders > 0) {
          fillColor = "#D60000"; // Solid Vibrant Bright Red
          barValue = d.orders;
        } else {
          fillColor = isDarkMode ? "#374151" : "#FDE4E4"; // Soft Light Pink Capsule
          barValue = Math.max(maxOrders * 0.55, 1);
        }
      } else {
        // Demo visual replica matching reference image media_1788727889062:
        // Heights: S (5.5), M (8.5), T (7.5), W (9.5), T (6.5), F (6.0), S (9.0)
        const heights = [5.5, 8.5, 7.5, 9.5, 6.5, 6.0, 9.0];
        const colors = [
          isDarkMode ? "#374151" : "#FDE4E4", // S (Soft Light Pink)
          "#D60000",                           // M (Vivid Red)
          "#E11D74",                           // T (Vivid Bright Red)
          "#700000",                           // W (Deep Dark Maroon)
          isDarkMode ? "#374151" : "#FDE4E4", // T (Soft Light Pink)
          isDarkMode ? "#374151" : "#FDE4E4", // F (Soft Light Pink)
          "#D60000"                            // S (Vivid Red)
        ];
        barValue = heights[i];
        fillColor = colors[i];
      }

      return {
        ...d,
        barValue,
        fillColor,
      };
    });
  }, [weeklyAnalyticsData, isDarkMode]);

  const growthText = useMemo(() => {
    if (!weeklyAnalyticsData || weeklyAnalyticsData.length === 0) return "↑ +14% vs last week";
    const firstHalfRev = weeklyAnalyticsData.slice(0, 3).reduce((a, c) => a + c.revenue, 0);
    const secondHalfRev = weeklyAnalyticsData.slice(3).reduce((a, c) => a + c.revenue, 0);

    if (firstHalfRev === 0) {
      if (secondHalfRev === 0) return "↑ +14% vs last week";
      return "↑ +100% vs last week";
    }

    const diffPct = Math.round(((secondHalfRev - firstHalfRev) / firstHalfRev) * 100);
    return diffPct >= 0 ? `↑ +${diffPct}% vs last week` : `↓ ${diffPct}% vs last week`;
  }, [weeklyAnalyticsData]);

  // Dynamic Popular Packages calculation based strictly on live orders and user product inventory
  const popularPackages = useMemo(() => {
    const salesMap: Record<string, { count: number; name: string; price: number; carrier: string }> = {};

    // Get active products list from store
    const activeProductsList = products && products.length > 0 ? products : INITIAL_MOCK_PRODUCTS;

    // Populate catalog products from active inventory ONLY
    activeProductsList.forEach((p) => {
      salesMap[p.name] = {
        count: 0,
        name: p.name,
        price: p.price,
        carrier: p.category || "Vodafone UK",
      };
    });

    // Accumulate order quantities from live orders
    (orders || []).forEach((o) => {
      (o.items || []).forEach((item) => {
        if (salesMap[item.name]) {
          salesMap[item.name].count += item.qty || 1;
        }
      });
    });

    const rawList = Object.values(salesMap);

    const totalSales = rawList.reduce((acc, curr) => acc + curr.count, 0) || 1;

    // Map item with calculated demand percentage
    const mapped = rawList.map((item) => {
      const demandPct = totalSales > 1 ? Math.min(98, Math.max(0, Math.round((item.count / totalSales) * 100))) : 0;
      return { ...item, demandPct };
    });

    // Dynamic sorting based on active filter tab:
    if (rankFilter === "sales") {
      mapped.sort((a, b) => b.count - a.count);
    } else if (rankFilter === "demand") {
      mapped.sort((a, b) => b.demandPct - a.demandPct);
    } else {
      mapped.sort((a, b) => b.count - a.count);
    }

    return mapped.slice(0, 3).map((item, idx) => {
      const rank = idx + 1;

      // Consistent high-end rank numbering badges: #1 Red/Amber, #2 Dark Slate, #3 Slate
      let rankBadgeClass = "";
      if (rank === 1) {
        rankBadgeClass = "bg-[#E11D74] text-white shadow-md shadow-pink-600/30 font-black";
      } else if (rank === 2) {
        rankBadgeClass = "bg-gradient-to-br from-slate-700 to-slate-900 text-white font-black shadow-2xs";
      } else {
        rankBadgeClass = "bg-gradient-to-br from-slate-600 to-slate-800 text-white font-black shadow-2xs";
      }

      let tag = "";
      let tagBg = "";
      if (rank === 1 && item.count > 0) {
        tag = "SELLING MOST";
        tagBg = "bg-[#E11D74] text-white font-black";
      } else if (item.demandPct >= 50) {
        tag = "HIGH DEMAND";
        tagBg = "bg-pink-50 text-[#E11D74] border border-pink-200 dark:bg-pink-950/40 dark:border-pink-800 font-extrabold";
      }

      return {
        id: `pkg-${idx}-${item.name}`,
        rank,
        rankBg: rankBadgeClass,
        name: item.name,
        price: `Rs. ${item.price.toLocaleString()} • ${item.carrier}`,
        tag,
        tagBg,
        soldText: `${item.count} Sold`,
        demandText: `${item.demandPct}% Demand`,
      };
    });
  }, [orders, products, rankFilter]);

  // Calculate dynamic today's order target progress
  const todayOrdersCount = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return (orders || []).filter((o) => {
      if (!o.createdAt) return false;
      const dateStr = new Date(o.createdAt).toISOString().split("T")[0];
      return dateStr === todayStr;
    }).length;
  }, [orders]);

  const dailyTargetGoal = 10;
  const dailyTargetPct = Math.min(100, Math.round((todayOrdersCount / dailyTargetGoal) * 100));
  const totalOrdersCount = orders.length;

  return (
    <div className="space-y-6 font-sans">
      {/* Header & Filter Controls Bar matching Brand Theme */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            SIM Hub Console
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Live Cash on Delivery order pipeline, SIM inventory, &amp; dispatch tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={onExportCSV}
            className={`border text-xs font-extrabold px-5 py-2 rounded-none transition-all flex items-center gap-2 cursor-pointer shadow-2xs ${
              isDarkMode ? "border-slate-700 hover:bg-slate-800 text-slate-200" : "border-slate-700 hover:bg-slate-100 text-slate-800"
            }`}
          >
            <Download className="w-4 h-4 text-slate-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenAddProduct}
            className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-5 py-2 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>New SIM Order</span>
          </button>
        </div>
      </div>

      {/* 4 METRIC CARDS MATCHING SCREENSHOT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Solid Red TOTAL SIM ORDERS */}
        <div className="bg-[#E11D74] text-white p-6 rounded-none shadow-xl flex flex-col justify-between h-[180px] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-white/90">
              TOTAL SIM ORDERS
            </span>
            <div className="w-9 h-9 rounded-none bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="flex-1 flex items-center text-4xl font-black my-1">{totalOrdersCount}</div>
          <div className="mt-auto">
            <span className="text-[10px] font-bold bg-white/20 px-3 py-1 rounded-none inline-block">
              ↑ +0% COD Orders this week
            </span>
          </div>
        </div>

        {/* Card 2: TOTAL REVENUE (Default White -> Hover Red) */}
        <div className={`group border p-6 rounded-none shadow-2xs flex flex-col justify-between h-[180px] transition-all duration-300 hover:bg-[#E11D74] hover:border-[#E11D74] hover:text-white hover:shadow-xl cursor-pointer ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 group-hover:text-white/90 uppercase tracking-wider transition-colors duration-300">
              TOTAL REVENUE
            </span>
            <div className={`w-9 h-9 rounded-none flex items-center justify-center border transition-all duration-300 group-hover:bg-white/20 group-hover:border-white/20 group-hover:text-white shrink-0 ${
              isDarkMode ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200/80"
            }`}>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className={`flex-1 flex items-center text-2xl sm:text-3xl font-black my-1 transition-colors duration-300 group-hover:text-white ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Rs. {(totalRevenue || 0).toLocaleString()}
          </div>
          <div className="mt-auto">
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 group-hover:bg-white/20 group-hover:text-white group-hover:border-white/20 px-3 py-1 rounded-none inline-block border border-emerald-200 transition-all duration-300">
              ↑ Gross Cash on Delivery Value
            </span>
          </div>
        </div>

        {/* Card 3: IN-TRANSIT COD (Default White -> Hover Red) */}
        <div className={`group border p-6 rounded-none shadow-2xs flex flex-col justify-between h-[180px] transition-all duration-300 hover:bg-[#E11D74] hover:border-[#E11D74] hover:text-white hover:shadow-xl cursor-pointer ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 group-hover:text-white/90 uppercase tracking-wider transition-colors duration-300">
              IN-TRANSIT COD
            </span>
            <div className={`w-9 h-9 rounded-none flex items-center justify-center border transition-all duration-300 group-hover:bg-white/20 group-hover:border-white/20 group-hover:text-white shrink-0 ${
              isDarkMode ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200/80"
            }`}>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className={`flex-1 flex items-center text-4xl font-black my-1 transition-colors duration-300 group-hover:text-white ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            {dispatchedCount}
          </div>
          <div className="mt-auto">
            <span className={`text-[10px] font-bold px-3 py-1 rounded-none inline-block border transition-all duration-300 group-hover:bg-white/20 group-hover:text-white group-hover:border-white/20 ${
              isDarkMode ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-500 border-slate-200/80"
            }`}>
              Leopard &amp; TCS Dispatched
            </span>
          </div>
        </div>

        {/* Card 4: PENDING VERIFICATION (Default White -> Hover Red) */}
        <div className={`group border p-6 rounded-none shadow-2xs flex flex-col justify-between h-[180px] transition-all duration-300 hover:bg-[#E11D74] hover:border-[#E11D74] hover:text-white hover:shadow-xl cursor-pointer ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 group-hover:text-white/90 uppercase tracking-wider transition-colors duration-300">
              PENDING VERIFICATION
            </span>
            <div className="w-9 h-9 rounded-none bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center transition-all duration-300 group-hover:bg-white/20 group-hover:border-white/20 group-hover:text-white shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="flex-1 flex items-center text-4xl font-black text-amber-500 my-1 group-hover:text-white transition-colors duration-300">{pendingCount}</div>
          <div className="mt-auto">
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 group-hover:bg-white/20 group-hover:text-white group-hover:border-white/20 px-3 py-1 rounded-none inline-block border border-amber-200 transition-all duration-300">
              WhatsApp Verification Needed
            </span>
          </div>
        </div>
      </div>

      {/* MIDDLE GRID (PROJECT ANALYTICS + DAILY SALES TARGET + POPULAR SIM PACKAGES) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Project Analytics Bar Chart (5 Cols) */}
        <div className={`lg:col-span-5 p-6 rounded-none border shadow-2xs flex flex-col justify-between min-h-[290px] font-sans ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
          <div className="flex items-center justify-between pb-1">
            <div>
              <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Project Analytics
              </h3>
              <p className="text-[10.5px] font-semibold text-slate-400">Weekly SIM order dispatch volume</p>
            </div>

            <div className="flex items-center gap-2">
              <div className={`flex items-center p-0.5 rounded-none text-[9px] font-extrabold border ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200/80"}`}>
                <button
                  type="button"
                  onClick={() => setChartType("area")}
                  className={`px-2 py-0.5 rounded-none transition-all cursor-pointer ${chartType === "area" ? "bg-[#E11D74] text-white shadow-2xs" : "text-slate-400 hover:text-slate-600"
                    }`}
                >
                  Wave Graph
                </button>
                <button
                  type="button"
                  onClick={() => setChartType("bar")}
                  className={`px-2 py-0.5 rounded-none transition-all cursor-pointer ${chartType === "bar" ? "bg-[#E11D74] text-white shadow-2xs" : "text-slate-400 hover:text-slate-600"
                    }`}
                >
                  Bars
                </button>
              </div>

              <span className="text-[10px] font-extrabold text-[#E11D74] bg-pink-50 px-2.5 py-1 rounded-none border border-pink-200 shrink-0">
                {growthText}
              </span>
            </div>
          </div>

          <div className="relative h-48 pt-2">
            {chartType === "bar" && (
              /* 74% Pill Badge pinned above Tuesday matching reference screenshot */
              <div className="absolute left-[36.5%] top-[2px] -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center">
                <div className="bg-[#0F172A] text-white text-[11px] font-black px-2.5 py-0.5 rounded-none shadow-md border border-slate-800">
                  74%
                </div>
                <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-[#0F172A]" />
              </div>
            )}

            {chartType === "area" ? (
              <ResponsiveContainer width="100%" height={170}>
                <AreaChart data={weeklyAnalyticsData} margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="redGradientArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E11D74" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#E11D74" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#374151" : "#F1F5F9"} />
                  <XAxis
                    dataKey="dateStr"
                    tickFormatter={(val) => {
                      const found = weeklyAnalyticsData.find((d) => d.dateStr === val);
                      return found ? found.short : "";
                    }}
                    tick={{ fontSize: 11, fontWeight: 800, fill: isDarkMode ? "#9CA3AF" : "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fontWeight: 700, fill: isDarkMode ? "#9CA3AF" : "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ stroke: isDarkMode ? "#4B5563" : "#CBD5E1", strokeWidth: 1, strokeDasharray: "4 4" }}
                    wrapperStyle={{ outline: "none", zIndex: 100 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-none text-xs font-black shadow-2xl border border-slate-700 font-sans space-y-0.5 pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-3">
                            <p className="text-white font-extrabold text-xs whitespace-nowrap">
                              Rs. {(data.revenue || 0).toLocaleString()}
                            </p>
                            <p className="text-[#E11D74] font-bold text-[10.5px] whitespace-nowrap">
                              {data.orders} SIM {data.orders === 1 ? "Order" : "Orders"} Dispatched
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="orders" stroke="#E11D74" strokeWidth={3} fillOpacity={1} fill="url(#redGradientArea)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={175}>
                <BarChart data={processedWeeklyAnalytics} margin={{ top: 22, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#374151" : "#F1F5F9"} />
                  <XAxis
                    dataKey="dateStr"
                    tickFormatter={(val) => {
                      const found = processedWeeklyAnalytics.find((d) => d.dateStr === val);
                      return found ? found.short : "";
                    }}
                    tick={{ fontSize: 13, fontWeight: 900, fill: isDarkMode ? "#9CA3AF" : "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide={true} domain={[0, "auto"]} />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    wrapperStyle={{ outline: "none", zIndex: 100 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-[#0F172A] text-white px-3 py-1 rounded-none text-xs font-black shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-2 flex items-center justify-center border border-slate-800">
                            <span>{data.orders > 0 ? `${data.orders} Orders` : "74%"}</span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="barValue" radius={[22, 22, 22, 22]} barSize={44}>
                    {processedWeeklyAnalytics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fillColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Column 2: Daily Sales Target (3 Cols) */}
        <div className={`lg:col-span-3 p-5 sm:p-6 rounded-none border shadow-2xs flex flex-col justify-between h-[260px] font-sans ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                DAILY SALES TARGET
              </span>
              <span className="text-[10px] font-extrabold text-[#E11D74] bg-pink-50 px-2.5 py-1 rounded-none border border-pink-200">
                {dailyTargetPct}% Target Met
              </span>
            </div>

            <h4 className={`text-base font-black leading-tight pt-1 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Daily Order Pipeline
            </h4>
            <p className="text-xs font-semibold text-slate-400">
              <strong className={isDarkMode ? "text-white" : "text-slate-900"}>{todayOrdersCount} / {dailyTargetGoal} SIM Orders</strong> Placed Today
            </p>
          </div>

          <div className={`border p-3 rounded-none space-y-1.5 ${isDarkMode ? "bg-slate-800/80 border-slate-700" : "bg-slate-50 border-slate-200/80"}`}>
            <div className={`flex justify-between text-[11px] font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              <span>Daily Target Progress</span>
              <span className="text-[#E11D74] font-black">{dailyTargetPct}%</span>
            </div>
            <div className={`w-full h-2.5 rounded-none overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
              <div style={{ width: `${dailyTargetPct}%` }} className="h-full bg-[#E11D74] rounded-none transition-all duration-500" />
            </div>
          </div>

          <button
            onClick={onOpenAddProduct}
            className="w-full bg-[#E11D74] hover:bg-[#C01561] text-white text-[11px] font-extrabold py-3.5 rounded-none transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-pink-600/20 uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>ADD NEW SIM PACKAGE</span>
          </button>
        </div>

        {/* Column 3: Popular SIM Packages Rankings (4 Cols) */}
        <div className={`lg:col-span-4 p-6 rounded-none border shadow-2xs flex flex-col justify-between h-[260px] ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
          <div className="flex items-center justify-between pb-1">
            <h3 className={`text-sm font-black truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>Popular SIM Packages</h3>
            <div className={`flex items-center p-0.5 rounded-none text-[9px] font-extrabold shrink-0 ${isDarkMode ? "bg-slate-800" : "bg-slate-100"}`}>
              <button onClick={() => setRankFilter("all")} className={`px-2 py-0.5 rounded-none ${rankFilter === "all" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-400"}`}>All</button>
              <button onClick={() => setRankFilter("sales")} className={`px-2 py-0.5 rounded-none ${rankFilter === "sales" ? "bg-[#E11D74] text-white" : "text-slate-400"}`}>Top Sold</button>
              <button onClick={() => setRankFilter("demand")} className={`px-2 py-0.5 rounded-none ${rankFilter === "demand" ? "bg-[#E11D74] text-white" : "text-slate-400"}`}>Demand</button>
            </div>
          </div>

          <div className="space-y-2.5 my-auto">
            {popularPackages.map((item) => (
              <div key={item.id} className={`p-2.5 rounded-none border flex items-center justify-between gap-3 text-xs ${isDarkMode ? "bg-slate-800/80 border-slate-700" : "bg-white border-slate-100"}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-none ${item.rankBg} text-xs flex items-center justify-center shrink-0`}>
                    {item.rank}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-extrabold truncate text-xs">{item.name}</h4>
                      {item.tag && (
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-none ${item.tagBg}`}>
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold truncate">{item.price}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-black block text-[11px]">{item.soldText}</span>
                  <span className="text-[9px] font-extrabold text-pink-500">{item.demandText}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM GRID (LIVE CUSTOMER SIM ORDERS + FULFILLMENT GAUGE + COURIER DISPATCH TIMER) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Live Customer SIM Orders (5 Cols) */}
        <div className={`lg:col-span-5 p-6 rounded-none border shadow-2xs flex flex-col justify-between h-[260px] font-sans ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}>
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Live Customer SIM Orders
              </h3>
            </div>

            <button onClick={() => setActiveTab("orders")} className="text-xs font-bold text-slate-400 hover:text-[#E11D74] cursor-pointer">
              View All ({orders.length}) →
            </button>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[185px] pr-1">
            {orders.length > 0 ? (
              orders.slice(0, 3).map((order: any) => (
                <div
                  key={order.id}
                  onClick={() => onSelectOrderDetails(order as any)}
                  className={`p-2.5 rounded-none border flex items-center justify-between gap-3 text-xs cursor-pointer ${isDarkMode ? "bg-slate-800/80 border-slate-700" : "bg-slate-50/80 border-slate-200/80"
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-none bg-gradient-to-br from-pink-500 to-[#E11D74] text-white font-black text-xs flex items-center justify-center shrink-0">
                      {(order.customerName || order.name || "C").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold truncate text-xs">{order.customerName || order.name}</div>
                      <p className="text-[10px] text-slate-400 font-semibold truncate">
                        #{order.id} • {order.city} • {order.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <span className={`w-[88px] min-w-[88px] inline-flex items-center justify-center text-center text-[10px] font-extrabold py-1 rounded-none border ${order.status === "Delivered"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : order.status === "Dispatched"
                          ? "bg-blue-50 text-blue-800 border-blue-200"
                          : order.status === "Confirmed"
                            ? "bg-purple-50 text-purple-800 border-purple-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}>
                      {order.status}
                    </span>

                    <a
                      href={getWhatsAppConfirmationUrl(order)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-7 h-7 rounded-none bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-2xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                No SIM orders placed yet.
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Order Fulfillment Arc Gauge (3 Cols) */}
        {(() => {
          const tot = orders.length;
          const del = orders.filter((o) => o.status === "Delivered").length;
          const dis = orders.filter((o) => o.status === "Dispatched" || o.status === "Confirmed").length;
          const pen = orders.filter((o) => o.status === "Pending").length;
          const pct = tot > 0 ? Math.round((del / tot) * 100) : 0;

          const perimeter = 251.3; // PI * 80
          const delDash = tot > 0 ? (del / tot) * perimeter : 0;
          const disDash = tot > 0 ? (dis / tot) * perimeter : 0;
          const penDash = tot > 0 ? (pen / tot) * perimeter : 0;

          return (
            <div className={`lg:col-span-3 p-6 rounded-none border shadow-2xs flex flex-col justify-between text-left h-[260px] font-sans ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
              }`}>
              <div className="flex items-center justify-between">
                <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  Order Fulfillment
                </h3>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-none border border-slate-200 text-slate-500">
                  {tot} Total Orders
                </span>
              </div>

              <div className="relative w-48 h-24 mx-auto flex items-end justify-center my-1">
                <svg className="w-48 h-24 overflow-visible" viewBox="0 0 200 100">
                  <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#F1F5F9" strokeWidth="20" strokeLinecap="round" />
                  <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#F59E0B" strokeWidth="20" strokeLinecap="round" strokeDasharray={`${penDash} ${perimeter}`} strokeDashoffset={`-${delDash + disDash}`} />
                  <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#3B82F6" strokeWidth="20" strokeLinecap="round" strokeDasharray={`${disDash} ${perimeter}`} strokeDashoffset={`-${delDash}`} />
                  <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#E11D74" strokeWidth="20" strokeLinecap="round" strokeDasharray={`${delDash} ${perimeter}`} strokeDashoffset="0" />
                </svg>

                <div className="absolute bottom-0 text-center">
                  <span className={`text-3xl font-black block leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {pct}%
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 mt-1 block">
                    {del} of {tot} Delivered
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#E11D74]" /> Delivered ({del})
                </span>
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-none bg-blue-500" /> In-Transit ({dis})
                </span>
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-none bg-amber-500" /> Pending ({pen})
                </span>
              </div>
            </div>
          );
        })()}
        {/* Column 3: Time Tracker / Courier Dispatch Cutoff Timer (4 Cols) */}
        <div className="lg:col-span-4 bg-gradient-to-br from-[#0D0203] via-[#1A0305] to-[#280407] p-6 rounded-none text-white flex flex-col justify-between min-h-[290px] shadow-xl border border-pink-950/60 relative overflow-hidden group">
          {/* Efficient Abstract Wave Curve Overlay */}
          <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden select-none">
            <svg className="w-full h-full" viewBox="0 0 300 200" preserveAspectRatio="none">
              <path d="M-40,80 C60,-20 160,180 260,30 C360,-80 460,160 560,80 L560,300 L-40,300 Z" fill="#E11D74" />
            </svg>
          </div>

          {/* Header */}
          <div className="z-10 flex items-center justify-between">
            <h4 className="text-base font-extrabold tracking-tight text-white">
              Time Tracker
            </h4>

            <button
              type="button"
              onClick={() => setShowTimerEdit(!showTimerEdit)}
              className="text-[10px] font-extrabold bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-none border border-white/20 backdrop-blur-sm transition-all cursor-pointer select-none"
            >
              {showTimerEdit ? "Close" : "Set Time"}
            </button>
          </div>

          {showTimerEdit ? (
            /* Inline Edit Time Form */
            <div className="z-20 my-auto bg-black/80 backdrop-blur-md p-4 rounded-none border border-white/20 shadow-2xl">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="text-[9px] font-black text-slate-300 uppercase block">Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    value={customHoursInput}
                    onChange={(e) => setCustomHoursInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-none px-2.5 py-1.5 focus:outline-none focus:border-[#E11D74]"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[9px] font-black text-slate-300 uppercase block">Mins</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={customMinsInput}
                    onChange={(e) => setCustomMinsInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-none px-2.5 py-1.5 focus:outline-none focus:border-[#E11D74]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleSetCustomTimer(parseInt(customHoursInput || "0", 10), parseInt(customMinsInput || "0", 10))}
                  className="flex-1 bg-[#E11D74] hover:bg-pink-700 text-white text-[10px] font-black py-1.5 rounded-none transition-all cursor-pointer shadow-md"
                >
                  Save &amp; Start
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCustomTimer(2, 0)}
                  className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-2 py-1.5 rounded-none cursor-pointer"
                >
                  2 Hrs
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCustomTimer(4, 0)}
                  className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-2 py-1.5 rounded-none cursor-pointer"
                >
                  4 Hrs
                </button>
              </div>
            </div>
          ) : (
            /* Big Bold Clean Digital Clock matching reference screenshot 01:24:08 */
            <div className="text-center z-10 my-auto py-2">
              <div className={`text-4xl sm:text-5xl font-sans font-black tracking-tight text-white drop-shadow-2xl ${timerSeconds === 0 ? "text-pink-400 animate-pulse" : ""}`}>
                {formatTimer(timerSeconds)}
              </div>
            </div>
          )}

          {/* Bottom Timer Controls matching reference screenshot buttons */}
          <div className="z-20 flex items-center justify-center gap-4 pt-1 relative">
            {/* White Circular Pause/Play Button */}
            <button
              type="button"
              onClick={handleTogglePause}
              className="w-12 h-12 rounded-none bg-white text-[#831843] hover:bg-slate-100 active:scale-95 flex items-center justify-center shadow-2xl transition-all cursor-pointer select-none"
              title={timerPaused ? "Resume Timer" : "Pause Timer"}
            >
              {timerPaused ? (
                <Play className="w-5 h-5 fill-current text-[#831843] ml-0.5" />
              ) : (
                <Pause className="w-5 h-5 fill-current text-[#831843]" />
              )}
            </button>

            {/* Red Circular Stop/Reset Button */}
            <button
              type="button"
              onClick={handleResetTimer}
              className="w-12 h-12 rounded-none bg-[#E11D74] hover:bg-[#C01561] active:scale-95 text-white flex items-center justify-center shadow-2xl transition-all cursor-pointer select-none border border-pink-400/30"
              title="Reset Timer"
            >
              <div className="w-4 h-4 rounded-none bg-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
