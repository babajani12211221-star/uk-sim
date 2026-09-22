import { NextResponse } from "next/server";
import path from "path";
import { uploadToCloudinaryBuffer } from "@/lib/cloudinary";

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

    // Generate safe, unique filename for Cloudinary public_id
    const cleanBaseName =
      path
        .basename(file.name, path.extname(file.name))
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/^-+|-+$/g, "") || "product-image";
    const uniqueFilename = `${cleanBaseName}-${Date.now()}`;

    // Upload directly to Cloudinary CDN
    const uploadResult = await uploadToCloudinaryBuffer(
      buffer,
      "uk_sim_website",
      uniqueFilename
    );

    return NextResponse.json({
      success: true,
      message: "Image uploaded and saved successfully to Cloudinary.",
      url: uploadResult.secure_url,
    });
  } catch (error: any) {
    console.error("Cloudinary Upload API Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to upload image to Cloudinary." },
      { status: 500 }
    );
  }
}
