import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import ErrorLog from "@/app/models/ErrorLog";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  await connectDB();
  const list = await ErrorLog.find().sort({ createdAt: -1 }).limit(100).lean();
  return Response.json({ success: true, data: list });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`errlog:${ip}`, 20, 60_000);
    if (!rl.allowed) return Response.json({ success: false }, { status: 429 });

    const body = await request.json().catch(() => ({}));
    if (!body.path) return Response.json({ success: false }, { status: 400 });

    await connectDB();
    await ErrorLog.create({
      path: String(body.path).slice(0, 300),
      referrer: String(body.referrer || "").slice(0, 300),
      userAgent: (request.headers.get("user-agent") || "").slice(0, 300),
      statusCode: Number(body.statusCode || 404),
    });
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false }, { status: 200 });
  }
}

export async function PUT(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  const { id, resolved } = await request.json();
  if (!id) return jsonError("ID required", 400);
  await connectDB();
  const updated = await ErrorLog.findByIdAndUpdate(id, { resolved: Boolean(resolved) }, { new: true });
  return Response.json({ success: true, data: updated });
}

export async function DELETE(request) {
  const { error } = await requireSuperAdmin(request);
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  await connectDB();
  if (id === "all") {
    await ErrorLog.deleteMany({ resolved: true });
  } else if (id) {
    await ErrorLog.findByIdAndDelete(id);
  }
  return Response.json({ success: true });
}
