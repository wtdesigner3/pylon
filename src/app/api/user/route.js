import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import User from "@/app/models/User";
import { createUserSchema } from "@/lib/validate";
import { jsonError } from "@/lib/api-helpers";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  await connectDB();
  const users = await User.find({ role: { $ne: "super_admin" } })
    .select("-password")
    .sort({ createdAt: -1 })
    .lean();

  const serialized = users.map((u) => ({
    ...u,
    _id: u._id.toString(),
    permissions: u.permissions && typeof u.permissions === "object" ? u.permissions : {},
  }));

  return Response.json({ success: true, data: serialized });
}

export async function POST(request) {
  const { user: requester, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    await connectDB();
    const raw = await request.json();
    const parsed = createUserSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid user input", 400);
    }

    const { name, email, password, permissions = {} } = parsed.data;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return jsonError("A user with this email already exists.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const created = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "admin",
      permissions: new Map(Object.entries(permissions)),
      createdBy: requester.id,
    });

    await logActivity("Created Admin User", "Users", `Created user ${email}`, requester, getClientIp(request));

    return Response.json(
      {
        success: true,
        message: "Admin user created successfully",
        data: {
          _id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
          isActive: created.isActive,
          permissions,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return jsonError(err.message || "Failed to create user", 500);
  }
}
