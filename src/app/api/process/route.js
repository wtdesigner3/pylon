import { connectDB } from "@/lib/db";
import ProcessStep from "@/app/models/ProcessStep";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { normalizeSlug, sanitizeRichHtml } from "@/lib/sanitize";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const list = await ProcessStep.find().sort({ sort: 1, stepNumber: 1 }).lean();
    return Response.json(list);
  } catch (err) {
    return jsonError(err.message || "Failed to load process steps", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    const title = String(fd.get("title") || "").trim();
    const slug = normalizeSlug(fd.get("slug") || title);
    if (!title || !slug) return jsonError("Title and slug are required.", 400);

    let image = String(fd.get("existingImage") || "").trim();
    if (isUploadFile(fd.get("image"))) {
      image = await uploadFile(fd.get("image"), "process", "proc");
    }

    const created = await ProcessStep.create({
      stepNumber: String(fd.get("stepNumber") || "01").trim(),
      title,
      slug,
      shortDescription: String(fd.get("shortDescription") || "").trim(),
      description: sanitizeRichHtml(String(fd.get("description") || "")),
      image,
      sort: Number(fd.get("sort") || 0),
      isActive: fd.get("isActive") !== "false",
    });

    await recordMutation("Created Process Step", "Home", `Created process step ${title}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
