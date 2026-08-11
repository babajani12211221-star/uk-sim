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
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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

  // 3. KEY METRICS CALCULATIONS (NO COGS / NO NET PROFIT)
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

  // 4. DAILY DUAL BAR CHART DATA (Revenue vs Orders Count)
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

    const sorted = Object.values(map)
      .sort((a, b) => b.units - a.units)
      .slice(0, 3);

    if (sorted.length === 0) {
      return [
        { name: "Vodafone UK 30 Days SIM", units: 0, revenue: 0 },
        { name: "T-Mobile USA Unlimited SIM", units: 0, revenue: 0 },
        { name: "USA TikTok Target SIM", units: 0, revenue: 0 },
      ];
    }

    return sorted;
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
        return `"${o.id}","${o.customerName}","${o.phone}","${o.email || ""}","${o.city}","${o.address.replace(/"/g, '""')}","${pkgName}","${o.totalAmount}","${o.status}","${dateFormatted}"`;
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

  const greetingHour = new Date().getHours();
  const greetingTime = greetingHour < 12 ? "Morning" : greetingHour < 18 ? "Afternoon" : "Evening";

  return (
    <div className="space-y-6 font-sans">
      {/* 1. TOP HEADER & ACTION CONTROLS MATCHING REFERENCE DESIGN */}
      {/* Header & Filter Controls Bar matching Brand Theme */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <BarChart3 className="w-6 h-6 text-[#E60000]" />
            Sales &amp; Geo-Analytics Hub
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/80 flex items-center gap-1.5 ml-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Analytics
            </span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Monthly gross revenue, order volume trends, and Pakistani regional geo-distribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Month Selector Pill */}
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className={`text-xs font-extrabold rounded-full pl-9 pr-7 py-2 border appearance-none outline-none cursor-pointer transition-all shadow-2xs ${
                isDarkMode
                  ? "bg-[#1F2937] border-slate-700 text-white focus:border-[#E60000]"
                  : "bg-white border-slate-200 text-slate-800 focus:border-[#E60000]"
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
            className={`text-xs font-extrabold rounded-full px-4 py-2 border appearance-none outline-none cursor-pointer transition-all shadow-2xs ${
              isDarkMode
                ? "bg-[#1F2937] border-slate-700 text-white focus:border-[#E60000]"
                : "bg-white border-slate-200 text-slate-800 focus:border-[#E60000]"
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
            className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-5 py-2 rounded-full transition-all shadow-md shadow-red-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. COMPACT INLINE METRICS SUMMARY ROW MATCHING BRAND DESIGN */}
      <div
        className={`p-4 rounded-[28px] border shadow-2xs flex flex-wrap items-center justify-between gap-4 transition-colors duration-300 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}
      >
        {/* Metric 1: Monthly Gross Sales */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/70 text-[#E60000] flex items-center justify-center shrink-0 border border-red-200/80">
            <DollarSign className="w-5 h-5 text-[#E60000]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-[#E60000]">
                Rs. {totalGrossRevenue.toLocaleString()}
              </span>
              <span
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                  revenueMoM >= 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/80 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/80 dark:text-rose-300"
                }`}
              >
                {revenueMoM >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {revenueMoM >= 0 ? `+${revenueMoM}%` : `${revenueMoM}%`}
              </span>
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
              Gross Sales ({MONTH_NAMES[selectedMonth]})
            </span>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden lg:block" />

        {/* Metric 2: Total Monthly Orders */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 border border-slate-800">
            <PackageCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black">
                {totalOrdersCount} {totalOrdersCount === 1 ? "Order" : "Orders"}
              </span>
              <span
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                  ordersMoM >= 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/80 dark:text-emerald-300"
                    : "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/80 dark:text-rose-300"
                }`}
              >
                {ordersMoM >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {ordersMoM >= 0 ? `+${ordersMoM}%` : `${ordersMoM}%`}
              </span>
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
              Monthly Volume
            </span>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden lg:block" />

        {/* Metric 3: Average Order Value */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/80">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-blue-600">Rs. {monthlyAOV.toLocaleString()}</span>
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
              Avg Order Value (AOV)
            </span>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden lg:block" />

        {/* Metric 4: Fulfillment Rate */}
        <div className="flex items-center gap-3.5 px-3 py-1">
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/80">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {fulfillmentRate}%
              </span>
              <span className="text-[10.5px] font-bold text-slate-400">
                ({deliveredCount}/{totalOrdersCount})
              </span>
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
              Fulfillment Rate
            </span>
          </div>
        </div>
      </div>

      {/* 3. MIDDLE SECTION GRID MATCHING BRAND DESIGN (3 COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Daily Sales Statistics Dual Bar Chart (5 Cols) */}
        <div
          className={`lg:col-span-5 p-6 rounded-3xl border shadow-2xs flex flex-col justify-between ${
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
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 dark:bg-white" />
                  <span>Revenue</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400 dark:bg-blue-500" />
                  <span>Orders</span>
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Dual Bar Chart */}
          <div className="h-[220px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyAnalyticsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#374151" : "#E2E8F0"} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: isDarkMode ? "#9CA3AF" : "#64748B" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: isDarkMode ? "#9CA3AF" : "#64748B" }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs space-y-1 shadow-lg border border-slate-800">
                          <p className="font-extrabold text-[#E60000]">Day {data.day} {MONTH_NAMES[selectedMonth]}</p>
                          <p className="font-bold">Revenue: Rs. {(data.revenue || 0).toLocaleString()}</p>
                          <p className="font-bold text-blue-400">Orders: {data.orders}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" fill={isDarkMode ? "#F3F4F6" : "#0F172A"} radius={[3, 3, 0, 0]} barSize={8} />
                <Bar dataKey="orders" fill={isDarkMode ? "#3B82F6" : "#93C5FD"} radius={[3, 3, 0, 0]} barSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Middle Column: Analytics Overview Arc & Fulfillment Vehicles (3 Cols) */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
          {/* Top Card: Analytics Overview Semi-Circle Arc Gauge */}
          <div
            className={`p-6 rounded-3xl border shadow-2xs flex flex-col justify-between h-[185px] ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Analytics Overview
              </h4>
              <MoreHorizontal className="w-4 h-4 text-slate-400 cursor-pointer" />
            </div>

            {/* Arc Gauge Graphic with Proper Spacing to avoid text overlap */}
            <div className="relative w-48 h-24 mx-auto flex flex-col items-center justify-end pb-1 my-1">
              <svg className="w-48 h-24 overflow-visible" viewBox="0 0 200 100">
                <path
                  d="M 20 90 A 80 80 0 0 1 180 90"
                  fill="none"
                  stroke={isDarkMode ? "#374151" : "#E2E8F0"}
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <path
                  d="M 20 90 A 80 80 0 0 1 150 40"
                  fill="none"
                  stroke="#E60000"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
              </svg>

              <div className="absolute bottom-0 text-center">
                <span className={`text-xl font-black block leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  Rs. {totalGrossRevenue.toLocaleString()}
                </span>
                <span className="text-[10.5px] font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" /> +{revenueMoM}% vs last month
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Card: Order Fulfillment Pipeline */}
          <div
            className={`p-5 rounded-3xl border shadow-2xs space-y-2.5 h-[125px] flex flex-col justify-between ${
              isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Order Fulfillment Pipeline
              </h4>
              <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Active
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40">
                <span className="text-[10px] font-bold text-slate-400 block">Delivered</span>
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{deliveredCount}</span>
              </div>

              <div className="p-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40">
                <span className="text-[10px] font-bold text-slate-400 block">In-Transit</span>
                <span className="text-sm font-black text-blue-600 dark:text-blue-400">{dispatchedCount}</span>
              </div>

              <div className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/40">
                <span className="text-[10px] font-bold text-slate-400 block">Pending</span>
                <span className="text-sm font-black text-amber-600 dark:text-amber-400">{pendingCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Top 3 Best-Selling SIM Packages (4 Cols) */}
        <div
          className={`lg:col-span-4 p-6 rounded-3xl border shadow-2xs flex flex-col justify-between ${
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
            <Award className="w-5 h-5 text-[#E60000]" />
          </div>

          {/* Top 3 List */}
          <div className="space-y-3 my-auto py-1">
            {topBestSellingPackages.map((item, idx) => {
              const rankColor =
                idx === 0
                  ? "bg-amber-400 text-amber-950"
                  : idx === 1
                  ? "bg-slate-300 text-slate-900"
                  : "bg-amber-700 text-white";

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                    isDarkMode
                      ? "bg-slate-800/60 border-slate-700/80"
                      : "bg-slate-50/80 border-slate-200/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center shrink-0 shadow-2xs ${rankColor}`}
                    >
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold truncate text-xs">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold truncate">
                        Rs. {item.revenue.toLocaleString()} Revenue
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-black text-xs block text-[#E60000]">{item.units} Units</span>
                    <span className="text-[9px] font-bold text-slate-400">Sold</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. BOTTOM PAKISTANI CITY DISTRIBUTION ACTIVITIES TABLE WITH PILL TABS */}
      <div
        className={`p-6 rounded-3xl border shadow-2xs space-y-4 transition-colors duration-300 ${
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

          {/* Filter Pill Tabs Bar */}
          <div
            className={`flex flex-wrap items-center p-1 rounded-full text-xs font-extrabold border ${
              isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200/80"
            }`}
          >
            <button
              onClick={() => setCityTabFilter("all")}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                cityTabFilter === "all"
                  ? "bg-slate-900 text-white dark:bg-[#E60000] shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              All Cities
            </button>
            <button
              onClick={() => setCityTabFilter("karachi")}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                cityTabFilter === "karachi"
                  ? "bg-slate-900 text-white dark:bg-[#E60000] shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Karachi
            </button>
            <button
              onClick={() => setCityTabFilter("lahore")}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                cityTabFilter === "lahore"
                  ? "bg-slate-900 text-white dark:bg-[#E60000] shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Lahore
            </button>
            <button
              onClick={() => setCityTabFilter("islamabad")}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                cityTabFilter === "islamabad"
                  ? "bg-slate-900 text-white dark:bg-[#E60000] shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Islamabad
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10.5px] font-black uppercase text-slate-400">
                <th className="py-3 px-3">City Name</th>
                <th className="py-3 px-3 text-center">Orders Count</th>
                <th className="py-3 px-3 text-center">Volume Share</th>
                <th className="py-3 px-3 text-right">Gross Revenue (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredCityRows.length > 0 ? (
                filteredCityRows.map((c, idx) => (
                  <tr key={c.city} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="py-3.5 px-3 font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#E60000] text-white flex items-center justify-center text-[10px] font-extrabold shadow-2xs">
                        #{idx + 1}
                      </span>
                      <span>{c.city}</span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {c.count} SIM Orders
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className={`w-28 h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                          <div
                            style={{ width: `${Math.max(6, c.percentage)}%` }}
                            className="h-full bg-gradient-to-r from-[#E60000] to-rose-500 rounded-full transition-all duration-500"
                          />
                        </div>
                        <span className="text-[11px] font-black text-[#E60000]">{c.percentage}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-slate-900 dark:text-white">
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
