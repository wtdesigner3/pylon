import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import PageVisit from "@/app/models/PageVisit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [totalVisits, topPages, devices, daily] = await Promise.all([
      PageVisit.countDocuments({ createdAt: { $gte: since } }),
      PageVisit.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: "$path", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      PageVisit.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: "$device", count: { $sum: 1 } } },
      ]),
      PageVisit.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            views: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return Response.json({
      success: true,
      totalVisits,
      topPages,
      devices,
      daily,
    });
  } catch (err) {
    return jsonError(err.message || "Failed to load analytics", 500);
  }
}
