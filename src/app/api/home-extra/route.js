import { connectDB } from "@/lib/db";
import HomeExtra from "@/app/models/HomeExtra";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    let doc = await HomeExtra.findOne().lean();
    if (!doc) doc = await HomeExtra.create({});
    return Response.json({ success: true, data: doc });
  } catch (err) {
    return jsonError(err.message || "Failed to load home headings", 500);
  }
}

export async function PUT(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const body = await request.json();
    let doc = await HomeExtra.findOne();
    if (!doc) doc = new HomeExtra();

    const allowed = [
      "productBadge", "productTitle", "productSubtitle",
      "processBadge", "processTitle", "processSubtitle",
      "testimonialBadge", "testimonialTitle", "testimonialSubtitle",
      "ctaTitle", "ctaSubtitle", "ctaButtonText", "ctaButtonUrl",
    ];
    for (const key of allowed) {
      if (key in body) doc[key] = String(body[key] || "").trim();
    }

    await doc.save();
    await recordMutation("Updated Home Headings", "Home", "Updated section headings & CTA", user, ip);
    return Response.json({ success: true, data: doc });
  });
}
