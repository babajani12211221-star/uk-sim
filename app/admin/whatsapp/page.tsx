"use client";

import { useAdmin } from "../AdminContext";
import WhatsAppView from "../components/WhatsAppView";

export default function AdminWhatsAppPage() {
  const admin = useAdmin();

  return (
    <WhatsAppView
      orders={admin.orders}
      waSelectedOrder={admin.waSelectedOrder}
      setWaSelectedOrderId={admin.setWaSelectedOrderId}
      waPhoneNumber={admin.waPhoneNumber}
      setWaPhoneNumber={admin.setWaPhoneNumber}
      waCustomerName={admin.waCustomerName}
      setWaCustomerName={admin.setWaCustomerName}
      waMessageType={admin.waMessageType}
      setWaMessageType={admin.setWaMessageType}
      waCustomText={admin.waCustomText}
      setWaCustomText={admin.setWaCustomText}
      waGeneratedMessage={admin.waGeneratedMessage}
      onLaunchWhatsApp={admin.handleLaunchWhatsApp}
      isDarkMode={admin.isDarkMode}
    />
  );
}
