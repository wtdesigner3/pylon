import { connectDB } from "@/lib/db";
import Testimonial from "@/app/models/Testimonial";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await Testimonial.findById(id);
    if (!existing) return jsonError("Testimonial not found", 404);

    const fd = await request.formData();
    let avatar = fd.has("existingAvatar")
      ? String(fd.get("existingAvatar") || "").trim()
      : existing.avatar;
    if (isUploadFile(fd.get("avatar"))) {
      const old = existing.avatar;
      avatar = await uploadFile(fd.get("avatar"), "testimonials", "avatar");
      if (old && old !== avatar) await deleteFile(old);
    }

    const updated = await Testimonial.findByIdAndUpdate(
      id,
      {
        name: fd.has("name") ? String(fd.get("name") || "").trim() : existing.name,
        location: fd.has("location") ? String(fd.get("location") || "").trim() : existing.location,
        role: fd.has("role") ? String(fd.get("role") || "").trim() : existing.role,
        quote: fd.has("quote") ? String(fd.get("quote") || "").trim() : existing.quote,
        rating: fd.has("rating")
          ? Math.min(5, Math.max(1, Number(fd.get("rating") || 5)))
          : existing.rating,
        avatar,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        isActive: fd.has("isActive") ? fd.get("isActive") !== "false" : existing.isActive,
      },
      { new: true }
    );

    await recordMutation("Updated Testimonial", "Home", `Updated testimonial by ${updated.name}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await Testimonial.findByIdAndDelete(id);
    if (!deleted) return jsonError("Testimonial not found", 404);
    if (deleted.avatar?.startsWith("/uploads/testimonials/")) await deleteFile(deleted.avatar);
    await recordMutation("Deleted Testimonial", "Home", `Deleted testimonial by ${deleted.name}`, user, ip);
    return Response.json({ success: true });
  });
}
