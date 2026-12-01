import { NextResponse } from "next/server";
import { verifyEdgeToken } from "./lib/edge-auth";

const PUBLIC_MUTATING_PATHS = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/enquiries",
  "/api/analytics/track",
  "/api/system/errors",
];

/**
 * Next.js 16 proxy (replaces middleware.js) enforcing cryptographic JWT verification.
 */
export async function proxy(request) {
  const rawToken = request.cookies.get("admin_token")?.value;
  const { pathname } = request.nextUrl;

  const isDashboard = pathname.startsWith("/dashboard");
  const isLogin = pathname === "/login";
  const isApi = pathname.startsWith("/api");

  const verifiedUser = rawToken ? await verifyEdgeToken(rawToken) : null;

  if (isDashboard && !verifiedUser) {
    const loginUrl = new URL("/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    if (rawToken) {
      response.cookies.delete("admin_token");
    }
    return response;
  }

  if (isLogin && verifiedUser) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isApi) {
    const isMutating = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
    const isPublicMutation = PUBLIC_MUTATING_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

    // Note: /api/enquiries/[id] PUT/DELETE must require auth even though POST /api/enquiries is public
    const isEnquiryItem = pathname.startsWith("/api/enquiries/") && pathname !== "/api/enquiries";
    const allowedWithoutAuth = isPublicMutation && !isEnquiryItem;

    if (isMutating && !allowedWithoutAuth && !verifiedUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Valid authentication token required." },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/:path*"],
};
