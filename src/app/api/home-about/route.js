import { connectDB } from "@/lib/db";
import HomeAbout from "@/app/models/HomeAbout";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";
import { parseJsonSafe } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    let doc = await HomeAbout.findOne().lean();
    if (!doc) doc = await HomeAbout.create({});
    return Response.json({ success: true, data: doc });
  } catch (err) {
    return jsonError(err.message || "Failed to load about content", 500);
  }
}

export async function PUT(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    let doc = await HomeAbout.findOne();
    if (!doc) doc = new HomeAbout();

    for (const f of [
      "title1", "title2", "subtitle", "shortDescription",
      "experienceYears", "experienceLabel1", "experienceLabel2",
      "leanTitle", "leanDescription",
    ]) {
      if (fd.has(f)) doc[f] = String(fd.get(f) || "").trim();
    }

    if (fd.has("detailContent")) {
      doc.detailContent = sanitizeRichHtml(String(fd.get("detailContent") || ""));
    }

    if (isUploadFile(fd.get("experienceImage"))) {
      doc.experienceImage = await uploadFile(fd.get("experienceImage"), "about", "exp");
    } else if (fd.has("existingExperienceImage")) {
      doc.experienceImage = String(fd.get("existingExperienceImage") || "").trim();
    }

    if (fd.has("existingGalleryImages")) {
      const parsed = parseJsonSafe(fd.get("existingGalleryImages"), doc.galleryImages);
      if (Array.isArray(parsed)) doc.galleryImages = parsed;
    }

    for (const file of fd.getAll("galleryImages")) {
      if (isUploadFile(file)) {
        doc.galleryImages.push(await uploadFile(file, "about", "gal"));
      }
    }

    await doc.save();
    await recordMutation("Updated About Content", "Home", "Updated Home & About page copy", user, ip);
    return Response.json({ success: true, data: doc });
  });
}
