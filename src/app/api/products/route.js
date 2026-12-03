import { connectDB } from "@/lib/db";
import Product from "@/app/models/Product";
import "@/app/models/Category";
import "@/app/models/Subcategory";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields, parseJsonSafe } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const filter = {};
    if (searchParams.get("category")) filter.category = searchParams.get("category");
    if (searchParams.get("subcategory")) filter.subcategory = searchParams.get("subcategory");
    if (searchParams.get("active") === "true") filter.isActive = true;
    if (searchParams.get("featured") === "true") filter.isFeatured = true;
    if (searchParams.get("new2026") === "true") filter.isNew2026 = true;

    const q = (searchParams.get("q") || "").trim();
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(escaped, "i");
      filter.$or = [{ name: rx }, { sku: rx }, { material: rx }, { finish: rx }];
    }

    const pageParam = Number(searchParams.get("page") || 0);
    const limitParam = Math.min(Number(searchParams.get("limit") || 0), 100);

    let query = Product.find(filter)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort({ sort: 1, createdAt: -1 });

    if (pageParam > 0 && limitParam > 0) {
      const total = await Product.countDocuments(filter);
      const items = await query
        .skip((pageParam - 1) * limitParam)
        .limit(limitParam)
        .lean();
      return Response.json({
        items,
        pagination: {
          page: pageParam,
          limit: limitParam,
          total,
          totalPages: Math.max(1, Math.ceil(total / limitParam)),
        },
      });
    }

    if (limitParam > 0) {
      query = query.limit(limitParam);
    }

    const products = await query.lean();
    return Response.json(products);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch products", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "products", "create", async ({ user, ip }) => {
    const fd = await request.formData();
    const name = String(fd.get("name") || "").trim();
    const slug = normalizeSlug(fd.get("slug") || name);
    const category = String(fd.get("category") || "").trim();
    if (!name || !slug || !category) {
      return jsonError("Product name, slug, and category are required.", 400);
    }

    let primaryImage = String(fd.get("existingImage") || "").trim();
    if (isUploadFile(fd.get("image"))) {
      primaryImage = await uploadFile(fd.get("image"), "products", "prod");
    }

    let galleryImages = parseJsonSafe(fd.get("existingImages"), []);
    if (!Array.isArray(galleryImages)) galleryImages = [];
    const newFiles = fd.getAll("galleryImages");
    for (const file of newFiles) {
      if (isUploadFile(file)) {
        const uploaded = await uploadFile(file, "products", "gal");
        galleryImages.push(uploaded);
      }
    }
    if (primaryImage && !galleryImages.includes(primaryImage)) {
      galleryImages.unshift(primaryImage);
    }

    const specsRaw = parseJsonSafe(fd.get("specifications"), []);
    const specifications = Array.isArray(specsRaw)
      ? specsRaw
          .map((s) => ({
            label: String(s?.label || "").trim(),
            value: String(s?.value || "").trim(),
          }))
          .filter((s) => s.label && s.value)
      : [];

    const mrpVal = fd.get("mrp");
    const mrp = mrpVal !== null && String(mrpVal).trim() !== "" ? Number(mrpVal) : null;
    const seo = extractSeoFields(fd);

    const created = await Product.create({
      name,
      slug,
      sku: String(fd.get("sku") || "").trim(),
      category,
      subcategory: String(fd.get("subcategory") || "").trim() || null,
      material: String(fd.get("material") || "Solid Brass").trim(),
      finish: String(fd.get("finish") || "Mirror Chrome").trim(),
      cartridgeType: String(fd.get("cartridgeType") || "").trim(),
      warranty: String(fd.get("warranty") || "").trim(),
      moq: String(fd.get("moq") || "").trim(),
      dimensions: String(fd.get("dimensions") || "").trim(),
      flowRate: String(fd.get("flowRate") || "").trim(),
      packing: String(fd.get("packing") || "").trim(),
      mrp: Number.isFinite(mrp) ? mrp : null,
      showMrp: fd.get("showMrp") === "true",
      specifications,
      description: sanitizeRichHtml(String(fd.get("description") || "")),
      extraContent: sanitizeRichHtml(String(fd.get("extraContent") || "")),
      breadcrumb: String(fd.get("breadcrumb") || name).trim(),
      image: primaryImage || galleryImages[0] || "",
      images: galleryImages,
      alt: String(fd.get("alt") || name).trim(),
      isFeatured: fd.get("isFeatured") === "true",
      isNew2026: fd.get("isNew2026") === "true",
      sort: Number(fd.get("sort") || 0),
      isActive: fd.get("isActive") !== "false",
      ...seo,
    });

    await created.populate([
      { path: "category", select: "name slug" },
      { path: "subcategory", select: "name slug" },
    ]);

    await recordMutation("Created Product", "Products", `Created product ${name}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
