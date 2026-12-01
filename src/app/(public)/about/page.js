import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Download, Factory, ShieldCheck } from "lucide-react";
import { getHomePageData, getPageBanner, getPublicSettings } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import ProcessAndAchievements from "@/components/features/home/ProcessAndAchievements";

export const revalidate = 300;

export async function generateMetadata() {
  return buildSeoMetadata({
    title: "About Pylon Industries | Manufacturer of Pylon Bath Fittings",
    description:
      "Learn about Pylon Industries — a Delhi-based manufacturer crafting virgin brass bath faucets, showers, SS-304 drainers, and ceramic disc assemblies.",
    canonicalPath: "/about",
    ogImage: "/uploads/catalogue-2026/foundry-clean.jpg",
  });
}

export default async function AboutPage() {
  const [settings, home, banner] = await Promise.all([
    getPublicSettings(),
    getHomePageData(),
    getPageBanner("about"),
  ]);

  const about = home.about || {};
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <PageBanner
        title={banner?.title || "About Pylon Industries"}
        subtitle={
          banner?.subtitle ||
          "Precision foundry casting, CNC machining, and mirror-finish bath fittings engineered in New Delhi."
        }
        eyebrow="Our Heritage & Craft"
        image={banner?.image || "/uploads/catalogue-2026/foundry-clean.jpg"}
        breadcrumbs={[{ label: "About Us" }]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
              {about?.title1 || "Some Words About Pylon Industries"}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#121417]">
              {about?.title2 || "Pylon Bath Fittings — Bathing Style with a Difference"}
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              {about?.shortDescription ||
                "Headquartered in Mangolpuri Industrial Area, New Delhi, Pylon Industries designs and manufactures dependable sanitaryware fittings spanning architectural chrome faucets, single-lever mixers, PTMT cocks, overhead showers, laboratory taps, and SS-304 floor drainers."}
            </p>

            {about?.detailContent ? (
              <div
                className="pylon-prose"
                dangerouslySetInnerHTML={{ __html: about.detailContent }}
              />
            ) : (
              <div className="space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Every fitting begins with heavy brass alloy metallurgy and calibrated internal channels to prevent premature corrosion, mineral buildup, or handle stiffness in high-TDS water regions.
                </p>
                <p>
                  With our expanding 2026–27 architectural collections — including Tik Tik, Aqua, Tiyago, Square Tile Gratings, and Concealed Diverters — Pylon partners with showroom dealers, architects, and builders nationwide.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Virgin Solid Brass Alloy Castings",
                "High-Cycle Ceramic Disc Spindles",
                "Mirror Nickel–Chromium Plating",
                "Pan-India Dealer & Wholesale Dispatch",
              ].map((point) => (
                <div key={point} className="flex items-center gap-2 text-xs font-semibold text-[#121417]">
                  <CheckCircle2 className="h-4 w-4 text-[#DB2A27] shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B91E1C] transition"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2E4E8] px-6 py-3 text-sm font-semibold text-[#121417] hover:border-[#DB2A27] transition"
              >
                <Download className="h-4 w-4 text-[#DB2A27]" />
                2026–27 Catalogue
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#E2E4E8]">
              <Image
                src={about?.experienceImage || "/uploads/catalogue-2026/foundry-clean.jpg"}
                alt="Pylon foundry and production facility"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-4">
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E2E4E8]">
                <Image
                  src="/uploads/catalogue-2026/showroom-clean.jpg"
                  alt="Pylon architectural bath fittings display"
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              </div>
              <div className="rounded-3xl bg-[#F6F7F8] border border-[#E2E4E8] p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#DB2A27]">
                  <Factory className="h-5 w-5" />
                  <ShieldCheck className="h-5 w-5 text-[#DB2A27]" />
                </div>
                <p className="font-display text-lg font-bold text-[#121417]">
                  {about?.leanTitle || "How Do We Do It"}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  {about?.leanDescription ||
                    "Lean manufacturing discipline removes waste from casting, polishing, pressure validation, and dispatch."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProcessAndAchievements
        processSteps={home.processSteps}
        achievements={home.achievements}
        extra={home.extra}
      />
    </>
  );
}
