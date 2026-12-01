import { connectDB } from "@/lib/db";
import Testimonial from "@/app/models/Testimonial";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile, isUploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const list = await Testimonial.find().sort({ sort: 1, createdAt: -1 }).lean();
    return Response.json(list);
  } catch (err) {
    return jsonError(err.message || "Failed to fetch testimonials", 500);
  }
}

export async function POST(request) {
  return withPermission(request, "home", "update", async ({ user, ip }) => {
    const fd = await request.formData();
    const name = String(fd.get("name") || "").trim();
    const quote = String(fd.get("quote") || "").trim();
    if (!name || !quote) return jsonError("Name and quote are required.", 400);

    let avatar = String(fd.get("existingAvatar") || "").trim();
    if (isUploadFile(fd.get("avatar"))) {
      avatar = await uploadFile(fd.get("avatar"), "testimonials", "avatar");
    }

    const created = await Testimonial.create({
      name,
      location: String(fd.get("location") || "").trim(),
      role: String(fd.get("role") || "Verified Customer").trim(),
      quote,
      rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))),
      avatar,
      sort: Number(fd.get("sort") || 0),
      isActive: fd.get("isActive") !== "false",
    });

    await recordMutation("Created Testimonial", "Home", `Created testimonial by ${name}`, user, ip);
    return Response.json(created, { status: 201 });
  });
}
