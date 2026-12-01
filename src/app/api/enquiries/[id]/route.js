import { connectDB } from "@/lib/db";
import Enquiry from "@/app/models/Enquiry";
import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { enquiryUpdateSchema } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  return withPermission(request, "enquiries", "update", async ({ user, ip }) => {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = enquiryUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid enquiry update", 400);
    }

    await connectDB();
    const updated = await Enquiry.findByIdAndUpdate(id, parsed.data, { new: true });
    if (!updated) return jsonError("Enquiry not found", 404);

    await recordMutation("Updated Enquiry", "Enquiries", `Updated enquiry ${id}`, user, ip);
    return Response.json({ success: true, data: updated });
  });
}

export async function DELETE(request, context) {
  return withPermission(request, "enquiries", "delete", async ({ user, ip }) => {
    const { id } = await context.params;
    await connectDB();
    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) return jsonError("Enquiry not found", 404);

    await recordMutation("Deleted Enquiry", "Enquiries", `Deleted enquiry ${id}`, user, ip);
    return Response.json({ success: true, message: "Enquiry deleted" });
  });
}
