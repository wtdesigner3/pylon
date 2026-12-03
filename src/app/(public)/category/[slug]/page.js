import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getAllActiveProducts,
  getCatalogNavigation,
  getCategoryWithProducts,
  getPublicSettings,
  getRedirectForPath,
} from "@/lib/public-data";
import { stripHtmlToText } from "@/lib/sanitize";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import ProductCatalogBrowser from "@/components/features/ProductCatalogBrowser";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getCategoryWithProducts(slug);
  if (!data?.category) {
    return buildSeoMetadata({
      title: "Product Category | Pylon Bath Fittings",
      description: "Browse precision bath fittings and collections by category.",
      canonicalPath: `/category/${slug}`,
    });
  }

  const cat = data.category;
  const cleanSummary = stripHtmlToText(cat.description, 160);
  return buildSeoMetadata({
    title: cat.metatag || `${cat.name} | Pylon Bath Fittings`,
    description:
      cat.metaDescription ||
      cleanSummary ||
      `Explore Pylon Industries ${cat.name} range engineered for residential and commercial projects.`,
    keywords: cat.metakeywords || [],
    canonicalPath: `/category/${cat.slug}`,
    canonicalOverride: cat.canonicalUrl || "",
    ogTitle: cat.ogTitle || "",
    ogDescription: cat.ogDescription || "",
    ogImage: cat.image || "/uploads/catalogue-2026/hero-faucet.jpeg",
    robots: cat.robots || "index, follow",
  });
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const [data, allProducts, nav, settings] = await Promise.all([
    getCategoryWithProducts(slug),
    getAllActiveProducts(),
    getCatalogNavigation(),
    getPublicSettings(),
  ]);

  if (!data?.category) {
    const dbRedirect = await getRedirectForPath(`/category/${slug}`);
    if (dbRedirect?.to) {
      if (dbRedirect.type === 302) redirect(dbRedirect.to);
      permanentRedirect(dbRedirect.to);
    }
    notFound();
  }

  const { category, subcategories, products } = data;
  const fallbackSubtitle = `Explore ${products.length} precision-crafted fittings across ${subcategories.length} designer collections.`;
  const cleanSubtitle = stripHtmlToText(category.description, 165) || fallbackSubtitle;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path: `/category/${category.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <PageBanner
        title={category.name}
        subtitle={cleanSubtitle}
        eyebrow="Product Category"
        image={category.image || "/uploads/catalogue-2026/hero-faucet.jpeg"}
        breadcrumbs={[
          { label: "Products", href: "/products" },
          { label: category.name },
        ]}
      />

      <section className="bg-[#F6F7F8] py-[60px]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalogBrowser
            initialProducts={allProducts.length > 0 ? allProducts : products}
            categories={nav.categories}
            subcategories={nav.subcategories}
            activeCategorySlug={category.slug}
            showMrpGlobally={settings?.showMrpGlobally}
          />
        </div>
      </section>
    </>
  );
}
