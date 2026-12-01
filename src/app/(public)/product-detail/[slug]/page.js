import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getProductBySlug,
  getPublicSettings,
  getRedirectForPath,
} from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata, getSiteBaseUrl } from "@/lib/seo";
import ProductDetailView from "@/components/features/ProductDetailView";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data?.product) {
    return buildSeoMetadata({
      title: "Product Specification | Pylon Bath Fittings",
      description: "Technical specifications and wholesale enquiry for Pylon bath fittings.",
      canonicalPath: `/product-detail/${slug}`,
    });
  }

  const p = data.product;
  return buildSeoMetadata({
    title:
      p.metatag ||
      `${p.name}${p.sku ? ` (${p.sku})` : ""} | ${p.subcategory?.name || "Pylon Bath Fittings"}`,
    description:
      p.metaDescription ||
      `${p.name}${p.material ? ` in ${p.material}` : ""}${
        p.finish ? ` with ${p.finish}` : ""
      } — precision-crafted by Pylon Industries, New Delhi.`,
    keywords: p.metakeywords || [],
    canonicalPath: `/product-detail/${p.slug}`,
    canonicalOverride: p.canonicalUrl || "",
    ogTitle: p.ogTitle || "",
    ogDescription: p.ogDescription || "",
    ogImage: p.image || "/uploads/catalogue-2026/hero-faucet.jpeg",
    robots: p.robots || "index, follow",
  });
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([
    getProductBySlug(slug),
    getPublicSettings(),
  ]);

  if (!data?.product) {
    const dbRedirect = await getRedirectForPath(`/product-detail/${slug}`);
    if (dbRedirect?.to) {
      if (dbRedirect.type === 302) redirect(dbRedirect.to);
      permanentRedirect(dbRedirect.to);
    }
    notFound();
  }

  const { product, related } = data;
  const baseUrl = getSiteBaseUrl();

  const crumbs = [
    { name: "Home", path: "/" },
    ...(product.category?.slug
      ? [{ name: product.category.name, path: `/category/${product.category.slug}` }]
      : []),
    ...(product.subcategory?.slug
      ? [{ name: product.subcategory.name, path: `/products/${product.subcategory.slug}` }]
      : []),
    { name: product.name, path: `/product-detail/${product.slug}` },
  ];

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku || product.slug,
    image: product.image ? [`${baseUrl}${product.image}`] : undefined,
    description:
      product.metaDescription ||
      `${product.name} manufactured by Pylon Industries in New Delhi.`,
    brand: {
      "@type": "Brand",
      name: "Pylon Bath Fittings",
    },
    category: product.category?.name || "Bath Fittings",
    ...(settings?.showMrpGlobally && product.showMrp && product.mrp > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: Number(product.mrp),
            availability: "https://schema.org/InStock",
            url: `${baseUrl}/product-detail/${product.slug}`,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([buildBreadcrumbJsonLd(crumbs), productLd]),
        }}
      />

      <div className="bg-white">
        <ProductDetailView
          product={product}
          related={related}
          settings={settings}
        />
      </div>
    </>
  );
}
