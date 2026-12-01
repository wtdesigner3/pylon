import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import User from "@/app/models/User";
import { updateUserSchema } from "@/lib/validate";
import { jsonError } from "@/lib/api-helpers";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  const { id } = await context.params;
  await connectDB();
  const user = await User.findById(id).select("-password").lean();
  if (!user) return jsonError("User not found", 404);
  return Response.json({ success: true, data: { ...user, _id: user._id.toString() } });
}

export async function PUT(request, context) {
  const { user: requester, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = updateUserSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid update input", 400);
    }

    await connectDB();
    const target = await User.findById(id);
    if (!target) return jsonError("User not found", 404);
    if (target.role === "super_admin") {
      return jsonError("Super Admin account cannot be modified from this endpoint.", 403);
    }

    const { name, email, password, isActive, isLocked, permissions } = parsed.data;
    if (name !== undefined) target.name = name;
    if (email !== undefined) target.email = email.toLowerCase();
    if (isActive !== undefined) target.isActive = isActive;
    if (isLocked !== undefined) {
      target.isLocked = isLocked;
      if (!isLocked) {
        target.failedLoginAttempts = 0;
        target.lockUntil = null;
      }
    }
    if (password) {
      target.password = await bcrypt.hash(password, 12);
    }
    if (permissions) {
      target.permissions = new Map(Object.entries(permissions));
    }

    await target.save();
    await logActivity("Updated User", "Users", `Updated user ${target.email}`, requester, getClientIp(request));

    return Response.json({
      success: true,
      data: {
        _id: target._id.toString(),
        name: target.name,
        email: target.email,
        role: target.role,
        isActive: target.isActive,
        isLocked: target.isLocked,
        permissions: target.getPermissionsObject(),
      },
    });
  } catch (err) {
    return jsonError(err.message || "Failed to update user", 500);
  }
}

export async function DELETE(request, context) {
  const { user: requester, error } = await requireSuperAdmin(request);
  if (error) return error;

  const { id } = await context.params;
  if (id === requester.id) {
    return jsonError("You cannot delete your own account.", 400);
  }

  await connectDB();
  const target = await User.findById(id);
  if (!target) return jsonError("User not found", 404);
  if (target.role === "super_admin") {
    return jsonError("Super Admin cannot be deleted.", 403);
  }

  await User.findByIdAndDelete(id);
  await logActivity("Deleted User", "Users", `Deleted user ${target.email}`, requester, getClientIp(request));
  return Response.json({ success: true, message: "User deleted" });
}
