import { connectDB } from "@/lib/db";
import HomeSeo from "@/app/models/HomeSeo";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { parseKeywordsInput, parseJsonSafe } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    let doc = await HomeSeo.findOne({ pageSlug: "home" }).lean();
    if (!doc) doc = await HomeSeo.create({ pageSlug: "home" });
    return Response.json({ success: true, data: doc });
  } catch (err) {
    return jsonError(err.message || "Failed to load home SEO", 500);
  }
}

export async function PUT(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const body = await request.json();
    let doc = await HomeSeo.findOne({ pageSlug: "home" });
    if (!doc) doc = new HomeSeo({ pageSlug: "home" });

    for (const k of ["title", "metaDescription", "canonicalUrl", "ogTitle", "ogDescription", "ogImage", "robots", "h1"]) {
      if (k in body) doc[k] = String(body[k] || "").trim();
    }
    if ("twitterCard" in body && ["summary", "summary_large_image"].includes(body.twitterCard)) {
      doc.twitterCard = body.twitterCard;
    }
    if ("metaKeywords" in body) doc.metaKeywords = parseKeywordsInput(body.metaKeywords);
    if ("schema" in body) doc.schema = parseJsonSafe(body.schema, {});

    await doc.save();
    await recordMutation("Updated Homepage SEO", "Home", "Updated homepage meta tags & JSON-LD", user, ip);
    return Response.json({ success: true, data: doc });
  });
}
