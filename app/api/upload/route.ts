import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { uploadToCloudinaryBuffer } from "../../../lib/cloudinary";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, message: "No file uploaded" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Invalid file type. Only JPEG, PNG, WebP, SVG, GIF allowed." },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: "File too large. Max 10MB allowed." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split(".").pop() || "jpg";
    const uniqueName = `product_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;

    // Attempt Cloudinary upload first if environment credentials are set
    const hasCloudinaryCredentials =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME !== "vodafone-sim" &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY !== "1234567890";

    if (hasCloudinaryCredentials) {
      try {
        const cloudResult = await uploadToCloudinaryBuffer(buffer, "vodafone_sim_hub", uniqueName);
        console.log("[Cloudinary Upload Success]:", cloudResult.secure_url);
        return NextResponse.json({
          success: true,
          url: cloudResult.secure_url,
          filename: cloudResult.public_id,
          provider: "cloudinary",
        });
      } catch (cloudErr) {
        console.warn("[Cloudinary Upload Warning]: Falling back to local disk storage", cloudErr);
      }
    }

    // Fallback: Save to local disk under public/uploads
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, uniqueName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${uniqueName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: uniqueName,
      provider: "local",
    });
  } catch (error) {
    console.error("[Upload API Error]:", error);
    return NextResponse.json({ success: false, message: "Upload failed" }, { status: 500 });
  }
}
