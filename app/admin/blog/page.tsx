"use client";

import { useAdmin } from "../AdminContext";
import BlogView from "../components/BlogView";

export default function AdminBlogPage() {
  const admin = useAdmin();

  return (
    <BlogView
      blogs={admin.blogs}
      onOpenBlogModal={() => admin.setShowBlogModal(true)}
      onDeleteBlog={admin.handleDeleteBlog}
      isDarkMode={admin.isDarkMode}
    />
  );
}
