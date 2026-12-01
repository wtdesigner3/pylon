import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/app/models/User";
import SecuritySettings from "@/app/models/SecuritySettings";
import { signAdminToken } from "@/lib/auth";
import { logActivity } from "@/lib/logger";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validate";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const ip = getClientIp(request);

    // IP-based login rate limit (10 attempts per 5 minutes per IP)
    const rl = checkRateLimit(`login:${ip}`, 10, 5 * 60_000);
    if (!rl.allowed) {
      return jsonError(
        `Too many login attempts. Try again in ${rl.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid email or password", 400);
    }

    const { email, password } = parsed.data;
    await connectDB();

    const secSettings = await SecuritySettings.findOne().lean();
    if (secSettings?.blockedIps?.includes(ip)) {
      return jsonError("Access denied from this IP address.", 403);
    }

    const maxAttempts = secSettings?.maxLoginAttempts || 5;
    const lockoutMinutes = secSettings?.lockoutDurationMinutes || 15;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return jsonError("Invalid email or password.", 401);
    }

    if (!user.isActive) {
      return jsonError("Account is disabled. Contact a Super Admin.", 403);
    }

    if (user.isLocked && user.lockUntil && user.lockUntil > new Date()) {
      const remainingMins = Math.ceil((user.lockUntil - new Date()) / 60000);
      return jsonError(`Account temporarily locked. Try again in ${remainingMins} minute(s).`, 403);
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      user.failedLoginAttempts += 1;
      let msg = "Invalid email or password.";
      if (user.failedLoginAttempts >= maxAttempts) {
        user.isLocked = true;
        user.lockUntil = new Date(Date.now() + lockoutMinutes * 60_000);
        msg = `Account locked for ${lockoutMinutes} minutes due to too many failed attempts.`;
        await logActivity("Account Locked", "Security", `Locked after ${maxAttempts} failed attempts`, user, ip);
      } else {
        await logActivity(
          "Failed Login",
          "Security",
          `Attempt ${user.failedLoginAttempts}/${maxAttempts}`,
          user,
          ip
        );
      }
      await user.save();
      return jsonError(msg, 401);
    }

    user.failedLoginAttempts = 0;
    user.isLocked = false;
    user.lockUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    const permissionsObj = user.getPermissionsObject();
    const token = signAdminToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      permissions: permissionsObj,
    });

    await logActivity("Successful Login", "Security", "Logged into Pylon CMS dashboard", user, ip);

    const response = Response.json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        permissions: permissionsObj,
      },
    });

    const isProd = process.env.NODE_ENV === "production";
    response.headers.set(
      "Set-Cookie",
      `admin_token=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=86400; SameSite=Lax${isProd ? "; Secure" : ""}`
    );

    return response;
  } catch (err) {
    console.error("[auth/login]", err);
    return jsonError("Authentication error", 500);
  }
}
