import { MetadataRoute } from "next";
import { blogPosts } from "../lib/blogData";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://uksims.pk";
  const siteUrl = rawUrl.trim().replace(/\/+$/, "").replace("uksim.pk", "uksims.pk");

  const staticRoutes = [
    "",
    "/products",
    "/blog",
    "/faq",
    "/privacy-policy",
    "/terms-of-service",
    "/track",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const productRoutes = [
    "vodafone-uk-official",
    "vodafone-uk-tiktok",
    "tmobile-usa-official",
    "usa-tiktok-rpm-sim",
  ].map((slug) => ({
    url: `${siteUrl}/products/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const blogRoutes = blogPosts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
