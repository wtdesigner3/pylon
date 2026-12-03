"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download } from "lucide-react";

function isPngUrl(src) {
  return typeof src === "string" && /\.png(?:$|\?)/i.test(src);
}

/**
 * Full-bleed 4-column Collection Mega Menu: category photography spans top-to-bottom
 * behind crisp typography, paired with a slim frosted-glass footer and hover product popup.
 */
export default function CollectionMegaMenu({
  groupedCategories = [],
  catalogueUrl,
  onClose,
}) {
  const activeGroups = groupedCategories.filter(
    (cat) => (cat.collections?.length || 0) > 0 || (cat.productCount || 0) > 0
  );

  const [hoveredSubId, setHoveredSubId] = useState(null);
  const [hoveredColId, setHoveredColId] = useState(null);

  return (
    <div className="fixed inset-x-0 top-16 z-50 mx-auto max-w-6xl px-4 pt-2">
      <div className="relative overflow-visible rounded-3xl border border-[#2C313B] bg-[#14171D] text-white ring-1 ring-inset ring-white/20 shadow-[0_28px_90px_-8px_rgba(11,12,14,0.72),0_8px_36px_0_rgba(11,12,14,0.42)] max-h-[calc(100vh-5rem)] overflow-y-auto lg:overflow-visible lg:max-h-none">
        {activeGroups.length > 0 ? (
          <>
            {/* Full-Height Clipped Architectural Image Backdrop (zero clipping of popups above) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid md:grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-3xl"
            >
              {activeGroups.map((cat) => {
                const bgSrc = cat.image || "/uploads/categories/cat-faucets.jpg";
                const colHovered = hoveredColId === cat._id;
                return (
                  <div key={`bg-${cat._id}`} className="relative h-full w-full overflow-hidden">
                    <Image
                      src={bgSrc}
                      alt=""
                      fill
                      unoptimized
                      loading="eager"
                      sizes="320px"
                      className={`object-cover object-center grayscale-[50%] blur-[0.5px] transition-all duration-700 ${
                        colHovered
                          ? "scale-105 opacity-75 grayscale-[30%]"
                          : "scale-100 opacity-65"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#13161C]/70 via-[#13161C]/62 to-[#13161C]/82" />
                  </div>
                );
              })}
            </div>

            {/* Foreground 4 Seamless Category Columns */}
            <div className="relative z-10 grid md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 lg:divide-x divide-white/15 overflow-visible">
              {activeGroups.map((cat, colIdx) => {
                const isLastCol = colIdx === activeGroups.length - 1;
                return (
                  <div
                    key={cat._id}
                    onMouseEnter={() => setHoveredColId(cat._id)}
                    onMouseLeave={() =>
                      setHoveredColId((curr) => (curr === cat._id ? null : curr))
                    }
                    className="flex flex-col justify-between overflow-visible p-5 pt-6"
                  >
                    <div className="overflow-visible [text-shadow:0_1px_4px_rgba(0,0,0,0.75)]">
                      <div className="mb-3 flex items-center justify-between border-b border-white/20 pb-2.5">
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={onClose}
                          className="font-display text-[15px] font-bold text-white hover:text-slate-200 transition"
                        >
                          {cat.name}
                        </Link>
                        <span className="rounded-md border border-white/15 bg-black/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-white/95 backdrop-blur-xs">
                          {cat.collections.length}
                        </span>
                      </div>

                      <ul className="space-y-0.5 overflow-visible">
                        {cat.collections.map((sub) => {
                          const isHovered = hoveredSubId === sub._id;
                          const leadProduct = sub.previewProducts?.[0];
                          const previewSrc =
                            leadProduct?.image || sub.previewImage || "";
                          const previewPng = isPngUrl(previewSrc);

                          return (
                            <li
                              key={sub._id}
                              className="relative overflow-visible"
                              onMouseEnter={() => setHoveredSubId(sub._id)}
                              onMouseLeave={() =>
                                setHoveredSubId((curr) => (curr === sub._id ? null : curr))
                              }
                            >
                              <Link
                                href={`/products/${sub.slug}`}
                                onClick={onClose}
                                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[13px] transition ${
                                  isHovered
                                    ? "bg-black/55 font-semibold text-white backdrop-blur-sm ring-1 ring-white/25"
                                    : "font-medium text-white hover:bg-black/40"
                                }`}
                              >
                                <span className="truncate">{sub.name}</span>

                                {sub.isNew2026 ? (
                                  <span className="shrink-0 rounded-md border border-white/30 bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                                    2026
                                  </span>
                                ) : sub.productCount > 0 ? (
                                  <span
                                    className={`shrink-0 font-mono text-[11px] font-medium ${
                                      isHovered ? "text-white" : "text-white/85"
                                    }`}
                                  >
                                    {sub.productCount}
                                  </span>
                                ) : null}
                              </Link>

                              {/* Floating Bright Product Popup Card on Hover */}
                              {isHovered && previewSrc && (
                                <div
                                  aria-hidden="true"
                                  className={`pylon-pop-in pointer-events-none absolute top-1/2 z-50 hidden w-44 -translate-y-1/2 rounded-2xl border border-[#DCE0E8] bg-white p-2.5 [text-shadow:none] shadow-[0_26px_60px_-10px_rgba(0,0,0,0.55)] lg:block ${
                                    isLastCol ? "right-full mr-3" : "left-full ml-3"
                                  }`}
                                >
                                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#F1F4F8] to-[#E3E7EE] p-2.5">
                                    <Image
                                      src={previewSrc}
                                      alt={leadProduct?.name || sub.name}
                                      fill
                                      unoptimized
                                      loading="eager"
                                      sizes="160px"
                                      className={`object-contain p-2 ${
                                        previewPng
                                          ? "drop-shadow-[0_12px_18px_rgba(17,24,39,0.24)]"
                                          : "mix-blend-multiply"
                                      }`}
                                    />
                                  </div>
                                  <div className="mt-2 px-1">
                                    <p className="truncate text-xs font-bold text-[#0F1115]">
                                      {sub.name}
                                    </p>
                                    <p className="truncate text-[11px] font-medium text-[#4B5563]">
                                      {leadProduct?.name || `${sub.productCount} Models`}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Aligned Column Footer Link */}
                    <div className="mt-4 border-t border-white/20 pt-2.5 [text-shadow:0_1px_4px_rgba(0,0,0,0.75)]">
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/95 hover:text-white transition"
                      >
                        <span>Explore {cat.name}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Slim Translucent Glass Bottom Bar Overlaid on Full-Bleed Photos */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 rounded-b-3xl border-t border-white/15 bg-black/45 px-6 py-3 backdrop-blur-md">
              <p className="text-xs font-medium text-white/85">
                Explore complete Pylon Bath Fittings architectural range &amp; 2026–27 editions
              </p>

              <div className="flex items-center gap-2.5">
                {catalogueUrl && (
                  <a
                    href={catalogueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    2026–27 PDF
                  </a>
                )}
                <Link
                  href="/products"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#121417] transition hover:bg-slate-200"
                >
                  View All Products
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="py-8 text-center text-sm text-slate-300">
            <Link
              href="/products"
              onClick={onClose}
              className="font-semibold text-white hover:underline"
            >
              Browse Full Pylon Product Catalogue →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
