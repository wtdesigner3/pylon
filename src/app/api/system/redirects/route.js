import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import Redirect from "@/app/models/Redirect";
import { redirectSchema } from "@/lib/validate";
import { revalidatePublicSite, recordMutation, jsonError } from "@/lib/api-helpers";
import { getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  await connectDB();
  const list = await Redirect.find().sort({ createdAt: -1 }).lean();
  return Response.json({ success: true, data: list });
}

export async function POST(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    const raw = await request.json();
    const parsed = redirectSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid redirect rule", 400);
    }

    await connectDB();
    const created = await Redirect.create(parsed.data);
    revalidatePublicSite();
    await recordMutation("Created Redirect", "SEO", `${created.from} -> ${created.to}`, user, getClientIp(request));
    return Response.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) return jsonError("A redirect for this source path already exists.", 409);
    return jsonError(err.message || "Failed to create redirect", 500);
  }
}

export async function PUT(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    const raw = await request.json();
    if (!raw.id) return jsonError("Redirect ID is required", 400);
    const parsed = redirectSchema.partial().safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid redirect rule", 400);
    }

    await connectDB();
    const updated = await Redirect.findByIdAndUpdate(raw.id, parsed.data, { new: true });
    if (!updated) return jsonError("Redirect not found", 404);
    revalidatePublicSite();
    await recordMutation("Updated Redirect", "SEO", `${updated.from} -> ${updated.to}`, user, getClientIp(request));
    return Response.json({ success: true, data: updated });
  } catch (err) {
    return jsonError(err.message || "Failed to update redirect", 500);
  }
}

export async function DELETE(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("ID is required", 400);

  await connectDB();
  const deleted = await Redirect.findByIdAndDelete(id);
  if (!deleted) return jsonError("Redirect not found", 404);
  revalidatePublicSite();
  await recordMutation("Deleted Redirect", "SEO", `Removed redirect ${deleted.from}`, user, getClientIp(request));
  return Response.json({ success: true });
}
