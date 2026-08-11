"use client";

import { useAdmin } from "../AdminContext";
import AnalyticsView from "../components/AnalyticsView";

export default function AdminAnalyticsPage() {
  const admin = useAdmin();

  return (
    <AnalyticsView
      orders={admin.orders}
      calcTotalRevenue={admin.totalRevenue}
      calcNetProfit={admin.calcNetProfit}
      calcProfitMarginPct={52}
      calcCOGS={admin.calcCOGS}
      calcAOV={admin.calcAOV}
      liveAnalytics={admin.liveAnalytics}
      isDarkMode={admin.isDarkMode}
    />
  );
}
