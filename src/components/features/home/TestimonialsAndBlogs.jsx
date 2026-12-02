"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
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

export default function TestimonialsAndBlogs({ testimonials = [] }) {
  const reviews = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIdx = reviews.length > 0 ? activeIdx % reviews.length : 0;
  const active = reviews[safeIdx] || FALLBACK_TESTIMONIALS[0];
  const hasMultiple = reviews.length > 1;

  useEffect(() => {
    if (!hasMultiple || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % reviews.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [hasMultiple, isPaused, reviews.length]);

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % reviews.length);
  };

  const metaLine = [active.role || active.designation, active.location]
    .filter(Boolean)
    .join(" · ");
  const countStr = `${String(safeIdx + 1).padStart(2, "0")} / ${String(
    reviews.length
  ).padStart(2, "0")}`;

  return (
    <section
      className="bg-[#F6F7F8] text-[#121417] py-[60px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB2A27]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              Trusted Across India
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#121417]">
              What Dealers &amp; Builders Say
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#121417] hover:text-[#DB2A27] transition-colors shrink-0"
          >
            <span>Partner With Pylon</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27]" />
          </Link>
        </RevealSection>

        <div className="border-t border-[#E2E4E8] pt-8 sm:pt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          {/* Left Architectural Editorial Pull-Quote */}
          <div className="lg:col-span-9">
            <div className="flex items-center gap-4 mb-5">
              <span className="font-mono text-xs tracking-[0.22em] text-slate-500 tabular-nums">
                {countStr}
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-[#121417]/20" />
              <div
                className="flex items-center gap-1 text-amber-500"
                aria-label={`${active.rating || 5} out of 5 stars`}
              >
                {Array.from({ length: active.rating || 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                  />
                ))}
              </div>
            </div>

            <blockquote
              key={active._id || active.name || safeIdx}
              className="max-w-4xl"
            >
              <p className="font-display text-xl sm:text-3xl lg:text-[2.05rem] font-normal tracking-tight leading-[1.38] text-[#121417]">
                “{active.quote || active.message}”
              </p>

              <footer className="mt-7 flex items-center gap-3.5">
                <span aria-hidden="true" className="h-5 w-0.5 bg-[#DB2A27]" />
                <div>
                  <p className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#121417]">
                    {active.name}
                  </p>
                  {metaLine && (
                    <p className="mt-0.5 text-xs text-slate-500">{metaLine}</p>
                  )}
                </div>
              </footer>
            </blockquote>
          </div>

          {/* Right Minimal Switcher Controls */}
          {hasMultiple && (
            <div className="lg:col-span-3 flex items-center justify-between lg:flex-col lg:items-end gap-6">
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Select testimonial"
              >
                {reviews.map((item, idx) => {
                  const isActive = idx === safeIdx;
                  return (
                    <button
                      key={item._id || item.name || idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View quote ${idx + 1} from ${item.name}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-1 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] ${
                        isActive
                          ? "w-8 bg-[#DB2A27]"
                          : "w-4 bg-[#121417]/15 hover:bg-[#121417]/35"
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#121417] shadow-sm transition-colors hover:bg-[#DB2A27] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#121417] shadow-sm transition-colors hover:bg-[#DB2A27] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
