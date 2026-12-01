import { connectDB } from "@/lib/db";
import Blog from "@/app/models/Blog";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields, parseKeywordsInput } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug, stripHtmlToText } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("published") === "true" ? { isPublished: true } : {};
    const blogs = await Blog.find(filter).sort({ publishedAt: -1, createdAt: -1 }).lean();
    return Response.json(blogs);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch blogs", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "blogs", "create", async ({ user, ip }) => {
    const fd = await request.formData();
    const title = String(fd.get("title") || "").trim();
    const slug = normalizeSlug(fd.get("slug") || title);
    if (!title || !slug) return jsonError("Blog title and slug are required.", 400);

    let coverImage = String(fd.get("existingCoverImage") || "").trim();
    if (isUploadFile(fd.get("coverImage"))) {
      coverImage = await uploadFile(fd.get("coverImage"), "blogs", "blog");
    }

    const content = sanitizeRichHtml(String(fd.get("content") || ""));
    const excerpt = String(fd.get("excerpt") || "").trim() || stripHtmlToText(content, 200);
    const seo = extractSeoFields(fd);

    const created = await Blog.create({
      title,
      slug,
      coverImage,
      alt: String(fd.get("alt") || title).trim(),
      excerpt,
      content,
      author: String(fd.get("author") || "Pylon Editorial Team").trim(),
      category: String(fd.get("category") || "Bath Fittings Guide").trim(),
      tags: parseKeywordsInput(fd.get("tags")),
      isPublished: fd.get("isPublished") !== "false",
      sort: Number(fd.get("sort") || 0),
      publishedAt: fd.get("publishedAt") ? new Date(String(fd.get("publishedAt"))) : new Date(),
      ...seo,
    });

    await recordMutation("Created Blog", "Blogs", `Created blog ${title}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
