"use client";

import { useAdmin } from "../AdminContext";
import ProfileView from "../components/ProfileView";

export default function AdminProfilePage() {
  const admin = useAdmin();

  return (
    <ProfileView
      profileName={admin.profileName}
      setProfileName={admin.setProfileName}
      profileTitle={admin.profileTitle}
      setProfileTitle={admin.setProfileTitle}
      profileAvatarUrl={admin.profileAvatarUrl}
      setProfileAvatarUrl={admin.setProfileAvatarUrl}
      loginEmail="onlineshopepakistan@gmail.com"
      isDarkMode={admin.isDarkMode}
    />
  );
}
