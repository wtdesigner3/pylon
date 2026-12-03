import { connectDB } from "@/lib/db";
import Category from "@/app/models/Category";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  try {
    await connectDB();
    const { id } = await context.params;
    const category = await Category.findById(id).lean();
    if (!category) return jsonError("Category not found", 404);
    return Response.json(category);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch category", 500);
  }
}

export async function PUT(request, context) {
  return withPermission(request, "categories", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Category.findById(id);
    if (!existing) return jsonError("Category not found", 404);

    const fd = await request.formData();
    const name = String(fd.get("name") || existing.name).trim();
    const slug = normalizeSlug(fd.get("slug") || existing.slug);
    if (!name || !slug) return jsonError("Name and slug are required.", 400);

    const dup = await Category.findOne({ slug, _id: { $ne: id } });
    if (dup) return jsonError("Slug already exists on another category.", 409);

    let imageUrl = fd.has("existingImage")
      ? String(fd.get("existingImage") || "").trim()
      : existing.image;

    const imageFile = fd.get("image");
    if (isUploadFile(imageFile)) {
      const oldImg = existing.image;
      imageUrl = await uploadFile(imageFile, "categories", "cat");
      if (oldImg && oldImg !== imageUrl) await deleteFile(oldImg);
    }

    const seo = extractSeoFields(fd);
    const updated = await Category.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        description: fd.has("description")
          ? sanitizeRichHtml(String(fd.get("description") || ""))
          : existing.description,
        breadcrumb: fd.has("breadcrumb")
          ? String(fd.get("breadcrumb") || "").trim()
          : existing.breadcrumb,
        image: imageUrl,
        alt: fd.has("alt") ? String(fd.get("alt") || "").trim() : existing.alt,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        isActive: fd.has("isActive") ? fd.get("isActive") !== "false" : existing.isActive,
        ...(fd.has("metatag") || fd.has("metaDescription") ? seo : {}),
      },
      { new: true }
    );

    await recordMutation("Updated Category", "Categories", `Updated category ${name}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "categories", "delete", async ({ user, ip }) => {
    const { id } = await context.params;
    const [subCount, prodCount] = await Promise.all([
      Subcategory.countDocuments({ category: id }),
      Product.countDocuments({ category: id }),
    ]);
    if (subCount > 0 || prodCount > 0) {
      return jsonError(
        `Cannot delete category while it has ${subCount} collection(s) and ${prodCount} product(s). Reassign or remove them first.`,
        409
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) return jsonError("Category not found", 404);
    if (deleted.image) await deleteFile(deleted.image);
    await recordMutation("Deleted Category", "Categories", `Deleted category ${deleted.name}`, user, ip);
    return Response.json({ success: true, message: "Category deleted" });
  });
}
