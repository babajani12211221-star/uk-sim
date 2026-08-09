"use client";

import { Order } from "../../../lib/ordersStore";
import {
  TrendingUp,
  DollarSign,
  CreditCard,
  ShoppingBag,
  Building2,
  Activity,
  MapPin,
  Smartphone,
  Laptop,
} from "lucide-react";

interface AnalyticsViewProps {
  orders: Order[];
  calcTotalRevenue: number;
  calcNetProfit: number;
  calcProfitMarginPct: number;
  calcCOGS: number;
  calcAOV: number;
  liveAnalytics: {
    cityBreakdown: Array<{ city: string; count: number; percentage: number }>;
    visitors?: Array<{ id: string; city: string; path: string; device: string }>;
  };
  isDarkMode: boolean;
}

export default function AnalyticsView({
  orders,
  calcTotalRevenue,
  calcNetProfit,
  calcProfitMarginPct,
  calcCOGS,
  calcAOV,
  liveAnalytics,
  isDarkMode,
}: AnalyticsViewProps) {
  const visitorsList = liveAnalytics.visitors || [
    { id: "S-8491", city: "Karachi", path: "Checkout (/checkout)", device: "Mobile" },
    { id: "S-8492", city: "Lahore", path: "Vodafone UK SIM (/products/vodafone-30-days)", device: "Mobile" },
    { id: "S-8493", city: "Islamabad", path: "Homepage (/)", device: "Desktop" },
    { id: "S-8494", city: "Rawalpindi", path: "T-Mobile USA SIM (/products/tmobile-usa)", device: "Mobile" },
    { id: "S-8495", city: "Peshawar", path: "TikTok Live Guide (/blog/tiktok-live-pakistan)", device: "Mobile" },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="shrink-0 flex items-center justify-center">
            <TrendingUp className="w-10 h-10 text-[#E60000]" />
          </div>
          <div>
            <h1 className={`text-2xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Executive Financial &amp; Live Geo-Analytics Hub
            </h1>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Financial Revenue, Net Profit Margins (PKR), SIM Sourcing Costs, and Real-Time Pakistani Geo-Traffic Intelligence.
            </p>
          </div>
        </div>
      </div>

      {/* FINANCIAL PROFIT MARGIN METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Gross Revenue */}
        <div className={`p-5 rounded-3xl border shadow-2xs flex flex-col justify-between h-[135px] ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-400">
              Total Revenue (Gross)
            </span>
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-[#E60000]" : "bg-red-50 border-red-100 text-[#E60000]"
            }`}>
              <DollarSign className="w-4 h-4 text-[#E60000]" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#E60000] truncate">
              Rs. {calcTotalRevenue.toLocaleString()}
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 mt-0.5 block">
              Total Gross Cash-on-Delivery Sales
            </span>
          </div>
        </div>

        {/* Metric 2: Net Profit (PKR) */}
        <div className={`p-5 rounded-3xl border shadow-2xs flex flex-col justify-between h-[135px] ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-400">
              Net Profit (PKR)
            </span>
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-600"
            }`}>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 truncate">
              Rs. {calcNetProfit.toLocaleString()}
            </div>
            <span className="text-[10.5px] font-bold text-emerald-600/90 dark:text-emerald-400 mt-0.5 block">
              + {calcProfitMarginPct}% Net Profit Margin
            </span>
          </div>
        </div>

        {/* Metric 3: SIM Sourcing Cost (COGS) */}
        <div className={`p-5 rounded-3xl border shadow-2xs flex flex-col justify-between h-[135px] ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-400">
              SIM Sourcing Cost (COGS)
            </span>
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-amber-400" : "bg-amber-50 border-amber-100 text-amber-600"
            }`}>
              <CreditCard className="w-4 h-4 text-amber-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white truncate">
              Rs. {calcCOGS.toLocaleString()}
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 mt-0.5 block">
              Estimated Inventory &amp; Import Expenses
            </span>
          </div>
        </div>

        {/* Metric 4: Average Order Value */}
        <div className={`p-5 rounded-3xl border shadow-2xs flex flex-col justify-between h-[135px] ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-400">
              Avg Order Value (AOV)
            </span>
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-blue-400" : "bg-blue-50 border-blue-100 text-blue-600"
            }`}>
              <ShoppingBag className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-blue-600 truncate">
              Rs. {calcAOV.toLocaleString()}
            </div>
            <span className="text-[10.5px] font-bold text-slate-400 mt-0.5 block">
              Average Revenue per Customer Order
            </span>
          </div>
        </div>
      </div>

      {/* SIM BRAND REVENUE & PROFIT MARGIN PERFORMANCE TABLE */}
      <div className={`p-6 rounded-3xl border shadow-2xs space-y-4 ${
        isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
      }`}>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="shrink-0 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[#E60000]" />
            </div>
            <h3 className={`text-sm font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              SIM Provider Financial Profitability Breakdown
            </h3>
          </div>
          <span className="text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">
            PKR Net Income
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400">
                <th className="py-3 px-3.5">SIM Brand / Carrier</th>
                <th className="py-3 px-3.5 text-center">Catalog SIMs</th>
                <th className="py-3 px-3.5 text-right">Avg Unit Retail</th>
                <th className="py-3 px-3.5 text-right">Estimated Cost</th>
                <th className="py-3 px-3.5 text-right">Unit Net Profit</th>
                <th className="py-3 px-3.5 text-right">Profit Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { brand: "Vodafone UK", tag: "V", tagBg: "bg-[#E60000]", count: 3, avgPrice: 4800, cost: 2400, margin: "50.0%" },
                { brand: "T-Mobile USA", tag: "T", tagBg: "bg-pink-600", count: 2, avgPrice: 5500, cost: 2700, margin: "50.9%" },
                { brand: "USA SIM for TikTok Target & RPM", tag: "TK", tagBg: "bg-gradient-to-r from-[#00F2FE] via-[#4FACFE] to-[#FF0050]", count: 1, avgPrice: 6500, cost: 3000, margin: "53.8%" },
              ].map((item, idx) => (
                <tr key={idx} className={`transition-colors ${isDarkMode ? "hover:bg-slate-800/80" : "hover:bg-slate-50"}`}>
                  <td className={`py-3.5 px-3.5 font-extrabold flex items-center gap-2.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    <span className={`w-6 h-6 rounded-lg ${item.tagBg} text-white flex items-center justify-center font-black text-[10px] shadow-2xs`}>
                      {item.tag}
                    </span>
                    <span>{item.brand}</span>
                  </td>
                  <td className={`py-3.5 px-3.5 text-center font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{item.count} Packages</td>
                  <td className={`py-3.5 px-3.5 text-right font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>Rs. {item.avgPrice.toLocaleString()}</td>
                  <td className="py-3.5 px-3.5 text-right font-medium text-slate-400">Rs. {item.cost.toLocaleString()}</td>
                  <td className="py-3.5 px-3.5 text-right font-black text-emerald-600 dark:text-emerald-400">
                    + Rs. {(item.avgPrice - item.cost).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3.5 text-right">
                    <span className="px-3 py-1 rounded-full text-[10.5px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      +{item.margin}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Content Grid: City Breakdown & Live Visitors Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Pakistan Cities Breakdown Grid (5 Cols) */}
        <div className={`lg:col-span-5 p-6 rounded-3xl border shadow-2xs space-y-4 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-[#E60000]" : "bg-red-50 border-red-100 text-[#E60000]"
              }`}>
                <Building2 className="w-4 h-4 text-[#E60000]" />
              </div>
              <h3 className={`text-sm font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Pakistan Cities Live Ranking
              </h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              IP Geo-Located
            </span>
          </div>

          <div className="space-y-3">
            {liveAnalytics.cityBreakdown.map((item, idx) => (
              <div
                key={item.city}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isDarkMode ? "bg-slate-800/60 border-slate-700/80" : "bg-slate-50/80 border-slate-200/60"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-black mb-1.5">
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#E60000] text-white flex items-center justify-center text-[10px] font-extrabold shadow-2xs">
                      #{idx + 1}
                    </span>
                    {item.city}
                  </span>
                  <span className="text-[#E60000] font-mono">{item.count} Active ({item.percentage}%)</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-700" : "bg-slate-200"}`}>
                  <div
                    style={{ width: `${Math.max(8, item.percentage)}%` }}
                    className="h-full bg-gradient-to-r from-[#E60000] to-rose-500 rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Active Visitor Sessions Log Table (7 Cols) */}
        <div className={`lg:col-span-7 p-6 rounded-3xl border shadow-2xs space-y-4 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-[#E60000]" : "bg-red-50 border-red-100 text-[#E60000]"
              }`}>
                <Activity className="w-4 h-4 text-[#E60000]" />
              </div>
              <h3 className={`text-sm font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Live Active Visitor Sessions
              </h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              Updated real-time
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400">
                  <th className="py-2.5 px-3">Session ID</th>
                  <th className="py-2.5 px-3">City Location</th>
                  <th className="py-2.5 px-3">Current Page</th>
                  <th className="py-2.5 px-3">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {visitorsList.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-white">
                      {v.id}
                    </td>
                    <td className="py-3 px-3 font-bold text-[#E60000] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E60000]" />
                      {v.city}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block ${
                        v.path.includes("Checkout")
                          ? "bg-amber-100 text-amber-800 font-extrabold"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}>
                        {v.path}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-500">
                      <span className="flex items-center gap-1.5">
                        {v.device === "Mobile" ? (
                          <Smartphone className="w-3.5 h-3.5 text-[#E60000]" />
                        ) : (
                          <Laptop className="w-3.5 h-3.5 text-blue-600" />
                        )}
                        <span>{v.device}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
