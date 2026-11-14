import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma, isDatabaseConfigured } from "../../../lib/prisma";
import { blogPosts as fallbackBlogPosts, BlogPost } from "../../../lib/blogData";
import BlogPostDetailClient from "./BlogPostDetailClient";

export const revalidate = 60; // Incremental Static Regeneration (ISR) cache 60s

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://uksims.pk").trim().replace(/\/+$/, "").replace("uksim.pk", "uksims.pk");

async function getBlogPostBySlug(slugParam: string): Promise<BlogPost | null> {
  const rawSlug = decodeURIComponent(slugParam).toLowerCase().trim();
  const normalizedSlug = rawSlug.replace(/[^a-z0-9]/g, "");

  // 1. Direct or sanitized match in fallback blogData
  let fallbackMatch = fallbackBlogPosts.find(
    (p) =>
      p.slug.toLowerCase() === rawSlug ||
      p.id.toLowerCase() === rawSlug ||
      p.slug.toLowerCase().replace(/[^a-z0-9]/g, "") === normalizedSlug
  );

  // 2. Fuzzy match in fallback (e.g. if slug starts with or contains key terms)
  if (!fallbackMatch) {
    fallbackMatch = fallbackBlogPosts.find(
      (p) =>
        (rawSlug.includes("vodafone") && p.slug.includes("vodafone")) ||
        (rawSlug.includes("tiktok") && p.slug.includes("tiktok")) ||
        (rawSlug.includes("wise") && p.slug.includes("wise"))
    );
  }

  if (isDatabaseConfigured) {
    try {
      const dbPosts = await (prisma as any).blogPost.findMany({
        where: { published: true },
      });

      const dbPost = dbPosts.find(
        (p: any) =>
          p.slug.toLowerCase() === rawSlug ||
          p.id === rawSlug ||
          p.slug.toLowerCase().replace(/[^a-z0-9]/g, "") === normalizedSlug ||
          (rawSlug.includes("vodafone") && p.slug.includes("vodafone"))
      );

      if (dbPost) {
        const finalContent =
          fallbackMatch && fallbackMatch.content.length > (dbPost.content?.length || 0)
            ? fallbackMatch.content
            : dbPost.content;

        return {
          id: dbPost.id,
          slug: dbPost.slug,
          title: dbPost.title || fallbackMatch?.title || "",
          excerpt: dbPost.excerpt || fallbackMatch?.excerpt || "",
          content: finalContent,
          coverImage: dbPost.coverImage || fallbackMatch?.coverImage || "",
          category: (dbPost.category || fallbackMatch?.category || "SIM Guide") as any,
          author: dbPost.author || fallbackMatch?.author || "Vodafone SIM Desk",
          date: new Date(dbPost.createdAt || Date.now()).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          readTime: dbPost.readTime || fallbackMatch?.readTime || "5 min read",
          keywords: fallbackMatch?.keywords || [],
          featured: fallbackMatch?.featured || false,
        };
      }
    } catch (error) {
      console.warn("Server Component blogPost.findFirst fallback to blogData:", error);
    }
  }

  return fallbackMatch || null;
}

async function getAllPublishedPosts(): Promise<BlogPost[]> {
  try {
    const dbPosts = await (prisma as any).blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });

    if (dbPosts && dbPosts.length > 0) {
      return dbPosts.map((post: any) => {
        const fallbackMatch = fallbackBlogPosts.find(
          (p) => p.slug.toLowerCase() === post.slug.toLowerCase() || p.id === post.id
        );
        const finalContent =
          fallbackMatch && fallbackMatch.content.length > (post.content?.length || 0)
            ? fallbackMatch.content
            : post.content;

        return {
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          content: finalContent,
          coverImage: post.coverImage,
          category: post.category as any,
          author: post.author,
          date: new Date(post.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          readTime: post.readTime,
          keywords: fallbackMatch?.keywords || [],
          featured: fallbackMatch?.featured || false,
        };
      });
    }
  } catch (err) {
    console.warn("Server Component getAllPublishedPosts fallback:", err);
  }

  return fallbackBlogPosts;
}

// 🟢 2. DYNAMIC SEO METADATA GENERATION
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const unwrapped = await params;
  const post = await getBlogPostBySlug(unwrapped.slug);

  if (!post) {
    return {
      title: "Article Not Found | UK SIMs Pakistan",
      description: "The requested SIM guide article could not be found.",
    };
  }

  const canonicalUrl = `${siteUrl}/blog/${post.slug}`;
  const ogImageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${siteUrl}${post.coverImage.startsWith("/") ? "" : "/"}${post.coverImage}`;

  return {
    title: `${post.title} | UK SIMs Pakistan`,
    description: post.excerpt,
    keywords: [
      post.category,
      "UK SIM Pakistan",
      "Vodafone UK SIM",
      "T-Mobile USA SIM",
      "TikTok Live Pakistan",
      "OTP verification SIM",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      siteName: "UK SIMs Pakistan",
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImageUrl],
    },
  };
}

// 🟢 Async Server Component
export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const unwrapped = await params;
  const post = await getBlogPostBySlug(unwrapped.slug);

  if (!post) {
    notFound();
  }

  const allPosts = await getAllPublishedPosts();
  const relatedPosts = allPosts
    .filter((p) => p.id !== post.id && p.slug !== post.slug)
    .slice(0, 3);

  return <BlogPostDetailClient post={post} relatedPosts={relatedPosts} />;
}
