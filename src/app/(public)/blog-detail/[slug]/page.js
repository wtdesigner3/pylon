import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getBlogBySlug, getRedirectForPath } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata, getSiteBaseUrl } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getBlogBySlug(slug);
  if (!data?.blog) {
    return buildSeoMetadata({
      title: "Journal Article | Pylon Bath Fittings",
      description: "Read bath architecture and maintenance guides from Pylon Industries.",
      canonicalPath: `/blog-detail/${slug}`,
    });
  }

  const b = data.blog;
  return buildSeoMetadata({
    title: b.metatag || `${b.title} | Pylon Bath Fittings`,
    description: b.metaDescription || b.excerpt || b.title,
    keywords: b.metakeywords || [],
    canonicalPath: `/blog-detail/${b.slug}`,
    canonicalOverride: b.canonicalUrl || "",
    ogTitle: b.ogTitle || "",
    ogDescription: b.ogDescription || "",
    ogImage: b.coverImage || "/uploads/catalogue-2026/showroom-clean.jpg",
    robots: b.robots || "index, follow",
    type: "article",
  });
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const data = await getBlogBySlug(slug);

  if (!data?.blog) {
    const dbRedirect = await getRedirectForPath(`/blog-detail/${slug}`);
    if (dbRedirect?.to) {
      if (dbRedirect.type === 302) redirect(dbRedirect.to);
      permanentRedirect(dbRedirect.to);
    }
    notFound();
  }

  const { blog, recentBlogs } = data;
  const baseUrl = getSiteBaseUrl();
  const dateStr = blog.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.excerpt || blog.metaDescription || blog.title,
    image: blog.coverImage ? `${baseUrl}${blog.coverImage}` : undefined,
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt || blog.publishedAt,
    author: {
      "@type": "Organization",
      name: blog.author || "Pylon Bath Fittings",
    },
    publisher: {
      "@type": "Organization",
      name: "Pylon Bath Fittings",
    },
    mainEntityOfPage: `${baseUrl}/blog-detail/${blog.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Journal", path: "/blogs" },
              { name: blog.title, path: `/blog-detail/${blog.slug}` },
            ]),
            articleLd,
          ]),
        }}
      />

      <PageBanner
        title={blog.title}
        eyebrow="Design Journal"
        image={blog.coverImage || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[
          { label: "Journal", href: "/blogs" },
          { label: blog.title },
        ]}
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8 space-y-6">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 border-b border-[#E2E4E8] pb-4">
              {dateStr && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#DB2A27]" />
                  {dateStr}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-[#DB2A27]" />
                {blog.author || "Pylon Editorial Team"}
              </span>
            </div>

            {blog.coverImage && (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#E2E4E8] bg-[#F6F7F8]">
                <Image
                  src={blog.coverImage}
                  alt={blog.alt || blog.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>
            )}

            <div
              className="pylon-prose"
              dangerouslySetInnerHTML={{ __html: blog.content || `<p>${blog.excerpt || ""}</p>` }}
            />

            <div className="pt-6 border-t border-[#E2E4E8]">
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#DB2A27] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to All Journal Articles
              </Link>
            </div>
          </article>

          <aside className="lg:col-span-4 space-y-6">
            {recentBlogs.length > 0 && (
              <div className="rounded-3xl border border-[#E2E4E8] bg-[#F6F7F8] p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#121417]">
                  Recent Articles
                </h2>
                <ul className="divide-y divide-slate-200/70">
                  {recentBlogs.map((item) => (
                    <li key={item._id} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        href={`/blog-detail/${item.slug}`}
                        className="text-sm font-semibold text-[#121417] hover:text-[#DB2A27] line-clamp-2"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-3xl bg-[#121417] p-6 text-white space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                2026–27 Series
              </p>
              <h3 className="font-display text-lg font-bold">
                Explore Pylon Solid Brass & SS-304 Collections
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Browse specifications for faucets, concealed diverters, and anti-cockroach floor drainers.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-xl bg-[#DB2A27] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B91E1C]"
              >
                Browse All Fittings
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
