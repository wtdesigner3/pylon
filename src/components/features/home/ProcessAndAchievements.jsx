"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { AnimatedCounter, RevealSection } from "@/components/animations/MotionPrimitives";

const FALLBACK_PROCESS_STEPS = [
  {
    _id: "p1",
    stepNumber: "01",
    title: "Architectural Design & CAD Prototyping",
    shortDescription:
      "Ergonomic faucet proportions engineered for balanced water flow and contemporary interiors.",
    description:
      "Every collection starts with precision CAD surface modeling and rapid prototyping to validate handle ergonomics, spout clearance, and concealed installation tolerances.",
    image: "/uploads/process/step-01-cutout.png",
  },
  {
    _id: "p2",
    stepNumber: "02",
    title: "Gravity & Low-Pressure Brass Foundry",
    shortDescription:
      "High-grade lead-safe solid brass ingots cast with uniform wall thickness and zero porosity.",
    description:
      "Our in-house brass foundry controls molten alloy temperature and shell core accuracy to produce dense, crack-free faucet bodies built for decades of service.",
    image: "/uploads/process/step-02-cutout.png",
  },
  {
    _id: "p3",
    stepNumber: "03",
    title: "Precision CNC & Ceramic Disc Integration",
    shortDescription:
      "Multi-axis threading paired with quarter-turn ceramic disc cartridges rated for 500,000+ cycles.",
    description:
      "Automated CNC turning guarantees tight thread tolerances and drip-free ceramic cartridge seating across varied Indian water pressures.",
    image: "/uploads/process/step-03-cutout.png",
  },
  {
    _id: "p4",
    stepNumber: "04",
    title: "Multi-Layer Chrome Plating & Hydro Testing",
    shortDescription:
      "100% air-and-water pressure inspection followed by corrosion-resistant nickel-chrome finishing.",
    description:
      "Every fitting undergoes strict pressure leak validation and multi-stage nickel-chrome electroplating for lasting brilliance against hard water and humidity.",
    image: "/uploads/process/step-04-cutout.png",
  },
];

const LEGACY_SEED_IMAGES = new Set([
  "/uploads/catalogue-2026/hero-kubix.jpeg",
  "/uploads/catalogue-2026/foundry-clean.jpg",
  "/uploads/catalogue-2026/hero-aqua.jpeg",
  "/uploads/catalogue-2026/hero-shower-diverter.jpeg",
  "/uploads/catalogue-2026/lean-foundry.jpg",
  "/uploads/catalogue-2026/hero-faucet.jpeg",
  "/uploads/catalogue-2026/showroom-clean.jpg",
  "/uploads/process/step-01-cad-faucet.jpg",
  "/uploads/process/step-02-brass-core.jpg",
  "/uploads/process/step-03-concealed-mixer.jpg",
  "/uploads/process/step-04-shower-column.jpg",
]);

const BENTO_SLOT_MAP = [
  {
    studioImage: "/uploads/process/step-01-cutout.png",
    textPos: "lg:col-start-2 lg:row-start-1",
    visualPos: "lg:col-start-3 lg:row-start-1",
  },
  {
    studioImage: "/uploads/process/step-02-cutout.png",
    textPos: "lg:col-start-4 lg:row-start-1",
    visualPos: "lg:col-start-5 lg:row-start-1",
  },
  {
    studioImage: "/uploads/process/step-03-cutout.png",
    textPos: "lg:col-start-3 lg:row-start-2",
    visualPos: "lg:col-start-2 lg:row-start-2",
  },
  {
    studioImage: "/uploads/process/step-04-cutout.png",
    textPos: "lg:col-start-5 lg:row-start-2",
    visualPos: "lg:col-start-4 lg:row-start-2",
  },
];

