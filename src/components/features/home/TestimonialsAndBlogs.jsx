"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";

import "swiper/css";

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

export default function TestimonialsAndBlogs({ testimonials = [], extra = {} }) {
  const reviews = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;
  const swiperRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const safeIdx = reviews.length > 0 ? activeIdx % reviews.length : 0;
  const hasMultiple = reviews.length > 1;
  const activeNum = String(safeIdx + 1).padStart(2, "0");
  const totalNum = String(reviews.length).padStart(2, "0");

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      swiperRef.current?.autoplay?.stop?.();
    }
  }, []);

  return (
    <section
      className="bg-white text-[#121417] py-[60px]"
      onMouseEnter={() => swiperRef.current?.autoplay?.pause?.()}
      onMouseLeave={() => swiperRef.current?.autoplay?.resume?.()}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Consistent Site-Wide Section Header Bar with Counter & Controls */}
        <RevealSection className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB2A27]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              {extra?.testimonialBadge || "Trusted Across India"}
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121417]">
              {extra?.testimonialTitle || "What Dealers & Builders Say"}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm sm:text-base font-normal leading-relaxed text-slate-600">
              {extra?.testimonialSubtitle ||
                "Verified feedback from showroom partners, hospitality contractors & architects nationwide."}
            </p>
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#121417]/20 bg-[#F6F7F8] text-[#121417] transition-colors hover:border-[#DB2A27] hover:bg-[#DB2A27] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <span className="min-w-[46px] text-center font-mono text-xs tracking-[0.12em] text-slate-500 tabular-nums">
                <span className="font-semibold text-[#121417] border-b border-[#DB2A27] pb-0.5">
                  {activeNum}
                </span>
                <span className="mx-1 text-slate-400">/</span>
                <span>{totalNum}</span>
              </span>

              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DB2A27] text-white shadow-sm transition-colors hover:bg-[#b8201d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </RevealSection>

        {/* Reference-Style Split Testimonial Card */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#F6F7F8] border border-[#E2E4E8] p-5 sm:p-8 lg:p-10 shadow-[0_20px_50px_-26px_rgba(18,20,23,0.1)]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            {/* Left Sliding Testimonial Quote Column */}
            <div className="lg:col-span-7 min-w-0 flex flex-col justify-between">
              <div className="mb-4 text-[#121417]" aria-hidden="true">
                <Quote className="h-6 w-6 fill-[#121417] text-[#121417] rotate-180" />
              </div>

              <Swiper
                modules={[Autoplay, Keyboard, A11y]}
                onSwiper={(instance) => {
                  swiperRef.current = instance;
                }}
                onSlideChange={(instance) => {
                  setActiveIdx(instance.realIndex);
                }}
                slidesPerView={1}
                spaceBetween={24}
                speed={650}
                loop={hasMultiple}
                autoplay={
                  hasMultiple
                    ? {
                        delay: 4200,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                      }
                    : false
                }
                grabCursor={hasMultiple}
                simulateTouch={hasMultiple}
                keyboard={{ enabled: true }}
                className="!overflow-hidden w-full select-none"
              >
                {reviews.map((item, idx) => {
                  const metaLine = [item.role || item.designation, item.location]
                    .filter(Boolean)
                    .join(" · ");
                  const ratingVal = Number(item.rating || 5);

                  return (
                    <SwiperSlide key={item._id || item.name || idx} className="!h-auto">
                      <blockquote className="flex min-h-[168px] sm:min-h-[180px] flex-col justify-between">
                        <p className="text-sm sm:text-[15.5px] font-normal leading-[1.72] text-slate-700">
                          “{item.quote || item.message}”
                        </p>

                        <footer className="mt-6 pt-4 border-t border-[#E2E4E8] flex flex-wrap items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-display text-sm font-semibold tracking-tight text-[#121417]">
                              {item.name}
                            </p>
                            {metaLine && (
                              <p className="mt-0.5 text-xs text-slate-500">{metaLine}</p>
                            )}
                          </div>

                          <div className="flex flex-col items-start sm:items-end shrink-0">
                            <div
                              className="flex items-center gap-0.5 text-amber-400"
                              aria-label={`${ratingVal} out of 5 stars`}
                            >
                              {Array.from({ length: Math.min(5, Math.max(1, Math.round(ratingVal))) }).map(
                                (_, sIdx) => (
                                  <Star
                                    key={sIdx}
                                    className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                                  />
                                )
                              )}
                            </div>
                            <span className="mt-1 text-[11px] font-medium text-slate-500 tabular-nums">
                              {ratingVal.toFixed(1)} · Star Rating
                            </span>
                          </div>
                        </footer>
                      </blockquote>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>

            {/* Right Fixed Pylon Product & Brand Emblem Dual Showcase */}
            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end gap-3 sm:gap-4">
              {/* Primary Sculpted Product Card */}
              <div className="relative h-[188px] w-[152px] sm:h-[246px] sm:w-[214px] shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1F2127] via-[#131518] to-[#0B0C0E] p-3.5 sm:p-4 shadow-[0_22px_40px_-14px_rgba(12,14,18,0.48),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_30%,rgba(255,255,255,0.12),transparent_65%)]"
                />
                <div className="relative h-full w-full">
                  <Image
                    src="/uploads/milestones/milestone-faucet.png"
                    alt="Pylon solid brass architectural chrome faucet"
                    fill
                    unoptimized
                    decoding="sync"
                    sizes="214px"
                    className="object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                  />
                </div>
              </div>

              {/* Secondary Bottom-Aligned Fixed Pylon Logo Tile */}
              <div className="relative flex h-[98px] w-[98px] sm:h-[128px] sm:w-[128px] shrink-0 items-center justify-center rounded-2xl border border-[#E2E4E8] bg-white p-3.5 sm:p-4 shadow-[0_10px_24px_-12px_rgba(18,20,23,0.14)]">
                <div className="relative h-12 w-full">
                  <Image
                    src="/uploads/logo-dark.png"
                    alt="Pylon Bath Fittings official logo"
                    fill
                    unoptimized
                    decoding="sync"
                    sizes="110px"
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
