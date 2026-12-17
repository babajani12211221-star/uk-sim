"use client";

import { useState, useMemo } from "react";
import { Order } from "../../../lib/ordersStore";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Download,
  Calendar,
  Building2,
  PackageCheck,
  CheckCircle2,
  Clock,
  Truck,
  Award,
  BarChart3,
  AreaChart as AreaChartIcon,
  MoreHorizontal,
  Plus,
  Target,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface AnalyticsViewProps {
  orders: Order[];
  calcTotalRevenue?: number;
  calcNetProfit?: number;
  calcProfitMarginPct?: number;
  calcCOGS?: number;
  calcAOV?: number;
  liveAnalytics?: {
    cityBreakdown: Array<{ city: string; count: number; percentage: number }>;
    visitors?: Array<{ id: string; city: string; path: string; device: string }>;
  };
  isDarkMode: boolean;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AVAILABLE_YEARS = [2024, 2025, 2026, 2027];
const TARGET_REVENUE_PKR = 50000;

export default function AnalyticsView({
  orders = [],
  isDarkMode,
}: AnalyticsViewProps) {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [cityTabFilter, setCityTabFilter] = useState<string>("all");

  // 1. DYNAMICALLY FILTER ORDERS BY SELECTED MONTH & YEAR
  const monthlyOrders = useMemo(() => {
    if (!Array.isArray(orders)) return [];
    return orders.filter((o) => {
      if (!o.createdAt) return false;
      const d = new Date(o.createdAt);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [orders, selectedMonth, selectedYear]);

  // 2. PREVIOUS MONTH COMPARISON FOR MOM BADGES
  const previousMonth = selectedMonth === 0 ? 11 : selectedMonth - 1;
  const previousYear = selectedMonth === 0 ? selectedYear - 1 : selectedYear;

  const previousMonthlyOrders = useMemo(() => {
    if (!Array.isArray(orders)) return [];
    return orders.filter((o) => {
      if (!o.createdAt) return false;
      const d = new Date(o.createdAt);
      return d.getMonth() === previousMonth && d.getFullYear() === previousYear;
    });
  }, [orders, previousMonth, previousYear]);

  // 3. KEY METRICS CALCULATIONS
  const totalGrossRevenue = useMemo(
    () => monthlyOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    [monthlyOrders]
  );

  const prevGrossRevenue = useMemo(
    () => previousMonthlyOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    [previousMonthlyOrders]
  );

  const totalOrdersCount = monthlyOrders.length;
  const prevOrdersCount = previousMonthlyOrders.length;

  const monthlyAOV = useMemo(
    () => (totalOrdersCount > 0 ? Math.round(totalGrossRevenue / totalOrdersCount) : 0),
    [totalGrossRevenue, totalOrdersCount]
  );

  // Goal percentage calculation
  const salesGoalPercentage = useMemo(() => {
    if (totalGrossRevenue === 0) return 0;
    return Math.min(100, Math.round((totalGrossRevenue / TARGET_REVENUE_PKR) * 100));
  }, [totalGrossRevenue]);

  // Month-over-Month (MoM) Percentage Calculations
  const revenueMoM = useMemo(() => {
    if (prevGrossRevenue === 0) return totalGrossRevenue > 0 ? 100 : 0;
    return Number((((totalGrossRevenue - prevGrossRevenue) / prevGrossRevenue) * 100).toFixed(1));
  }, [totalGrossRevenue, prevGrossRevenue]);

  const ordersMoM = useMemo(() => {
    if (prevOrdersCount === 0) return totalOrdersCount > 0 ? 100 : 0;
    return Number((((totalOrdersCount - prevOrdersCount) / prevOrdersCount) * 100).toFixed(1));
  }, [totalOrdersCount, prevOrdersCount]);

  // Fulfillment Breakdown
  const deliveredCount = useMemo(
    () => monthlyOrders.filter((o) => o.status === "Delivered").length,
    [monthlyOrders]
  );

  const dispatchedCount = useMemo(
    () => monthlyOrders.filter((o) => o.status === "Dispatched" || o.status === "Confirmed").length,
    [monthlyOrders]
  );

  const pendingCount = useMemo(
    () => monthlyOrders.filter((o) => o.status === "Pending").length,
    [monthlyOrders]
  );

  const fulfillmentRate = useMemo(
    () => (totalOrdersCount > 0 ? Math.round((deliveredCount / totalOrdersCount) * 100) : 0),
    [deliveredCount, totalOrdersCount]
  );

  // 4. DAILY DUAL BAR CHART DATA
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();

  const dailyAnalyticsData = useMemo(() => {
    const dataMap: Record<number, { day: string; dateNum: number; revenue: number; orders: number }> = {};

    for (let i = 1; i <= daysInMonth; i++) {
      dataMap[i] = {
        day: `${i}`,
        dateNum: i,
        revenue: 0,
        orders: 0,
      };
    }

    monthlyOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      const dayNum = d.getDate();
      if (dataMap[dayNum]) {
        dataMap[dayNum].revenue += o.totalAmount || 0;
        dataMap[dayNum].orders += 1;
      }
    });

    return Object.values(dataMap);
  }, [monthlyOrders, selectedMonth, selectedYear, daysInMonth]);

  // Processed chart data matching Y-Axis volume scale [0, 5, 10, 15, 20, 25, 30] and X-Axis month dates (1..daysInMonth)
  const processedAnalyticsData = useMemo(() => {
    const rawOrders = dailyAnalyticsData.map((d) => d.orders);
    const maxOrders = Math.max(...rawOrders, 0);

    return dailyAnalyticsData.map((d) => {
      let barValue = d.orders;
      let fillColor = isDarkMode ? "#374151" : "#FDE4E4"; // soft light pink/red for 0 orders

      if (maxOrders > 0) {
        if (d.orders === maxOrders && d.orders > 0) {
          fillColor = "#700000"; // Deep Dark Burgundy Maroon Red
          barValue = d.orders;
        } else if (d.orders > 0) {
          fillColor = "#D60000"; // Solid Vibrant Bright Red
          barValue = d.orders;
        } else {
          fillColor = isDarkMode ? "#374151" : "#FDE4E4"; // Soft Light Pink Capsule for 0 volume
          barValue = 0.8; // subtle baseline pill height on 0..30 scale
        }
      } else {
        // Demo visual replica if orders in local database are currently 0:
        const demoValues: Record<number, { val: number; col: string }> = {
          2: { val: 2, col: "#D60000" },
          3: { val: 3, col: "#E11D74" },
          4: { val: 1, col: "#D60000" },
          5: { val: 2, col: "#D60000" },
          6: { val: 3, col: "#700000" },
        };
        if (demoValues[d.dateNum]) {
          barValue = demoValues[d.dateNum].val;
          fillColor = demoValues[d.dateNum].col;
        } else {
          barValue = 0.8;
          fillColor = isDarkMode ? "#374151" : "#FDE4E4";
        }
      }

      return {
        ...d,
        barValue,
        fillColor,
      };
    });
  }, [dailyAnalyticsData, isDarkMode]);

  // 5. TOP 3 BEST-SELLING SIM PACKAGES OF THE MONTH
  const topBestSellingPackages = useMemo(() => {
    const map: Record<string, { name: string; units: number; revenue: number }> = {};

    monthlyOrders.forEach((o) => {
      const packageName = o.items?.[0]?.name || "Vodafone UK SIM Package";
      if (!map[packageName]) {
        map[packageName] = { name: packageName, units: 0, revenue: 0 };
      }
      map[packageName].units += 1;
      map[packageName].revenue += o.totalAmount || 0;
    });

    const sorted = Object.values(map).sort((a, b) => b.units - a.units);

    const defaultFallbackPackages = [
      { name: "Official Vodafone UK Pay-As-You-Go SIM Card", units: 0, revenue: 0 },
      { name: "Official T-Mobile USA Pay-As-You-Go SIM Card", units: 0, revenue: 0 },
      { name: "USA SIM Card for TikTok Target & RPM", units: 0, revenue: 0 },
    ];

    const result = sorted.slice(0, 3);
    while (result.length < 3) {
      const fb = defaultFallbackPackages[result.length];
      result.push(fb);
    }

    return result;
  }, [monthlyOrders]);

  // 6. PAKISTANI CITY DISTRIBUTION FOR SELECTED MONTH
  const monthlyCityDistribution = useMemo(() => {
    const map: Record<string, { count: number; revenue: number }> = {};
    monthlyOrders.forEach((o) => {
      const city = o.city ? o.city.trim() : "Karachi";
      if (!map[city]) map[city] = { count: 0, revenue: 0 };
      map[city].count += 1;
      map[city].revenue += o.totalAmount || 0;
    });

    const total = monthlyOrders.length || 1;
    const list = Object.entries(map)
      .map(([city, data]) => ({
        city,
        count: data.count,
        revenue: data.revenue,
        percentage: Math.round((data.count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    if (list.length === 0) {
      return [
        { city: "Karachi", count: 0, revenue: 0, percentage: 0 },
        { city: "Lahore", count: 0, revenue: 0, percentage: 0 },
        { city: "Islamabad", count: 0, revenue: 0, percentage: 0 },
      ];
    }
    return list;
  }, [monthlyOrders]);

  // Filtered city table rows
  const filteredCityRows = useMemo(() => {
    if (cityTabFilter === "all") return monthlyCityDistribution;
    return monthlyCityDistribution.filter((c) => c.city.toLowerCase() === cityTabFilter.toLowerCase());
  }, [monthlyCityDistribution, cityTabFilter]);

  // 7. FILTERED MONTHLY CSV EXPORT HANDLER
  const handleExportMonthlyCSV = () => {
    if (monthlyOrders.length === 0) {
      alert(`No order records found for ${MONTH_NAMES[selectedMonth]} ${selectedYear}.`);
      return;
    }

    const headers = "Order ID,Customer Name,Phone,Email,City,Address,Package Name,Total Amount (PKR),Status,Date Created\n";
    const rows = monthlyOrders
      .map((o) => {
        const pkgName = o.items?.[0]?.name || "Vodafone SIM Card";
        const dateFormatted = new Date(o.createdAt).toLocaleDateString();
        const cleanEmail = o.email && !o.email.includes("@whatsapp.com") ? o.email : "";
        return `"${o.id}","${o.customerName}","${o.phone}","${cleanEmail}","${o.city}","${o.address.replace(/"/g, '""')}","${pkgName}","${o.totalAmount}","${o.status}","${dateFormatted}"`;
      })
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Vodafone_Monthly_Analytics_${MONTH_NAMES[selectedMonth]}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. TOP HEADER & ACTION CONTROLS MATCHING BRAND THEME */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <BarChart3 className="w-6 h-6 text-[#E11D74] shrink-0" />
            <span>Sales &amp; Geo-Analytics Hub</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Monthly gross revenue, target goals, order volume trends, and regional Pakistani analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Month Selector Pill */}
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className={`text-xs font-extrabold rounded-none pl-9 pr-7 py-2 border appearance-none outline-none cursor-pointer transition-all shadow-xs ${
                isDarkMode
                  ? "bg-[#1F2937] border-slate-700 text-white focus:border-[#E11D74]"
                  : "bg-white border-slate-200 text-slate-800 focus:border-[#E11D74]"
              }`}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={idx} value={idx}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Selector Pill */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className={`text-xs font-extrabold rounded-none px-4 py-2 border appearance-none outline-none cursor-pointer transition-all shadow-xs ${
              isDarkMode
                ? "bg-[#1F2937] border-slate-700 text-white focus:border-[#E11D74]"
                : "bg-white border-slate-200 text-slate-800 focus:border-[#E11D74]"
            }`}
          >
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Export Monthly CSV Pill */}
          <button
            onClick={handleExportMonthlyCSV}
            className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-5 py-2 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. COMPACT INLINE METRICS SUMMARY ROW MATCHING RED, BLACK & WHITE BRAND DESIGN */}
      <div
        className={`p-4 rounded-none border shadow-xs flex flex-wrap items-center justify-between gap-4 transition-colors duration-300 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}
      >
        {/* Metric 1: Monthly Gross Sales */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-none bg-[#E11D74] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-600/20">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-[#E11D74]">
                Rs. {totalGrossRevenue.toLocaleString()}
              </span>
            </div>
            <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider block mt-0.5">
              Gross Sales ({MONTH_NAMES[selectedMonth]})
            </span>
          </div>
        </div>

        <div className={`h-8 w-px hidden lg:block ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`} />

        {/* Metric 2: Total Monthly Orders */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-none bg-[#E11D74] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-600/20">
            <PackageCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xl font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {totalOrdersCount} {totalOrdersCount === 1 ? "Order" : "Orders"}
              </span>
            </div>
            <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider block mt-0.5">
              Monthly Volume
            </span>
          </div>
        </div>

        <div className={`h-8 w-px hidden lg:block ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`} />

        {/* Metric 3: Average Order Value */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-none bg-[#E11D74] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-600/20">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xl font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Rs. {monthlyAOV.toLocaleString()}
              </span>
            </div>
            <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider block mt-0.5">
              Avg Order Value (AOV)
            </span>
          </div>
        </div>

        <div className={`h-8 w-px hidden lg:block ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`} />

        {/* Metric 4: Fulfillment Rate */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-none bg-[#E11D74] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-600/20">
            <CheckCircle2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xl font-black ${isDarkMode ? "text-emerald-400" : "text-emerald-600"}`}>
                {fulfillmentRate}%
              </span>
              <span className="text-[10.5px] font-bold text-slate-400">
                ({deliveredCount}/{totalOrdersCount})
              </span>
            </div>
            <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider block mt-0.5">
              Fulfillment Rate
            </span>
          </div>
        </div>
      </div>

      {/* 3. MIDDLE SECTION GRID WITH RED, BLACK & WHITE THEME AND FULL GOAL CIRCLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Daily Sales Statistics Dual Bar Chart (6 Cols - Spans 50% for Wide Clear Display) */}
        <div
          className={`lg:col-span-6 p-6 rounded-none border shadow-xs flex flex-col justify-between ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between pb-3">
            <div>
              <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Sales Statistics ({MONTH_NAMES[selectedMonth]})
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Total monthly sales &amp; daily volume breakdown
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 text-xs font-extrabold">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-none bg-[#E11D74] shadow-2xs" />
                  <span>Daily Revenue &amp; Volume</span>
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Bar Chart - Y-Axis SIM Volume (0, 5, 10, 15, 20, 25, 30) & X-Axis Month Dates (1..30) */}
          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={processedAnalyticsData} margin={{ top: 15, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#374151" : "#E2E8F0"} />
                <XAxis
                  dataKey="day"
                  interval={0}
                  tickLine={false}
                  axisLine={{ stroke: isDarkMode ? "#374151" : "#E2E8F0" }}
                  dy={6}
                  padding={{ left: 5, right: 5 }}
                  tick={{ fontSize: 9, fontWeight: 700, fill: isDarkMode ? "#9CA3AF" : "#64748B" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  ticks={[0, 5, 10, 15, 20, 25, 30]}
                  domain={[0, 30]}
                  tickFormatter={(val) => `${val}`}
                  tick={{ fontSize: 10, fontWeight: 800, fill: isDarkMode ? "#9CA3AF" : "#64748B" }}
                />
                <Tooltip
                  cursor={{ fill: isDarkMode ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.04)", radius: 8 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-none text-xs space-y-1.5 shadow-2xl border border-slate-800 font-sans">
                          <p className="font-extrabold text-[#E11D74]">Day {data.day} {MONTH_NAMES[selectedMonth]}</p>
                          <div className="flex items-center justify-between gap-4 font-bold text-white">
                            <span>Revenue:</span>
                            <span className="text-emerald-400 font-black">Rs. {(data.revenue || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 font-bold text-slate-300">
                            <span>Volume:</span>
                            <span className="text-pink-400 font-black">{data.orders} {data.orders === 1 ? "Order" : "Orders"}</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="barValue" radius={[8, 8, 8, 8]} barSize={14}>
                  {processedAnalyticsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fillColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Middle Column: Full Goal Circle Ring Chart & Fulfillment Pipeline (3 Cols) */}
        <div className="lg:col-span-3 space-y-5 flex flex-col justify-between">
          {/* Top Card: Analytics Overview FULL GOAL CIRCLE (360 Ring Donut Chart) */}
          <div
            className={`p-5 rounded-none border shadow-xs flex flex-col justify-between ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Analytics Overview
                </h4>
                <span className="text-[10px] font-extrabold text-slate-400">Sales Target Goal</span>
              </div>
            </div>

            {/* FULL GOAL CIRCLE DONUT SVG RING (360 degrees) matching user reference */}
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center my-2">
              <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="redGoalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E11D74" />
                    <stop offset="60%" stopColor="#FF3333" />
                    <stop offset="100%" stopColor="#831843" />
                  </linearGradient>
                </defs>

                {/* Track circle */}
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke={isDarkMode ? "#374151" : "#F1F5F9"}
                  strokeWidth="11"
                />

                {/* Animated Goal Ring Circle (Circumference = 2 * PI * 46 = 289.02) */}
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="url(#redGoalGradient)"
                  strokeWidth="11"
                  strokeDasharray="289.02"
                  strokeDashoffset={289.02 - (289.02 * Math.max(salesGoalPercentage, totalGrossRevenue > 0 ? salesGoalPercentage : 0)) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />

                {/* Reference Accent Indicator Dots on Ring */}
                <circle cx="60" cy="14" r="3" fill="#E11D74" className="drop-shadow-xs" />
                <circle cx="106" cy="60" r="3" fill="#FFFFFF" stroke="#E11D74" strokeWidth="1.5" />
                <circle cx="60" cy="106" r="3" fill="#831843" />
              </svg>

              {/* Center Content inside Goal Ring */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
                <span className={`text-2xl font-black tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {salesGoalPercentage}%
                </span>
                <span className="text-[11px] font-black text-[#E11D74] mt-1">
                  Rs. {totalGrossRevenue.toLocaleString()}
                </span>
                <span className={`text-[9.5px] font-extrabold mt-1 px-2 py-0.5 rounded-none flex items-center gap-0.5 border ${
                  revenueMoM >= 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300"
                }`}>
                  {revenueMoM >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  {revenueMoM >= 0 ? `+${revenueMoM}%` : `${revenueMoM}%`}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mt-1">
              <span>Target: Rs. {TARGET_REVENUE_PKR.toLocaleString()}</span>
              <span className="text-slate-900 dark:text-white font-black">{totalOrdersCount} Orders</span>
            </div>
          </div>

          {/* Bottom Card: Order Fulfillment Pipeline (Fixed High Contrast Cards) */}
          <div
            className={`p-5 rounded-none border shadow-xs space-y-3 ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Order Fulfillment Pipeline
              </h4>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              {/* Delivered */}
              <div className={`p-2.5 rounded-none border transition-all ${
                isDarkMode 
                  ? "bg-[#111827] border-emerald-900/50 hover:border-emerald-500/50" 
                  : "bg-emerald-50/70 border-emerald-200/80 hover:border-emerald-300"
              }`}>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                  Delivered
                </span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block">
                  {deliveredCount}
                </span>
              </div>

              {/* In-Transit */}
              <div className={`p-2.5 rounded-none border transition-all ${
                isDarkMode 
                  ? "bg-[#111827] border-blue-900/50 hover:border-blue-500/50" 
                  : "bg-blue-50/70 border-blue-200/80 hover:border-blue-300"
              }`}>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400 block mb-1">
                  In-Transit
                </span>
                <span className="text-lg font-black text-blue-600 dark:text-blue-400 block">
                  {dispatchedCount}
                </span>
              </div>

              {/* Pending */}
              <div className={`p-2.5 rounded-none border transition-all ${
                isDarkMode 
                  ? "bg-[#111827] border-rose-900/50 hover:border-rose-500/50" 
                  : "bg-rose-50/70 border-rose-200/80 hover:border-rose-300"
              }`}>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 dark:text-rose-400 block mb-1">
                  Pending
                </span>
                <span className="text-lg font-black text-[#E11D74] dark:text-rose-400 block">
                  {pendingCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Top 3 Best-Selling SIM Packages (3 Cols) */}
        <div
          className={`lg:col-span-3 p-6 rounded-none border shadow-xs flex flex-col justify-between ${
            isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Top 3 Best-Selling SIM Packages
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                {MONTH_NAMES[selectedMonth]} {selectedYear} Volume
              </p>
            </div>
            <div className="w-8 h-8 rounded-none bg-pink-50 dark:bg-pink-950/60 text-[#E11D74] flex items-center justify-center border border-pink-200/80 dark:border-pink-900/40">
              <Award className="w-5 h-5 text-[#E11D74]" />
            </div>
          </div>

          {/* Top 3 List with Red, Black & White Brand Styling */}
          <div className="space-y-3 my-auto py-1">
            {topBestSellingPackages.map((item, idx) => {
              const rankColor =
                idx === 0
                  ? "bg-[#E11D74] text-white shadow-md shadow-pink-600/20"
                  : idx === 1
                  ? "bg-slate-900 text-white dark:bg-slate-700"
                  : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300";

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-none border flex items-center justify-between gap-3 text-xs transition-all ${
                    isDarkMode
                      ? "bg-slate-800/60 border-slate-700/80 hover:border-slate-600"
                      : "bg-slate-50/80 border-slate-200/60 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-none font-black text-xs flex items-center justify-center shrink-0 ${rankColor}`}
                    >
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold truncate text-xs">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold truncate">
                        Rs. {item.revenue.toLocaleString()} Revenue
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-black text-xs block text-[#E11D74]">{item.units} Units</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sold</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. BOTTOM PAKISTANI CITY DISTRIBUTION ACTIVITIES TABLE WITH RED PILL TABS */}
      <div
        className={`p-6 rounded-none border shadow-xs space-y-4 transition-colors duration-300 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Pakistani City Sales Activities ({MONTH_NAMES[selectedMonth]} {selectedYear})
            </h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Regional Pakistani Geo-Distribution &amp; City Order Volumes
            </p>
          </div>

          {/* Red, Black & White Filter Pill Tabs Bar */}
          <div
            className={`flex flex-wrap items-center p-1 rounded-none text-xs font-extrabold border ${
              isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200/80"
            }`}
          >
            {["all", "karachi", "lahore", "islamabad", "rawalpindi", "faisalabad", "multan", "peshawar", "quetta", "sialkot"].map((cityKey) => {
              const label = cityKey === "all" ? "All Cities" : cityKey.charAt(0).toUpperCase() + cityKey.slice(1);
              const isActive = cityTabFilter === cityKey;
              return (
                <button
                  key={cityKey}
                  onClick={() => setCityTabFilter(cityKey)}
                  className={`px-3 py-1.5 rounded-none transition-all cursor-pointer uppercase text-[10px] tracking-wider ${
                    isActive
                      ? "bg-[#E11D74] text-white shadow-md shadow-pink-600/20 font-black"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white font-extrabold"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b text-[10.5px] font-black uppercase ${isDarkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                <th className="py-3 px-3">City Name</th>
                <th className="py-3 px-3 text-center">Orders Count</th>
                <th className="py-3 px-3 text-center">Volume Share</th>
                <th className="py-3 px-3 text-right">Gross Revenue (PKR)</th>
              </tr>
            </thead>
            <tbody className={`divide-y font-medium ${isDarkMode ? "divide-slate-800" : "divide-slate-100"}`}>
              {filteredCityRows.length > 0 ? (
                filteredCityRows.map((c, idx) => (
                  <tr
                    key={c.city}
                    className={`transition-colors ${
                      isDarkMode
                        ? "hover:bg-slate-800/80"
                        : "hover:bg-slate-100/70"
                    }`}
                  >
                    <td className={`py-3.5 px-3 font-extrabold flex items-center gap-2.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      <span className="w-6 h-6 rounded-none bg-[#E11D74] text-white flex items-center justify-center text-[10px] font-black shadow-xs">
                        #{idx + 1}
                      </span>
                      <span className="capitalize">{c.city}</span>
                    </td>
                    <td className={`py-3.5 px-3 text-center font-extrabold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                      {c.count} SIM Orders
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className={`w-28 h-2 rounded-none overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                          <div
                            style={{ width: `${Math.max(6, c.percentage)}%` }}
                            className="h-full bg-gradient-to-r from-[#E11D74] to-rose-500 rounded-none transition-all duration-500"
                          />
                        </div>
                        <span className="text-[11px] font-black text-[#E11D74]">{c.percentage}%</span>
                      </div>
                    </td>
                    <td className={`py-3.5 px-3 text-right font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      Rs. {c.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400 text-xs font-semibold">
                    No city sales data for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
