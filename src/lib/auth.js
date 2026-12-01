import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return secret;
}

/**
 * Sign an admin JWT payload (HS256, 24h expiry).
 */
export function signAdminToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "1d",
  });
}

/**
 * Verify and decode JWT from httpOnly cookie or Authorization header.
 */
export async function verifyToken(request) {
  try {
    let token = null;

    if (request) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.slice(7).trim();
      }

      if (!token) {
        const cookieHeader = request.headers.get("cookie") || "";
        const match = cookieHeader.match(/(?:^|;\s*)admin_token=([^;]+)/);
        if (match) token = decodeURIComponent(match[1]);
      }
    }

    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get("admin_token")?.value || null;
    }

    if (!token || token === "null" || token === "undefined") return null;

    return jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
  } catch {
    return null;
  }
}

export async function requireAuth(request) {
  const user = await verifyToken(request);
  if (!user) {
    return {
      error: Response.json(
        { success: false, message: "Unauthorized: Authentication required." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireSuperAdmin(request) {
  const { user, error } = await requireAuth(request);
  if (error) return { error };
  if (user.role !== "super_admin") {
    return {
      error: Response.json(
        { success: false, message: "Forbidden: Super Admin access required." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requirePermission(request, module, action) {
  const { user, error } = await requireAuth(request);
  if (error) return { error };

  if (user.role === "super_admin") return { user };

  const permissions = user.permissions || {};
  const allowed = Array.isArray(permissions[module]) ? permissions[module] : [];

  if (!allowed.includes(action)) {
    return {
      error: Response.json(
        {
          success: false,
          message: `Forbidden: You do not have '${action}' permission on '${module}'.`,
        },
        { status: 403 }
      ),
    };
  }

  return { user };
}
