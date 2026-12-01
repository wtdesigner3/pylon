import { connectDB } from "@/lib/db";
import Banner from "@/app/models/Banner";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const banners = await Banner.find().sort({ sort: 1, createdAt: -1 }).lean();
    return Response.json(banners);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch banners", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const fd = await request.formData();

    let image = String(fd.get("existingImage") || "").trim();
    if (isUploadFile(fd.get("image"))) {
      image = await uploadFile(fd.get("image"), "banner", "bnr");
    }

    let foregroundImage = String(fd.get("existingForegroundImage") || "").trim();
    if (isUploadFile(fd.get("foregroundImage"))) {
      foregroundImage = await uploadFile(fd.get("foregroundImage"), "banner", "fg");
    }

    const created = await Banner.create({
      eyebrow: String(fd.get("eyebrow") || "").trim(),
      title: String(fd.get("title") || "").trim(),
      subtitle: String(fd.get("subtitle") || "").trim(),
      url: String(fd.get("url") || "/products").trim(),
      buttonText: String(fd.get("buttonText") || "Explore Collection").trim(),
      image,
      foregroundImage,
      alt: String(fd.get("alt") || "").trim(),
      status: fd.get("status") === "inactive" ? "inactive" : "active",
      sort: Number(fd.get("sort") || 0),
    });

    await recordMutation("Created Banner", "Home", `Created banner ${created.title || created._id}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
