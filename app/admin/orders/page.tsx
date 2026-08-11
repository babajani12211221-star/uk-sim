"use client";

import { useAdmin } from "../AdminContext";
import OrdersView from "../components/OrdersView";
import { useRouter, useSearchParams } from "next/navigation";

export default function AdminOrdersPage() {
  const admin = useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");

  const activeTab = statusParam || "orders";

  return (
    <OrdersView
      orders={admin.orders}
      activeTab={activeTab}
      setActiveTab={(tab) => {
        if (tab === "orders") router.push("/admin/orders");
        else router.push(`/admin/orders?status=${tab}`);
      }}
      pendingCount={admin.pendingCount}
      dispatchedCount={admin.dispatchedCount}
      deliveredCount={admin.deliveredCount}
      selectedCityFilter={admin.selectedCityFilter}
      setSelectedCityFilter={admin.setSelectedCityFilter}
      selectedDateFilter={admin.selectedDateFilter}
      setSelectedDateFilter={admin.setSelectedDateFilter}
      selectedOrderIds={admin.selectedOrderIds}
      setSelectedOrderIds={admin.setSelectedOrderIds}
      filteredOrders={admin.filteredOrders}
      onStatusChange={admin.handleStatusChange}
      onDeleteOrder={admin.handleDeleteOrder}
      onSelectOrderDetails={(o) => admin.setSelectedOrderDetails(o)}
      onPrintLabel={(o) => admin.setPrintingOrder(o)}
      onExportCSV={admin.handleExportCSV}
      onOpenBulkWhatsappModal={() => admin.setShowBulkWhatsappModal(true)}
      isDarkMode={admin.isDarkMode}
    />
  );
}
