import { connectDB } from "@/lib/db";
import Enquiry from "@/app/models/Enquiry";
import GlobalSetting from "@/app/models/GlobalSetting";
import { requirePermission } from "@/lib/auth";
import { enquiryCreateSchema } from "@/lib/validate";
import { checkRateLimit, getClientIp, verifyTurnstileToken } from "@/lib/rate-limit";
import { sendEnquiryNotification } from "@/lib/email";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

// Protected GET: Requires 'enquiries' read permission (fixes unauthenticated PII exposure)
export async function GET(request) {
  const { error } = await requirePermission(request, "enquiries", "read");
  if (error) return error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const filter = status && ["new", "replied", "closed"].includes(status) ? { status } : {};
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
    return Response.json(enquiries);
  } catch (err) {
    return jsonError(err.message || "Failed to load enquiries", 500);
  }
}

// Public POST: Rate-limited + Turnstile-checked + Zod-validated enquiry submission
export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`enquiry:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return jsonError(`Too many requests. Please wait ${rl.retryAfterSeconds}s and try again.`, 429);
    }

    const body = await request.json();
    const parsed = enquiryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || "Invalid enquiry form fields.", 400);
    }

    const data = parsed.data;
    const captchaOk = await verifyTurnstileToken(data.turnstileToken, ip);
    if (!captchaOk) {
      return jsonError("Bot verification failed. Please complete the security check.", 400);
    }

    await connectDB();
    const { turnstileToken, websiteUrl, ...cleanData } = data;
    const created = await Enquiry.create(cleanData);

    const settings = await GlobalSetting.findOne().select("primaryEmail").lean();
    try {
      await sendEnquiryNotification(created.toObject(), settings?.primaryEmail || null);
    } catch (emailErr) {
      console.error("[enquiries] Email dispatch failed:", emailErr.message);
    }

    return Response.json(
      {
        success: true,
        message: "Thank you! Your enquiry has been received. Our team will contact you shortly.",
        id: created._id.toString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[enquiries/POST]", err);
    return jsonError("Failed to submit enquiry", 500);
  }
}
