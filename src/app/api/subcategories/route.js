import { connectDB } from "@/lib/db";
import Subcategory from "@/app/models/Subcategory";
import "@/app/models/Category";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const filter = {};
    if (searchParams.get("category")) filter.category = searchParams.get("category");
    if (searchParams.get("active") === "true") filter.isActive = true;

    const list = await Subcategory.find(filter)
      .populate("category", "name slug")
      .sort({ sort: 1, name: 1 })
      .lean();
    return Response.json(list);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch collections", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "categories", "create", async ({ user, ip }) => {
    const fd = await request.formData();
    const name = String(fd.get("name") || "").trim();
    const slug = normalizeSlug(fd.get("slug") || name);
    const category = String(fd.get("category") || "").trim();
    if (!name || !slug || !category) {
      return jsonError("Collection name, slug, and parent category are required.", 400);
    }

    let imageUrl = String(fd.get("existingImage") || "").trim();
    if (isUploadFile(fd.get("image"))) {
      imageUrl = await uploadFile(fd.get("image"), "collections", "col");
    }

    let bannerUrl = String(fd.get("existingBannerImage") || "").trim();
    if (isUploadFile(fd.get("bannerImage"))) {
      bannerUrl = await uploadFile(fd.get("bannerImage"), "collections", "col-bnr");
    }

    const seo = extractSeoFields(fd);
    const created = await Subcategory.create({
      category,
      name,
      slug,
      tagline: String(fd.get("tagline") || "").trim(),
      description: sanitizeRichHtml(String(fd.get("description") || "")),
      image: imageUrl,
      bannerImage: bannerUrl,
      alt: String(fd.get("alt") || name).trim(),
      isFeatured: fd.get("isFeatured") === "true",
      isNew2026: fd.get("isNew2026") === "true",
      sort: Number(fd.get("sort") || 0),
      isActive: fd.get("isActive") !== "false",
      ...seo,
    });
    await created.populate("category", "name slug");
    await recordMutation("Created Collection", "Collections", `Created collection ${name}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
