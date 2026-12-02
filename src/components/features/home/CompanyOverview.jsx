"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function CompanyOverview({ about = {} }) {
  const sectionRef = useRef(null);
  const eyebrowRef = useRef(null);
  const headlineRef = useRef(null);
  const copyRef = useRef(null);
  const ctaRef = useRef(null);
  const photoFrameRef = useRef(null);
  const photoParallaxRef = useRef(null);

  const customImage = about?.experienceImage || "";
  const studioImg =
    customImage && customImage !== "/uploads/catalogue-2026/foundry-clean.jpg"
      ? customImage
      : "/uploads/about/about-architectural.jpg";

  const eyebrowText = about?.title1 || "Some Words About Pylon Industries";
  const headlineText = about?.title2 || "Bathing Style with a Difference";
  const bodyText =
    about?.shortDescription ||
    "Welcome to Pylon Industries, where innovation meets elegance in every faucet and bath fitting we craft. Precision brass casting, CNC machining, and mirror electroplating built for contemporary architectural interiors.";

  const headlineWords = String(headlineText).trim().split(/\s+/);
  const bodyWords = String(bodyText).trim().split(/\s+/);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (eyebrowRef.current) {
          gsap.from(eyebrowRef.current, {
            y: 12,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 86%",
              once: true,
            },
          });
        }

        const headlineTargets = headlineRef.current?.querySelectorAll(".about-headline-word");
        if (headlineTargets?.length) {
          gsap.from(headlineTargets, {
            yPercent: 115,
            opacity: 0,
            duration: 0.78,
            stagger: 0.05,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 84%",
              once: true,
            },
          });
        }

        const copyTargets = copyRef.current?.querySelectorAll(".about-copy-word");
        if (copyTargets?.length) {
          gsap.fromTo(
            copyTargets,
            { opacity: 0.18 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: "none",
              scrollTrigger: {
                trigger: copyRef.current,
                start: "top 88%",
                end: "top 44%",
                scrub: 0.55,
              },
            }
          );
        }

        if (ctaRef.current) {
          gsap.from(ctaRef.current, {
            y: 14,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: ctaRef.current,
              start: "top 92%",
              once: true,
            },
          });
        }

        if (photoFrameRef.current) {
          gsap.fromTo(
            photoFrameRef.current,
            {
              scale: 0.91,
              clipPath: "inset(0% 5% 0% 5%)",
              opacity: 0.75,
            },
            {
              scale: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: photoFrameRef.current,
                start: "top 92%",
                end: "center 52%",
                scrub: 0.75,
              },
            }
          );
        }

        if (photoParallaxRef.current && photoFrameRef.current) {
          gsap.fromTo(
            photoParallaxRef.current,
            { scale: 1 },
            {
              scale: 1.15,
              ease: "none",
              scrollTrigger: {
                trigger: photoFrameRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.75,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="bg-white text-[#121417] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Manifesto Band */}
        <div className="mx-auto max-w-4xl text-center">
          <div ref={eyebrowRef}>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DB2A27]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              {eyebrowText}
            </span>
          </div>

          <h2
            ref={headlineRef}
            className="mt-4 font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight leading-[1.08] text-[#121417]"
          >
            {headlineWords.map((word, idx) => (
              <span key={`${word}-${idx}`}>
                <span className="inline-block overflow-hidden align-bottom py-0.5">
                  <span className="about-headline-word inline-block will-change-transform">
                    {word}
                  </span>
                </span>
                {idx < headlineWords.length - 1 ? " " : ""}
              </span>
            ))}
          </h2>

          <p
            ref={copyRef}
            className="mx-auto mt-7 max-w-3xl text-lg sm:text-[1.32rem] font-normal leading-[1.68] text-[#121417]"
          >
            {bodyWords.map((word, idx) => (
              <span key={`${word}-${idx}`}>
                <span className="about-copy-word inline">{word}</span>
                {idx < bodyWords.length - 1 ? " " : ""}
              </span>
            ))}
          </p>

          <div ref={ctaRef} className="mt-8 flex justify-center">
            <Link
              href="/about"
              className="group inline-flex items-center gap-3 border border-[#121417]/25 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#121417] transition-all duration-300 hover:border-[#DB2A27] hover:bg-[#DB2A27] hover:text-white"
            >
              <span>Explore Our Heritage</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#DB2A27] transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          </div>
        </div>

        {/* Lower Clean Widescreen Architectural Window */}
        <div className="mx-auto mt-12 sm:mt-16 max-w-6xl">
          <div
            ref={photoFrameRef}
            className="relative h-[260px] sm:h-[370px] lg:h-[430px] w-full overflow-hidden bg-[#F6F7F8] will-change-transform"
          >
            <div
              ref={photoParallaxRef}
              className="relative h-full w-full will-change-transform"
            >
              <Image
                src={studioImg}
                alt={headlineText}
                fill
                sizes="(max-width: 1280px) 100vw, 1152px"
                className="object-cover object-[50%_62%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
