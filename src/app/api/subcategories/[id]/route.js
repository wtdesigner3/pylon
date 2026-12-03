import { connectDB } from "@/lib/db";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import "@/app/models/Category";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  try {
    await connectDB();
    const { id } = await context.params;
    const item = await Subcategory.findById(id).populate("category", "name slug").lean();
    if (!item) return jsonError("Collection not found", 404);
    return Response.json(item);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch collection", 500);
  }
}

export async function PUT(request, context) {
  return withPermission(request, "categories", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Subcategory.findById(id);
    if (!existing) return jsonError("Collection not found", 404);

    const fd = await request.formData();
    const name = String(fd.get("name") || existing.name).trim();
    const slug = normalizeSlug(fd.get("slug") || existing.slug);
    const category = String(fd.get("category") || existing.category).trim();
    if (!name || !slug || !category) {
      return jsonError("Name, slug, and category are required.", 400);
    }

    let imageUrl = fd.has("existingImage")
      ? String(fd.get("existingImage") || "").trim()
      : existing.image;
    if (isUploadFile(fd.get("image"))) {
      const old = existing.image;
      imageUrl = await uploadFile(fd.get("image"), "collections", "col");
      if (old && old !== imageUrl) await deleteFile(old);
    }

    let bannerUrl = fd.has("existingBannerImage")
      ? String(fd.get("existingBannerImage") || "").trim()
      : existing.bannerImage;
    if (isUploadFile(fd.get("bannerImage"))) {
      const oldB = existing.bannerImage;
      bannerUrl = await uploadFile(fd.get("bannerImage"), "collections", "col-bnr");
      if (oldB && oldB !== bannerUrl) await deleteFile(oldB);
    }

    const seo = extractSeoFields(fd);
    const updated = await Subcategory.findByIdAndUpdate(
      id,
      {
        category,
        name,
        slug,
        tagline: fd.has("tagline") ? String(fd.get("tagline") || "").trim() : existing.tagline,
        description: fd.has("description")
          ? sanitizeRichHtml(String(fd.get("description") || ""))
          : existing.description,
        image: imageUrl,
        bannerImage: bannerUrl,
        alt: fd.has("alt") ? String(fd.get("alt") || "").trim() : existing.alt,
        isFeatured: fd.has("isFeatured") ? fd.get("isFeatured") === "true" : existing.isFeatured,
        isNew2026: fd.has("isNew2026") ? fd.get("isNew2026") === "true" : existing.isNew2026,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        isActive: fd.has("isActive") ? fd.get("isActive") !== "false" : existing.isActive,
        ...(fd.has("metatag") || fd.has("metaDescription") ? seo : {}),
      },
      { new: true }
    ).populate("category", "name slug");

    await recordMutation("Updated Collection", "Collections", `Updated collection ${name}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "categories", "delete", async ({ user, ip }) => {
    const { id } = await context.params;
    const prodCount = await Product.countDocuments({ subcategory: id });
    if (prodCount > 0) {
      return jsonError(
        `Cannot delete collection while ${prodCount} product(s) are assigned to it. Reassign or remove them first.`,
        409
      );
    }

    const deleted = await Subcategory.findByIdAndDelete(id);
    if (!deleted) return jsonError("Collection not found", 404);
    if (deleted.image) await deleteFile(deleted.image);
    if (deleted.bannerImage) await deleteFile(deleted.bannerImage);
    await recordMutation("Deleted Collection", "Collections", `Deleted collection ${deleted.name}`, user, ip);
    return Response.json({ success: true, message: "Collection deleted" });
  });
}
