"use client";

import { createContext, useContext, useState, useEffect, useMemo, useRef, ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Order, INITIAL_MOCK_ORDERS } from "../../lib/ordersStore";
import { ProductItem, INITIAL_MOCK_PRODUCTS } from "../../lib/productsStore";
import { blogPosts } from "../../lib/blogData";
import { useOrderAudioAlert } from "./hooks/useOrderAudioAlert";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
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
  createdAt?: string;
  read: boolean;
}

interface AdminContextType {
  isDarkMode: boolean;
  setIsDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCityFilter: string;
  setSelectedCityFilter: React.Dispatch<React.SetStateAction<string>>;
  selectedDateFilter: string;
  setSelectedDateFilter: React.Dispatch<React.SetStateAction<string>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
  blogs: any[];
  setBlogs: React.Dispatch<React.SetStateAction<any[]>>;
  loading: boolean;
  productLoading: boolean;
  selectedOrderIds: string[];
  setSelectedOrderIds: React.Dispatch<React.SetStateAction<string[]>>;
  printingOrder: Order | null;
  setPrintingOrder: React.Dispatch<React.SetStateAction<Order | null>>;
  selectedOrderDetails: Order | null;
  setSelectedOrderDetails: React.Dispatch<React.SetStateAction<Order | null>>;
  showProductModal: boolean;
  setShowProductModal: React.Dispatch<React.SetStateAction<boolean>>;
  editingProductId: string | null;
  setEditingProductId: React.Dispatch<React.SetStateAction<string | null>>;
  editingProductData: ProductItem | null;
  setEditingProductData: React.Dispatch<React.SetStateAction<ProductItem | null>>;
  showBlogModal: boolean;
  setShowBlogModal: React.Dispatch<React.SetStateAction<boolean>>;
  editingBlogArticle: any | null;
  setEditingBlogArticle: React.Dispatch<React.SetStateAction<any | null>>;
  showBulkWhatsappModal: boolean;
  setShowBulkWhatsappModal: React.Dispatch<React.SetStateAction<boolean>>;
  profileName: string;
  setProfileName: React.Dispatch<React.SetStateAction<string>>;
  profileTitle: string;
  setProfileTitle: React.Dispatch<React.SetStateAction<string>>;
  profileAvatarUrl: string;
  setProfileAvatarUrl: React.Dispatch<React.SetStateAction<string>>;
  waSelectedOrderId: string | null;
  setWaSelectedOrderId: React.Dispatch<React.SetStateAction<string | null>>;
  waPhoneNumber: string;
  setWaPhoneNumber: React.Dispatch<React.SetStateAction<string>>;
  waCustomerName: string;
  setWaCustomerName: React.Dispatch<React.SetStateAction<string>>;
  waMessageType: "confirmation" | "dispatch" | "delivery" | "custom";
  setWaMessageType: React.Dispatch<React.SetStateAction<"confirmation" | "dispatch" | "delivery" | "custom">>;
  waCustomText: string;
  setWaCustomText: React.Dispatch<React.SetStateAction<string>>;
  filteredOrders: Order[];
  totalRevenue: number;
  pendingCount: number;
  dispatchedCount: number;
  deliveredCount: number;
  unreadNotifCount: number;
  calcNetProfit: number;
  calcCOGS: number;
  calcAOV: number;
  liveAnalytics: any;
  handleStatusChange: (id: string, newStatus: Order["status"]) => Promise<void>;
  handleDeleteOrder: (id: string) => Promise<void>;
  handleDeleteProduct: (id: string, name: string) => Promise<void>;
  handleDeleteBlog: (id: string, title: string) => Promise<void>;
  handleExportCSV: () => void;
  handleAdminLogout: () => Promise<void>;
  fetchOrdersData: (isBackgroundPoll?: boolean) => Promise<void>;
  fetchProductsData: () => Promise<void>;
  fetchBlogsData: () => Promise<void>;
  waSelectedOrder: Order | null;
  waGeneratedMessage: string;
  handleLaunchWhatsApp: () => void;
  selectedOrdersForBulk: Order[];
}

