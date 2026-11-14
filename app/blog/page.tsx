import { Metadata } from "next";
import { prisma, isDatabaseConfigured } from "../../lib/prisma";
import { blogPosts as fallbackBlogPosts, BlogPost } from "../../lib/blogData";
import BlogListingClient from "./BlogListingClient";

export const revalidate = 60; // Incremental Static Regeneration (ISR) cache 60s

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://uksims.pk").trim().replace(/\/+$/, "").replace("uksim.pk", "uksims.pk");

export const metadata: Metadata = {
  title: "Overseas SIM Guides & OTP Verification Tutorials | UK SIMs Pakistan",
  description:
    "Learn how to activate TikTok Live streaming in Pakistan, receive Wise / PayPal OTPs, and verify UK bank accounts using genuine Vodafone UK & T-Mobile USA SIM cards.",
  keywords: [
    "TikTok Live SIM Pakistan",
    "UK SIM card guides",
    "PayPal OTP verification SIM",
    "Wise UK SIM OTP",
    "T-Mobile USA SIM Pakistan",
    "Vodafone UK activation guide",
  ],
  alternates: {
    canonical: `${siteUrl}/blog`,
  },
  openGraph: {
    title: "Overseas SIM Guides & OTP Verification Tutorials in Pakistan",
    description:
      "Step-by-step guides for enabling TikTok Live, UK bank OTPs, and US PayPal verification in Pakistan.",
    url: `${siteUrl}/blog`,
    siteName: "UK SIMs Pakistan",
    type: "website",
  },
};

async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  if (!isDatabaseConfigured) {
    return fallbackBlogPosts;
  }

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
  } catch (error) {
    console.warn("Server Component blogPost.findMany fallback to blogData:", error);
  }

  return fallbackBlogPosts;
}

export default async function BlogListingPage() {
  const initialPosts = await getPublishedBlogPosts();

  return <BlogListingClient initialPosts={initialPosts} />;
}
