"use client";

import { Order } from "../../../lib/ordersStore";
import { Printer, X } from "lucide-react";

interface ShippingLabelModalProps {
  printingOrder: Order | null;
  onClose: () => void;
  isDarkMode?: boolean;
}

export default function ShippingLabelModal({
  printingOrder,
  onClose,
  isDarkMode = false,
}: ShippingLabelModalProps) {
  if (!printingOrder) return null;

  const firstItem = printingOrder.items?.[0] || {
    name: "Official SIM Card Package",
    carrier: "Vodafone UK",
    qty: 1,
    price: printingOrder.totalAmount,
  };

  const formattedDate = new Date(printingOrder.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 transition-all duration-300 animate-in fade-in overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <style jsx global>{`
        @media print {
          @page {
            size: auto;
            margin: 0mm;
          }
          body {
            margin: 0;
            padding: 0;
            background: #fff !important;
          }
          body * {
            visibility: hidden;
          }
          #printable-shipping-label,
          #printable-shipping-label * {
            visibility: visible;
          }
          #printable-shipping-label {
            position: absolute;
            left: 0;
            right: 0;
            top: 15mm;
            width: 90%;
            margin: 0 auto;
            padding: 24px;
            box-shadow: none !important;
            border: 2px solid #000 !important;
            background: #fff !important;
            color: #000 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className={`max-w-xl w-full rounded-[24px] sm:rounded-[32px] p-5 sm:p-8 border space-y-5 sm:space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col ${isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
        <div className="flex items-center justify-between border-b pb-4 border-slate-200/40 no-print shrink-0">
          <div className="flex items-center gap-3">
            <Printer className="w-7 h-7 sm:w-8 sm:h-8 text-[#E60000] stroke-[2.2] shrink-0" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">Print Courier Shipping Label</h3>
              <p className="text-[11px] sm:text-xs text-slate-400 font-medium">Standard Dispatch Slip for TCS / M&amp;P Courier</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-2 rounded-xl cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div id="printable-shipping-label" className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 bg-white text-slate-900 font-sans space-y-5">
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#E60000] block">UK SIMS PAKISTAN DESK</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">EXPRESS COURIER DISPATCH SLIP</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-mono font-black text-slate-900 block">#{printingOrder.id}</span>
              <span className="text-[10px] font-semibold text-slate-500">{formattedDate}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">SHIP TO (CUSTOMER)</span>
              <h4 className="font-black text-sm text-slate-900 leading-tight">{printingOrder.customerName}</h4>
              <p className="font-mono font-bold text-slate-700">{printingOrder.phone}</p>
              <p className="text-slate-600 font-medium text-[11px] leading-snug pt-1">{printingOrder.address}</p>
              <p className="font-extrabold text-slate-900 pt-0.5">{printingOrder.city}, Pakistan</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">SHIPPER (SENDER)</span>
              <h4 className="font-black text-sm text-slate-900 leading-tight">Vodafone SIM Dispatch Office</h4>
              <p className="font-mono font-bold text-slate-700">0300-0000000</p>
              <p className="text-slate-600 font-medium text-[11px] leading-snug pt-1">Main Fulfillment Warehouse</p>
              <p className="font-extrabold text-slate-900 pt-0.5">Karachi / Lahore, Pakistan</p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between text-xs border-b border-slate-200 pb-2">
              <span className="font-bold text-slate-500">Package Description:</span>
              <span className="font-black text-slate-900">{firstItem.name}</span>
            </div>
            <div className="flex items-center justify-between text-sm pt-1">
              <span className="font-black uppercase tracking-wider text-slate-700">CASH ON DELIVERY AMOUNT:</span>
              <span className="font-mono font-black text-base text-[#E60000]">Rs. {printingOrder.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 no-print">
          <button type="button" onClick={onClose} className="px-6 py-3 rounded-full border text-xs font-bold cursor-pointer">Close</button>
          <button type="button" onClick={() => window.print()} className="bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-extrabold px-8 py-3 rounded-full shadow-lg flex items-center gap-2 cursor-pointer uppercase">
            <Printer className="w-4 h-4" />
            <span>Print Label Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
