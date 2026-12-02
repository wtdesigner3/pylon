"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function ArchitecturalCtaSection({ extra = {} }) {
  const sectionRef = useRef(null);
  const leftObjRef = useRef(null);
  const rightObjRef = useRef(null);
  const contentRef = useRef(null);

  const ctaTitle = extra?.ctaTitle || "Looking For Trade Pricing or Bulk Project Supply?";
  const ctaSubtitle =
    extra?.ctaSubtitle ||
    "Connect with Pylon Industries for dealer onboarding, OEM/project quotations, or our complete 2026–27 digital catalogue.";
  const ctaButtonText = extra?.ctaButtonText || "Request Bulk / Trade Quote";
  const ctaButtonUrl = extra?.ctaButtonUrl || "/contact";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (leftObjRef.current) {
          gsap.fromTo(
            leftObjRef.current,
            { scale: 0.92, opacity: 0.8 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 92%",
                end: "center 52%",
                scrub: 0.7,
              },
            }
          );
        }

        if (rightObjRef.current) {
          gsap.fromTo(
            rightObjRef.current,
            { scale: 0.92, opacity: 0.8 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 92%",
                end: "center 52%",
                scrub: 0.7,
              },
            }
          );
        }

        if (contentRef.current) {
          gsap.from(contentRef.current, {
            y: 20,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              once: true,
            },
          });
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-white text-[#121417] py-[60px] border-b border-[#E2E4E8]"
    >
      {/* Left Edge Chrome Projection Anchored Flush to Left Border */}
      <div
        ref={leftObjRef}
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute left-0 bottom-5 lg:bottom-7 w-[175px] lg:w-[235px] xl:w-[275px] aspect-[608/461] origin-left will-change-transform"
      >
        <Image
          src="/uploads/home_products/cta-edge-left.png"
          alt=""
          fill
          unoptimized
          decoding="sync"
          sizes="(max-width: 1024px) 175px, (max-width: 1280px) 235px, 275px"
          className="object-contain object-left"
        />
      </div>

      {/* Right Edge Chrome Projection Anchored Flush to Right Border Clear of Top Edge */}
      <div
        ref={rightObjRef}
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute right-0 top-6 lg:top-8 w-[175px] lg:w-[235px] xl:w-[275px] aspect-[608/461] origin-right will-change-transform"
      >
        <Image
          src="/uploads/home_products/cta-edge-right.png"
          alt=""
          fill
          unoptimized
          decoding="sync"
          sizes="(max-width: 1024px) 175px, (max-width: 1280px) 235px, 275px"
          className="object-contain object-right"
        />
      </div>

      {/* Centered Editorial Copy Stack */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-3xl px-6 text-center"
      >
        <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.85rem] xl:text-[4.2rem] font-semibold tracking-tight leading-[1.06] text-[#121417]">
          {ctaTitle}
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-slate-500">
          {ctaSubtitle}
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            href={ctaButtonUrl}
            className="group inline-flex items-center gap-1.5 border-b border-[#121417]/75 pb-0.5 text-xs font-medium tracking-wide text-[#121417] transition-colors hover:border-[#DB2A27] hover:text-[#DB2A27]"
          >
            <span>{ctaButtonText}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#121417] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#DB2A27]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
