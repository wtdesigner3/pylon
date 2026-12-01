import { notFound } from "next/navigation";
import { getBlogsList, getPageBanner } from "@/lib/public-data";
import { buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import BlogListView from "@/components/features/BlogListView";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { page } = await params;
  return buildSeoMetadata({
    title: `Design Journal — Page ${page} | Pylon Bath Fittings`,
    description: "Bathroom faucet and bathware design guides by Pylon Industries.",
    canonicalPath: `/blogs/page/${page}`,
  });
}

export default async function PaginatedBlogsPage({ params }) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1) {
    notFound();
  }

  const [{ blogs, totalPages }, banner] = await Promise.all([
    getBlogsList(pageNum, 6),
    getPageBanner("blogs"),
  ]);

  if (pageNum > totalPages && totalPages > 0) {
    notFound();
  }

  return (
    <>
      <PageBanner
        title={`Pylon Bath Design Journal — Page ${pageNum}`}
        subtitle="Architectural guidance on solid-brass faucets, diverters, and SS-304 drainage."
        eyebrow="Editorial & Technical Guides"
        image={banner?.image || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[
          { label: "Journal", href: "/blogs" },
          { label: `Page ${pageNum}` },
        ]}
      />

      <BlogListView blogs={blogs} page={pageNum} totalPages={totalPages} />
    </>
  );
}
