import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getAllActiveProducts,
  getCatalogNavigation,
  getPublicSettings,
  getRedirectForPath,
  getSubcategoryWithProducts,
} from "@/lib/public-data";
import { stripHtmlToText } from "@/lib/sanitize";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import ProductCatalogBrowser from "@/components/features/ProductCatalogBrowser";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getSubcategoryWithProducts(slug);
  if (!data?.subcategory) {
    return buildSeoMetadata({
      title: "Bath Fitting Collection | Pylon Bath Fittings",
      description: "Explore Pylon bathroom faucet and accessory collections.",
      canonicalPath: `/products/${slug}`,
    });
  }

  const sub = data.subcategory;
  const cleanSummary = stripHtmlToText(sub.description, 160);
  return buildSeoMetadata({
    title: sub.metatag || `${sub.name} | ${sub.category?.name || "Pylon Bath Fittings"}`,
    description:
      sub.metaDescription ||
      cleanSummary ||
      `Explore precision bath fittings in the ${sub.name} series manufactured by Pylon Industries.`,
    keywords: sub.metakeywords || [],
    canonicalPath: `/products/${sub.slug}`,
    canonicalOverride: sub.canonicalUrl || "",
    ogTitle: sub.ogTitle || "",
    ogDescription: sub.ogDescription || "",
    ogImage: sub.image || "/uploads/catalogue-2026/hero-faucet.jpeg",
    robots: sub.robots || "index, follow",
  });
}

export default async function SubcategoryCollectionPage({ params }) {
  const { slug } = await params;
  const [data, allProducts, nav, settings] = await Promise.all([
    getSubcategoryWithProducts(slug),
    getAllActiveProducts(),
    getCatalogNavigation(),
    getPublicSettings(),
  ]);

  if (!data?.subcategory) {
    const dbRedirect = await getRedirectForPath(`/products/${slug}`);
    if (dbRedirect?.to) {
      if (dbRedirect.type === 302) redirect(dbRedirect.to);
      permanentRedirect(dbRedirect.to);
    }
    notFound();
  }

  const { subcategory, products } = data;
  const cleanSubtitle =
    stripHtmlToText(subcategory.description, 165) ||
    subcategory.tagline ||
    `Precision models from the ${subcategory.name} collection by Pylon Bath Fittings.`;

  const crumbs = [
    { name: "Home", path: "/" },
    ...(subcategory.category?.slug
      ? [{ name: subcategory.category.name, path: `/category/${subcategory.category.slug}` }]
      : [{ name: "Products", path: "/products" }]),
    { name: subcategory.name, path: `/products/${subcategory.slug}` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(crumbs)) }}
      />

      <PageBanner
        title={subcategory.name}
        subtitle={cleanSubtitle}
        eyebrow={subcategory.category?.name || "Designer Series"}
        image={subcategory.image || "/uploads/catalogue-2026/hero-faucet.jpeg"}
        breadcrumbs={crumbs.slice(1).map((c, idx, arr) =>
          idx === arr.length - 1 ? { label: c.name } : { label: c.name, href: c.path }
        )}
      />

      <section className="bg-[#F6F7F8] py-[60px]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalogBrowser
            initialProducts={allProducts.length > 0 ? allProducts : products}
            categories={nav.categories}
            subcategories={nav.subcategories}
            activeCategorySlug={subcategory.category?.slug || ""}
            activeSubcategorySlug={subcategory.slug}
            showMrpGlobally={settings?.showMrpGlobally}
          />
        </div>
      </section>
    </>
  );
}
