"use client";

import { useAdmin } from "../AdminContext";
import DashboardView from "../components/DashboardView";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
  const admin = useAdmin();
  const router = useRouter();

  return (
    <DashboardView
      orders={admin.orders}
      products={admin.products}
      totalRevenue={admin.totalRevenue}
      dispatchedCount={admin.dispatchedCount}
      pendingCount={admin.pendingCount}
      deliveredCount={admin.deliveredCount}
      filteredOrders={admin.filteredOrders}
      onOpenAddProduct={() => {
        admin.setEditingProductId(null);
        admin.setEditingProductData(null);
        admin.setShowProductModal(true);
      }}
      onExportCSV={admin.handleExportCSV}
      onSelectOrderDetails={(o) => admin.setSelectedOrderDetails(o)}
      onStatusChange={admin.handleStatusChange}
      setActiveTab={(tab) => {
        if (tab === "orders") router.push("/admin/orders");
        else if (tab === "pending" || tab === "dispatched" || tab === "delivered") router.push(`/admin/orders?status=${tab}`);
        else router.push(`/admin/${tab}`);
      }}
      isDarkMode={admin.isDarkMode}
    />
  );
}
