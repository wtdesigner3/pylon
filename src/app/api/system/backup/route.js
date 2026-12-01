import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import BackupLog from "@/app/models/BackupLog";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  await connectDB();
  const logs = await BackupLog.find()
    .sort({ createdAt: -1 })
    .limit(20)
    .populate("initiatedBy", "name email")
    .lean();
  return Response.json({ success: true, logs });
}

export async function POST(request) {
  const { user, error } = await requireSuperAdmin(request);
  if (error) return error;

  try {
    await connectDB();
    const db = mongoose.connection.db;
    const collections = await db.collections();
    const dumpData = {};
    let totalDocs = 0;

    for (const col of collections) {
      const name = col.collectionName;
      let docs = await col.find({}).toArray();
      // Never export password hashes in JSON backups
      if (name === "users") {
        docs = docs.map(({ password, ...safe }) => safe);
      }
      dumpData[name] = docs;
      totalDocs += docs.length;
    }

    const payload = JSON.stringify(dumpData);
    const sizeBytes = Buffer.byteLength(payload, "utf8");
    const fileName = `pylon_backup_${new Date().toISOString().replace(/[:.]/g, "-")}.json`;

    await BackupLog.create({
      type: "manual",
      status: "success",
      sizeBytes,
      fileName,
      initiatedBy: user.id,
    });

    await logActivity("Created Database Backup", "Backup", `Exported ${totalDocs} documents`, user, getClientIp(request));

    return Response.json({
      success: true,
      fileName,
      sizeBytes,
      totalDocs,
      data: dumpData,
    });
  } catch (err) {
    return jsonError(err.message || "Backup failed", 500);
  }
}
