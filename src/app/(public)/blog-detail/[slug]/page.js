import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getBlogBySlug, getPageBanner, getRedirectForPath } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata, getSiteBaseUrl } from "@/lib/seo";
import { escapeHtml, sanitizeRichHtml, stripHtmlToText } from "@/lib/sanitize";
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
  const [data, journalBanner] = await Promise.all([
    getBlogBySlug(slug),
    getPageBanner("blogs"),
  ]);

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

  const fallbackHtml = blog.excerpt ? `<p>${escapeHtml(blog.excerpt)}</p>` : "";
  const safeContentHtml = sanitizeRichHtml(blog.content || fallbackHtml);
  const plainWords = stripHtmlToText(safeContentHtml).split(/\s+/).filter(Boolean).length;
  const readingMinutes = plainWords > 0 ? Math.max(1, Math.ceil(plainWords / 200)) : 0;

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
        title={journalBanner?.title || "Pylon Bath Design Journal"}
        subtitle={
          journalBanner?.subtitle ||
          "Editorial perspectives, architectural guides, and bathware technical insights."
        }
        eyebrow={blog.category || "Design Journal"}
        image={journalBanner?.image || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[
          { label: "Journal", href: "/blogs" },
          { label: blog.title },
        ]}
        headingAs="p"
      />

      <section className="bg-[#F7F6F2] py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left Column: Title -> Image -> Author/Date -> Rich HTML Content */}
            <article className="lg:col-span-8 min-w-0">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-[#14171C]">
                {blog.title}
              </h1>

              {blog.coverImage && (
                <div className="mt-6 relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E5E3DC] bg-[#EAEBE6]">
                  <Image
                    src={blog.coverImage}
                    alt={blog.alt || blog.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E1DA] pb-4 text-xs text-[#5C6470]">
                <div className="inline-flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14171C] text-[10px] font-bold uppercase text-white">
                    {(blog.author || "P").trim().charAt(0)}
                  </span>
                  <span className="font-semibold text-[#14171C]">
                    {blog.author || "Pylon Editorial Team"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {dateStr && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#8A919C]" />
                      <time dateTime={blog.publishedAt}>{dateStr}</time>
                    </span>
                  )}
                  {readingMinutes > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#8A919C]" />
                      {readingMinutes} min read
                    </span>
                  )}
                </div>
              </div>

              {safeContentHtml && (
                <div
                  className="pylon-prose pylon-prose-editorial mt-7"
                  dangerouslySetInnerHTML={{ __html: safeContentHtml }}
                />
              )}

              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E3E1DA] pt-6">
                {Array.isArray(blog.tags) && blog.tags.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#E3E1DA] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4B5563]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                <Link
                  href="/blogs"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#14171C] underline decoration-[#9CA3AF] underline-offset-4 transition-colors hover:text-[#DB2A27] hover:decoration-[#DB2A27]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Journal
                </Link>
              </div>
            </article>

            {/* Right Sticky Column: Related Blogs Only */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold tracking-tight text-[#14171C]">
                    Related Blogs
                  </h2>
                  <Link
                    href="/blogs"
                    className="text-xs font-medium text-[#5C6470] underline underline-offset-4 transition-colors hover:text-[#14171C]"
                  >
                    View All
                  </Link>
                </div>

                {recentBlogs.length > 0 ? (
                  <div className="space-y-3">
                    {recentBlogs.map((item) => (
                      <Link
                        key={item._id}
                        href={`/blog-detail/${item.slug}`}
                        className="group flex items-center gap-3.5 rounded-xl border border-[#EAE8E1] bg-white p-3 transition-all duration-200 hover:border-[#D4D0C5] hover:shadow-[0_8px_24px_rgba(18,20,23,0.06)]"
                      >
                        <div className="relative h-[68px] w-[84px] shrink-0 overflow-hidden rounded-lg bg-[#EAEBE6]">
                          <Image
                            src={item.coverImage || "/uploads/catalogue-2026/showroom-clean.jpg"}
                            alt={item.alt || item.title}
                            fill
                            unoptimized
                            sizes="96px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          {item.category && (
                            <span className="inline-block rounded-md bg-[#FFF4E5] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#9A5B13]">
                              {item.category}
                            </span>
                          )}
                          <h3 className="mt-1.5 font-display text-[13.5px] font-bold leading-snug text-[#14171C] line-clamp-2 transition-colors group-hover:text-[#DB2A27]">
                            {item.title}
                          </h3>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#EAE8E1] bg-white p-5 text-xs text-[#5C6470]">
                    More articles from our Bath Fittings Journal will appear here soon.
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
