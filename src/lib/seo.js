export function getSiteBaseUrl() {
  return (process.env.NEXT_PUBLIC_BASE_URL || "https://pylonbath.in").replace(/\/$/, "");
}

/**
 * Shared Next.js Metadata builder enforcing clean canonical URLs,
 * OpenGraph tags, robots directives, and sanitized strings.
 */
export function buildSeoMetadata({
  title,
  description,
  keywords = [],
  canonicalPath = "/",
  canonicalOverride = "",
  ogTitle = "",
  ogDescription = "",
  ogImage = "/uploads/catalogue-2026/hero-faucet.jpeg",
  robots = "index, follow",
  type = "website",
}) {
  const baseUrl = getSiteBaseUrl();
  const canonical = canonicalOverride || `${baseUrl}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;
  const isNoIndex = typeof robots === "string" && robots.toLowerCase().includes("noindex");

  return {
    title,
    description,
    keywords: Array.isArray(keywords) && keywords.length > 0 ? keywords : undefined,
    alternates: { canonical },
    openGraph: {
      type,
      title: ogTitle || title,
      description: ogDescription || description,
      url: canonical,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle || title,
      description: ogDescription || description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: isNoIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function buildBreadcrumbJsonLd(items = []) {
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path ? `${baseUrl}${item.path}` : baseUrl,
    })),
  };
}
