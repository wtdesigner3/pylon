import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import ActivityLog from "@/app/models/ActivityLog";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    await connectDB();
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(150).lean();
    return Response.json({ success: true, data: logs });
  } catch (err) {
    return jsonError(err.message || "Failed to fetch logs", 500);
  }
}
