import { getBlogsList, getPageBanner } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import BlogListView from "@/components/features/BlogListView";

export const revalidate = 120;

export async function generateMetadata() {
  return buildSeoMetadata({
    title: "Bath Design Journal & Articles | Pylon Bath Fittings",
    description:
      "Guides on bathroom faucet care, quarter-turn ceramic cartridges, chrome vs matte finishes, and bathware trends from Pylon Industries.",
    canonicalPath: "/blogs",
  });
}

export default async function BlogsPage() {
  const [{ blogs, totalPages }, banner] = await Promise.all([
    getBlogsList(1, 6),
    getPageBanner("blogs"),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Design Journal", path: "/blogs" },
            ])
          ),
        }}
      />

      <PageBanner
        title={banner?.title || "Pylon Bath Design Journal"}
        subtitle={
          banner?.subtitle ||
          "Architectural guidance on solid-brass faucets, diverter sizing, SS-304 floor drainage, and showroom merchandising."
        }
        eyebrow="Editorial & Technical Guides"
        image={banner?.image || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[{ label: "Journal" }]}
      />

      <BlogListView blogs={blogs} page={1} totalPages={totalPages} />
    </>
  );
}
