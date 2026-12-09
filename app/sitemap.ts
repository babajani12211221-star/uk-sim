import { MetadataRoute } from "next";
import { blogPosts } from "../lib/blogData";
import { getStoredProductsAsync } from "../lib/productsStore";
import { prisma, isDatabaseConfigured } from "../lib/prisma";
import { getSiteUrl } from "../lib/siteUrl";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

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

  const products = await getStoredProductsAsync();
  const productRoutes = products.map((product) => ({
    url: `${siteUrl}/products/${product.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  let blogEntries: Array<{ slug: string; lastModified: Date }> = blogPosts.map((post) => ({
    slug: post.slug,
    lastModified: new Date(post.date || Date.now()),
  }));

  if (isDatabaseConfigured) {
    try {
      const dbPosts = await (prisma as any).blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true, createdAt: true },
      });
      if (dbPosts && dbPosts.length > 0) {
        const seen = new Set(dbPosts.map((p: any) => p.slug));
        const fallbackExtra = blogEntries.filter((b) => !seen.has(b.slug));
        blogEntries = [
          ...dbPosts.map((p: any) => ({
            slug: p.slug,
            lastModified: new Date(p.updatedAt || p.createdAt || Date.now()),
          })),
          ...fallbackExtra,
        ];
      }
    } catch {
      // Fallback to static blogEntries
    }
  }

  const blogRoutes = blogEntries.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
