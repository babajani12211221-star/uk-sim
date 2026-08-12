import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { blogPosts as fallbackBlogPosts, BlogPost } from "../../../lib/blogData";
import BlogPostDetailClient from "./BlogPostDetailClient";

export const revalidate = 60; // Incremental Static Regeneration (ISR) cache 60s

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://uksim.vercel.app";

async function getBlogPostBySlug(slugParam: string): Promise<BlogPost | null> {
  const normalizedSlug = decodeURIComponent(slugParam).toLowerCase().trim();

  try {
    const dbPost = await (prisma as any).blogPost.findFirst({
      where: {
        OR: [
          { slug: normalizedSlug },
          { id: normalizedSlug },
        ],
      },
    });

    if (dbPost) {
      return {
        id: dbPost.id,
        slug: dbPost.slug,
        title: dbPost.title,
        excerpt: dbPost.excerpt,
        content: dbPost.content,
        coverImage: dbPost.coverImage,
        category: dbPost.category as any,
        author: dbPost.author,
        date: new Date(dbPost.createdAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        readTime: dbPost.readTime,
        keywords: [],
        featured: false,
      };
    }
  } catch (error) {
    console.warn("Server Component blogPost.findFirst fallback to blogData:", error);
  }

  // Fallback match in blogData.ts
  const fallbackMatch = fallbackBlogPosts.find(
    (p) => p.slug.toLowerCase() === normalizedSlug || p.id === normalizedSlug
  );

  return fallbackMatch || null;
}

async function getAllPublishedPosts(): Promise<BlogPost[]> {
  try {
    const dbPosts = await (prisma as any).blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });

    if (dbPosts && dbPosts.length > 0) {
      return dbPosts.map((post: any) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        category: post.category as any,
        author: post.author,
        date: new Date(post.createdAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        readTime: post.readTime,
        keywords: [],
        featured: false,
      }));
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
      title: "Article Not Found | Vodafone SIM Hub Pakistan",
      description: "The requested SIM guide article could not be found.",
    };
  }

  const canonicalUrl = `${siteUrl}/blog/${post.slug}`;
  const ogImageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${siteUrl}${post.coverImage.startsWith("/") ? "" : "/"}${post.coverImage}`;

  return {
    title: `${post.title} | Vodafone SIM Hub Pakistan`,
    description: post.excerpt,
    keywords: [
      post.category,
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
      siteName: "Vodafone SIM Hub Pakistan",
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
