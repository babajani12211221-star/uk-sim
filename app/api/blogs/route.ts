import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/prisma";
import { blogPosts as fallbackBlogPosts } from "../../../lib/blogData";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// GET all published blogs directly from Prisma PostgreSQL DB
export async function GET() {
  try {
    const dbBlogs = await (prisma as any).blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });

    if (dbBlogs && dbBlogs.length > 0) {
      const mergedBlogs = dbBlogs.map((dbB: any) => {
        const fallbackMatch = fallbackBlogPosts.find(
          (f) => f.slug.toLowerCase() === (dbB.slug || "").toLowerCase() || f.id === dbB.id
        );
        if (fallbackMatch && fallbackMatch.content.length > (dbB.content?.length || 0)) {
          return { ...dbB, content: fallbackMatch.content };
        }
        return dbB;
      });
      return NextResponse.json({ success: true, blogs: mergedBlogs });
    }
  } catch (error) {
    console.warn("Prisma blog fetch fallback to memory:", error);
  }

  return NextResponse.json({ success: true, blogs: fallbackBlogPosts });
}

// POST create new blog post directly in Prisma DB
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, excerpt, content, coverImage, category, author, readTime } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "Title and Content are required fields." },
        { status: 400 }
      );
    }

    const rawSlug = body.slug || title;
    let slug = generateSlug(rawSlug);

    // Check existing slug uniqueness in Prisma DB
    try {
      const existing = await (prisma as any).blogPost.findUnique({ where: { slug } });
      if (existing) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    } catch (e) {
      console.warn("Slug check warning:", e);
    }

    const newBlog = await (prisma as any).blogPost.create({
      data: {
        slug,
        title,
        category: category || "SIM Guide",
        excerpt: excerpt || title,
        content,
        coverImage: coverImage || "/reviews/WhatsApp Image 2026-08-01 at 10.00.16 AM (2).jpeg",
        author: author || "Vodafone SIM Desk",
        readTime: readTime || "5 min read",
        published: true,
      },
    });

    // Incremental Static Regeneration Cache Purge
    revalidatePath("/blog");
    revalidatePath(`/blog/${newBlog.slug}`);

    return NextResponse.json({ success: true, blog: newBlog });
  } catch (error: any) {
    console.error("API /api/blogs POST error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error publishing blog to database." },
      { status: 500 }
    );
  }
}

// PUT update existing blog post directly in Prisma DB
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, excerpt, content, coverImage, category, author, readTime } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Blog ID is required for editing." },
        { status: 400 }
      );
    }

    const updatedBlog = await (prisma as any).blogPost.update({
      where: { id },
      data: {
        title,
        category,
        excerpt,
        content,
        coverImage,
        author,
        readTime,
      },
    });

    // Purge ISR Caches
    revalidatePath("/blog");
    revalidatePath(`/blog/${updatedBlog.slug || id}`);

    return NextResponse.json({ success: true, blog: updatedBlog });
  } catch (error: any) {
    console.error("API /api/blogs PUT error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error updating blog in database." },
      { status: 500 }
    );
  }
}

// DELETE blog post directly from Prisma DB
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");

    if (!id && !slug) {
      return NextResponse.json(
        { success: false, error: "ID or Slug is required for deletion." },
        { status: 400 }
      );
    }

    let deletedSlug = slug || "";

    if (id) {
      const deleted = await (prisma as any).blogPost.delete({ where: { id } });
      if (deleted) deletedSlug = deleted.slug;
    } else if (slug) {
      await (prisma as any).blogPost.delete({ where: { slug } });
      deletedSlug = slug;
    }

    // Purge ISR Caches
    revalidatePath("/blog");
    if (deletedSlug) revalidatePath(`/blog/${deletedSlug}`);

    return NextResponse.json({ success: true, message: "Blog post deleted successfully." });
  } catch (error: any) {
    console.error("API /api/blogs DELETE error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error deleting blog from database." },
      { status: 500 }
    );
  }
}
