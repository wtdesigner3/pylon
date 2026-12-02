import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";
import PendantLampGlow from "@/components/features/home/PendantLampGlow";

const CATEGORY_BRIGHT_IMAGES = {
  "bathroom-faucets": "/uploads/categories/cat-faucets-bright.jpg",
  "bath-accessories": "/uploads/categories/cat-accessories-bright.jpg",
  essentials: "/uploads/categories/cat-essentials-bright.jpg",
  allied: "/uploads/categories/cat-allied-bright.jpg",
};

const LEGACY_DARK_CATEGORY_IMAGES = new Set([
  "/uploads/categories/cat-faucets.jpg",
  "/uploads/categories/cat-accessories.jpg",
  "/uploads/categories/cat-essentials.jpg",
  "/uploads/categories/cat-allied.jpg",
]);

const FALLBACK_CATEGORIES = [
  {
    _id: "c1",
    name: "Bathroom Faucets",
    slug: "bathroom-faucets",
    image: "/uploads/categories/cat-faucets-bright.jpg",
  },
  {
    _id: "c2",
    name: "Bathroom Accessories",
    slug: "bath-accessories",
    image: "/uploads/categories/cat-accessories-bright.jpg",
  },
  {
    _id: "c3",
    name: "Essentials",
    slug: "essentials",
    image: "/uploads/categories/cat-essentials-bright.jpg",
  },
  {
    _id: "c4",
    name: "Allied",
    slug: "allied",
    image: "/uploads/categories/cat-allied-bright.jpg",
  },
];

function CategoryTile({
  cat,
  className = "",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  spotlightTopRim = false,
}) {
  const rawImg = (cat.image || "").trim();
  const imgSrc =
    !rawImg || LEGACY_DARK_CATEGORY_IMAGES.has(rawImg)
      ? CATEGORY_BRIGHT_IMAGES[cat.slug] || "/uploads/categories/cat-faucets-bright.jpg"
      : rawImg;

  return (
    <Link
      href={`/category/${cat.slug}`}
      className={`group relative block overflow-hidden rounded-xl bg-[#181A1F] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_60px_-12px_rgba(0,0,0,0.96),0_0_28px_-10px_rgba(255,235,198,0.16)] ${className}`}
    >
      <Image
        src={imgSrc}
        alt={cat.alt || cat.name}
        fill
        priority={priority}
        loading={priority ? undefined : "eager"}
        sizes={sizes}
        className={`object-cover ${spotlightTopRim ? "object-[50%_56%]" : "object-center"
          } brightness-[0.86] contrast-[1.06] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0C]/80 via-[#090A0C]/25 to-[#090A0C]/14" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
        <h3 className="font-display text-lg sm:text-xl font-medium tracking-wide text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.5)] transition-colors group-hover:text-white">
          {cat.name}
        </h3>
        <ArrowDownRight
          className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-white/95 drop-shadow-sm transition-all duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#DB2A27]"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export default function CategoryHighlights({ categories = [], extra = {} }) {
  const items = categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const heroCategory = items[0];
  const gridCategories = items.slice(1);

  return (
    <section className="relative overflow-hidden bg-[#0B0C0E] text-white py-[60px] border-t border-white/10">
      {/* Compact Photorealistic Pendant Lamp + Soft Low Glow */}
      <PendantLampGlow />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Preserved Left Heading + Right CTA Alignment */}
        <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-red-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              {extra?.productBadge || "Product Architecture"}
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {extra?.productTitle || "Explore Our Categories"}
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300 hover:text-white transition"
          >
            View All Products
            <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27]" />
          </Link>
        </RevealSection>

        <div className="space-y-4 sm:space-y-5">
          {/* Full-Width Top Feature Tile */}
          {heroCategory && (
            <CategoryTile
              cat={heroCategory}
              priority
              spotlightTopRim
              sizes="100vw"
              className="h-[220px] sm:h-[290px] lg:h-[340px] w-full"
            />
          )}

          {/* 3-Column Bottom Architectural Grid */}
          {gridCategories.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
              {gridCategories.map((cat) => (
                <CategoryTile
                  key={cat._id || cat.slug}
                  cat={cat}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="h-[220px] sm:h-[250px] lg:h-[285px]"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
