import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No image file provided in request." },
        { status: 400 }
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "File size exceeds 15MB limit. Please upload a smaller image." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure public/uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate safe, unique filename
    const fileExt = (path.extname(file.name) || ".jpg").toLowerCase();
    const cleanBaseName =
      path
        .basename(file.name, path.extname(file.name))
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/^-+|-+$/g, "") || "product-image";
    const uniqueFilename = `${cleanBaseName}-${Date.now()}${fileExt}`;
    const filePath = path.join(uploadsDir, uniqueFilename);

    // Save to server disk
    await fs.promises.writeFile(filePath, buffer);

    const publicUrl = `/uploads/${uniqueFilename}`;

    return NextResponse.json({
      success: true,
      message: "Image uploaded and saved successfully to server storage.",
      url: publicUrl,
    });
  } catch (error: any) {
    console.error("File Upload API Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to save file to server." },
      { status: 500 }
    );
  }
}
