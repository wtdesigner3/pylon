import { connectDB } from "@/lib/db";
import Achievement from "@/app/models/Achievement";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const body = await request.json();
    const existing = await Achievement.findById(id);
    if (!existing) return jsonError("Achievement not found", 404);

    if (body.title !== undefined) existing.title = String(body.title).trim();
    if (body.number !== undefined && Number.isFinite(Number(body.number))) {
      existing.number = Number(body.number);
    }
    if (body.suffix !== undefined) existing.suffix = String(body.suffix).trim();
    if (body.icon !== undefined) existing.icon = String(body.icon).trim();
    if (body.sort !== undefined) existing.sort = Number(body.sort || 0);
    if (body.isActive !== undefined) existing.isActive = Boolean(body.isActive);

    await existing.save();
    await recordMutation("Updated Achievement", "Home", `Updated achievement ${existing.title}`, user, ip);
    return Response.json(existing);
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const deleted = await Achievement.findByIdAndDelete(id);
    if (!deleted) return jsonError("Achievement not found", 404);
    await recordMutation("Deleted Achievement", "Home", `Deleted achievement ${deleted.title}`, user, ip);
    return Response.json({ success: true });
  });
}
