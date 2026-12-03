import Image from "next/image";
import { getHomePageData, getPageBanner } from "@/lib/public-data";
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
  const [home, banner] = await Promise.all([
    getHomePageData(),
    getPageBanner("about"),
  ]);

  const about = home.about || {};
  const featureImage =
    about?.experienceImage && about.experienceImage !== "/uploads/catalogue-2026/foundry-clean.jpg"
      ? about.experienceImage
      : "/uploads/about/about-architectural.jpg";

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

      <section className="bg-white py-[60px] border-b border-[#E2E4E8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:gap-14 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Single Feature Image Column */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F4F5F7] shadow-[0_24px_54px_-22px_rgba(18,20,23,0.18)]">
              <Image
                src={featureImage}
                alt="Pylon architectural bath fittings craftsmanship"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-center"
              />
            </div>
          </div>

          {/* Right Editorial Heritage Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB2A27]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
                {about?.title1 || "Some Words About Pylon Industries"}
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121417]">
                {about?.title2 || "Pylon Bath Fittings — Bathing Style with a Difference"}
              </h2>
            </div>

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
              <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-600">
                <p>
                  Every fitting begins with heavy brass alloy metallurgy and calibrated internal channels to prevent premature corrosion, mineral buildup, or handle stiffness in high-TDS water regions.
                </p>
                <p>
                  With our expanding 2026–27 architectural collections — including Tik Tik, Aqua, Tiyago, Square Tile Gratings, and Concealed Diverters — Pylon partners with showroom dealers, architects, and builders nationwide.
                </p>
              </div>
            )}
            {about?.leanTitle && (
              <div className="rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8] p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DB2A27]">
                  Manufacturing Philosophy
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#121417]">
                  {about.leanTitle}
                </h3>
                {about?.leanDescription && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {about.leanDescription}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <ProcessAndAchievements
        processSteps={home.processSteps}
        achievements={home.achievements}
        extra={home.extra}
        showMilestones={false}
      />
    </>
  );
}
