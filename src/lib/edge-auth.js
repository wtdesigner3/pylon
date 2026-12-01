import { jwtVerify } from "jose";

/**
 * Edge-compatible JWT verification for Next.js proxy.js.
 * Validates cryptographic signature and expiration using JWT_SECRET.
 */
export async function verifyEdgeToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const encodedKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    return null;
  }
}
