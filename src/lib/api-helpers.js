import { revalidatePath } from "next/cache";
import { connectDB } from "./db";
import { requirePermission } from "./auth";
import { logActivity } from "./logger";
import { getClientIp } from "./rate-limit";

export function jsonOk(data, status = 200) {
  return Response.json(data, { status });
}

export function jsonError(message, status = 400, extra = {}) {
  return Response.json({ success: false, message, error: message, ...extra }, { status });
}

export function revalidatePublicSite() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  } catch {
    // Safe no-op outside request context
  }
}

export async function parseRequestBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    return { isFormData: true, body: await request.formData() };
  }
  return { isFormData: false, body: await request.json() };
}

/**
 * Shared protected write wrapper enforcing RBAC permission, DB connection, logging, and cache revalidation.
 */
export async function withPermission(request, moduleName, action, handler) {
  const { user, error } = await requirePermission(request, moduleName, action);
  if (error) return error;

  try {
    await connectDB();
    const result = await handler({ user, ip: getClientIp(request) });
    if (["create", "update", "delete"].includes(action)) {
      revalidatePublicSite();
    }
    return result;
  } catch (err) {
    if (err?.code === 11000) {
      return jsonError("A record with this unique value (such as slug or SKU) already exists.", 409);
    }
    if (err?.name === "ZodError") {
      return jsonError(err.errors?.[0]?.message || "Invalid input.", 400);
    }
    if (err?.name === "CastError") {
      return jsonError("Invalid identifier format.", 400);
    }
    console.error(`[API:${moduleName}:${action}]`, err);
    return jsonError(err.message || "Internal server error", 500);
  }
}

export async function recordMutation(action, module, details, user, ip) {
  await logActivity(action, module, details, user, ip);
}
