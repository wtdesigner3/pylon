import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";
import PendantLampGlow from "@/components/features/home/PendantLampGlow";

const CATEGORY_FALLBACK_IMAGES = {
  "bathroom-faucets": "/uploads/categories/cat-faucets.jpg",
  "bath-accessories": "/uploads/categories/cat-accessories.jpg",
  essentials: "/uploads/categories/cat-essentials.jpg",
  allied: "/uploads/categories/cat-allied.jpg",
};

const FALLBACK_CATEGORIES = [
  {
    _id: "c1",
    name: "Bathroom Faucets",
    slug: "bathroom-faucets",
    image: "/uploads/categories/cat-faucets.jpg",
  },
  {
    _id: "c2",
    name: "Bathroom Accessories",
    slug: "bath-accessories",
    image: "/uploads/categories/cat-accessories.jpg",
  },
  {
    _id: "c3",
    name: "Essentials",
    slug: "essentials",
    image: "/uploads/categories/cat-essentials.jpg",
  },
  {
    _id: "c4",
    name: "Allied",
    slug: "allied",
    image: "/uploads/categories/cat-allied.jpg",
  },
];

function CategoryTile({
  cat,
  className = "",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  spotlightTopRim = false,
}) {
  const imgSrc = cat.image || CATEGORY_FALLBACK_IMAGES[cat.slug] || "/uploads/categories/cat-faucets.jpg";

  return (
    <Link
      href={`/category/${cat.slug}`}
      className={`group relative block overflow-hidden border border-white/10 bg-[#121417] shadow-[0_-8px_32px_-18px_rgba(255,235,198,0.22)] transition-all duration-300 hover:border-amber-100/25 hover:shadow-[0_0_32px_-12px_rgba(255,235,198,0.18)] ${className}`}
    >
      {/* Subtle warm top rim catchlight from the compact pendant lamp */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent ${
          spotlightTopRim ? "via-amber-100/45" : "via-amber-100/25"
        } to-transparent opacity-80 group-hover:via-[#DB2A27]/80 transition-colors`}
      />

      <Image
        src={imgSrc}
        alt={cat.alt || cat.name}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/90 via-[#0B0C0E]/25 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
        <h3 className="font-display text-lg sm:text-xl font-medium tracking-wide text-white transition-colors group-hover:text-white">
          {cat.name}
        </h3>
        <ArrowDownRight
          className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-white/90 transition-all duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#DB2A27]"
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
    <section className="relative overflow-hidden bg-[#0B0C0E] text-white py-12 sm:py-16 border-t border-white/10">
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
