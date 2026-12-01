import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import SecuritySettings from "@/app/models/SecuritySettings";
import { securitySettingsSchema } from "@/lib/validate";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    await connectDB();
    let settings = await SecuritySettings.findOne().lean();
    if (!settings) settings = await SecuritySettings.create({});
    return Response.json({ success: true, data: settings });
  } catch (err) {
    return jsonError(err.message || "Failed to load security settings", 500);
  }
}

export async function PUT(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    const raw = await request.json();
    const parsed = securitySettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid security configuration", 400);
    }

    await connectDB();
    let settings = await SecuritySettings.findOne();
    if (!settings) {
      settings = await SecuritySettings.create(parsed.data);
    } else {
      Object.assign(settings, parsed.data);
      await settings.save();
    }

    await logActivity("Updated Security Settings", "Security", "Updated lockout/rate-limit/IP block policy", user, getClientIp(request));
    return Response.json({ success: true, data: settings });
  } catch (err) {
    return jsonError(err.message || "Failed to save security settings", 500);
  }
}
