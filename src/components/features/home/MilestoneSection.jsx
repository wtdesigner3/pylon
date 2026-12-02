"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatedCounter, RevealSection } from "@/components/animations/MotionPrimitives";

const MILESTONE_SLOTS = [
  {
    image: "/uploads/milestones/milestone-faucet.png",
    isBlendedScene: false,
    imgWrapClass: "right-4 sm:right-8 bottom-0 top-3 w-[38%] sm:w-[34%]",
    imgClass: "object-contain object-bottom",
    defaultCaption: "Verified client reviews",
  },
  {
    image: "/uploads/milestones/milestone-rain.jpg",
    isBlendedScene: true,
    imgWrapClass: "inset-y-0 right-0 w-[62%] sm:w-[58%]",
    imgClass: "object-cover object-[50%_20%] opacity-90",
    defaultCaption: "Homes & architectural projects",
  },
  {
    image: "/uploads/milestones/milestone-mixer.png",
    isBlendedScene: false,
    imgWrapClass: "right-3 sm:right-6 top-6 bottom-6 w-[44%] sm:w-[42%]",
    imgClass: "object-contain object-right",
    defaultCaption: "Authorized pan-India network",
  },
  {
    image: "/uploads/milestones/milestone-spout.png",
    isBlendedScene: false,
    imgWrapClass: "right-0 sm:right-2 top-5 bottom-5 w-[44%] sm:w-[42%]",
    imgClass: "object-contain object-right",
    defaultCaption: "Precision engineered bathware",
  },
];

function formatMilestoneLabels(title, fallbackCaption) {
  const clean = String(title || "").trim();
  if (!clean) {
    return { caption: fallbackCaption, keyword: "Milestones" };
  }

  const lower = clean.toLowerCase();
  if (lower.includes("rating") || lower.includes("star")) {
    return { caption: "Verified customer reviews", keyword: "Ratings" };
  }
  if (lower.includes("customer") || lower.includes("client")) {
    return { caption: "Trusted across homes & projects", keyword: "Customers" };
  }
  if (lower.includes("dealer") || lower.includes("partner")) {
    return { caption: "Authorized pan-India network", keyword: "Dealers" };
  }
  if (lower.includes("product") || lower.includes("sku")) {
    return { caption: "Solid-brass & SS-304 fittings", keyword: "Products" };
  }

  const words = clean.split(/\s+/);
  if (words.length === 1) {
    return { caption: fallbackCaption, keyword: words[0] };
  }
  const keyword = words[words.length - 1];
  const caption = words.slice(0, -1).join(" ");
  return { caption, keyword };
}

export default function MilestoneSection({ achievements = [] }) {
  if (!achievements || achievements.length === 0) return null;

  const cards = achievements.slice(0, 4);
  const gridColsClass = cards.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2";

  return (
    <section className="relative overflow-hidden bg-[#0B0C0E] text-white py-[60px] border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-red-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              Milestones &amp; Scale
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Proven Engineering Across India
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300 hover:text-white transition-colors shrink-0"
          >
            <span>Become a Dealer</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27]" />
          </Link>
        </RevealSection>

        <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${gridColsClass}`}>
          {cards.map((item, idx) => {
            const slot = MILESTONE_SLOTS[idx % MILESTONE_SLOTS.length];
            const { caption, keyword } = formatMilestoneLabels(
              item.title,
              slot.defaultCaption
            );

            return (
              <div
                key={item._id || item.title || idx}
                className="group relative overflow-hidden rounded-xl bg-[#141518] h-[224px] sm:h-[248px] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-300 hover:bg-[#17191D] hover:shadow-[0_26px_58px_-12px_rgba(0,0,0,0.96),0_0_28px_-10px_rgba(255,255,255,0.07)]"
              >
                {/* Soft studio rim-glow behind right hardware piece */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_55%,rgba(255,255,255,0.075),transparent_58%)]"
                />

                {/* Right-Aligned Mirror-Chrome Hardware Visual */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${slot.imgWrapClass} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                >
                  <Image
                    src={slot.image}
                    alt=""
                    fill
                    unoptimized
                    loading="eager"
                    sizes="(max-width: 768px) 60vw, 30vw"
                    className={slot.imgClass}
                  />
                  {slot.isBlendedScene && (
                    <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#141518] via-[#141518]/75 to-transparent" />
                  )}
                </div>

                {/* Matte Left Text Readability Guard */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-[#141518] via-[#141518]/90 via-60% to-transparent"
                />

                {/* Editorial Stat Copy Left Stack */}
                <div className="relative z-10 flex h-full max-w-[58%] flex-col justify-between p-6 sm:p-8">
                  <p className="font-display text-4xl sm:text-[2.75rem] font-normal tracking-tight leading-none text-white tabular-nums">
                    <AnimatedCounter target={item.number} suffix={item.suffix || "+"} />
                  </p>

                  <div className="pt-8">
                    <p className="text-xs font-normal tracking-wide text-slate-300/90">
                      {caption}
                    </p>
                    <h3 className="mt-1 font-display text-xl sm:text-[1.5rem] font-semibold tracking-tight leading-tight text-white">
                      {keyword}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
