"use client";

import { useState } from "react";
import { Order } from "../../../lib/ordersStore";
import { getWhatsAppConfirmationMessage } from "../../../lib/whatsapp";
import { X, MessageCircle, Send } from "lucide-react";

interface BulkWhatsappModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedOrders: Order[];
  isDarkMode?: boolean;
}

export default function BulkWhatsappModal({
  isOpen,
  onClose,
  selectedOrders,
  isDarkMode,
}: BulkWhatsappModalProps) {
  const [broadcastMessage, setBroadcastMessage] = useState(
    getWhatsAppConfirmationMessage("{{Name}}")
  );

  if (!isOpen) return null;

  const handleSendBulk = () => {
    selectedOrders.forEach((order, idx) => {
      const personalized = broadcastMessage.replace("{{Name}}", order.customerName);
      const cleanPhone = order.phone.replace(/\D/g, "").replace(/^0/, "92");
      setTimeout(() => {
        window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(personalized)}`, "_blank");
      }, idx * 1000);
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans animate-in fade-in overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <div
        className={`w-full max-w-lg rounded-[24px] sm:rounded-[32px] border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors ${
          isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#E60000] to-[#CC0000] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 text-white stroke-[2.2] shrink-0" />
            <h2 className="text-sm sm:text-base font-black">Bulk WhatsApp Broadcast ({selectedOrders.length} Customers)</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex-1">
          <p className="text-slate-400 font-semibold">
            Send personalized broadcast messages sequentially to all selected customer phone numbers via WhatsApp Web API.
          </p>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1.5">
              Broadcast Message Template (Use <code className="text-[#E60000] font-mono">{"{{Name}}"}</code> tag)
            </label>
            <textarea
              rows={5}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className={`w-full border rounded-2xl p-3 text-xs font-medium focus:outline-none focus:border-[#E60000] ${
                isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/50">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-100 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSendBulk}
              className="bg-[#E60000] hover:bg-[#CC0000] text-white font-extrabold px-6 py-2.5 rounded-full transition-all shadow-md shadow-red-600/20 flex items-center gap-2 uppercase tracking-wider cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Launch ({selectedOrders.length}) Broadcasts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
