import { connectDB } from "@/lib/db";
import PageBanner from "@/app/models/PageBanner";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { deleteFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function DELETE(request, context) {
  return withPermission(request, "global_settings", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await PageBanner.findByIdAndDelete(id);
    if (!deleted) return jsonError("Page banner not found", 404);
    if (deleted.image?.startsWith("/uploads/breadcrumb/")) await deleteFile(deleted.image);
    await recordMutation("Deleted Page Banner", "Global Settings", `Deleted banner ${deleted.pageKey}`, user, ip);
    return Response.json({ success: true });
  });
}
