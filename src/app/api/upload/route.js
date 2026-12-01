import { requireAuth } from "@/lib/auth";
import { uploadFile } from "@/lib/upload";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    const fd = await request.formData();
    const file = fd.get("upload") || fd.get("file");
    if (!file) {
      return Response.json({ error: { message: "No file provided" } }, { status: 400 });
    }

    const url = await uploadFile(file, "editor", "ck");
    return Response.json({ url });
  } catch (err) {
    return jsonError(err.message || "Upload failed", 400);
  }
}
