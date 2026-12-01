import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/logger";
import { getClientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { user, error } = await requireAuth(request);
  if (error) return error;

  try {
    const { type = "all", target = "/" } = await request.json().catch(() => ({}));
    if (type === "path") {
      revalidatePath(String(target || "/"));
    } else {
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
    }

    await logActivity(
      "Purged Application Cache",
      "System",
      `Type=${type}, Target=${target}`,
      user,
      getClientIp(request)
    );
    return Response.json({ success: true, message: "Application cache revalidated." });
  } catch (err) {
    return jsonError(err.message || "Failed to purge cache", 500);
  }
}
