export const dynamic = "force-dynamic";

export async function POST() {
  const isProd = process.env.NODE_ENV === "production";
  const response = Response.json({ success: true, message: "Logged out" });
  response.headers.set(
    "Set-Cookie",
    `admin_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${isProd ? "; Secure" : ""}`
  );
  return response;
}
