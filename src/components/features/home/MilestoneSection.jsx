"use client";

import Image from "next/image";
import { AnimatedCounter } from "@/components/animations/MotionPrimitives";

const MILESTONE_SLOTS = [
  {
    image: "/uploads/milestones/milestone-faucet.png",
    isBlendedScene: false,
    imgWrapClass: "right-1 xl:right-3 bottom-0 top-4 w-[50%]",
    imgClass: "object-contain object-right-bottom",
    defaultCaption: "Verified client reviews",
  },
  {
    image: "/uploads/milestones/milestone-rain.jpg",
    isBlendedScene: true,
    imgWrapClass: "inset-y-0 right-0 w-[64%]",
    imgClass: "object-cover object-[55%_18%]",
    defaultCaption: "Homes & projects served",
  },
  {
    image: "/uploads/milestones/milestone-mixer.png",
    isBlendedScene: false,
    imgWrapClass: "-right-1 top-5 bottom-5 w-[54%]",
    imgClass: "object-contain object-right",
    defaultCaption: "Pan-India partner network",
  },
  {
    image: "/uploads/milestones/milestone-spout.png",
    isBlendedScene: false,
    imgWrapClass: "-right-3 top-3 bottom-3 w-[54%]",
    imgClass: "object-contain object-right",
    defaultCaption: "Precision engineered SKUs",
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
    return { caption: "Homes & projects served", keyword: "Customers" };
  }
  if (lower.includes("dealer") || lower.includes("partner")) {
    return { caption: "Pan-India partner network", keyword: "Dealers" };
  }
  if (lower.includes("product") || lower.includes("sku")) {
    return { caption: "Solid-brass & SS-304 range", keyword: "Products" };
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
  const colsClass =
    cards.length === 3
      ? "sm:grid-cols-3"
      : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section className="bg-white py-[60px] border-b border-[#E2E4E8]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-1 gap-3.5 sm:gap-4 ${colsClass}`}>
          {cards.map((item, idx) => {
            const slot = MILESTONE_SLOTS[idx % MILESTONE_SLOTS.length];
            const { caption, keyword } = formatMilestoneLabels(
              item.title,
              slot.defaultCaption
            );

            return (
              <div
                key={item._id || item.title || idx}
                className="group relative overflow-hidden bg-[#121315] h-[220px] xl:h-[240px]"
              >
                {/* Right-Aligned Hardware Visual */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${slot.imgWrapClass} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                >
                  <Image
                    src={slot.image}
                    alt=""
                    fill
                    unoptimized
                    loading="eager"
                    decoding="sync"
                    sizes="(max-width: 640px) 60vw, (max-width: 1024px) 40vw, 22vw"
                    className={slot.imgClass}
                  />
                  {slot.isBlendedScene && (
                    <div className="absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-[#121315] via-[#121315]/80 to-transparent" />
                  )}
                </div>

                {/* Left Text Legibility Blend Guard */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-[#121315] via-[#121315]/85 via-55% to-transparent"
                />

                {/* Top Metric + Bottom 2-Tier Editorial Title */}
                <div className="relative z-10 flex h-full max-w-[58%] flex-col justify-between p-6 xl:p-7">
                  <p className="font-display text-[2rem] xl:text-[2.4rem] font-normal tracking-tight leading-none text-white tabular-nums">
                    <AnimatedCounter target={item.number} suffix={item.suffix || "+"} />
                  </p>

                  <div>
                    <p className="text-[11px] xl:text-xs font-normal tracking-wide text-slate-300/90 leading-snug">
                      {caption}
                    </p>
                    <h3 className="mt-1 font-display text-lg xl:text-[1.35rem] font-semibold tracking-tight leading-tight text-white">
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
