import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Home } from "lucide-react";

export default function PageBanner({
  title,
  subtitle = "",
  eyebrow = "Pylon Bath Fittings",
  image = "/uploads/catalogue-2026/hero-faucet.jpeg",
  breadcrumbs = [],
  headingAs = "h1",
}) {
  const HeadingTag =
    headingAs === "p" || headingAs === "div" || headingAs === "h2" ? headingAs : "h1";

  return (
    <section className="relative overflow-hidden bg-[#0E1014] text-white">
      {image && (
        <Image
          src={image}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-90"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0E1014]/45 sm:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0E1014]/40 sm:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #0E1014 0%, rgba(14, 16, 20, 0.94) 38%, rgba(14, 16, 20, 0.62) 64%, rgba(14, 16, 20, 0.14) 88%, rgba(14, 16, 20, 0.04) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 sm:mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white transition">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-white transition">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-medium text-white">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-100">
          <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
          {eyebrow}
        </span>

        <HeadingTag className="mt-4 sm:mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
          {title}
        </HeadingTag>

        {subtitle && (
          <p className="mt-3.5 sm:mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
