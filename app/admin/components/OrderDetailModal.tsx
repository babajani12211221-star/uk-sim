"use client";

import { Order } from "../../../lib/ordersStore";
import {
  X,
  Printer,
  MessageCircle,
  Truck,
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Package,
} from "lucide-react";
import Image from "next/image";

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onStatusChange: (id: string, status: Order["status"]) => void;
  onPrintLabel: (order: Order) => void;
  isDarkMode?: boolean;
}

export default function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
  onPrintLabel,
  isDarkMode,
}: OrderDetailModalProps) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans animate-in fade-in overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <div
        className={`w-full max-w-2xl rounded-[24px] sm:rounded-[32px] border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors ${isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#E60000] to-[#CC0000] text-white flex items-center justify-between shadow-xs shrink-0">
          <div className="flex items-center gap-3">
            <Package className="w-7 h-7 sm:w-8 sm:h-8 text-white stroke-[2.2] shrink-0" />
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-white/80">
                SIM Order Specification
              </div>
              <h2 className="text-lg sm:text-xl font-black font-mono">#{order.id}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrintLabel(order)}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors cursor-pointer shrink-0"
              title="Print Courier Shipping Slip"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden space-y-6 flex-1">
          {/* Status Bar */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isDarkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200/80"
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-[#E60000]" />
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-slate-400">Order Status</div>
                <span
                  className={`text-xs font-black px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${order.status === "Pending"
                      ? "bg-amber-100 text-amber-800"
                      : order.status === "Dispatched"
                        ? "bg-blue-100 text-blue-800"
                        : order.status === "Delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                    }`}
                >
                  {order.status}
                </span>
              </div>
            </div>

            <div className="relative flex items-center">
              <select
                value={order.status}
                onChange={(e) => onStatusChange(order.id, e.target.value as Order["status"])}
                className={`text-xs font-bold px-4 py-2 rounded-full border shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#E60000]/20 cursor-pointer transition-all ${
                  isDarkMode
                    ? "bg-slate-800 border-slate-700 text-white"
                    : order.status === "Delivered"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : order.status === "Dispatched"
                    ? "bg-blue-50 text-blue-800 border-blue-200"
                    : order.status === "Confirmed"
                    ? "bg-purple-50 text-purple-800 border-purple-200"
                    : order.status === "Pending"
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                <option value="Pending">Pending COD</option>
                <option value="Confirmed">Address Verified</option>
                <option value="Dispatched">Courier In-Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Customer Contact &amp; Shipping
            </h3>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl border ${isDarkMode ? "bg-slate-800/40 border-slate-700/60" : "bg-slate-50/60 border-slate-200/60"
                }`}
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-[#E60000] shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">Name</span>
                  <span className="text-xs font-bold">{order.customerName}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#E60000] shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">Phone</span>
                  <span className="text-xs font-bold">{order.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#E60000] shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">Email</span>
                  <span className="text-xs font-bold">
                    {order.email && !order.email.includes("@whatsapp.com") ? order.email : "Not provided"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#E60000] shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">City</span>
                  <span className="text-xs font-bold">{order.city}</span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3 pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                <MapPin className="w-4 h-4 text-[#E60000] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block">Complete Address</span>
                  <span className="text-xs font-semibold">{order.address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Item Package Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              SIM Package Ordered
            </h3>
            {order.items && order.items.length > 0 ? (
              order.items.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isDarkMode ? "bg-slate-800/40 border-slate-700/60" : "bg-slate-50/60 border-slate-200/60"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl relative overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black">{item.name}</h4>
                      <span className="text-[10px] font-semibold text-slate-400">
                        Qty: {item.qty} • {item.carrier}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-black text-[#E60000]">
                      Rs. {item.price.toLocaleString()}
                    </div>
                    <span className="text-[9.5px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                      COD
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs italic text-slate-400">No item details</p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className={`p-4 border-t flex items-center justify-between gap-3 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200/80"
          }`}
        >
          <a
            href={`https://wa.me/92${order.phone.replace(/^0/, "")}?text=Hi%20${encodeURIComponent(order.customerName)},%20your%20Vodafone%20SIM%20order%20%23${order.id}%20details.`}
            target="_blank"
            rel="noreferrer"
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-5 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-md shadow-emerald-600/20 uppercase tracking-wider cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Customer</span>
          </a>

          <button
            onClick={onClose}
            className="px-7 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-full transition-all cursor-pointer shadow-md uppercase tracking-wider border border-slate-800"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}
