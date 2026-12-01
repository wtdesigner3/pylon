import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/app/models/User";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { user: decoded, error } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const dbUser = await User.findById(decoded.id).select("-password").lean();
    if (!dbUser || !dbUser.isActive) {
      return jsonError("User account inactive or not found.", 401);
    }

    const permissions =
      dbUser.permissions && typeof dbUser.permissions === "object"
        ? dbUser.permissions
        : {};

    return Response.json({
      success: true,
      user: {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        avatar: dbUser.avatar,
        permissions,
      },
    });
  } catch (err) {
    return jsonError(err.message || "Failed to load user", 500);
  }
}
