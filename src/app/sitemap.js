import { connectDB } from "@/lib/db";
import Category from "@/app/models/Category";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import Blog from "@/app/models/Blog";
import { getSiteBaseUrl } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap() {
  const baseUrl = getSiteBaseUrl();
  const staticUrls = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/catalogue`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/blogs`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.8 },
  ];

  const uri = process.env.MONGO_URI;
  if (!uri || uri === "YOUR_NEW_MONGODB_CONNECTION_STRING") {
    return staticUrls;
  }

  try {
    await connectDB();
    const [categories, subcategories, products, blogs] = await Promise.all([
      Category.find({ isActive: true }).select("slug updatedAt").lean(),
      Subcategory.find({ isActive: true }).select("slug updatedAt").lean(),
      Product.find({ isActive: true }).select("slug updatedAt").lean(),
      Blog.find({ isPublished: true }).select("slug updatedAt publishedAt").lean(),
    ]);

    return [
      ...staticUrls,
      ...categories.map((c) => ({
        url: `${baseUrl}/category/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      })),
      ...subcategories.map((s) => ({
        url: `${baseUrl}/products/${s.slug}`,
        lastModified: s.updatedAt || new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      })),
      ...products.map((p) => ({
        url: `${baseUrl}/product-detail/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      })),
      ...blogs.map((b) => ({
        url: `${baseUrl}/blog-detail/${b.slug}`,
        lastModified: b.updatedAt || b.publishedAt || new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      })),
    ];
  } catch {
    return staticUrls;
  }
}
