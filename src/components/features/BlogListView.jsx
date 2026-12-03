import Link from "next/link";
import Image from "next/image";

/**
 * Editorial blog listing matching minimalist unboxed gallery card design.
 */
export default function BlogListView({ blogs = [], page = 1, totalPages = 1 }) {
  return (
    <section className="bg-[#F7F6F2] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-9 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => {
              const dateStr = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "";

              const metaParts = [
                post.category,
                ...(Array.isArray(post.tags) ? post.tags.slice(0, 2) : []),
                !post.category && !post.tags?.length ? dateStr : "",
              ].filter(Boolean);

              const eyebrowLine =
                metaParts.length > 0
                  ? metaParts.join(", ")
                  : dateStr || "PYLON JOURNAL";

              return (
                <article key={post._id} className="group flex flex-col">
                  <Link
                    href={`/blog-detail/${post.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EAEBE6]"
                  >
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={post.alt || post.title}
                        fill
                        unoptimized
                        loading="eager"
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-[#6B7280]">
                        Pylon Journal
                      </div>
                    )}
                  </Link>

                  {/* Category / Tag Metadata Line with Hairline Divider */}
                  <div className="mt-4 border-b border-[#DCDFD9] pb-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-medium uppercase tracking-[0.15em] text-[#6B7280]">
                      {eyebrowLine}
                    </span>
                    {dateStr && metaParts.length > 0 && (
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8A8F98]">
                        {dateStr}
                      </span>
                    )}
                  </div>

                  {/* Uppercase Editorial Headline */}
                  <h2 className="mt-3 font-display text-base sm:text-[17px] font-semibold uppercase tracking-[0.02em] leading-[1.38] text-[#121417] transition-colors group-hover:text-[#DB2A27]">
                    <Link href={`/blog-detail/${post.slug}`}>{post.title}</Link>
                  </h2>

                  {post.excerpt && (
                    <p className="mt-2.5 text-[13px] leading-[1.65] text-[#4B5563] line-clamp-3">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="mt-3.5">
                    <Link
                      href={`/blog-detail/${post.slug}`}
                      className="inline-block text-[13px] font-medium text-[#121417] underline decoration-[#121417]/55 underline-offset-4 transition hover:text-[#DB2A27] hover:decoration-[#DB2A27]"
                    >
                      Read More
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border-t border-[#DCDFD9] py-16 text-center">
            <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-[#121417]">
              Bath Architecture &amp; Specification Guides Coming Soon
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Explore our active faucet and floor drainer catalogue while our editorial guides load.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-widest text-[#121417] underline underline-offset-4 hover:text-[#DB2A27]"
            >
              Browse Catalogue
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Blog pagination"
            className="flex justify-center gap-2 border-t border-[#DCDFD9] pt-8"
          >
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={p === 1 ? "/blogs" : `/blogs/page/${p}`}
                className={`inline-flex h-9 w-9 items-center justify-center text-xs font-semibold transition ${
                  p === page
                    ? "bg-[#121417] text-white"
                    : "border border-[#D5D8D2] bg-transparent text-[#121417] hover:border-[#121417]"
                }`}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
