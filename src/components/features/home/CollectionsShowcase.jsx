"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";

import "swiper/css";

const FALLBACK_SHOWCASE_PRODUCTS = [
  {
    _id: "fp1",
    name: "AR 604 Pillar Cock",
    slug: "ar-604-pillar-cock",
    category: { name: "Bathroom Faucets", slug: "bathroom-faucets" },
    subcategory: { name: "Aria Prime", slug: "aria-prime" },
    material: "Solid Brass",
    finish: "Mirror Chrome",
    image: "/uploads/product/1692187650_AR-604 Pillar-Cock.jpg",
    description:
      "Classic deck-mounted solid brass pillar cock engineered for contemporary wash basins with smooth quarter-turn flow.",
  },
  {
    _id: "fp2",
    name: "6003 Towel Ring",
    slug: "6003-towel-ring",
    category: { name: "Bathroom Accessories", slug: "bath-accessories" },
    subcategory: { name: "Globe", slug: "globe" },
    material: "Solid Brass & SS",
    finish: "Chrome",
    image: "/uploads/product/1692686015_6003 towel ring.jpg",
    description:
      "Minimalist circular towel ring crafted for corrosion-free strength and refined hotel-grade bathware styling.",
  },
  {
    _id: "fp3",
    name: "Single Lever Sink Mixer",
    slug: "single-lever-sink-mixer-wall-mounted",
    category: { name: "Allied", slug: "allied" },
    subcategory: { name: "Single Lever", slug: "single-lever" },
    material: "Solid Brass",
    finish: "Mirror Chrome",
    image: "/uploads/product/1756370671_SINGLE LEVER SINK MIXER WALL MOUNTAIN.jpeg",
    description:
      "High-arc swivel wall-mounted single-lever mixer pairing precision ceramic disc balance with effortless daily control.",
  },
  {
    _id: "fp4",
    name: "5100 Regular Brass Health Faucet",
    slug: "5100-regular-brass",
    category: { name: "Essentials", slug: "essentials" },
    subcategory: { name: "Health Faucets", slug: "health-faucets" },
    material: "Solid Brass",
    finish: "Mirror Chrome",
    image: "/uploads/product/1692695429_5100 regular brass.jpg",
    description:
      "Heavy brass health faucet spray built for high-pressure resilience and leak-free everyday ergonomics.",
  },
];

