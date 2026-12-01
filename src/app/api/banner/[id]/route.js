import { connectDB } from "@/lib/db";
import Banner from "@/app/models/Banner";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Banner.findById(id);
    if (!existing) return jsonError("Banner not found", 404);

    const fd = await request.formData();

    let image = fd.has("existingImage")
      ? String(fd.get("existingImage") || "").trim()
      : existing.image;
    if (isUploadFile(fd.get("image"))) {
      const old = existing.image;
      image = await uploadFile(fd.get("image"), "banner", "bnr");
      if (old && old !== image) await deleteFile(old);
    }

    let foregroundImage = fd.has("existingForegroundImage")
      ? String(fd.get("existingForegroundImage") || "").trim()
      : existing.foregroundImage;
    if (isUploadFile(fd.get("foregroundImage"))) {
      const oldFg = existing.foregroundImage;
      foregroundImage = await uploadFile(fd.get("foregroundImage"), "banner", "fg");
      if (oldFg && oldFg !== foregroundImage) await deleteFile(oldFg);
    }

    const updated = await Banner.findByIdAndUpdate(
      id,
      {
        eyebrow: fd.has("eyebrow") ? String(fd.get("eyebrow") || "").trim() : existing.eyebrow,
        title: fd.has("title") ? String(fd.get("title") || "").trim() : existing.title,
        subtitle: fd.has("subtitle") ? String(fd.get("subtitle") || "").trim() : existing.subtitle,
        url: fd.has("url") ? String(fd.get("url") || "").trim() : existing.url,
        buttonText: fd.has("buttonText") ? String(fd.get("buttonText") || "").trim() : existing.buttonText,
        alt: fd.has("alt") ? String(fd.get("alt") || "").trim() : existing.alt,
        status: fd.has("status")
          ? fd.get("status") === "inactive"
            ? "inactive"
            : "active"
          : existing.status,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        image,
        foregroundImage,
      },
      { new: true }
    );

    await recordMutation("Updated Banner", "Home", `Updated banner ${updated.title || id}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await Banner.findByIdAndDelete(id);
    if (!deleted) return jsonError("Banner not found", 404);
    if (deleted.image?.startsWith("/uploads/banner/")) await deleteFile(deleted.image);
    if (deleted.foregroundImage?.startsWith("/uploads/banner/")) await deleteFile(deleted.foregroundImage);
    await recordMutation("Deleted Banner", "Home", `Deleted banner ${deleted.title || id}`, user, ip);
    return Response.json({ success: true, message: "Banner deleted" });
  });
}
