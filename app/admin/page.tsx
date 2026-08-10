"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Order, INITIAL_MOCK_ORDERS } from "../../lib/ordersStore";
import { ProductItem, INITIAL_MOCK_PRODUCTS } from "../../lib/productsStore";
import { useOrderAudioAlert } from "./hooks/useOrderAudioAlert";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import DashboardView from "./components/DashboardView";
import OrdersView from "./components/OrdersView";
import ProductsView from "./components/ProductsView";
import AnalyticsView from "./components/AnalyticsView";
import BlogView from "./components/BlogView";
import WhatsAppView from "./components/WhatsAppView";
import ProfileView from "./components/ProfileView";
import SettingsView from "./components/SettingsView";
import ShippingLabelModal from "./components/ShippingLabelModal";
import ProductFormModal from "./components/ProductFormModal";
import OrderDetailModal from "./components/OrderDetailModal";
import BlogFormModal from "./components/BlogFormModal";
import BulkWhatsappModal from "./components/BulkWhatsappModal";

export interface AdminNotif {
  id: string;
  orderId: string;
  customerName: string;
  packageName: string;
  amount: number;
  city: string;
  timestamp: string;
  read: boolean;
}

function AdminOrdersDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Authentication & Layout State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [selectedCityFilter, setSelectedCityFilter] = useState("all");
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Data Collections State
  const [orders, setOrders] = useState<Order[]>(INITIAL_MOCK_ORDERS);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_MOCK_PRODUCTS);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [productLoading, setProductLoading] = useState(false);

  // Modals & Selection State
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingProductData, setEditingProductData] = useState<ProductItem | null>(null);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [showBulkWhatsappModal, setShowBulkWhatsappModal] = useState(false);

  // Profile State
  const [profileName, setProfileName] = useState("Agha Irtiza Rizvi");
  const [profileTitle, setProfileTitle] = useState("Senior Next.js Architect & Administrator");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState("");

  // WhatsApp Console State
  const [waSelectedOrderId, setWaSelectedOrderId] = useState<string | null>(null);
  const [waPhoneNumber, setWaPhoneNumber] = useState("03001234567");
  const [waCustomerName, setWaCustomerName] = useState("Valued Customer");
  const [waMessageType, setWaMessageType] = useState<"confirmation" | "dispatch" | "delivery" | "custom">("confirmation");
  const [waCustomText, setWaCustomText] = useState("");

  // Notifications & Custom Audio Alert Hook
  const {
    playNotificationChime,
    soundEnabled,
    setSoundEnabled,
    voiceAlertEnabled,
    setVoiceAlertEnabled,
  } = useOrderAudioAlert();

  const [notifications, setNotifications] = useState<AdminNotif[]>([]);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [latestToast, setLatestToast] = useState<AdminNotif | null>(null);

  // Sync URL Params & Dark Theme Settings
  useEffect(() => {
    const savedTheme = localStorage.getItem("vodafone_admin_theme");
    if (savedTheme === "dark") setIsDarkMode(true);

    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  // Data Fetching Functions
  const fetchOrdersData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      const fetchedOrders: Order[] = Array.isArray(data) ? data : data?.orders || [];
      
      if (fetchedOrders.length > 0) {
        setOrders((prevOrders) => {
          if (prevOrders.length > 0 && fetchedOrders.length > prevOrders.length) {
            const newest = fetchedOrders[0];
            const newNotif: AdminNotif = {
              id: `notif-${Date.now()}`,
              orderId: newest.id,
              customerName: newest.customerName,
              packageName: newest.items?.[0]?.name || "Vodafone SIM Card",
              amount: newest.totalAmount,
              timestamp: "Just now",
              city: newest.city || "Karachi",
              read: false,
            };
            setNotifications((prev) => [newNotif, ...prev]);
            setLatestToast(newNotif);
            playNotificationChime({ customerName: newest.customerName, package: newest.items?.[0]?.name });
          }
          return fetchedOrders;
        });
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsData = async () => {
    setProductLoading(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (data?.products && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setProductLoading(false);
    }
  };

  const fetchBlogsData = async () => {
    try {
      const res = await fetch("/api/blogs", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data)) setBlogs(data);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    }
  };

  useEffect(() => {
    fetchOrdersData();
    fetchProductsData();
    fetchBlogsData();

    const interval = setInterval(fetchOrdersData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Filtered Orders Calculation
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.phone.includes(searchQuery) ||
        order.city.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesTab = true;
      if (activeTab === "pending") matchesTab = order.status === "Pending";
      if (activeTab === "dispatched") matchesTab = order.status === "Dispatched";
      if (activeTab === "delivered") matchesTab = order.status === "Delivered";

      let matchesCity = true;
      if (selectedCityFilter !== "all") {
        matchesCity = order.city.toLowerCase() === selectedCityFilter.toLowerCase();
      }

      return matchesSearch && matchesTab && matchesCity;
    });
  }, [orders, searchQuery, activeTab, selectedCityFilter]);

  // Derived Financial Stats
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const dispatchedCount = orders.filter((o) => o.status === "Dispatched").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const calcNetProfit = Math.round(totalRevenue * 0.52);
  const calcCOGS = Math.round(totalRevenue * 0.48);
  const calcAOV = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 3500;

  const liveAnalytics = useMemo(() => {
    const cityMap: Record<string, number> = {};
    orders.forEach((o) => {
      if (o.city) cityMap[o.city] = (cityMap[o.city] || 0) + 1;
    });

    const total = orders.length || 1;
    const cityBreakdown = Object.entries(cityMap)
      .map(([city, count]) => ({
        city,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      cityBreakdown: cityBreakdown.length > 0 ? cityBreakdown : [
        { city: "Karachi", count: 14, percentage: 48 },
        { city: "Lahore", count: 9, percentage: 31 },
        { city: "Islamabad", count: 6, percentage: 21 },
      ],
    };
  }, [orders]);

  // Handlers
  const handleStatusChange = async (id: string, newStatus: Order["status"]) => {
    // 1. Optimistic UI update for immediate response
    setOrders((prevOrders) =>
      prevOrders.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    );

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchOrdersData();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return;
    setOrders((prevOrders) => prevOrders.filter((o) => o.id !== id));
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (res.ok) fetchOrdersData();
    } catch (err) {
      console.error("Failed to delete order:", err);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) fetchProductsData();
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete article "${title}"?`)) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      if (res.ok) fetchBlogsData();
    } catch (err) {
      console.error("Failed to delete blog:", err);
    }
  };

  const handleExportCSV = () => {
    if (orders.length === 0) {
      alert("No orders to export!");
      return;
    }
    const headers = "Order ID,Customer Name,Phone,Email,City,Address,Total Amount,Status,Date\n";
    const rows = orders
      .map(
        (o) =>
          `"${o.id}","${o.customerName}","${o.phone}","${o.email || ""}","${o.city}","${o.address.replace(/"/g, '""')}","${o.totalAmount}","${o.status}","${new Date(o.createdAt).toLocaleDateString()}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Vodafone_SIM_Orders_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const waSelectedOrder = useMemo(
    () => orders.find((o) => o.id === waSelectedOrderId) || orders[0] || null,
    [orders, waSelectedOrderId]
  );

  const waGeneratedMessage = useMemo(() => {
    const name = waCustomerName || waSelectedOrder?.customerName || "Customer";
    const orderId = waSelectedOrder?.id || "UK-849201";
    const amount = waSelectedOrder?.totalAmount ? `Rs. ${waSelectedOrder.totalAmount.toLocaleString()}` : "Rs. 3,500";
    const city = waSelectedOrder?.city || "Pakistan";
    const address = waSelectedOrder?.address || "your delivery address";
    const pkgName = waSelectedOrder?.items?.[0]?.name || "Vodafone UK SIM Card";

    if (waMessageType === "confirmation") {
      return `Hi ${name}! 📦 Your Vodafone SIM Order #${orderId} has been confirmed.\n\n📍 Delivery Address: ${address}, ${city}\n📦 Package: ${pkgName}\n💰 Total COD Amount: ${amount}\n\nWe are preparing your SIM package for immediate dispatch. Thank you for choosing Vodafone UK!`;
    }
    if (waMessageType === "dispatch") {
      return `Hi ${name}! 🚚 Great news! Your Vodafone SIM Order #${orderId} has been dispatched via courier to ${city}.\n\n📦 Package: ${pkgName}\n💰 COD Amount to Pay: ${amount}\n\nPlease keep exact cash ready for the courier rider. Track order online on our website!`;
    }
    return `Hi ${name}! 📲 Your Vodafone SIM Order #${orderId} is being processed.`;
  }, [waMessageType, waCustomerName, waSelectedOrder]);

  const handleLaunchWhatsApp = () => {
    const cleanPhone = waPhoneNumber.replace(/\D/g, "").replace(/^0/, "92");
    const msg = waMessageType === "custom" ? waCustomText : waGeneratedMessage;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const selectedOrdersForBulk = useMemo(() => {
    return orders.filter((o) => selectedOrderIds.includes(o.id));
  }, [orders, selectedOrderIds]);

  return (
    <div
      className={`min-h-screen p-2 sm:p-3 lg:p-4 font-sans flex justify-center items-stretch transition-colors duration-300 ${
        isDarkMode ? "bg-[#0B0F17] text-slate-100" : "bg-[#EEF2F6] text-slate-900"
      }`}
    >
      {/* 1. Sidebar Panel Component */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        isDarkMode={isDarkMode}
        ordersCount={orders.length}
        pendingCount={pendingCount}
        dispatchedCount={dispatchedCount}
        deliveredCount={deliveredCount}
        productsCount={products.length}
        blogsCount={blogs.length}
        profileName={profileName}
        profileTitle={profileTitle}
        profileAvatarUrl={profileAvatarUrl}
        onLogout={handleAdminLogout}
      />

      {/* 2. Main Workspace */}
      <div className="flex-1 min-w-0 ml-0 lg:ml-4 space-y-3.5">
        {/* Top Navbar Header Component - Standalone Container */}
        <AdminHeader
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
          loading={loading}
          productLoading={productLoading}
          onRefreshData={fetchOrdersData}
          unreadNotifCount={unreadNotifCount}
          showNotificationsModal={showNotificationsModal}
          setShowNotificationsModal={setShowNotificationsModal}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          voiceAlertEnabled={voiceAlertEnabled}
          setVoiceAlertEnabled={setVoiceAlertEnabled}
          notifications={notifications}
          setNotifications={setNotifications}
          onTestVoiceAlert={() => playNotificationChime({ customerName: "Muhammad Ali (Lahore)" })}
          onSelectNotification={(n) => {
            setWaSelectedOrderId(n.orderId);
            setActiveTab("whatsapp");
            setShowNotificationsModal(false);
          }}
          latestToast={latestToast}
          setLatestToast={setLatestToast}
          profileAvatarUrl={profileAvatarUrl}
          profileName={profileName}
          loginEmail="agha.irtiza.rizvi@gmail.com"
          onOpenProfileTab={() => setActiveTab("profile")}
          onOpenWhatsAppTab={() => setActiveTab("whatsapp")}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onLogout={handleAdminLogout}
        />

        {/* Dashboard & Tab Views - Dedicated Big Card Container starting at SIM Hub Console */}
        <main
          className={`border p-6 sm:p-8 rounded-[36px] shadow-xs space-y-6 transition-colors duration-300 ${
            isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
          }`}
        >
          {activeTab === "dashboard" && (
            <DashboardView
              orders={orders}
              products={products}
              totalRevenue={totalRevenue}
              dispatchedCount={dispatchedCount}
              pendingCount={pendingCount}
              deliveredCount={deliveredCount}
              filteredOrders={filteredOrders}
              onOpenAddProduct={() => {
                setEditingProductId(null);
                setEditingProductData(null);
                setShowProductModal(true);
              }}
              onExportCSV={handleExportCSV}
              onSelectOrderDetails={(o) => setSelectedOrderDetails(o)}
              onStatusChange={handleStatusChange}
              setActiveTab={setActiveTab}
              isDarkMode={isDarkMode}
            />
          )}

          {(activeTab === "orders" || activeTab === "pending" || activeTab === "dispatched" || activeTab === "delivered") && (
            <OrdersView
              orders={orders}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              pendingCount={pendingCount}
              dispatchedCount={dispatchedCount}
              deliveredCount={deliveredCount}
              selectedCityFilter={selectedCityFilter}
              setSelectedCityFilter={setSelectedCityFilter}
              selectedDateFilter={selectedDateFilter}
              setSelectedDateFilter={setSelectedDateFilter}
              selectedOrderIds={selectedOrderIds}
              setSelectedOrderIds={setSelectedOrderIds}
              filteredOrders={filteredOrders}
              onStatusChange={handleStatusChange}
              onDeleteOrder={handleDeleteOrder}
              onSelectOrderDetails={(o) => setSelectedOrderDetails(o)}
              onPrintLabel={(o) => setPrintingOrder(o)}
              onExportCSV={handleExportCSV}
              onOpenBulkWhatsappModal={() => setShowBulkWhatsappModal(true)}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "catalog" && (
            <ProductsView
              products={products}
              onOpenAddProduct={() => {
                setEditingProductId(null);
                setEditingProductData(null);
                setShowProductModal(true);
              }}
              onOpenEditProduct={(prod) => {
                setEditingProductId(prod.id);
                setEditingProductData(prod);
                setShowProductModal(true);
              }}
              onDeleteProduct={handleDeleteProduct}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsView
              orders={orders}
              calcTotalRevenue={totalRevenue}
              calcNetProfit={calcNetProfit}
              calcProfitMarginPct={52}
              calcCOGS={calcCOGS}
              calcAOV={calcAOV}
              liveAnalytics={liveAnalytics}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "whatsapp" && (
            <WhatsAppView
              orders={orders}
              waSelectedOrder={waSelectedOrder}
              setWaSelectedOrderId={setWaSelectedOrderId}
              waPhoneNumber={waPhoneNumber}
              setWaPhoneNumber={setWaPhoneNumber}
              waCustomerName={waCustomerName}
              setWaCustomerName={setWaCustomerName}
              waMessageType={waMessageType}
              setWaMessageType={setWaMessageType}
              waCustomText={waCustomText}
              setWaCustomText={setWaCustomText}
              waGeneratedMessage={waGeneratedMessage}
              onLaunchWhatsApp={handleLaunchWhatsApp}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "blog" && (
            <BlogView
              blogs={blogs}
              onOpenBlogModal={() => setShowBlogModal(true)}
              onDeleteBlog={handleDeleteBlog}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "profile" && (
            <ProfileView
              profileName={profileName}
              setProfileName={setProfileName}
              profileTitle={profileTitle}
              setProfileTitle={setProfileTitle}
              profileAvatarUrl={profileAvatarUrl}
              setProfileAvatarUrl={setProfileAvatarUrl}
              loginEmail="agha.irtiza.rizvi@gmail.com"
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === "settings" && <SettingsView isDarkMode={isDarkMode} />}
        </main>
      </div>

      {/* Modals Suite */}
      <ShippingLabelModal
        printingOrder={printingOrder}
        onClose={() => setPrintingOrder(null)}
        isDarkMode={isDarkMode}
      />

      <ProductFormModal
        isOpen={showProductModal}
        editingProductId={editingProductId}
        initialData={editingProductData}
        onClose={() => setShowProductModal(false)}
        onSaveSuccess={fetchProductsData}
        isDarkMode={isDarkMode}
      />

      <OrderDetailModal
        order={selectedOrderDetails}
        onClose={() => setSelectedOrderDetails(null)}
        onStatusChange={handleStatusChange}
        onPrintLabel={(o) => {
          setSelectedOrderDetails(null);
          setPrintingOrder(o);
        }}
        isDarkMode={isDarkMode}
      />

      <BlogFormModal
        isOpen={showBlogModal}
        onClose={() => setShowBlogModal(false)}
        onSaveSuccess={fetchBlogsData}
        isDarkMode={isDarkMode}
      />

      <BulkWhatsappModal
        isOpen={showBulkWhatsappModal}
        onClose={() => setShowBulkWhatsappModal(false)}
        selectedOrders={selectedOrdersForBulk}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold">Loading Vodafone Admin Hub...</div>}>
      <AdminOrdersDashboardContent />
    </Suspense>
  );
}
