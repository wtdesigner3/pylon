import {
  getAllActiveProducts,
  getCatalogNavigation,
  getPageBanner,
  getPublicSettings,
} from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import ProductCatalogBrowser from "@/components/features/ProductCatalogBrowser";

export const revalidate = 120;

export async function generateMetadata() {
  return buildSeoMetadata({
    title: "All Bath Fittings & Collections | Pylon Bath Fittings",
    description:
      "Browse 250+ brass faucets, PTMT cocks, overhead showers, diverters, laboratory taps, and SS-304 floor drainers from Pylon Industries.",
    canonicalPath: "/products",
  });
}

export default async function AllProductsPage({ searchParams }) {
  const sp = await searchParams;
  const initialQuery = typeof sp?.q === "string" ? sp.q : "";

  const [products, nav, settings, banner] = await Promise.all([
    getAllActiveProducts(),
    getCatalogNavigation(),
    getPublicSettings(),
    getPageBanner("products"),
  ]);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "All Products", path: "/products" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <PageBanner
        title={banner?.title || "Complete Product Catalogue"}
        subtitle={
          banner?.subtitle ||
          "Explore all solid-brass faucet collections, PTMT series, overhead showers, laboratory fittings, and SS-304 floor drainers."
        }
        eyebrow="250+ Precision Models"
        image={banner?.image || "/uploads/catalogue-2026/hero-faucet.jpeg"}
        breadcrumbs={[{ label: "Products" }]}
      />

      <section className="bg-[#F6F7F8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductCatalogBrowser
            initialProducts={products}
            categories={nav.categories}
            subcategories={nav.subcategories}
            showMrpGlobally={settings?.showMrpGlobally}
            initialQuery={initialQuery}
          />
        </div>
      </section>
    </>
  );
}