function stripHtml(value) {
  return String(value || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export default function ProcessAndAchievements({
  processSteps = [],
  achievements = [],
  extra = {},
  showMilestones = true,
}) {
  const [selectedStep, setSelectedStep] = useState(null);

  useEffect(() => {
    if (!selectedStep) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedStep(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedStep]);

  const rawSteps = processSteps.length > 0 ? processSteps.slice(0, 4) : [];
  const normalizedSteps = BENTO_SLOT_MAP.map((slot, idx) => {
    const dbStep = rawSteps[idx];
    const fallback = FALLBACK_PROCESS_STEPS[idx];
    const merged = dbStep || fallback;
    const customImg = merged.image && !LEGACY_SEED_IMAGES.has(merged.image) ? merged.image : null;

    return {
      ...merged,
      stepNumber: merged.stepNumber || fallback.stepNumber,
      resolvedImage: customImg || slot.studioImage,
      textPos: slot.textPos,
      visualPos: slot.visualPos,
    };
  });

  return (
    <section className="bg-white text-[#121417] py-[60px] border-b border-[#E2E4E8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Section Header */}
        <RevealSection className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DB2A27]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              {extra?.processBadge || "How We Do It"}
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121417]">
              {extra?.processTitle || "Precision Engineering From Foundry To Finish"}
            </h2>
          </div>

          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#121417] hover:text-[#DB2A27] transition-colors shrink-0"
          >
            <span>Manufacturing Standards</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27]" />
          </Link>
        </RevealSection>

        {/* Reference-Inspired Checkerboard Bento (1 Tall Portrait + 4x2 Alternating Grid) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-[1.18fr_repeat(4,1fr)] lg:grid-rows-2">
          {/* Left Full-Height Architectural Interior Portrait */}
          <div className="relative overflow-hidden rounded-xl bg-[#121417] min-h-[380px] sm:col-span-2 sm:min-h-[420px] lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:min-h-[504px]">
            <Image
              src="/uploads/process/process-atelier-portrait.jpg"
              alt="Pylon architectural bath fittings studio craft"
              fill
              sizes="(max-width: 1024px) 100vw, 24vw"
              className="object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
            />
          </div>

          {/* 4 Process Text Tiles & 4 Clean Porcelain Studio Tiles */}
          {normalizedSteps.map((step) => (
            <Fragment key={step._id || step.stepNumber}>
              <button
                type="button"
                onClick={() => setSelectedStep(step)}
                className={`group text-left rounded-xl bg-[#ECEEF1] p-5 sm:p-6 min-h-[175px] sm:min-h-[215px] lg:min-h-[244px] flex flex-col justify-between transition-colors duration-300 hover:bg-[#E3E6EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] ${step.textPos}`}
              >
                <div className="space-y-2.5">
                  <span className="block font-mono text-[11px] font-semibold tracking-[0.2em] text-[#DB2A27]">
                    STEP {step.stepNumber}
                  </span>
                  <h3 className="font-display text-base sm:text-[1.08rem] font-medium leading-[1.3] text-[#121417]">
                    {step.title}
                  </h3>
                </div>

                {step.shortDescription && (
                  <p className="pt-4 text-[11px] sm:text-xs leading-relaxed text-slate-600 line-clamp-3">
                    {step.shortDescription}
                  </p>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSelectedStep(step)}
                aria-label={`Inspect ${step.title}`}
                className={`group relative overflow-hidden rounded-xl bg-white p-4 sm:p-5 h-[185px] sm:h-[215px] lg:h-[244px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27] ${step.visualPos}`}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={step.resolvedImage}
                    alt={step.title}
                    fill
                    unoptimized={step.resolvedImage.endsWith("-cutout.png")}
                    decoding="sync"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 19vw"
                    className="object-contain object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>
            </Fragment>
          ))}
        </div>

        {/* Minimalist Achievements Hairline Strip (when rendered standalone outside homepage) */}
        {showMilestones && achievements.length > 0 && (
          <RevealSection className="mt-12 sm:mt-14 border-t border-[#E2E4E8] pt-8">
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {achievements.map((item) => (
                <div key={item._id || item.title} className="space-y-1 border-l border-[#E2E4E8] pl-4 sm:pl-5">
                  <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#121417]">
                    <AnimatedCounter target={item.number} suffix={item.suffix || "+"} />
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </RevealSection>
        )}
      </div>

      {/* Clean Architectural Process Step Detail Modal */}
      {selectedStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="process-step-modal-title"
          onClick={() => setSelectedStep(null)}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-[#0B0C0E]/75 p-4 py-8 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-xl border border-[#E2E4E8] bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedStep(null)}
              aria-label="Close step details"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E4E8] bg-white text-[#121417] transition hover:border-[#DB2A27] hover:bg-[#DB2A27] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="relative aspect-[16/10] min-h-[190px] sm:aspect-auto sm:col-span-5 bg-white p-6">
                <Image
                  src={selectedStep.resolvedImage}
                  alt={selectedStep.title}
                  fill
                  unoptimized={selectedStep.resolvedImage.endsWith("-cutout.png")}
                  sizes="(max-width: 640px) 100vw, 280px"
                  className="object-contain object-center p-4"
                />
              </div>

              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-3 pr-6">
                  <span className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#DB2A27]">
                    STEP {selectedStep.stepNumber}
                  </span>
                  <h3
                    id="process-step-modal-title"
                    className="font-display text-2xl font-semibold leading-snug text-[#121417]"
                  >
                    {selectedStep.title}
                  </h3>
                  {selectedStep.shortDescription && (
                    <p className="text-sm font-medium leading-relaxed text-slate-700">
                      {selectedStep.shortDescription}
                    </p>
                  )}
                  {stripHtml(selectedStep.description) &&
                    stripHtml(selectedStep.description) !== selectedStep.shortDescription && (
                      <p className="text-sm leading-relaxed text-slate-600">
                        {stripHtml(selectedStep.description)}
                      </p>
                    )}
                </div>

                <div className="pt-2 border-t border-[#E2E4E8]">
                  <Link
                    href="/about"
                    onClick={() => setSelectedStep(null)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#121417] hover:text-[#DB2A27] transition-colors"
                  >
                    <span>Explore Full Process</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
