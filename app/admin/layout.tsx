"use client";

import { Suspense } from "react";
import { AdminProvider } from "./AdminContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans antialiased selection:bg-[#E60000] selection:text-white">
      <Suspense fallback={<div className="p-8 text-center font-bold text-slate-700 dark:text-slate-200 font-sans">Loading Vodafone Admin Hub...</div>}>
        <AdminProvider>{children}</AdminProvider>
      </Suspense>
    </div>
  );
}
