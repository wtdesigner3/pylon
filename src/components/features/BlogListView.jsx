import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, User } from "lucide-react";

export default function BlogListView({ blogs = [], page = 1, totalPages = 1 }) {
  return (
    <section className="bg-[#F6F7F8] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => {
              const dateStr = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "";
              return (
                <article
                  key={post._id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E4E8] bg-white transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/blog-detail/${post.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100"
                  >
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={post.alt || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        Pylon Journal
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {dateStr && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#DB2A27]" />
                          {dateStr}
                        </span>
                      )}
                      {post.author && (
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-[#DB2A27]" />
                          {post.author}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 font-display text-xl font-bold leading-snug text-[#121417] group-hover:text-[#DB2A27]">
                      <Link href={`/blog-detail/${post.slug}`}>{post.title}</Link>
                    </h2>

                    {post.excerpt && (
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}

                    <Link
                      href={`/blog-detail/${post.slug}`}
                      className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DB2A27]"
                    >
                      Read Full Article
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#E2E4E8] bg-white py-16 px-6 text-center">
            <h2 className="font-display text-xl font-bold text-[#121417]">
              Bath Architecture & Specification Guides Coming Soon
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Explore our active faucet and floor drainer catalogue while our editorial guides load.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Browse Catalogue
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Blog pagination" className="flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={p === 1 ? "/blogs" : `/blogs/page/${p}`}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold transition ${
                  p === page
                    ? "bg-[#DB2A27] text-white"
                    : "border border-[#E2E4E8] bg-white text-slate-700 hover:border-[#DB2A27]"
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
