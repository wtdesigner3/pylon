import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";
import ProductCard from "@/components/features/ProductCard";

const FALLBACK_COLLECTIONS = [
  { _id: "s1", name: "Kia Series", slug: "kia-series", tagline: "Architectural Edge", isNew2026: false, image: "/uploads/catalogue-2026/hero-kia.jpeg" },
  { _id: "s2", name: "Cuba Series", slug: "cuba-series", tagline: "Minimalist Curve", isNew2026: false, image: "/uploads/catalogue-2026/hero-cuba.jpeg" },
  { _id: "s3", name: "Tik Tik Collection", slug: "tik-tik", tagline: "2026–27 Addition", isNew2026: true, image: "/uploads/catalogue-2026/tiktik-pillar-cock.jpg" },
  { _id: "s4", name: "Aqua Series", slug: "aqua", tagline: "2026–27 Addition", isNew2026: true, image: "/uploads/catalogue-2026/aqua-basin-mixer.jpg" },
  { _id: "s5", name: "Tiyago Collection", slug: "tiyago", tagline: "2026–27 Addition", isNew2026: true, image: "/uploads/catalogue-2026/hero-tiyago-clean.jpg" },
  { _id: "s6", name: "Floor Drainers & Gratings", slug: "floor-drainers", tagline: "SS-304 Architectural Drains", isNew2026: true, image: "/uploads/catalogue-2026/square-tile-grating-clean.jpg" },
];

export default function CollectionsShowcase({
  subcategories = [],
  featuredProducts = [],
  extra = {},
  showMrpGlobally = false,
}) {
  const collections = subcategories.length > 0 ? subcategories.slice(0, 8) : FALLBACK_COLLECTIONS;

  return (
    <section className="bg-[#F6F7F8] py-16 sm:py-24 border-y border-[#E2E4E8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Designer Collections Grid */}
        <div>
          <RevealSection className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                <Sparkles className="h-3.5 w-3.5 text-[#DB2A27]" />
                {extra?.collectionsEyebrow || "Signature Collections"}
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#121417]">
                {extra?.collectionsHeading || "Explore Faucet & Fixture Series"}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Coordinated bathroom silhouettes — from sculptural Kia & Cuba mixers to 2026–27 Tik Tik, Aqua, Tiyago & SS-304 drainer lines.
              </p>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E4E8] bg-white px-5 py-2.5 text-xs font-semibold text-[#121417] hover:border-[#DB2A27] hover:text-[#DB2A27] transition"
            >
              2026–27 E-Catalogue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </RevealSection>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {collections.map((sub) => (
              <Link
                key={sub._id || sub.slug}
                href={`/products/${sub.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-[#E2E4E8] bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#DB2A27]/40 hover:shadow-lg"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F6F7F8]">
                  {sub.image ? (
                    <Image
                      src={sub.image}
                      alt={sub.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      {sub.name}
                    </div>
                  )}
                  {sub.isNew2026 && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#DB2A27] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      2026–27
                    </span>
                  )}
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm sm:text-base font-bold text-[#121417] group-hover:text-[#DB2A27]">
                      {sub.name}
                    </h3>
                    {sub.tagline && (
                      <p className="truncate text-xs text-slate-500">{sub.tagline}</p>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#DB2A27]" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Featured SKUs Spotlight */}
        {featuredProducts.length > 0 && (
          <div>
            <RevealSection className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                  Latest Releases & Bestsellers
                </span>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#121417]">
                  Featured Bath Fittings
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DB2A27] hover:underline"
              >
                View Full 250+ SKU Range
                <ArrowRight className="h-4 w-4" />
              </Link>
            </RevealSection>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  showMrpGlobally={showMrpGlobally}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
