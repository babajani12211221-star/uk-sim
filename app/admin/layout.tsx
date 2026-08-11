"use client";

import { Suspense } from "react";
import { AdminProvider } from "./AdminContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold">Loading Vodafone Admin Hub...</div>}>
      <AdminProvider>{children}</AdminProvider>
    </Suspense>
  );
}
