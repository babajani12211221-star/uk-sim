"use client";

import { useState } from "react";
import { Order } from "../../../lib/ordersStore";
import {
  MessageCircle,
  Users,
  Search,
  Check,
  Copy,
} from "lucide-react";

interface WhatsAppViewProps {
  orders: Order[];
  waSelectedOrder: Order | null;
  setWaSelectedOrderId: (id: string) => void;
  waPhoneNumber: string;
  setWaPhoneNumber: (val: string) => void;
  waCustomerName: string;
  setWaCustomerName: (val: string) => void;
  waMessageType: "confirmation" | "dispatch" | "delivery" | "custom";
  setWaMessageType: (val: any) => void;
  waCustomText: string;
  setWaCustomText: (val: string) => void;
  waGeneratedMessage: string;
  onLaunchWhatsApp: () => void;
  isDarkMode: boolean;
}

export default function WhatsAppView({
  orders,
  waSelectedOrder,
  setWaSelectedOrderId,
  waPhoneNumber,
  setWaPhoneNumber,
  waCustomerName,
  setWaCustomerName,
  waMessageType,
  setWaMessageType,
  waCustomText,
  setWaCustomText,
  waGeneratedMessage,
  onLaunchWhatsApp,
  isDarkMode,
}: WhatsAppViewProps) {
  const [waSearchQuery, setWaSearchQuery] = useState("");
  const [waCopied, setWaCopied] = useState(false);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div>
          <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <MessageCircle className="w-6 h-6 text-[#E60000] shrink-0" />
            <span>WhatsApp Dispatch &amp; Customer Console</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            Send automated WhatsApp order confirmations, courier dispatch notifications, and custom messages directly to customer phone numbers across Pakistan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Customer Select Column */}
        <div className={`lg:col-span-5 p-5 rounded-3xl border shadow-2xs space-y-4 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-black flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              <Users className="w-4 h-4 text-[#E60000]" /> Select Customer
            </h3>
            <span className="text-[10px] font-bold text-slate-400">
              {orders.length} Active Orders
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customer by name, phone, or order ID..."
              value={waSearchQuery}
              onChange={(e) => setWaSearchQuery(e.target.value)}
              className={`w-full border rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200/80 text-slate-900"
              }`}
            />
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {orders
              .filter(
                (o) =>
                  o.customerName.toLowerCase().includes(waSearchQuery.toLowerCase()) ||
                  o.phone.includes(waSearchQuery) ||
                  o.id.toLowerCase().includes(waSearchQuery.toLowerCase())
              )
              .map((order) => {
                const isSelected = waSelectedOrder?.id === order.id;
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setWaSelectedOrderId(order.id);
                      setWaPhoneNumber(order.phone);
                      setWaCustomerName(order.customerName);
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-red-50/70 border-red-200 ring-2 ring-red-500/20 shadow-2xs"
                        : isDarkMode
                          ? "bg-slate-800/80 border-slate-700/80 hover:bg-slate-700/80"
                          : "bg-slate-50/60 hover:bg-slate-100/80 border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-[#E60000] text-white shadow-xs" : "bg-red-100/80 text-[#E60000]"
                      }`}>
                        {order.customerName.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <div className={`font-extrabold text-xs truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                          {order.customerName}
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          #{order.id} • {order.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Message Configuration Column */}
        <div className={`lg:col-span-7 p-6 rounded-3xl border shadow-2xs space-y-4 ${
          isDarkMode ? "bg-[#1F2937] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
        }`}>
          <h3 className={`text-sm font-black flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <MessageCircle className="w-4 h-4 text-[#E60000]" /> Compose Dispatch Message
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              {[
                { id: "confirmation", label: "Order Confirmation" },
                { id: "dispatch", label: "Courier Dispatch" },
                { id: "delivery", label: "Out for Delivery" },
                { id: "custom", label: "Custom Message" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setWaMessageType(t.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    waMessageType === t.id
                      ? "bg-[#E60000] text-white border-[#E60000]"
                      : isDarkMode
                        ? "bg-slate-800 text-slate-300 border-slate-700"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={waMessageType === "custom" ? waCustomText : waGeneratedMessage}
              onChange={(e) => {
                setWaMessageType("custom");
                setWaCustomText(e.target.value);
              }}
              className={`w-full border rounded-2xl p-3.5 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />

            {/* Live WhatsApp Bubble Preview */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  <MessageCircle className="w-4 h-4 text-[#E60000]" /> Live WhatsApp Customer Preview
                </span>
                <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400">
                  Customer: {waSelectedOrder?.customerName || waCustomerName}
                </span>
              </div>

              <div className="bg-[#E5DDD5] dark:bg-[#0b141a] p-4 rounded-3xl border border-slate-300 dark:border-slate-700/80 relative overflow-hidden min-h-[150px] flex flex-col justify-end shadow-inner">
                <div className="relative self-end max-w-[90%] bg-[#d9fdd3] dark:bg-[#005c4b] text-slate-900 dark:text-slate-100 p-4 rounded-2xl rounded-tr-xs shadow-md text-xs leading-relaxed whitespace-pre-wrap font-sans border border-emerald-200/80 dark:border-emerald-700/50">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{waMessageType === "custom" ? waCustomText : waGeneratedMessage}</p>
                  <div className="flex items-center justify-end gap-1 mt-1.5 text-[9.5px] text-emerald-800 dark:text-emerald-300 font-bold">
                    <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-sky-500 font-extrabold text-[11px] leading-none">✓✓</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={onLaunchWhatsApp}
                className="flex-1 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black py-3.5 px-6 rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-emerald-600/30 uppercase tracking-wider border border-emerald-500/50"
              >
                <MessageCircle className="w-4 h-4 text-white fill-current" />
                <span>LAUNCH WHATSAPP CHAT</span>
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(waMessageType === "custom" ? waCustomText : waGeneratedMessage);
                  setWaCopied(true);
                  setTimeout(() => setWaCopied(false), 2000);
                }}
                className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 text-xs font-bold rounded-full border border-slate-200 dark:border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
              >
                {waCopied ? <Check className="w-4 h-4 text-[#E60000]" /> : <Copy className="w-4 h-4 text-slate-500" />}
                <span>{waCopied ? "Copied!" : "Copy Text"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
