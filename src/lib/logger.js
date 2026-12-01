import ActivityLog from "@/app/models/ActivityLog";

export async function logActivity(action, module, details = "", user = null, ipAddress = "Unknown") {
  try {
    await ActivityLog.create({
      action,
      module,
      details,
      userId: user?.id || user?._id || null,
      userName: user?.name || user?.email || "System",
      ipAddress,
    });
  } catch (err) {
    console.error("[ActivityLog] Failed to write log:", err.message);
  }
}
