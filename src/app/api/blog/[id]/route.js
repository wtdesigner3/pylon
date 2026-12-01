import { connectDB } from "@/lib/db";
import Blog from "@/app/models/Blog";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields, parseKeywordsInput } from "@/lib/validate";
import { sanitizeRichHtml, normalizeSlug, stripHtmlToText } from "@/lib/sanitize";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  try {
    await connectDB();
    const { id } = await context.params;
    const blog = await Blog.findById(id).lean();
    if (!blog) return jsonError("Blog not found", 404);
    return Response.json(blog);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch blog", 500);
  }
}

export async function PUT(request, context) {
  return withPermission(request, "blogs", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Blog.findById(id);
    if (!existing) return jsonError("Blog not found", 404);

    const fd = await request.formData();
    const title = String(fd.get("title") || existing.title).trim();
    const slug = normalizeSlug(fd.get("slug") || existing.slug);
    if (!title || !slug) return jsonError("Blog title and slug are required.", 400);

    const dup = await Blog.findOne({ slug, _id: { $ne: id } });
    if (dup) return jsonError("Slug already exists on another blog post.", 409);

    let coverImage = fd.has("existingCoverImage")
      ? String(fd.get("existingCoverImage") || "").trim()
      : existing.coverImage;
    if (isUploadFile(fd.get("coverImage"))) {
      const old = existing.coverImage;
      coverImage = await uploadFile(fd.get("coverImage"), "blogs", "blog");
      if (old && old !== coverImage) await deleteFile(old);
    }

    const content = fd.has("content")
      ? sanitizeRichHtml(String(fd.get("content") || ""))
      : existing.content;
    const excerpt = fd.has("excerpt")
      ? String(fd.get("excerpt") || "").trim() || stripHtmlToText(content, 200)
      : existing.excerpt;

    const seo = extractSeoFields(fd);
    const updated = await Blog.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        coverImage,
        alt: fd.has("alt") ? String(fd.get("alt") || "").trim() : existing.alt,
        excerpt,
        content,
        author: fd.has("author") ? String(fd.get("author") || "").trim() : existing.author,
        category: fd.has("category") ? String(fd.get("category") || "").trim() : existing.category,
        tags: fd.has("tags") ? parseKeywordsInput(fd.get("tags")) : existing.tags,
        isPublished: fd.has("isPublished") ? fd.get("isPublished") !== "false" : existing.isPublished,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        publishedAt: fd.get("publishedAt")
          ? new Date(String(fd.get("publishedAt")))
          : existing.publishedAt,
        ...(fd.has("metatag") || fd.has("metaDescription") ? seo : {}),
      },
      { new: true }
    );

    await recordMutation("Updated Blog", "Blogs", `Updated blog ${title}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "blogs", "delete", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) return jsonError("Blog not found", 404);
    if (deleted.coverImage?.startsWith("/uploads/blogs/")) {
      await deleteFile(deleted.coverImage);
    }
    await recordMutation("Deleted Blog", "Blogs", `Deleted blog ${deleted.title}`, user, ip);
    return Response.json({ success: true, message: "Blog deleted" });
  });
}
