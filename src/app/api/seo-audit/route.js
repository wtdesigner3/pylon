import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Category from "@/app/models/Category";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import Blog from "@/app/models/Blog";
import HomeSeo from "@/app/models/HomeSeo";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const [categories, subcategories, products, blogs, homeSeo] = await Promise.all([
      Category.find({ isActive: true }).lean(),
      Subcategory.find({ isActive: true }).lean(),
      Product.find({ isActive: true }).lean(),
      Blog.find({ isPublished: true }).lean(),
      HomeSeo.findOne({ pageSlug: "home" }).lean(),
    ]);

    const issues = [];
    let totalChecks = 0;
    let failedChecks = 0;

    const inspect = (doc, entity, name, link) => {
      const checks = [
        [!doc.metatag?.trim() && !doc.title?.trim(), "Missing SEO Title", "high"],
        [!doc.metaDescription?.trim(), "Missing Meta Description", "high"],
        [!doc.image && !doc.coverImage && !doc.ogImage, "Missing Primary / OG Image", "medium"],
      ];
      for (const [failed, issue, severity] of checks) {
        totalChecks++;
        if (failed) {
          failedChecks++;
          issues.push({
            id: `${entity}-${doc._id}-${issue}`,
            entity,
            name: name || "Untitled",
            issue,
            severity,
            link,
          });
        }
      }
      if (entity === "Product") {
        totalChecks++;
        if (!doc.description || doc.description.replace(/<[^>]+>/g, "").trim().length < 25) {
          failedChecks++;
          issues.push({
            id: `${entity}-${doc._id}-thin`,
            entity,
            name: name || "Untitled",
            issue: "Thin or Empty Description",
            severity: "medium",
            link,
          });
        }
      }
    };

    if (homeSeo) inspect(homeSeo, "Home", "Homepage", "/dashboard/home");
    categories.forEach((c) => inspect(c, "Category", c.name, "/dashboard/categories"));
    subcategories.forEach((s) => inspect(s, "Collection", s.name, "/dashboard/collections"));
    products.forEach((p) => inspect(p, "Product", p.name, "/dashboard/products"));
    blogs.forEach((b) => inspect(b, "Blog", b.title, "/dashboard/blogs"));

    const score = totalChecks > 0 ? Math.round(((totalChecks - failedChecks) / totalChecks) * 100) : 100;

    return Response.json({
      success: true,
      score,
      totalChecks,
      failedChecks,
      counts: {
        categories: categories.length,
        subcategories: subcategories.length,
        products: products.length,
        blogs: blogs.length,
      },
      issues: issues.slice(0, 200),
    });
  } catch (err) {
    return jsonError(err.message || "Failed to run SEO audit", 500);
  }
}
