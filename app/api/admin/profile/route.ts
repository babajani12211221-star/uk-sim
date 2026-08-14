import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const profilePath = path.join(process.cwd(), "data", "admin-profile.json");

const defaultProfile = {
  profileName: "Agha Irtiza Rizvi",
  profileTitle: "Executive Admin & Manager",
  profilePhone: "+92 300 1234567",
  loginEmail: "onlineshopepakistan@gmail.com",
  profileAvatarUrl: "",
  coverPhotoUrl: "",
  coverYPos: 50,
  coverZoom: 100,
  avatarYPos: 50,
  avatarZoom: 100,
};

function getStoredProfile() {
  try {
    if (fs.existsSync(profilePath)) {
      const data = JSON.parse(fs.readFileSync(profilePath, "utf-8"));
      return { ...defaultProfile, ...data };
    }
  } catch (err) {
    console.error("Error reading admin profile file:", err);
  }
  return defaultProfile;
}

export async function GET() {
  const profile = getStoredProfile();
  return NextResponse.json({ success: true, profile });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const current = getStoredProfile();
    const updated = { ...current, ...body };

    const dir = path.dirname(profilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(profilePath, JSON.stringify(updated, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      message: "Admin profile updated and saved permanently to disk.",
      profile: updated,
    });
  } catch (error: any) {
    console.error("Error saving admin profile:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to save admin profile." },
      { status: 500 }
    );
  }
}
