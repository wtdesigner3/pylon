import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireAuth(request);
  if (error) return error;

  let dbConnected = false;
  try {
    await connectDB();
    dbConnected = mongoose.connection.readyState === 1;
  } catch {
    dbConnected = false;
  }

  return Response.json({
    success: true,
    status: dbConnected ? "healthy" : "degraded",
    database: dbConnected ? "connected" : "disconnected",
    emailConfigured: Boolean(
      process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== "YOUR_NEW_RESEND_API_KEY"
    ),
    cloudStorageEnabled:
      process.env.USE_CLOUD_STORAGE === "true" && Boolean(process.env.CLOUDINARY_CLOUD_NAME),
    uptimeSeconds: Math.round(process.uptime()),
  });
}
