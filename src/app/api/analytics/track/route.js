import { connectDB } from "@/lib/db";
import PageVisit from "@/app/models/PageVisit";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`track:${ip}`, 30, 60_000);
    if (!rl.allowed) return Response.json({ success: false }, { status: 429 });

    const body = await request.json().catch(() => ({}));
    const path = String(body.path || "/").slice(0, 300);
    if (path.startsWith("/dashboard") || path.startsWith("/api")) {
      return Response.json({ success: true });
    }

    const ua = request.headers.get("user-agent") || "";
    const isMobile = /mobile|android|iphone/i.test(ua);
    const isTablet = /tablet|ipad/i.test(ua);
    const device = isTablet ? "tablet" : isMobile ? "mobile" : "desktop";

    let browser = "Other";
    if (/edg/i.test(ua)) browser = "Edge";
    else if (/chrome/i.test(ua)) browser = "Chrome";
    else if (/firefox/i.test(ua)) browser = "Firefox";
    else if (/safari/i.test(ua)) browser = "Safari";

    let os = "Other";
    if (/windows/i.test(ua)) os = "Windows";
    else if (/mac/i.test(ua)) os = "macOS";
    else if (/android/i.test(ua)) os = "Android";
    else if (/iphone|ipad/i.test(ua)) os = "iOS";
    else if (/linux/i.test(ua)) os = "Linux";

    await connectDB();
    await PageVisit.create({
      path,
      device,
      browser,
      os,
      sessionId: String(body.sessionId || "").slice(0, 80),
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false }, { status: 200 });
  }
}
