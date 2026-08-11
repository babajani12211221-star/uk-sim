"use client";

import { useAdmin } from "../AdminContext";
import SettingsView from "../components/SettingsView";

export default function AdminSettingsPage() {
  const admin = useAdmin();

  return <SettingsView isDarkMode={admin.isDarkMode} />;
}
