import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Quote, Star } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";

const FALLBACK_TESTIMONIALS = [
  {
    _id: "t1",
    name: "Rajesh Gupta",
    designation: "Authorized Sanitaryware Distributor, New Delhi",
    message:
      "We have stocked Pylon faucets and floor drainers for over seven years. Consistent chrome weight, smooth quarter-turn valves, and zero transit complaints.",
    rating: 5,
  },
  {
    _id: "t2",
    name: "Arjun Mehta",
    designation: "Hospitality & Interior Contractor, Jaipur",
    message:
      "Pylon's Kia and Aqua collections match contemporary hotel specifications cleanly while delivering dependable wholesale pricing and fast Delhi dispatch.",
    rating: 5,
  },
  {
    _id: "t3",
    name: "Vikram Sharma",
    designation: "Hardware & Bathware Showroom Partner, Lucknow",
    message:
      "The 2026–27 stainless steel gratings and concealed diverters are customer favorites — heavy build quality with clean packaging.",
    rating: 5,
  },
];

export default function TestimonialsAndBlogs({ testimonials = [], blogs = [] }) {
  const reviews = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Partner & Buyer Testimonials */}
        <div>
          <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                Trusted Across India
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#121417]">
                What Dealers & Builders Say
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DB2A27] hover:underline"
            >
              Partner With Pylon
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealSection>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((item) => (
              <blockquote
                key={item._id || item.name}
                className="flex flex-col rounded-3xl border border-[#E2E4E8] bg-[#F6F7F8] p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500" aria-label={`${item.rating || 5} out of 5 stars`}>
                    {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-[#DB2A27]/25" />
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  “{item.quote || item.message}”
                </p>

                <footer className="mt-6 border-t border-slate-200/80 pt-4">
                  <p className="font-display text-sm font-bold text-[#121417]">{item.name}</p>
                  {(item.role || item.designation || item.location) && (
                    <p className="text-xs text-slate-500">
                      {[item.role || item.designation, item.location].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Latest Design Journal / Blogs */}
        {blogs.length > 0 && (
          <div>
            <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                  Knowledge & Bath Design
                </span>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#121417]">
                  Latest from the Pylon Journal
                </h2>
              </div>
              <Link
                href="/blogs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DB2A27] hover:underline"
              >
                All Articles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </RevealSection>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E4E8] bg-white transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Link
                      href={`/blog-detail/${post.slug}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#F6F7F8]"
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
                      {dateStr && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar className="h-3.5 w-3.5" />
                          {dateStr}
                        </span>
                      )}
                      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#121417] group-hover:text-[#DB2A27] line-clamp-2">
                        <Link href={`/blog-detail/${post.slug}`}>{post.title}</Link>
                      </h3>
                      {post.excerpt && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
                          {post.excerpt}
                        </p>
                      )}
                      <Link
                        href={`/blog-detail/${post.slug}`}
                        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#DB2A27]"
                      >
                        Read Article
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
