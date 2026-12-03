import { connectDB } from "@/lib/db";
import HomeExtra from "@/app/models/HomeExtra";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

const HOME_EXTRA_DEFAULTS = {
  productBadge: "Collections",
  productTitle: "Signature Bath Fittings",
  productSubtitle: "",
  collectionsBadge: "Signature Collection",
  collectionsTitle: "Top Pick Products",
  collectionsSubtitle:
    "Represent the perfect blend of solid-brass craft & architectural precision",
  processBadge: "Manufacturing Excellence",
  processTitle: "How We Craft Precision",
  processSubtitle: "",
  testimonialBadge: "Client Stories",
  testimonialTitle: "What Our Partners & Customers Say",
  testimonialSubtitle: "",
  ctaTitle: "Partner With Pylon Industries",
  ctaSubtitle:
    "Looking for bulk orders, dealership opportunities, or project specifications? Get our 2026–27 catalogue and tailored pricing.",
  ctaButtonText: "Request Trade Quote",
  ctaButtonUrl: "/contact",
};

export async function GET() {
  try {
    await connectDB();
    let doc = await HomeExtra.findOne().lean();
    if (!doc) doc = (await HomeExtra.create({})).toObject();
    return Response.json({ success: true, data: { ...HOME_EXTRA_DEFAULTS, ...doc } });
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
      "collectionsBadge", "collectionsTitle", "collectionsSubtitle",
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
