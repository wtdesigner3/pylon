import { connectDB } from "@/lib/db";
import Category from "@/app/models/Category";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";
    const filter = activeOnly ? { isActive: true } : {};
    const categories = await Category.find(filter).sort({ sort: 1, name: 1 }).lean();
    return Response.json(categories);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch categories", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "categories", "create", async ({ user, ip }) => {
    const fd = await request.formData();
    const name = String(fd.get("name") || "").trim();
    const slug = normalizeSlug(fd.get("slug") || name);
    if (!name || !slug) return jsonError("Category name and slug are required.", 400);

    let imageUrl = String(fd.get("existingImage") || "").trim();
    const imageFile = fd.get("image");
    if (isUploadFile(imageFile)) {
      imageUrl = await uploadFile(imageFile, "categories", "cat");
    }

    const seo = extractSeoFields(fd);
    const created = await Category.create({
      name,
      slug,
      description: sanitizeRichHtml(String(fd.get("description") || "")),
      breadcrumb: String(fd.get("breadcrumb") || name).trim(),
      image: imageUrl,
      alt: String(fd.get("alt") || name).trim(),
      sort: Number(fd.get("sort") || 0),
      isActive: fd.get("isActive") !== "false",
      ...seo,
    });

    await recordMutation("Created Category", "Categories", `Created category ${name}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
