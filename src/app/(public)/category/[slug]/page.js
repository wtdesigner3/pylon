import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getCatalogNavigation,
  getCategoryWithProducts,
  getPublicSettings,
  getRedirectForPath,
} from "@/lib/public-data";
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
  return buildSeoMetadata({
    title: cat.metatag || `${cat.name} | Pylon Bath Fittings`,
    description:
      cat.metaDescription ||
      cat.description ||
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
  const [data, nav, settings] = await Promise.all([
    getCategoryWithProducts(slug),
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
        subtitle={
          category.description ||
          `Explore ${products.length} precision-crafted fittings across ${subcategories.length} designer collections.`
        }
        eyebrow="Product Category"
        image={category.image || "/uploads/catalogue-2026/hero-faucet.jpeg"}
        breadcrumbs={[
          { label: "Products", href: "/products" },
          { label: category.name },
        ]}
      />

      <section className="bg-[#F6F7F8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {subcategories.map((sub) => (
                <Link
                  key={sub._id}
                  href={`/products/${sub.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E8] bg-white px-4 py-2 text-xs font-semibold text-[#121417] hover:border-[#DB2A27] hover:text-[#DB2A27] transition"
                >
                  <span>{sub.name}</span>
                  {sub.isNew2026 && (
                    <span className="rounded bg-[#DB2A27]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#DB2A27]">
                      2026
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}

          <ProductCatalogBrowser
            initialProducts={products}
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
