import { connectDB } from "@/lib/db";
import ContactPage from "@/app/models/ContactPage";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { extractSeoFields, parseJsonSafe } from "@/lib/validate";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    let doc = await ContactPage.findOne().lean();
    if (!doc) doc = await ContactPage.create({});
    return Response.json({ success: true, data: doc });
  } catch (err) {
    return jsonError(err.message || "Failed to load contact page settings", 500);
  }
}

export async function PUT(request) {
  return withPermission(request, "contact_cms", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    let doc = await ContactPage.findOne();
    if (!doc) doc = new ContactPage();

    for (const k of ["headerTitle", "contactSubTitle", "contactTitle", "contactDescription", "mapIframeUrl"]) {
      if (fd.has(k)) doc[k] = String(fd.get(k) || "").trim();
    }

    if (isUploadFile(fd.get("headerImage"))) {
      doc.headerImage = await uploadFile(fd.get("headerImage"), "contact", "hdr");
    } else if (fd.has("existingHeaderImage")) {
      doc.headerImage = String(fd.get("existingHeaderImage") || "").trim();
    }

    if (fd.has("locations")) {
      const locs = parseJsonSafe(fd.get("locations"), []);
      if (Array.isArray(locs)) doc.locations = locs;
    }

    if (fd.has("metatag") || fd.has("metaDescription")) {
      Object.assign(doc, extractSeoFields(fd));
    }

    await doc.save();
    await recordMutation("Updated Contact Page", "Contact CMS", "Updated contact page details", user, ip);
    return Response.json({ success: true, data: doc });
  });
}
