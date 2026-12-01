import { connectDB } from "@/lib/db";
import Achievement from "@/app/models/Achievement";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const list = await Achievement.find().sort({ sort: 1, createdAt: 1 }).lean();
    return Response.json(list);
  } catch (err) {
    return jsonError(err.message || "Failed to load achievements", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const number = Number(body.number);
    if (!title || !Number.isFinite(number)) {
      return jsonError("Title and valid numeric value are required.", 400);
    }

    const created = await Achievement.create({
      number,
      suffix: String(body.suffix ?? "+").trim(),
      title,
      icon: String(body.icon || "Award").trim(),
      sort: Number(body.sort || 0),
      isActive: body.isActive !== false,
    });

    await recordMutation("Created Achievement", "Home", `Created achievement ${title}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
