import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/app/models/User";
import { uploadFile, isUploadFile, deleteFile } from "@/lib/upload";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { user: decoded, error } = await requireAuth(request);
  if (error) return error;

  await connectDB();
  const dbUser = await User.findById(decoded.id).select("-password").lean();
  if (!dbUser) return jsonError("User not found", 404);
  return Response.json({ success: true, data: dbUser });
}

export async function PUT(request) {
  const { user: decoded, error } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const dbUser = await User.findById(decoded.id);
    if (!dbUser) return jsonError("User not found", 404);

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const name = String(fd.get("name") || "").trim();
      if (name && name.length >= 2) dbUser.name = name;

      const avatarFile = fd.get("avatar");
      if (isUploadFile(avatarFile)) {
        const oldAvatar = dbUser.avatar;
        dbUser.avatar = await uploadFile(avatarFile, "avatars", "avatar");
        if (oldAvatar) await deleteFile(oldAvatar);
      }

      const currentPassword = String(fd.get("currentPassword") || "");
      const newPassword = String(fd.get("newPassword") || "");
      if (newPassword) {
        if (newPassword.length < 8) {
          return jsonError("New password must be at least 8 characters.", 400);
        }
        const ok = await bcrypt.compare(currentPassword, dbUser.password);
        if (!ok) return jsonError("Current password is incorrect.", 400);
        dbUser.password = await bcrypt.hash(newPassword, 12);
      }
    } else {
      const body = await request.json();
      if (body.name && String(body.name).trim().length >= 2) {
        dbUser.name = String(body.name).trim();
      }
      if (body.newPassword) {
        if (String(body.newPassword).length < 8) {
          return jsonError("New password must be at least 8 characters.", 400);
        }
        const ok = await bcrypt.compare(String(body.currentPassword || ""), dbUser.password);
        if (!ok) return jsonError("Current password is incorrect.", 400);
        dbUser.password = await bcrypt.hash(String(body.newPassword), 12);
      }
    }

    await dbUser.save();
    await logActivity("Profile Updated", "Users", "Updated own profile", decoded, getClientIp(request));

    return Response.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        avatar: dbUser.avatar,
      },
    });
  } catch (err) {
    return jsonError(err.message || "Failed to update profile", 500);
  }
}
