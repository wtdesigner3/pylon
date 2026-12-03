"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export default function HeroSlider({ banners = [] }) {
  const slides = banners.length > 0 ? banners : [];
  const [{ active, exiting }, setSlideState] = useState({ active: 0, exiting: null });
  const [paused, setPaused] = useState(false);

  const goToSlide = (nextIdx) => {
    if (slides.length <= 1) return;
    setSlideState((prev) => {
      const normalized = ((nextIdx % slides.length) + slides.length) % slides.length;
      if (normalized === prev.active) return prev;
      return { active: normalized, exiting: prev.active };
    });
  };

  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash) return;
    let userInteracted = false;
    const markUser = () => {
      userInteracted = true;
    };
    window.addEventListener("wheel", markUser, { passive: true, once: true });
    window.addEventListener("touchstart", markUser, { passive: true, once: true });
    window.addEventListener("keydown", markUser, { passive: true, once: true });

    const snapIfGlitchOffset = () => {
      if (!userInteracted && window.scrollY > 0 && window.scrollY < 100) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };

    snapIfGlitchOffset();
    const raf = requestAnimationFrame(snapIfGlitchOffset);
    window.addEventListener("load", snapIfGlitchOffset);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", snapIfGlitchOffset);
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchstart", markUser);
      window.removeEventListener("keydown", markUser);
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => {
      setSlideState((prev) => {
        const next = (prev.active + 1) % slides.length;
        return { active: next, exiting: prev.active };
      });
    }, 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const current = slides[active] || {};

  return (
    <section className="relative bg-[#0B0C0E] text-white">
      {/* Full-Bleed Architectural Showcase Stage (No Bottom Spec Ribbon) */}
      <div className="group relative h-[calc(100svh-65px)] min-h-[500px] sm:min-h-[560px] w-full overflow-hidden bg-[#0B0C0E]">
        {slides.map((slide, idx) => {
          const isCurrent = idx === active;
          const isExiting = idx === exiting;
          const kbClass =
            slides.length === 1
              ? "pylon-kb-loop"
              : isCurrent || isExiting
                ? `pylon-kb-${idx % 3}`
                : "";

          return (
            <div
              key={slide._id || idx}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isCurrent ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {slide.image && (
                <div
                  className={`relative h-full w-full will-change-transform ${kbClass}`}
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt || slide.title || "Pylon Bath Fittings Architectural Collection"}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
              )}
              {/* Targeted architectural top & bottom vignette so photography stays crisp */}
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0B0C0E]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#0B0C0E]/95 via-[#0B0C0E]/50 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/40 via-transparent to-[#0B0C0E]/20" />
            </div>
          );
        })}

        {/* Minimal Boffi-Style Top-Center Architectural Tag */}
        <div className="pointer-events-none absolute inset-x-0 top-5 sm:top-7 z-10 flex justify-center px-4">
          <p className="inline-flex items-center gap-3 text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white/90 drop-shadow-sm">
            <span>Precision</span>
            <span className="h-1 w-1 rounded-full bg-[#DB2A27]" />
            <span>Minimalist</span>
          </p>
        </div>

        {/* Hover / Touch Side Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToSlide(active - 1)}
              aria-label="Previous slide"
              className="absolute left-3 sm:left-5 top-[42%] sm:top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0C0E]/45 text-white backdrop-blur-md transition-all opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-[#DB2A27] hover:border-[#DB2A27]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(active + 1)}
              aria-label="Next slide"
              className="absolute right-3 sm:right-5 top-[42%] sm:top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0C0E]/45 text-white backdrop-blur-md transition-all opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-[#DB2A27] hover:border-[#DB2A27]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Preserved Bottom Split Content Overlay */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-4 sm:px-6 lg:px-8 pb-16 sm:pb-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Bottom-Left Headline Stack */}
            <div className="max-w-2xl space-y-2">
              <p className="text-xs sm:text-sm font-normal uppercase tracking-[0.28em] text-white/90">
                {current.eyebrow || "Feel The"}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold uppercase tracking-tight leading-[1.03] text-white drop-shadow-sm">
                {current.title || "Elevated Flow of Luxury"}
              </h1>
            </div>

            {/* Bottom-Right Series Tag + High-Contrast CTA Bar */}
            <div className="flex flex-col items-start gap-3.5 sm:flex-row sm:items-center sm:gap-5">
              <span className="max-w-[280px] text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-white/95 leading-snug sm:text-right">
                {current.subtitle || "Architectural Brass Faucets"}
              </span>

              <Link
                href={current.url || "/products"}
                className="shrink-0 rounded-md bg-white px-5 sm:px-7 py-2.5 sm:py-3 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-[#121417] shadow-xl transition hover:bg-[#DB2A27] hover:text-white"
              >
                {current.buttonText || "Explore Range"}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Progress Line Indicators & Play/Pause */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-3.5 z-20 flex items-center justify-center gap-2.5">
            {slides.map((slide, idx) => (
              <button
                key={slide._id || idx}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className="py-2 focus:outline-none"
              >
                <span
                  className={`block h-0.5 rounded-full transition-all duration-300 ${
                    idx === active
                      ? "w-10 sm:w-12 bg-[#DB2A27]"
                      : "w-6 sm:w-8 bg-white/40 hover:bg-white/75"
                  }`}
                />
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume banner slider" : "Pause banner slider"}
              className="ml-1 flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white/85 hover:bg-[#DB2A27] hover:border-[#DB2A27] transition"
            >
              {paused ? <Play className="h-2.5 w-2.5" /> : <Pause className="h-2.5 w-2.5" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
