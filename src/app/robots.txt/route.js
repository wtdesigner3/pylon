import { getSiteBaseUrl } from "@/lib/seo";

export function GET() {
  const baseUrl = getSiteBaseUrl();
  const body = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /login
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
