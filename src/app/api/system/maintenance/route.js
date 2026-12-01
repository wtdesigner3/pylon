import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import GlobalSetting from "@/app/models/GlobalSetting";
import { revalidatePublicSite, recordMutation, jsonError } from "@/lib/api-helpers";
import { getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  await connectDB();
  const settings = await GlobalSetting.findOne()
    .select("isMaintenanceMode maintenanceMessage emergencyShutdown")
    .lean();
  return Response.json({
    success: true,
    data: settings || {
      isMaintenanceMode: false,
      maintenanceMessage: "",
      emergencyShutdown: false,
    },
  });
}

export async function PUT(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    let settings = await GlobalSetting.findOne();
    if (!settings) settings = new GlobalSetting();

    if ("isMaintenanceMode" in body) settings.isMaintenanceMode = Boolean(body.isMaintenanceMode);
    if ("emergencyShutdown" in body) settings.emergencyShutdown = Boolean(body.emergencyShutdown);
    if ("maintenanceMessage" in body) {
      settings.maintenanceMessage = String(body.maintenanceMessage || "").trim();
    }

    await settings.save();
    revalidatePublicSite();
    await recordMutation("Updated Maintenance Mode", "System", `Maintenance=${settings.isMaintenanceMode}`, user, getClientIp(request));
    return Response.json({ success: true, data: settings });
  } catch (err) {
    return jsonError(err.message || "Failed to update maintenance mode", 500);
  }
}
