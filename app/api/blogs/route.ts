import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/prisma";
import { blogPosts as fallbackBlogPosts } from "../../../lib/blogData";
import fs from "fs";
import path from "path";

const blogsFilePath = path.join(process.cwd(), "data", "blogs.json");

function readBlogsFromFile(): any[] {
  try {
    if (!fs.existsSync(blogsFilePath)) return [];
    const data = fs.readFileSync(blogsFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading blogs.json:", error);
    return [];
  }
}

function writeBlogsToFile(blogs: any[]) {
  try {
    const dir = path.dirname(blogsFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error writing blogs.json:", error);
    return false;
  }
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// GET all published blogs
export async function GET() {
  try {
    const dbBlogs = await (prisma as any).blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });

    if (dbBlogs && dbBlogs.length > 0) {
      return NextResponse.json({ success: true, blogs: dbBlogs });
    }
  } catch (error) {
    console.warn("Prisma blog fetch fallback to file/memory:", error);
  }

  const fileBlogs = readBlogsFromFile();
  const blogs = fileBlogs.length > 0 ? fileBlogs : fallbackBlogPosts;
  return NextResponse.json({ success: true, blogs });
}

// POST create new blog post
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, excerpt, content, coverImage, category, author, readTime, keywords, featured } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "Title and Content are required fields." },
        { status: 400 }
      );
    }

    const rawSlug = body.slug || title;
    let slug = generateSlug(rawSlug);

    const formattedDate = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    let newBlog: any = null;

    try {
      // Check existing slug in Prisma DB
      const existing = await (prisma as any).blogPost.findUnique({ where: { slug } });
      if (existing) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }

      newBlog = await (prisma as any).blogPost.create({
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
    } catch (dbError) {
      console.warn("Prisma blogPost.create fallback to file system:", dbError);
    }

    // Fallback/Sync to disk JSON file for offline local file support
    const fileBlogs = readBlogsFromFile();
    const fileBlogObj = {
      id: newBlog?.id || `post-${Date.now()}`,
      slug: newBlog?.slug || slug,
      title,
      excerpt: excerpt || title,
      content,
      coverImage: coverImage || "/reviews/WhatsApp Image 2026-08-01 at 10.00.16 AM (2).jpeg",
      category: category || "SIM Guide",
      author: author || "Vodafone SIM Desk",
      date: formattedDate,
      readTime: readTime || "5 min read",
      keywords: Array.isArray(keywords)
        ? keywords
        : (keywords || "").split(",").map((k: string) => k.trim()).filter(Boolean),
      featured: Boolean(featured),
    };

    fileBlogs.unshift(fileBlogObj);
    writeBlogsToFile(fileBlogs);

    // Incremental Static Regeneration Cache Purge
    revalidatePath("/blog");
    revalidatePath(`/blog/${fileBlogObj.slug}`);

    return NextResponse.json({ success: true, blog: newBlog || fileBlogObj });
  } catch (error: any) {
    console.error("API /api/blogs POST error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error publishing blog." },
      { status: 500 }
    );
  }
}

// PUT update existing blog post
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, excerpt, content, coverImage, category, author, readTime, keywords } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Blog ID is required for editing." },
        { status: 400 }
      );
    }

    let updatedBlog: any = null;

    try {
      updatedBlog = await (prisma as any).blogPost.update({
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
    } catch (dbErr) {
      console.warn("Prisma blogPost.update fallback to file:", dbErr);
    }

    // File JSON sync
    let fileBlogs = readBlogsFromFile();
    const index = fileBlogs.findIndex((b: any) => b.id === id || b.slug === id);
    if (index !== -1) {
      fileBlogs[index] = {
        ...fileBlogs[index],
        title: title || fileBlogs[index].title,
        excerpt: excerpt || fileBlogs[index].excerpt,
        content: content || fileBlogs[index].content,
        coverImage: coverImage || fileBlogs[index].coverImage,
        category: category || fileBlogs[index].category,
        author: author || fileBlogs[index].author,
        readTime: readTime || fileBlogs[index].readTime,
      };
      writeBlogsToFile(fileBlogs);
      updatedBlog = fileBlogs[index];
    }

    const currentSlug = updatedBlog?.slug || id;

    // Purge ISR Caches
    revalidatePath("/blog");
    revalidatePath(`/blog/${currentSlug}`);

    return NextResponse.json({ success: true, blog: updatedBlog });
  } catch (error: any) {
    console.error("API /api/blogs PUT error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error updating blog." },
      { status: 500 }
    );
  }
}

// DELETE blog post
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

    try {
      if (id) {
        const deleted = await (prisma as any).blogPost.delete({ where: { id } });
        if (deleted) deletedSlug = deleted.slug;
      } else if (slug) {
        await (prisma as any).blogPost.delete({ where: { slug } });
        deletedSlug = slug;
      }
    } catch (dbErr) {
      console.warn("Prisma blogPost.delete fallback to file system:", dbErr);
    }

    // Disk sync
    let fileBlogs = readBlogsFromFile();
    fileBlogs = fileBlogs.filter((b: any) => {
      if (id && b.id === id) {
        deletedSlug = b.slug;
        return false;
      }
      if (slug && b.slug === slug) return false;
      return true;
    });
    writeBlogsToFile(fileBlogs);

    // Purge ISR Caches
    revalidatePath("/blog");
    if (deletedSlug) revalidatePath(`/blog/${deletedSlug}`);

    return NextResponse.json({ success: true, message: "Blog post deleted successfully." });
  } catch (error: any) {
    console.error("API /api/blogs DELETE error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Server error deleting blog." },
      { status: 500 }
    );
  }
}