function cleanProductSummary(product) {
  const raw = String(product?.description || product?.shortDescription || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/minimum order quantity\s*:\s*\d+\s*pieces?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (raw) return raw;
  const line = product?.subcategory?.name || product?.category?.name || "Bath Fitting";
  const material = product?.material || "Solid Brass";
  const finish = product?.finish || "Mirror Chrome";
  return `${line} engineered in ${material} with ${finish} finish.`;
}

export default function CollectionsShowcase({
  categories = [],
  subcategories = [],
  featuredProducts = [],
  extra = {},
  showMrpGlobally = false,
}) {
  const swiperRef = useRef(null);

  const products = useMemo(
    () => (featuredProducts.length > 0 ? featuredProducts : FALLBACK_SHOWCASE_PRODUCTS),
    [featuredProducts]
  );

  // Build pill tabs from active categories + featured collections present in products
  const categoryPills = useMemo(() => {
    const pills = [{ key: "all", label: "All Products", kind: "all", slug: "all" }];
    const seenLabels = new Set(["all products"]);

    for (const cat of categories) {
      if (!cat?.slug) continue;
      const count = products.filter((p) => p?.category?.slug === cat.slug).length;
      if (count > 0 && !seenLabels.has(cat.name.toLowerCase())) {
        seenLabels.add(cat.name.toLowerCase());
        pills.push({ key: `cat-${cat.slug}`, label: cat.name, kind: "cat", slug: cat.slug });
      }
    }

    for (const sub of subcategories) {
      if (!sub?.slug || pills.length >= 9) break;
      const count = products.filter((p) => p?.subcategory?.slug === sub.slug).length;
      if (count > 0 && !seenLabels.has(sub.name.toLowerCase())) {
        seenLabels.add(sub.name.toLowerCase());
        pills.push({ key: `sub-${sub.slug}`, label: sub.name, kind: "sub", slug: sub.slug });
      }
    }

    return pills;
  }, [categories, subcategories, products]);

  const [selectedPillKey, setSelectedPillKey] = useState("all");

  const activePill = categoryPills.find((p) => p.key === selectedPillKey) || categoryPills[0];

  const visibleProducts = useMemo(() => {
    if (!activePill || activePill.kind === "all") return products;
    if (activePill.kind === "cat") {
      return products.filter((p) => p?.category?.slug === activePill.slug);
    }
    return products.filter((p) => p?.subcategory?.slug === activePill.slug);
  }, [activePill, products]);

  // Ensure smooth infinite 3-slide Swiper loop whenever >= 2 products match a tab
  const carouselSlides = useMemo(() => {
    if (visibleProducts.length <= 1) {
      return visibleProducts.map((p, idx) => ({ ...p, _slideKey: `${p._id || p.slug}-${idx}` }));
    }
    const slides = [];
    const targetMin = 6;
    while (slides.length < targetMin) {
      for (let i = 0; i < visibleProducts.length; i++) {
        slides.push({
          ...visibleProducts[i],
          _slideKey: `${visibleProducts[i]._id || visibleProducts[i].slug}-copy-${slides.length}`,
        });
      }
    }
    return slides;
  }, [visibleProducts]);

  const isLoopEnabled = carouselSlides.length >= 6;

  return (
    <section className="bg-[#F4F5F7] text-[#121417] py-[60px] border-b border-[#E2E4E8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <RevealSection className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DB2A27]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
            Signature Collection
          </span>
          <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-[#121417]">
            {extra?.collectionsHeading || "Top Pick Products"}
          </h2>
          <p className="mt-3 text-sm sm:text-base font-normal leading-relaxed text-slate-600">
            Represent the perfect blend of solid-brass craft &amp; architectural precision
          </p>
        </RevealSection>

        {/* Architectural Pill Filter Dock */}
        <div className="mt-8 sm:mt-9 flex justify-center">
          <div
            role="tablist"
            aria-label="Filter showcase products by category"
            className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#E2E4E8] bg-white p-1.5 overflow-x-auto shadow-[0_4px_14px_-6px_rgba(18,20,23,0.08)]"
          >
            {categoryPills.map((pill) => {
              const isActive = pill.key === selectedPillKey;
              return (
                <button
                  key={pill.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedPillKey(pill.key)}
                  className={`shrink-0 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-[13px] sm:text-sm font-medium tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] ${
                    isActive
                      ? "bg-[#121417] text-white shadow-sm"
                      : "bg-transparent text-slate-600 hover:bg-[#F4F5F7] hover:text-[#121417]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Draggable / Swipeable Centered 3-Slide Swiper Carousel */}
        {carouselSlides.length > 0 && (
          <div className="relative mt-10 sm:mt-14 select-none">
            {visibleProducts.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => swiperRef.current?.slidePrev()}
                  aria-label="Previous product"
                  className="absolute left-0 sm:left-2 top-[34%] sm:top-[37%] -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full text-[#121417]/80 transition hover:bg-white hover:shadow-sm hover:text-[#121417]"
                >
                  <ChevronLeft className="h-6 w-6 stroke-[1.5]" />
                </button>

                <button
                  type="button"
                  onClick={() => swiperRef.current?.slideNext()}
                  aria-label="Next product"
                  className="absolute right-0 sm:right-2 top-[34%] sm:top-[37%] -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full text-[#121417]/80 transition hover:bg-white hover:shadow-sm hover:text-[#121417]"
                >
                  <ChevronRight className="h-6 w-6 stroke-[1.5]" />
                </button>
              </>
            )}

            <Swiper
              key={selectedPillKey}
              modules={[Autoplay, Keyboard, A11y]}
              onSwiper={(instance) => {
                swiperRef.current = instance;
              }}
              centeredSlides
              loop={isLoopEnabled}
              autoplay={
                isLoopEnabled
                  ? {
                      delay: 3500,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              grabCursor
              simulateTouch
              slideToClickedSlide
              preventClicks
              preventClicksPropagation
              speed={550}
              keyboard={{ enabled: true }}
              slidesPerView={1}
              spaceBetween={16}
              breakpoints={{
                768: {
                  slidesPerView: carouselSlides.length >= 3 ? 3 : 1,
                  spaceBetween: 24,
                },
              }}
              className="!overflow-hidden px-4 sm:px-8 mix-blend-multiply"
            >
              {carouselSlides.map((product) => {
                const displayMrp = Boolean(
                  showMrpGlobally && product.showMrp && Number(product.mrp) > 0
                );

                return (
                  <SwiperSlide key={product._slideKey} className="!h-auto pb-2">
                    {({ isActive }) => (
                      <div className="flex flex-col items-center text-center">
                        <Link
                          href={`/product-detail/${product.slug}`}
                          draggable={false}
                          tabIndex={isActive ? 0 : -1}
                          onClick={(e) => {
                            if (!isActive) e.preventDefault();
                          }}
                          className={`relative block h-[240px] w-[240px] sm:h-[290px] sm:w-[290px] lg:h-[320px] lg:w-[320px] transition-all duration-500 ease-out ${
                            isActive
                              ? "scale-100 opacity-100 blur-0"
                              : "scale-[0.72] opacity-60 blur-[2.2px] hover:opacity-80"
                          }`}
                        >
                          {product.image && (
                            <Image
                              src={product.image}
                              alt={product.alt || product.name}
                              fill
                              draggable={false}
                              sizes="(max-width: 640px) 240px, 320px"
                              className="object-contain mix-blend-multiply pointer-events-none"
                            />
                          )}
                        </Link>

                        <div
                          className={`mt-4 flex flex-col items-center transition-all duration-400 ${
                            isActive
                              ? "opacity-100 translate-y-0"
                              : "opacity-0 translate-y-2 pointer-events-none select-none"
                          }`}
                        >
                          <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121417]">
                            <Link
                              href={`/product-detail/${product.slug}`}
                              draggable={false}
                              tabIndex={isActive ? 0 : -1}
                              className="hover:text-[#DB2A27] transition-colors"
                            >
                              {product.name}
                            </Link>
                          </h3>

                          {displayMrp && (
                            <p className="mt-1.5 font-mono text-sm font-semibold text-[#DB2A27]">
                              ₹{Number(product.mrp).toLocaleString("en-IN")}
                            </p>
                          )}

                          <p className="mt-2.5 max-w-md text-sm sm:text-[15px] leading-relaxed text-slate-600 line-clamp-2">
                            {cleanProductSummary(product)}
                          </p>

                          <Link
                            href={`/product-detail/${product.slug}`}
                            draggable={false}
                            tabIndex={isActive ? 0 : -1}
                            className="group mt-4 inline-flex items-center gap-1.5 border-b border-[#121417]/80 pb-0.5 text-[13px] sm:text-sm font-semibold tracking-wide text-[#121417] transition-colors hover:border-[#DB2A27] hover:text-[#DB2A27]"
                          >
                            <span>Explore More</span>
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#121417] group-hover:text-[#DB2A27]" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        )}
      </div>
    </section>
  );
}
