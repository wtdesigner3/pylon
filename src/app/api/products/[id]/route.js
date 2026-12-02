import { connectDB } from "@/lib/db";
import Product from "@/app/models/Product";
import "@/app/models/Category";
import "@/app/models/Subcategory";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields, parseJsonSafe } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  try {
    await connectDB();
    const { id } = await context.params;
    const product = await Product.findById(id)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .lean();
    if (!product) return jsonError("Product not found", 404);
    return Response.json(product);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch product", 500);
  }
}

export async function PUT(request, context) {
  return withPermission(request, "products", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Product.findById(id);
    if (!existing) return jsonError("Product not found", 404);

    const fd = await request.formData();
    const name = String(fd.get("name") || existing.name).trim();
    const slug = normalizeSlug(fd.get("slug") || existing.slug);
    const category = String(fd.get("category") || existing.category).trim();
    if (!name || !slug || !category) {
      return jsonError("Product name, slug, and category are required.", 400);
    }

    const dup = await Product.findOne({ slug, _id: { $ne: id } });
    if (dup) return jsonError("Slug already exists on another product.", 409);

    let primaryImage = fd.has("existingImage")
      ? String(fd.get("existingImage") || "").trim()
      : existing.image;
    if (isUploadFile(fd.get("image"))) {
      const oldImg = existing.image;
      primaryImage = await uploadFile(fd.get("image"), "products", "prod");
      if (oldImg && oldImg !== primaryImage && !existing.images.includes(oldImg)) {
        await deleteFile(oldImg);
      }
    }

    let galleryImages = fd.has("existingImages")
      ? parseJsonSafe(fd.get("existingImages"), existing.images)
      : [...(existing.images || [])];
    if (!Array.isArray(galleryImages)) galleryImages = [];
    for (const file of fd.getAll("galleryImages")) {
      if (isUploadFile(file)) {
        galleryImages.push(await uploadFile(file, "products", "gal"));
      }
    }
    if (primaryImage && !galleryImages.includes(primaryImage)) {
      galleryImages.unshift(primaryImage);
    }

    const updateDoc = {
      name,
      slug,
      category,
      image: primaryImage || galleryImages[0] || "",
      images: galleryImages,
    };

    const stringFields = [
      "sku", "material", "finish", "cartridgeType", "warranty",
      "moq", "dimensions", "flowRate", "packing", "breadcrumb", "alt",
    ];
    for (const field of stringFields) {
      if (fd.has(field)) updateDoc[field] = String(fd.get(field) || "").trim();
    }
    if (fd.has("subcategory")) {
      updateDoc.subcategory = String(fd.get("subcategory") || "").trim() || null;
    }
    if (fd.has("description")) {
      updateDoc.description = sanitizeRichHtml(String(fd.get("description") || ""));
    }
    if (fd.has("extraContent")) {
      updateDoc.extraContent = sanitizeRichHtml(String(fd.get("extraContent") || ""));
    }
    if (fd.has("specifications")) {
      const specs = parseJsonSafe(fd.get("specifications"), []);
      if (Array.isArray(specs)) {
        updateDoc.specifications = specs
          .map((s) => ({ label: String(s?.label || "").trim(), value: String(s?.value || "").trim() }))
          .filter((s) => s.label && s.value);
      }
    }
    if (fd.has("mrp")) {
      const rawMrp = String(fd.get("mrp") || "").trim();
      updateDoc.mrp = rawMrp === "" ? null : Number(rawMrp);
    }
    if (fd.has("showMrp")) updateDoc.showMrp = fd.get("showMrp") === "true";
    if (fd.has("isFeatured")) updateDoc.isFeatured = fd.get("isFeatured") === "true";
    if (fd.has("isNew2026")) updateDoc.isNew2026 = fd.get("isNew2026") === "true";
    if (fd.has("sort")) updateDoc.sort = Number(fd.get("sort") || 0);
    if (fd.has("isActive")) updateDoc.isActive = fd.get("isActive") !== "false";
    if (fd.has("metatag") || fd.has("metaDescription")) {
      Object.assign(updateDoc, extractSeoFields(fd));
    }

    const updated = await Product.findByIdAndUpdate(id, updateDoc, { new: true })
      .populate("category", "name slug")
      .populate("subcategory", "name slug");

    await recordMutation("Updated Product", "Products", `Updated product ${name}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "products", "delete", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return jsonError("Product not found", 404);

    const filesToRemove = new Set([deleted.image, ...(deleted.images || [])].filter(Boolean));
    for (const fileUrl of filesToRemove) {
      if (fileUrl.startsWith("/uploads/products/") || fileUrl.startsWith("https://res.cloudinary.com/")) {
        await deleteFile(fileUrl);
      }
    }

    await recordMutation("Deleted Product", "Products", `Deleted product ${deleted.name}`, user, ip);
    return Response.json({ success: true, message: "Product deleted" });
  });
}