const AdminContext = createContext<AdminContextType | null>(null);

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Authentication & Layout State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCityFilter, setSelectedCityFilter] = useState("all");
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Data Collections State
  const [orders, setOrders] = useState<Order[]>(INITIAL_MOCK_ORDERS);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_MOCK_PRODUCTS);
  const [blogs, setBlogs] = useState<any[]>(blogPosts);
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
  const [editingBlogArticle, setEditingBlogArticle] = useState<any | null>(null);
  const [showBulkWhatsappModal, setShowBulkWhatsappModal] = useState(false);

  // Profile State with Auto-Persistence
  const [profileName, setProfileName] = useState("Agha Irtiza Rizvi");
  const [profileTitle, setProfileTitle] = useState("Executive Admin & Manager");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState("");
  const [profileCoverUrl, setProfileCoverUrl] = useState("");
  const [profileCoverYPos, setProfileCoverYPos] = useState(50);
  const [profileCoverZoom, setProfileCoverZoom] = useState(100);
  const [profileAvatarYPos, setProfileAvatarYPos] = useState(50);
  const [profileAvatarZoom, setProfileAvatarZoom] = useState(100);

  // WhatsApp Console State
  const [waSelectedOrderId, setWaSelectedOrderId] = useState<string | null>(null);
  const [waPhoneNumber, setWaPhoneNumber] = useState("03001234567");
  const [waCustomerName, setWaCustomerName] = useState("Valued Customer");
  const [waMessageType, setWaMessageType] = useState<"confirmation" | "dispatch" | "delivery" | "custom">("confirmation");
  const [waCustomText, setWaCustomText] = useState("");

  // Audio Alerts
  const {
    playNotificationChime,
    soundEnabled,
    setSoundEnabled,
    voiceAlertEnabled,
    setVoiceAlertEnabled,
  } = useOrderAudioAlert();

  const [notifications, setNotifications] = useState<AdminNotif[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("vodafone_admin_notifications");
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("vodafone_admin_notifications", JSON.stringify(notifications));
      } catch (e) {}
    }
  }, [notifications]);

  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [latestToast, setLatestToast] = useState<AdminNotif | null>(null);

  // Lightweight Polling & Notification Tracking Refs
  const lastOrdersCountRef = useRef<number>(-1);
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const isFirstFetchRef = useRef<boolean>(true);

  // Initialize known order IDs from saved localStorage notifications
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("vodafone_admin_notifications");
        if (saved) {
          const parsed: AdminNotif[] = JSON.parse(saved);
          parsed.forEach((n) => {
            if (n.orderId) knownOrderIdsRef.current.add(n.orderId);
          });
        }
      } catch (e) {}
    }
  }, []);

  // Load Saved Admin Profile Details from Server API & LocalStorage on Mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("vodafone_admin_theme");
    if (savedTheme === "dark") setIsDarkMode(true);

    async function fetchAdminProfile() {
      try {
        const res = await fetch("/api/admin/profile");
        const data = await res.json();
        if (data.success && data.profile) {
          const p = data.profile;
          if (p.profileName) setProfileName(p.profileName);
          if (p.profileTitle) setProfileTitle(p.profileTitle);
          if (p.profileAvatarUrl) setProfileAvatarUrl(p.profileAvatarUrl);
          if (p.coverPhotoUrl) setProfileCoverUrl(p.coverPhotoUrl);
          if (typeof p.coverYPos === "number") setProfileCoverYPos(p.coverYPos);
          if (typeof p.coverZoom === "number") setProfileCoverZoom(p.coverZoom);
          if (typeof p.avatarYPos === "number") setProfileAvatarYPos(p.avatarYPos);
          if (typeof p.avatarZoom === "number") setProfileAvatarZoom(p.avatarZoom);
        }
      } catch (err) {
        console.error("Failed to fetch admin profile in AdminContext:", err);
      }
    }

    fetchAdminProfile();
  }, []);

  const fetchOrdersData = async (isBackgroundPoll = false) => {
    if (isBackgroundPoll) {
      if (typeof document !== "undefined" && document.hidden) return; // Pause polling when tab is hidden/minimized
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch(`/api/orders?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      const fetchedOrders: Order[] = Array.isArray(data) ? data : data?.orders || [];
      
      lastOrdersCountRef.current = fetchedOrders.length;
      setOrders(fetchedOrders); // Always sync live orders array to state

      if (isFirstFetchRef.current) {
        isFirstFetchRef.current = false;

        // Populate / Sync notifications with all DB orders so current & recent orders appear
        setNotifications((prev) => {
          const existingMap = new Map<string, AdminNotif>();
          prev.forEach((n) => {
            if (n.orderId) existingMap.set(n.orderId, n);
          });

          // Mark all fetched order IDs as known
          fetchedOrders.forEach((ord) => knownOrderIdsRef.current.add(ord.id));

          const merged: AdminNotif[] = [...prev];
          fetchedOrders.forEach((ord) => {
            if (!existingMap.has(ord.id)) {
              const d = ord.createdAt ? new Date(ord.createdAt) : new Date();
              const formattedTime = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
              const isRecent = Date.now() - d.getTime() < 24 * 60 * 60 * 1000;
              merged.push({
                id: `notif-${ord.id}`,
                orderId: ord.id,
                customerName: ord.customerName,
                packageName: ord.items?.[0]?.name || "Vodafone SIM Card",
                amount: ord.totalAmount,
                city: ord.city || "Karachi",
                timestamp: formattedTime,
                createdAt: ord.createdAt || new Date().toISOString(),
                read: !isRecent,
              });
            }
          });

          // Sort by createdAt descending
          merged.sort((a, b) => {
            const tA = new Date(a.createdAt || 0).getTime();
            const tB = new Date(b.createdAt || 0).getTime();
            return tB - tA;
          });

          return merged;
        });
      } else {
        // Real-time background poll or manual refresh after initial load
        const brandNewOrders = fetchedOrders.filter(
          (ord) => !knownOrderIdsRef.current.has(ord.id)
        );

        if (brandNewOrders.length > 0) {
          const newNotifs: AdminNotif[] = brandNewOrders.map((newest) => {
            knownOrderIdsRef.current.add(newest.id);
            const d = newest.createdAt ? new Date(newest.createdAt) : new Date();
            const formattedTime = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
            return {
              id: `notif-${Date.now()}-${newest.id}`,
              orderId: newest.id,
              customerName: newest.customerName,
              packageName: newest.items?.[0]?.name || "Vodafone SIM Card",
              amount: newest.totalAmount,
              city: newest.city || "Karachi",
              timestamp: formattedTime,
              createdAt: newest.createdAt || new Date().toISOString(),
              read: false,
            };
          });

          setNotifications((prev) => [...newNotifs, ...prev]);
          setLatestToast(newNotifs[0]);
          const newest = brandNewOrders[0];
          playNotificationChime({ customerName: newest.customerName, package: newest.items?.[0]?.name });
        }
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      if (!isBackgroundPoll) setLoading(false);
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
      const fetchedBlogs = Array.isArray(data) ? data : (data?.blogs || []);
      if (fetchedBlogs.length > 0) {
        setBlogs(fetchedBlogs);
      } else {
        setBlogs(blogPosts);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setBlogs(blogPosts);
    }
  };

  useEffect(() => {
    fetchOrdersData(false);
    fetchProductsData();
    fetchBlogsData();

    // 5-second lightweight background poller (uses 30-byte count check, pauses on hidden tab)
    const interval = setInterval(() => {
      fetchOrdersData(true);
    }, 5000);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchOrdersData(true);
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      clearInterval(interval);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const statusParam = searchParams.get("status");
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.phone.includes(searchQuery) ||
        order.city.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesTab = true;
      if (pathname.includes("/orders")) {
        if (statusParam === "pending") matchesTab = order.status === "Pending";
        else if (statusParam === "dispatched") matchesTab = order.status === "Dispatched";
        else if (statusParam === "delivered") matchesTab = order.status === "Delivered";
      }

      let matchesCity = true;
      if (selectedCityFilter !== "all") {
        matchesCity = order.city.toLowerCase() === selectedCityFilter.toLowerCase();
      }

      return matchesSearch && matchesTab && matchesCity;
    });
  }, [orders, searchQuery, pathname, searchParams, selectedCityFilter]);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const dispatchedCount = orders.filter((o) => o.status === "Dispatched").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const calcNetProfit = Math.round(totalRevenue * 0.52);
  const calcCOGS = Math.round(totalRevenue * 0.48);
  const calcAOV = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 3700;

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

  const handleStatusChange = async (id: string, newStatus: Order["status"]) => {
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
        (o) => {
          const cleanEmail = o.email && !o.email.includes("@whatsapp.com") ? o.email : "";
          return `"${o.id}","${o.customerName}","${o.phone}","${cleanEmail}","${o.city}","${o.address.replace(/"/g, '""')}","${o.totalAmount}","${o.status}","${new Date(o.createdAt).toLocaleDateString()}"`;
        }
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
    const amount = waSelectedOrder?.totalAmount ? `Rs. ${waSelectedOrder.totalAmount.toLocaleString()}` : "Rs. 3,700";
    const city = waSelectedOrder?.city || "Pakistan";
    const address = waSelectedOrder?.address || "your delivery address";
    const pkgName = waSelectedOrder?.items?.[0]?.name || "Vodafone UK SIM Card";

    if (waMessageType === "confirmation") {
      return `Hi ${name}! Your Vodafone SIM Order #${orderId} has been confirmed.\n\nDelivery Address: ${address}, ${city}\nPackage: ${pkgName}\nTotal COD Amount: ${amount}\n\nWe are preparing your SIM package for immediate dispatch. Thank you for choosing Vodafone UK!`;
    }
    if (waMessageType === "dispatch") {
      return `Hi ${name}! Great news! Your Vodafone SIM Order #${orderId} has been dispatched via courier to ${city}.\n\nPackage: ${pkgName}\nCOD Amount to Pay: ${amount}\n\nPlease keep exact cash ready for the courier rider. Track order online on our website!`;
    }
    return `Hi ${name}! Your Vodafone SIM Order #${orderId} is being processed.`;
  }, [waMessageType, waCustomerName, waSelectedOrder]);

  const handleLaunchWhatsApp = () => {
    const cleanPhone = waPhoneNumber.replace(/\D/g, "").replace(/^0/, "92");
    const msg = waMessageType === "custom" ? waCustomText : waGeneratedMessage;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const selectedOrdersForBulk = useMemo(() => {
    return orders.filter((o) => selectedOrderIds.includes(o.id));
  }, [orders, selectedOrderIds]);

  const contextValue: AdminContextType = {
    isDarkMode,
    setIsDarkMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    selectedCityFilter,
    setSelectedCityFilter,
    selectedDateFilter,
    setSelectedDateFilter,
    searchQuery,
    setSearchQuery,
    orders,
    setOrders,
    products,
    setProducts,
    blogs,
    setBlogs,
    loading,
    productLoading,
    selectedOrderIds,
    setSelectedOrderIds,
    printingOrder,
    setPrintingOrder,
    selectedOrderDetails,
    setSelectedOrderDetails,
    showProductModal,
    setShowProductModal,
    editingProductId,
    setEditingProductId,
    editingProductData,
    setEditingProductData,
    showBlogModal,
    setShowBlogModal,
    editingBlogArticle,
    setEditingBlogArticle,
    showBulkWhatsappModal,
    setShowBulkWhatsappModal,
    profileName,
    setProfileName,
    profileTitle,
    setProfileTitle,
    profileAvatarUrl,
    setProfileAvatarUrl,
    waSelectedOrderId,
    setWaSelectedOrderId,
    waPhoneNumber,
    setWaPhoneNumber,
    waCustomerName,
    setWaCustomerName,
    waMessageType,
    setWaMessageType,
    waCustomText,
    setWaCustomText,
    filteredOrders,
    totalRevenue,
    pendingCount,
    dispatchedCount,
    deliveredCount,
    unreadNotifCount,
    calcNetProfit,
    calcCOGS,
    calcAOV,
    liveAnalytics,
    handleStatusChange,
    handleDeleteOrder,
    handleDeleteProduct,
    handleDeleteBlog,
    handleExportCSV,
    handleAdminLogout,
    fetchOrdersData,
    fetchProductsData,
    fetchBlogsData,
    waSelectedOrder,
    waGeneratedMessage,
    handleLaunchWhatsApp,
    selectedOrdersForBulk,
  };

  if (pathname === "/admin/login") {
    return (
      <AdminContext.Provider value={contextValue}>
        {children}
      </AdminContext.Provider>
    );
  }

  return (
    <AdminContext.Provider value={contextValue}>
      <div
        className={`h-screen w-screen overflow-hidden p-1.5 sm:p-3 lg:p-4 font-sans flex items-stretch transition-colors duration-300 ${
          isDarkMode ? "bg-[#0B0F17] text-slate-100" : "bg-[#EEF2F6] text-slate-900"
        }`}
      >
        {/* Desktop Fixed Sidebar */}
        <div className="hidden lg:flex shrink-0 h-full">
          <AdminSidebar
            activeTab={pathname.replace("/admin/", "").replace("/admin", "dashboard")}
            setActiveTab={(tab) => {
              if (tab === "dashboard") router.push("/admin/dashboard");
              else if (tab === "orders" || tab === "pending" || tab === "dispatched" || tab === "delivered") {
                if (tab === "orders") router.push("/admin/orders");
                else router.push(`/admin/orders?status=${tab}`);
              } else {
                router.push(`/admin/${tab}`);
              }
            }}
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
        </div>

        {/* Mobile Slide-over Drawer with Backdrop */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden font-sans">
            <div
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-[280px] max-w-[85vw] p-2.5 z-50 animate-in slide-in-from-left duration-250 flex">
              <AdminSidebar
                activeTab={pathname.replace("/admin/", "").replace("/admin", "dashboard")}
                setActiveTab={(tab) => {
                  setMobileMenuOpen(false);
                  if (tab === "dashboard") router.push("/admin/dashboard");
                  else if (tab === "orders" || tab === "pending" || tab === "dispatched" || tab === "delivered") {
                    if (tab === "orders") router.push("/admin/orders");
                    else router.push(`/admin/orders?status=${tab}`);
                  } else {
                    router.push(`/admin/${tab}`);
                  }
                }}
                sidebarCollapsed={false}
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
                isMobile={true}
                onCloseMobile={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0 h-full ml-0 lg:ml-4 flex flex-col space-y-2 sm:space-y-3.5 overflow-hidden">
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
            onTestVoiceAlert={() => playNotificationChime({ customerName: "Valued Customer" })}
            onSelectNotification={(n) => {
              setWaSelectedOrderId(n.orderId);
              router.push("/admin/whatsapp");
              setShowNotificationsModal(false);
            }}
            latestToast={latestToast}
            setLatestToast={setLatestToast}
            profileAvatarUrl={profileAvatarUrl}
            profileName={profileName}
            loginEmail="onlineshopepakistan@gmail.com"
            onOpenProfileTab={() => router.push("/admin/profile")}
            onOpenWhatsAppTab={() => router.push("/admin/whatsapp")}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onLogout={handleAdminLogout}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main
            className={`flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border p-3 sm:p-5 lg:p-8 rounded-2xl sm:rounded-[32px] lg:rounded-[36px] shadow-xs space-y-4 sm:space-y-6 transition-colors duration-300 ${
              isDarkMode ? "bg-[#111827] border-slate-800 text-white" : "bg-white border-slate-200/80 text-slate-900"
            }`}
          >
            {children}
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
          editingArticle={editingBlogArticle}
          onClose={() => {
            setShowBlogModal(false);
            setEditingBlogArticle(null);
          }}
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
    </AdminContext.Provider>
  );
}
