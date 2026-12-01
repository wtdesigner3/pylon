import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, CheckCircle2, Factory, Shield } from "lucide-react";
import { RevealSection } from "@/components/animations/MotionPrimitives";

export default function CompanyOverview({ about = {} }) {
  const foundryImg = about?.experienceImage || "/uploads/catalogue-2026/foundry-clean.jpg";
  const gallery =
    about?.galleryImages?.length >= 2
      ? about.galleryImages
      : [
          "/uploads/catalogue-2026/hero-kubix.jpeg",
          "/uploads/catalogue-2026/hero-cuba.jpeg",
        ];

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Visual Composition */}
          <RevealSection className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-7 relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#E2E4E8] shadow-lg">
                <Image
                  src={foundryImg}
                  alt="Pylon Industries manufacturing facility in Delhi"
                  fill
                  sizes="(max-width: 1024px) 60vw, 35vw"
                  className="object-cover"
                />
              </div>
              <div className="col-span-5 space-y-4">
                <div className="rounded-3xl bg-[#121417] p-6 text-white shadow-xl">
                  <p className="font-display text-4xl font-extrabold text-white">
                    {about?.experienceYears || "15+"}
                  </p>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-red-400">
                    {about?.experienceLabel1 || "WORKING"} {about?.experienceLabel2 || "EXPERIENCE"}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    In-house casting, CNC machining & multi-stage plating in Mangolpuri, New Delhi.
                  </p>
                </div>

                {gallery[0] && (
                  <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E2E4E8] shadow-md">
                    <Image
                      src={gallery[0]}
                      alt="Pylon architectural chrome fixture"
                      fill
                      sizes="25vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </RevealSection>

          {/* Right Narrative */}
          <RevealSection delay={0.1} className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                {about?.title1 || "Some Words About Pylon Industries"}
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#121417]">
                {about?.title2 || "Bathing Style with a Difference"}
              </h2>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#DB2A27]">
                {about?.subtitle || "EXPLORING THE QUALITY WAYS THROUGH DESIGN."}
              </p>
            </div>

            <p className="text-base leading-relaxed text-slate-600">
              {about?.shortDescription ||
                "Pylon Industries manufactures solid-brass bath fittings, single-lever mixers, thermostatic/concealed diverters, showers, SS-304 accessories, and architectural floor drainers built for residential, hospitality, and commercial interiors across India."}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
              {[
                {
                  icon: Factory,
                  title: "Lean Manufacturing",
                  text: "Precision gravity die casting & CNC tolerance verification.",
                },
                {
                  icon: Shield,
                  title: "Heavy Chrome Shield",
                  text: "Mirror electroplating engineered for humid wet zones.",
                },
                {
                  icon: Award,
                  title: "Dealer-Ready Packaging",
                  text: "Barcode boxes, foam cradles & Pan-India wholesale support.",
                },
                {
                  icon: CheckCircle2,
                  title: "Hydraulic Testing",
                  text: "100% leak and pressure testing prior to dispatch.",
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8] p-4"
                  >
                    <Icon className="h-5 w-5 text-[#DB2A27]" />
                    <h3 className="mt-2 font-display text-sm font-bold text-[#121417]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#121417] px-6 py-3 text-sm font-semibold text-white hover:bg-[#DB2A27] transition"
              >
                Read Our Manufacturing Story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
