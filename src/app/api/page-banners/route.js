import { connectDB } from "@/lib/db";
import PageBanner from "@/app/models/PageBanner";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile, isUploadFile } from "@/lib/upload";
import { parseKeywordsInput } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const banners = await PageBanner.find().lean();
    return Response.json({ success: true, data: banners });
  } catch (err) {
    return jsonError(err.message || "Failed to load page banners", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "global_settings", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    const pageKey = String(fd.get("pageKey") || "").trim();
    if (!["about", "products", "blogs", "contact", "catalogue", "404"].includes(pageKey)) {
      return jsonError("Invalid pageKey.", 400);
    }

    let doc = await PageBanner.findOne({ pageKey });
    if (!doc) doc = new PageBanner({ pageKey });

    if (fd.has("title")) doc.title = String(fd.get("title") || "").trim();
    if (fd.has("subtitle")) doc.subtitle = String(fd.get("subtitle") || "").trim();
    if (fd.has("metatag")) doc.metatag = String(fd.get("metatag") || "").trim();
    if (fd.has("metaDescription")) doc.metaDescription = String(fd.get("metaDescription") || "").trim();
    if (fd.has("metakeywords")) doc.metakeywords = parseKeywordsInput(fd.get("metakeywords"));
    if (fd.has("isActive")) doc.isActive = fd.get("isActive") !== "false";

    if (isUploadFile(fd.get("image"))) {
      doc.image = await uploadFile(fd.get("image"), "breadcrumb", pageKey);
    } else if (fd.has("existingImage")) {
      doc.image = String(fd.get("existingImage") || "").trim();
    }

    await doc.save();
    await recordMutation("Updated Page Banner", "Global Settings", `Updated banner for ${pageKey}`, user, ip);
    return Response.json({ success: true, data: doc });
  });
}
