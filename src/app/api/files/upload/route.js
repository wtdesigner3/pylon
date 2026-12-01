import { withPermission, recordMutation, jsonError } from "@/lib/api-helpers";
import { uploadFile } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function POST(request) {
  return withPermission(request, "file_manager", "create", async ({ user, ip }) => {
    const fd = await request.formData();
    const file = fd.get("file");
    if (!file) return jsonError("No file provided.", 400);

    const folder = String(fd.get("folder") || "manager");
    const url = await uploadFile(file, folder, "asset");
    await recordMutation("Uploaded File", "File Manager", `Uploaded ${url}`, user, ip);
    return Response.json({ success: true, message: "File uploaded successfully", url }, { status: 201 });
  });
}
