import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download, ExternalLink, FileText, Sparkles } from "lucide-react";
import { getCatalogNavigation, getPageBanner, getPublicSettings } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";

export const revalidate = 300;

export async function generateMetadata() {
  return buildSeoMetadata({
    title: "2026–27 Digital E-Catalogue | Pylon Bath Fittings",
    description:
      "Download the official Pylon Bath Fittings 2026–27 catalogue PDF featuring Tik Tik, Aqua, Tiyago, Floor Drainers, Laboratory Series, Diverters, and Single-Lever mixers.",
    canonicalPath: "/catalogue",
  });
}

const HIGHLIGHTS_2026 = [
  {
    name: "Tik Tik Collection",
    slug: "tik-tik",
    badge: "New 2026–27",
    image: "/uploads/catalogue-2026/tiktik-pillar-cock.jpg",
    summary: "Modern compact quarter-turn faucets engineered for crisp daily utility.",
  },
  {
    name: "Aqua Collection",
    slug: "aqua",
    badge: "New 2026–27",
    image: "/uploads/catalogue-2026/aqua-basin-mixer.jpg",
    summary: "Fluid contemporary contours across bib cocks, wall mixers, and sink faucets.",
  },
  {
    name: "Tiyago Collection",
    slug: "tiyago",
    badge: "New 2026–27",
    image: "/uploads/catalogue-2026/hero-tiyago-clean.jpg",
    summary: "Architectural geometry balanced for modern urban bathrooms.",
  },
  {
    name: "Floor Drainers & Tile Gratings",
    slug: "floor-drainers",
    badge: "SS-304",
    image: "/uploads/catalogue-2026/square-tile-grating-clean.jpg",
    summary: "Anti-cockroach, border-cut, essence, and concealed tile-insert drainers.",
  },
  {
    name: "Laboratory Series",
    slug: "laboratory-series",
    badge: "Technical Brass",
    image: "/uploads/catalogue-2026/lab-bib-cock.jpg",
    summary: "3-way, 2-way, surgical elbow, and bench-mounted laboratory valves.",
  },
  {
    name: "Single Lever & Diverter Systems",
    slug: "single-lever",
    badge: "Concealed Systems",
    image: "/uploads/catalogue-2026/hero-shower-diverter.jpeg",
    summary: "High-flow 40mm cartridge concealed diverters and sleek single-lever mixers.",
  },
];

export default async function CataloguePage() {
  const [settings, nav, banner] = await Promise.all([
    getPublicSettings(),
    getCatalogNavigation(),
    getPageBanner("catalogue"),
  ]);

  const pdfUrl =
    settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "2026–27 Catalogue", path: "/catalogue" },
            ])
          ),
        }}
      />

      <PageBanner
        title={banner?.title || "2026–27 Digital E-Catalogue"}
        subtitle={
          banner?.subtitle ||
          "Complete engineering reference covering Pylon's CP brass collections, PTMT cocks, overhead showers, laboratory series, and SS-304 drainers."
        }
        eyebrow="Trade & Architect Resource"
        image={banner?.image || "/uploads/catalogue-2026/cover-hero.jpg"}
        breadcrumbs={[{ label: "2026–27 Catalogue" }]}
      />

      <section className="bg-[#F6F7F8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Action Download Card */}
          <div className="rounded-3xl border border-[#E2E4E8] bg-white p-6 sm:p-10 shadow-sm flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#DB2A27]/10 text-[#DB2A27]">
                <FileText className="h-7 w-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DB2A27]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Latest Edition (2026–27)
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#121417]">
                  {settings?.catalogueTitle || "Pylon Bath Fitting — Master E-Catalogue (2026–27)"}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Download high-resolution specifications, SKU codes, and collection layouts directly for showroom consultation or project BOQ planning.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={pdfUrl}
                download
                className="inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#B91E1C] transition"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2E4E8] bg-white px-5 py-3.5 text-sm font-semibold text-[#121417] hover:border-[#DB2A27] transition"
              >
                <ExternalLink className="h-4 w-4" />
                Open in Browser
              </a>
            </div>
          </div>

          {/* 2026-27 Highlighted Collections */}
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121417] mb-6">
              Featured 2026–27 Releases
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {HIGHLIGHTS_2026.map((item) => (
                <Link
                  key={item.slug}
                  href={`/products/${item.slug}`}
                  className="group overflow-hidden rounded-3xl border border-[#E2E4E8] bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] bg-[#F6F7F8]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#DB2A27] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                      {item.badge}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-bold text-[#121417] group-hover:text-[#DB2A27]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#DB2A27]">
                      Browse Models
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Embedded PDF Viewer */}
          <div className="overflow-hidden rounded-3xl border border-[#E2E4E8] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E2E4E8] px-6 py-4">
              <h3 className="font-display text-sm font-bold text-[#121417]">
                Interactive PDF Preview
              </h3>
              <span className="text-xs text-slate-500">
                {nav.subcategories?.length || 24}+ Active Series Indexed
              </span>
            </div>
            <iframe
              src={pdfUrl}
              title="Pylon Bath Fitting 2026–27 E-Catalogue"
              className="h-[680px] w-full border-0 bg-slate-100"
            />
          </div>
        </div>
      </section>
    </>
  );
}
