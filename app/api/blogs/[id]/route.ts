import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../../lib/prisma";

// DELETE a blog post by ID or Slug via Prisma DB
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const decoded = decodeURIComponent(id);

    const deleted = await (prisma as any).blogPost.deleteMany({
      where: {
        OR: [{ id: decoded }, { slug: decoded }],
      },
    });

    if (!deleted || deleted.count === 0) {
      return NextResponse.json(
        { success: false, error: "Blog post not found in database." },
        { status: 404 }
      );
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${decoded}`);

    return NextResponse.json({ success: true, message: "Blog post deleted successfully." });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Server error deleting blog post." },
      { status: 500 }
    );
  }
}
