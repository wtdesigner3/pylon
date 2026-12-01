import { connectDB } from "@/lib/db";
import ProcessStep from "@/app/models/ProcessStep";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { normalizeSlug, sanitizeRichHtml } from "@/lib/sanitize";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const existing = await ProcessStep.findById(id);
    if (!existing) return jsonError("Process step not found", 404);

    const fd = await request.formData();
    const title = String(fd.get("title") || existing.title).trim();
    const slug = normalizeSlug(fd.get("slug") || existing.slug);

    let image = fd.has("existingImage")
      ? String(fd.get("existingImage") || "").trim()
      : existing.image;
    if (isUploadFile(fd.get("image"))) {
      const old = existing.image;
      image = await uploadFile(fd.get("image"), "process", "proc");
      if (old && old !== image) await deleteFile(old);
    }

    const updated = await ProcessStep.findByIdAndUpdate(
      id,
      {
        stepNumber: fd.has("stepNumber") ? String(fd.get("stepNumber") || "").trim() : existing.stepNumber,
        title,
        slug,
        shortDescription: fd.has("shortDescription")
          ? String(fd.get("shortDescription") || "").trim()
          : existing.shortDescription,
        description: fd.has("description")
          ? sanitizeRichHtml(String(fd.get("description") || ""))
          : existing.description,
        image,
        sort: fd.has("sort") ? Number(fd.get("sort") || 0) : existing.sort,
        isActive: fd.has("isActive") ? fd.get("isActive") !== "false" : existing.isActive,
      },
      { new: true }
    );

    await recordMutation("Updated Process Step", "Home", `Updated process step ${title}`, user, ip);
    return Response.json(updated);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await ProcessStep.findByIdAndDelete(id);
    if (!deleted) return jsonError("Process step not found", 404);
    if (deleted.image?.startsWith("/uploads/process/")) await deleteFile(deleted.image);
    await recordMutation("Deleted Process Step", "Home", `Deleted process step ${deleted.title}`, user, ip);
    return Response.json({ success: true });
  });
}
