"use client";

import { useState, useEffect } from "react";
import { Order } from "../../../lib/ordersStore";
import { getWhatsAppConfirmationUrl } from "../../../lib/whatsapp";
import {
  ShoppingBag,
  Download,
  Plus,
  MapPin,
  Calendar,
  MessageCircle,
  Phone,
  Truck,
  Eye,
  Printer,
  Trash2,
  Copy,
  Check,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";

interface OrdersViewProps {
  orders: Order[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingCount: number;
  dispatchedCount: number;
  deliveredCount: number;
  selectedCityFilter: string;
  setSelectedCityFilter: (val: string) => void;
  selectedDateFilter: string;
  setSelectedDateFilter: (val: string) => void;
  selectedOrderIds: string[];
  setSelectedOrderIds: React.Dispatch<React.SetStateAction<string[]>>;
  filteredOrders: Order[];
  onStatusChange: (id: string, status: Order["status"]) => void;
  onDeleteOrder: (id: string) => void;
  onSelectOrderDetails: (order: Order) => void;
  onPrintLabel: (order: Order) => void;
  onExportCSV: () => void;
  onOpenBulkWhatsappModal: () => void;
  isDarkMode: boolean;
}

export default function OrdersView({
  orders,
  activeTab,
  setActiveTab,
  pendingCount,
  dispatchedCount,
  deliveredCount,
  selectedCityFilter,
  setSelectedCityFilter,
  selectedDateFilter,
  setSelectedDateFilter,
  selectedOrderIds,
  setSelectedOrderIds,
  filteredOrders,
  onStatusChange,
  onDeleteOrder,
  onSelectOrderDetails,
  onPrintLabel,
  onExportCSV,
  onOpenBulkWhatsappModal,
  isDarkMode,
}: OrdersViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Helper for desktop smart truncated pagination (windowing with ellipsis)
  const getPaginationRange = (current: number, total: number) => {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: (number | string)[] = [];
    if (current <= 4) {
      pages.push(1, 2, 3, 4, 5, "...", total);
    } else if (current >= total - 3) {
      pages.push(1, "...", total - 4, total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, "...", current - 1, current, current + 1, "...", total);
    }
    return pages;
  };

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedCityFilter, selectedDateFilter, filteredOrders.length, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / itemsPerPage));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * itemsPerPage;
  const endIndex = Math.min(filteredOrders.length, startIndex + itemsPerPage);
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header & Filter Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <ShoppingBag className="w-6 h-6 text-[#E11D74]" />
            Master SIM Orders Pipeline
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Search, verify WhatsApp COD details, track order dispatches, and export reports.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onExportCSV}
            className={`border text-xs font-extrabold px-5 py-2.5 rounded-none transition-all flex items-center gap-2 cursor-pointer shadow-xs ${isDarkMode ? "border-slate-700 hover:bg-slate-800 text-slate-200" : "border-slate-700 hover:bg-slate-100 text-slate-800"
              }`}
          >
            <Download className="w-4 h-4 text-slate-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => alert("Redirecting to create manual SIM order...")}
            className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-5 py-2.5 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>Manual Order</span>
          </button>
        </div>
      </div>

      {/* ADVANCED CITY & DATE FILTERS BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Status Filter Tab Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: "orders", label: "All Orders", count: orders.length, color: "bg-slate-900 text-white" },
            { id: "pending", label: "Pending Verification", count: pendingCount, color: "bg-amber-100 text-amber-800 border-amber-200" },
            { id: "dispatched", label: "Courier In-Transit", count: dispatchedCount, color: "bg-blue-100 text-blue-800 border-blue-200" },
            { id: "delivered", label: "Delivered & Completed", count: deliveredCount, color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-none text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${activeTab === tab.id
                  ? "bg-[#E11D74] text-white border-[#E11D74] shadow-md shadow-pink-600/20"
                  : isDarkMode
                    ? "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                    : "bg-white text-slate-600 border-slate-200/80 hover:bg-slate-100"
                }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-none ${activeTab === tab.id ? "bg-white text-[#E11D74]" : tab.color}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* City & Date Dropdowns */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <select
              value={selectedCityFilter}
              onChange={(e) => setSelectedCityFilter(e.target.value)}
              className={`border rounded-none px-4 py-2 text-xs font-extrabold focus:outline-none focus:border-[#E11D74] appearance-none cursor-pointer pr-8 ${isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                }`}
            >
              <option value="all">All Pakistani Cities</option>
              <option value="Karachi">Karachi</option>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Rawalpindi">Rawalpindi</option>
              <option value="Faisalabad">Faisalabad</option>
              <option value="Multan">Multan</option>
              <option value="Peshawar">Peshawar</option>
              <option value="Quetta">Quetta</option>
              <option value="Sialkot">Sialkot</option>
              <option value="Gujranwala">Gujranwala</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Bahawalpur">Bahawalpur</option>
              <option value="Sargodha">Sargodha</option>
              <option value="Sukkur">Sukkur</option>
              <option value="Larkana">Larkana</option>
              <option value="Mardan">Mardan</option>
              <option value="Abbottabad">Abbottabad</option>
              <option value="Gujrat">Gujrat</option>
              <option value="Mirpur">Mirpur (AJK)</option>
              <option value="Muzaffarabad">Muzaffarabad</option>
            </select>
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className={`border rounded-none px-4 py-2 text-xs font-extrabold focus:outline-none focus:border-[#E11D74] appearance-none cursor-pointer pr-8 ${isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                }`}
            >
              <option value="all">All Time Range</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="this_week">Last 7 Days</option>
            </select>
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Bulk Selection Actions Floating Bar */}
      {selectedOrderIds.length > 0 && (
        <div className={`p-4 rounded-none border shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 font-sans ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/90 text-slate-900"
          }`}>
          <div className="flex items-center gap-3">
            <span className="bg-[#E11D74] text-white font-extrabold text-xs px-3.5 py-1 rounded-none shadow-2xs">
              {selectedOrderIds.length} Orders Selected
            </span>
            <span className={`text-xs font-semibold hidden sm:inline ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
              Select action to apply to all selected customer orders:
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenBulkWhatsappModal}
              className="bg-[#E11D74] hover:bg-[#C01561] text-white text-xs font-extrabold px-5 py-2.5 rounded-none transition-all shadow-md shadow-pink-600/20 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Bulk WhatsApp Broadcast ({selectedOrderIds.length})</span>
            </button>

            <button
              onClick={() => setSelectedOrderIds([])}
              className={`text-xs font-bold px-4 py-2.5 rounded-none transition-all cursor-pointer border ${isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                }`}
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Master Orders Table Card */}
      <div className={`border rounded-none overflow-hidden shadow-2xs ${isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className={`text-sm font-black ${isDarkMode ? "text-white" : "text-slate-700"}`}>No SIM orders found</h4>
            <p className="text-xs text-slate-400">Try adjusting your search query or status filter tabs.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards List (Visible on < md) */}
            <div className="md:hidden p-3 sm:p-4 space-y-3">
              {paginatedOrders.map((order) => {
                const orderDate = new Date(order.createdAt);
                const dateStr = orderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                const timeStr = orderDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

                return (
                  <div
                    key={order.id}
                    onClick={() => onSelectOrderDetails(order)}
                    className={`p-4 rounded-none border shadow-2xs space-y-3 cursor-pointer transition-all ${
                      selectedOrderIds.includes(order.id)
                        ? isDarkMode
                          ? "bg-slate-800/95 border-pink-500/70 ring-1 ring-pink-500/50"
                          : "bg-pink-50/70 border-pink-300 ring-1 ring-pink-400/40"
                        : isDarkMode
                        ? "bg-[#1F2937] border-slate-800 hover:border-slate-700 text-white"
                        : "bg-white border-slate-200/90 hover:border-slate-300 text-slate-900"
                    }`}
                  >
                    {/* 1. Header: Checkbox + Order ID + Exact Date & Time (Notification Style) */}
                    <div className={`flex items-center justify-between gap-2 pb-2.5 border-b ${
                      isDarkMode ? "border-slate-800" : "border-slate-100"
                    }`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(order.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            setSelectedOrderIds((prev) =>
                              prev.includes(order.id) ? prev.filter((id) => id !== order.id) : [...prev, order.id]
                            );
                          }}
                          style={{ accentColor: "#E11D74" }}
                          className="rounded-none border-slate-300 text-[#E11D74] accent-[#E11D74] w-4 h-4 cursor-pointer shrink-0"
                        />
                        <span className={`font-mono font-black text-xs truncate ${
                          isDarkMode ? "text-white" : "text-slate-900"
                        }`}>
                          #{order.id}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyId(order.id);
                          }}
                          className="p-1 text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
                          title="Copy Order ID"
                        >
                          {copiedId === order.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      </div>

                      {/* Notification-style Date & Time badge */}
                      <div className={`flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-none border ${
                        isDarkMode
                          ? "bg-slate-800 text-slate-200 border-slate-700"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}>
                        <Clock className="w-3.5 h-3.5 text-[#E11D74]" />
                        <span className="text-[10.5px] font-bold font-mono tracking-tight">
                          {dateStr} • {timeStr}
                        </span>
                      </div>
                    </div>

                    {/* 2. Customer Avatar + Name & Contact + Price & COD Badge (Matching Desktop Theme) */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {/* Red Letter Initial Avatar (like reference image) */}
                        <div className={`w-9 h-9 rounded-none font-black text-xs flex items-center justify-center shrink-0 shadow-2xs ${
                          isDarkMode
                            ? "bg-pink-950/60 text-pink-400 border border-pink-800"
                            : "bg-pink-100 text-[#E11D74]"
                        }`}>
                          {(order.customerName || "C").charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0 space-y-0.5">
                          <div className={`font-bold text-xs sm:text-sm leading-tight truncate ${
                            isDarkMode ? "text-white" : "text-slate-900"
                          }`}>
                            {order.customerName || "Customer (No Name)"}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <a
                              href={`tel:${order.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center gap-1 font-bold font-mono hover:text-[#E11D74] ${
                                isDarkMode ? "text-slate-300" : "text-slate-700"
                              }`}
                            >
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{order.phone}</span>
                            </a>
                            <span className="text-slate-300">•</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-500 truncate max-w-[160px]">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{order.city}</span>
                            </span>
                          </div>
                          {order.address && (
                            <p className={`text-[11px] line-clamp-1 leading-snug ${
                              isDarkMode ? "text-slate-400" : "text-slate-500"
                            }`}>
                              {order.address}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Price & Cash on Delivery (Matching Desktop Reference) */}
                      <div className="text-right shrink-0">
                        <div className={`font-black text-base font-mono leading-none ${
                          isDarkMode ? "text-white" : "text-slate-900"
                        }`}>
                          Rs. {order.totalAmount.toLocaleString()}
                        </div>
                        <span className={`text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-none inline-block border mt-1 ${
                          isDarkMode
                            ? "text-emerald-400 bg-emerald-950/50 border-emerald-800"
                            : "text-emerald-700 bg-emerald-50 border-emerald-200"
                        }`}>
                          {order.paymentMethod || "CASH ON DELIVERY"}
                        </span>
                      </div>
                    </div>

                    {/* 3. SIM Package Ordered (Matching Desktop Table) */}
                    {order.items && order.items.length > 0 && (
                      <div className={`flex items-center gap-2.5 p-2 rounded-none border text-xs ${
                        isDarkMode
                          ? "bg-slate-800/60 border-slate-700"
                          : "bg-slate-50/80 border-slate-200/80"
                      }`}>
                        <div className="w-8 h-8 rounded-none bg-slate-100 relative overflow-hidden border border-slate-200/60 shrink-0">
                          <Image src={order.items[0].image} alt={order.items[0].name} fill className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className={`font-bold truncate text-xs leading-snug ${
                            isDarkMode ? "text-white" : "text-slate-900"
                          }`}>
                            {order.items[0].name}
                          </h5>
                          <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-2 mt-0.5">
                            <span>Qty: {order.items[0].qty}</span>
                            <span>•</span>
                            <span className={isDarkMode ? "text-slate-300" : "text-slate-500"}>
                              {order.items[0].carrier || "Vodafone UK"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. Footer: Status Select Dropdown + Quick Actions Toolbar (Matching Desktop Colors) */}
                    <div className="flex items-center justify-between pt-1 gap-2" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={order.status}
                        onChange={(e) => onStatusChange(order.id, e.target.value as Order["status"])}
                        className={`text-xs font-extrabold px-3 py-1.5 rounded-none border cursor-pointer focus:outline-none shadow-2xs ${
                          order.status === "Pending"
                            ? isDarkMode ? "bg-amber-950/60 text-amber-300 border-amber-800" : "bg-amber-50 text-amber-800 border-amber-300"
                            : order.status === "Confirmed"
                            ? isDarkMode ? "bg-purple-950/60 text-purple-300 border-purple-800" : "bg-purple-50 text-purple-800 border-purple-300"
                            : order.status === "Dispatched"
                            ? isDarkMode ? "bg-blue-950/60 text-blue-300 border-blue-800" : "bg-blue-50 text-blue-800 border-blue-300"
                            : order.status === "Delivered"
                            ? isDarkMode ? "bg-emerald-950/60 text-emerald-300 border-emerald-800" : "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : isDarkMode ? "bg-rose-950/60 text-rose-300 border-rose-800" : "bg-rose-50 text-rose-800 border-rose-300"
                        }`}
                      >
                        <option value="Pending">Pending COD</option>
                        <option value="Confirmed">Address Verified</option>
                        <option value="Dispatched">Courier In-Transit</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* WhatsApp */}
                        <a
                          href={getWhatsAppConfirmationUrl(order)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-none border border-emerald-200/80 transition-all cursor-pointer shadow-2xs"
                          title="Verify on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </a>

                        {/* Courier Tracking */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const trackMsg = `Hi ${order.customerName}! Track your Vodafone SIM Order #${order.id} live courier status: https://ukusasims.pk/track?orderId=${order.id}`;
                            const cleanPhone = order.phone.replace(/\D/g, "").replace(/^0/, "92");
                            window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(trackMsg)}`, "_blank");
                          }}
                          className="p-1.5 sm:p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-none border border-blue-200/80 transition-all cursor-pointer shadow-2xs"
                          title="Share Express Courier Tracking Link via WhatsApp"
                        >
                          <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>

                        {/* View Details */}
                        <button
                          onClick={() => onSelectOrderDetails(order)}
                          className="p-1.5 sm:p-2 bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white rounded-none border border-slate-200/80 transition-all cursor-pointer shadow-2xs"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>

                        {/* Print Label */}
                        <button
                          onClick={() => onPrintLabel(order)}
                          className="p-1.5 sm:p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-none border border-blue-200/80 transition-all cursor-pointer shadow-2xs"
                          title="Print Shipping Slip"
                        >
                          <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => onDeleteOrder(order.id)}
                          className="p-1.5 sm:p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-none border border-rose-200/80 transition-all cursor-pointer shadow-2xs"
                          title="Delete Order"
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Master Orders Table (Visible on md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[10.5px] font-black uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0}
                        onChange={() => {
                          if (selectedOrderIds.length === filteredOrders.length) {
                            setSelectedOrderIds([]);
                          } else {
                            setSelectedOrderIds(filteredOrders.map((o) => o.id));
                          }
                        }}
                        style={{ accentColor: "#E11D74" }}
                        className="rounded-none border-slate-300 text-[#E11D74] accent-[#E11D74] focus:ring-[#E11D74] w-4 h-4 cursor-pointer"
                        title="Select / Deselect All Orders"
                      />
                    </th>
                    <th className="py-3.5 px-4">Order ID &amp; Date</th>
                    <th className="py-3.5 px-4">Customer &amp; Contact</th>
                    <th className="py-3.5 px-4">SIM Package</th>
                    <th className="py-3.5 px-4">Amount &amp; Payment</th>
                    <th className="py-3.5 px-4">Delivery Status</th>
                    <th className="py-3.5 px-4 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={`transition-colors group cursor-pointer ${selectedOrderIds.includes(order.id)
                          ? isDarkMode
                            ? "bg-slate-800/80"
                            : "bg-pink-50/40"
                          : "hover:bg-slate-50/60"
                        }`}
                      onClick={() => onSelectOrderDetails(order)}
                    >
                      <td className="py-4 px-4 align-middle text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(order.id)}
                          onChange={() => {
                            setSelectedOrderIds((prev) =>
                              prev.includes(order.id) ? prev.filter((id) => id !== order.id) : [...prev, order.id]
                            );
                          }}
                          style={{ accentColor: "#E11D74" }}
                          className="rounded-none border-slate-300 text-[#E11D74] accent-[#E11D74] focus:ring-[#E11D74] w-4 h-4 cursor-pointer"
                        />
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-slate-900 text-xs">
                            #{order.id}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyId(order.id);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-700 rounded-none transition-all cursor-pointer"
                            title="Copy Order ID"
                          >
                            {copiedId === order.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-400 block mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-none bg-pink-100 text-[#E11D74] font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                            {order.customerName.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate text-xs">{order.customerName}</div>
                            <div className="text-[10.5px] font-semibold text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{order.phone}</span>
                              <span className="text-slate-300">•</span>
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{order.city}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        {order.items && order.items.length > 0 ? (
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-none bg-slate-100 relative overflow-hidden border border-slate-200/60 shrink-0">
                              <Image src={order.items[0].image} alt={order.items[0].name} fill className="object-cover" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate max-w-[180px] text-xs">
                                {order.items[0].name}
                              </div>
                              <span className="text-[10px] font-semibold text-slate-400">
                                Qty: {order.items[0].qty} • {order.items[0].carrier}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">No package details</span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <div className="font-black text-slate-900 text-sm">
                          Rs. {order.totalAmount.toLocaleString()}
                        </div>
                        <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-none inline-block border border-emerald-200 mt-0.5">
                          {order.paymentMethod}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order.status}
                          onChange={(e) => onStatusChange(order.id, e.target.value as Order["status"])}
                          className={`text-xs font-extrabold px-3 py-1.5 rounded-none border cursor-pointer transition-all shadow-2xs ${order.status === "Pending"
                              ? "bg-amber-50 text-amber-800 border-amber-300"
                              : order.status === "Confirmed"
                                ? "bg-purple-50 text-purple-800 border-purple-300"
                                : order.status === "Dispatched"
                                  ? "bg-blue-50 text-blue-800 border-blue-300"
                                  : order.status === "Delivered"
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                    : "bg-rose-50 text-rose-800 border-rose-300"
                            }`}
                        >
                          <option value="Pending">Pending COD</option>
                          <option value="Confirmed">Address Verified</option>
                          <option value="Dispatched">Courier In-Transit</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td className="py-4 px-4 align-middle text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={getWhatsAppConfirmationUrl(order)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-none transition-all cursor-pointer shadow-2xs"
                            title="Verify on WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const trackMsg = `Hi ${order.customerName}! Track your Vodafone SIM Order #${order.id} live courier status: https://ukusasims.pk/track?orderId=${order.id}`;
                              const cleanPhone = order.phone.replace(/\D/g, "").replace(/^0/, "92");
                              window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(trackMsg)}`, "_blank");
                            }}
                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-none transition-all cursor-pointer shadow-2xs"
                            title="Share Express Courier Tracking Link via WhatsApp"
                          >
                            <Truck className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onSelectOrderDetails(order)}
                            className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white rounded-none transition-all cursor-pointer shadow-2xs"
                            title="View Order Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onPrintLabel(order)}
                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-none transition-all cursor-pointer shadow-2xs"
                            title="Print Courier Shipping Label & Slip"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onDeleteOrder(order.id)}
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-none transition-all cursor-pointer shadow-2xs"
                            title="Delete Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination Controls Bar */}
        {filteredOrders.length > 0 && (
          <div
            className={`px-4 sm:px-6 py-3.5 sm:py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 font-sans text-xs ${
              isDarkMode ? "bg-slate-800/60 border-slate-800 text-slate-300" : "bg-slate-50/80 border-slate-200/80 text-slate-600"
            }`}
          >
            {/* Showing count & Rows per page */}
            <div className="flex flex-wrap items-center justify-between w-full sm:w-auto gap-2 font-semibold text-slate-500">
              <div>
                Showing <span className={`font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>{startIndex + 1}</span> to{" "}
                <span className={`font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>{endIndex}</span> of{" "}
                <span className={`font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>{filteredOrders.length}</span> orders
              </div>

              <div className="flex items-center gap-1.5 ml-auto sm:ml-3">
                <span className="text-[11px] text-slate-400">Rows:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className={`border rounded-none px-2 py-1 text-[11px] font-bold cursor-pointer focus:outline-none focus:border-[#E11D74] ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-700 shadow-2xs"
                  }`}
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

            {/* Mobile Pagination (Compact, Direct Jump Selector, No Horizontal Overflow) */}
            {totalPages > 1 && (
              <div className="flex sm:hidden items-center justify-between w-full gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <button
                  disabled={validPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className={`px-3 py-2 rounded-none border text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                    validPage === 1
                      ? "opacity-30 cursor-not-allowed border-slate-200 text-slate-400"
                      : isDarkMode
                      ? "border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100 shadow-2xs"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>

                {/* Direct Jump Selector on Mobile */}
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-slate-400">Page</span>
                  <select
                    value={validPage}
                    onChange={(e) => setCurrentPage(Number(e.target.value))}
                    className={`border rounded-none px-2.5 py-1 text-xs font-black cursor-pointer focus:outline-none focus:border-[#E11D74] ${
                      isDarkMode
                        ? "bg-slate-800 border-slate-700 text-white"
                        : "bg-white border-slate-300 text-slate-900 shadow-2xs"
                    }`}
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    ))}
                  </select>
                  <span className="text-slate-400">/ {totalPages}</span>
                </div>

                <button
                  disabled={validPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className={`px-3 py-2 rounded-none border text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                    validPage === totalPages
                      ? "opacity-30 cursor-not-allowed border-slate-200 text-slate-400"
                      : isDarkMode
                      ? "border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100 shadow-2xs"
                  }`}
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Desktop Smart Truncated Pagination (Windowing with Ellipsis) */}
            {totalPages > 1 && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  disabled={validPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className={`px-3 py-1.5 rounded-none border text-xs font-black transition-all cursor-pointer ${
                    validPage === 1
                      ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400"
                      : isDarkMode
                      ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 shadow-2xs"
                  }`}
                >
                  Previous
                </button>

                {getPaginationRange(validPage, totalPages).map((pItem, idx) => {
                  if (pItem === "...") {
                    return (
                      <span
                        key={`ellipsis-${idx}`}
                        className="w-8 h-8 flex items-center justify-center text-xs font-bold text-slate-400"
                      >
                        ...
                      </span>
                    );
                  }
                  const pageNum = Number(pItem);
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-none text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
                        validPage === pageNum
                          ? "bg-[#E11D74] text-white shadow-md shadow-pink-600/20"
                          : isDarkMode
                          ? "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                          : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 shadow-2xs"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  disabled={validPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className={`px-3 py-1.5 rounded-none border text-xs font-black transition-all cursor-pointer ${
                    validPage === totalPages
                      ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400"
                      : isDarkMode
                      ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 shadow-2xs"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
