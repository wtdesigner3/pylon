import Image from "next/image";
import { AnimatedCounter, RevealSection, StaggerGrid } from "@/components/animations/MotionPrimitives";

const FALLBACK_PROCESS_STEPS = [
  {
    _id: "p1",
    stepNumber: "01",
    title: "Brass Alloy Melting & Casting",
    subtitle: "Virgin Brass Metallurgy",
    description:
      "Controlled gravity die casting ensures void-free internal waterways and uniform structural wall thickness.",
    image: "/uploads/catalogue-2026/foundry-clean.jpg",
  },
  {
    _id: "p2",
    stepNumber: "02",
    title: "Precision CNC Turning & Milling",
    subtitle: "Micron Thread Tolerances",
    description:
      "Multi-axis machining delivers leak-proof cartridge seats, aerator threads, and ergonomic proportions.",
    image: "/uploads/catalogue-2026/lean-foundry.jpg",
  },
  {
    _id: "p3",
    stepNumber: "03",
    title: "Multi-Layer Buffing & Chrome Plating",
    subtitle: "Nickel–Chromium Mirror Finish",
    description:
      "Automated polishing and electroplating build corrosion resistance suited to hard-water conditions.",
    image: "/uploads/catalogue-2026/hero-faucet.jpeg",
  },
  {
    _id: "p4",
    stepNumber: "04",
    title: "Hydraulic Testing & Dispatch",
    subtitle: "100% Pressure Inspection",
    description:
      "Every faucet and diverter is tested for zero-drip shutoff before entering shock-safe retail packaging.",
    image: "/uploads/catalogue-2026/showroom-clean.jpg",
  },
];

export default function ProcessAndAchievements({
  processSteps = [],
  achievements = [],
  extra = {},
}) {
  const steps = processSteps.length > 0 ? processSteps : FALLBACK_PROCESS_STEPS;

  return (
    <section className="bg-[#121417] text-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Achievements Band */}
        {achievements.length > 0 && (
          <RevealSection className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#DB2A27]/15 via-white/[0.03] to-white/[0.02] p-8 sm:p-10">
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {achievements.map((item) => (
                <div key={item._id || item.title} className="space-y-1.5 border-l border-white/15 pl-5">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                    <AnimatedCounter target={item.number} suffix={item.suffix || "+"} />
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-300">{item.title}</p>
                </div>
              ))}
            </div>
          </RevealSection>
        )}

        {/* How We Do It — Lean Manufacturing Process (Replaces legacy Lorem Ipsum projects) */}
        <div>
          <RevealSection className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-red-400">
              {extra?.processBadge || "Lean Manufacturing"}
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {extra?.processTitle || "How Do We Craft Pylon Fittings"}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300">
              {extra?.processSubtitle ||
                "From virgin brass ingots to mirror chrome bath fittings — disciplined production built for Indian plumbing standards."}
            </p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step._id || step.title}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] flex flex-col"
              >
                {step.image && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#121417]/85 px-2.5 py-0.5 font-mono text-[11px] font-bold text-red-400 border border-white/10">
                      STEP {step.stepNumber || "01"}
                    </span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {(step.subtitle || step.shortDescription) && (
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F87171]">
                      {step.subtitle || step.shortDescription}
                    </span>
                  )}
                  <h3 className="mt-1 font-display text-base font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {step.shortDescription || (step.description ? step.description.replace(/<[^>]+>/g, " ") : "")}
                  </p>
                </div>
              </div>
            ))}
          </StaggerGrid>
        </div>
      </div>
    </section>
  );
}
