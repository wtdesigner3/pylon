// Sliding-window rate limiter + Cloudflare Turnstile verification

const buckets = new Map();
const MAX_BUCKETS = 5000;

export function getClientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

/**
 * Check and record a rate-limit hit. Returns { allowed, remaining, retryAfterSeconds }.
 */
export function checkRateLimit(key, maxRequests = 10, windowMs = 60_000) {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, timestamps] of buckets.entries()) {
      const filtered = timestamps.filter((t) => t > windowStart);
      if (filtered.length === 0) buckets.delete(k);
      else buckets.set(k, filtered);
    }
  }

  const timestamps = (buckets.get(key) || []).filter((t) => t > windowStart);
  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - timestamps.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Verify Cloudflare Turnstile CAPTCHA token when TURNSTILE_SECRET_KEY is configured.
 * In local development without TURNSTILE_SECRET_KEY, returns true so offline forms still function.
 */
export async function verifyTurnstileToken(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(remoteIp && remoteIp !== "unknown" ? { remoteip: remoteIp } : {}),
    });

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}
