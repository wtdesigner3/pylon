import Link from "next/link";
import { Download, MessageCircle } from "lucide-react";
import PylonBrandMark from "@/components/core/PylonBrandMark";
import FooterCollaborateCta from "@/components/layout/FooterCollaborateCta";

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer({ settings, categories = [], subcategories = [] }) {
  const year = new Date().getFullYear();
  const phone = settings?.primaryPhone || "+91 - 9873253613";
  const email = settings?.primaryEmail || "info@pylonbathware.com";
  const address = settings?.address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085";
  const catalogueUrl = settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";
  const whatsappClean = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const telDigits = phone.replace(/[^+\d]/g, "");

  const socialMap = new Map(
    (settings?.socialLinks || [])
      .filter((s) => s.isActive && s.url)
      .map((s) => [String(s.platform || "").toLowerCase(), s.url])
  );
  const fbUrl = socialMap.get("facebook") || "https://www.facebook.com/PylonBathIndustries";
  const igUrl = socialMap.get("instagram") || "https://www.instagram.com/pylon_bath";

  const topCategories = categories.slice(0, 4);
  const topCollections = subcategories.slice(0, 4);

  return (
    <footer className="relative overflow-hidden bg-[#07080A] text-slate-300 border-t border-white/10">
      {/* Architectural left sparkle signature */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex absolute left-6 top-1/2 -translate-y-1/2 text-white/75"
      >
        <svg viewBox="0 0 36 36" className="h-9 w-9" fill="currentColor">
          <path d="M18 0C18.6 10.2 25.8 17.4 36 18C25.8 18.6 18.6 25.8 18 36C17.4 25.8 10.2 18.6 0 18C10.2 17.4 17.4 10.2 18 0Z" />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8">
        {/* Top 4-Column Architectural Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 pb-14 sm:pb-16">
          {/* Column 1: Brand Identity + Bio + Minimal Outline Social Icons */}
          <div className="lg:col-span-4 space-y-5">
            <PylonBrandMark variant="light" href="/" />
            <p className="text-xs sm:text-sm leading-relaxed text-slate-400 max-w-xs">
              {settings?.footerDescription ||
                "Pylon Industries crafts precision solid-brass faucets, showers, SS-304 accessories, and architectural floor drainers combining performance innovation with lasting materials."}
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pylon Bath Fittings on Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:border-[#DB2A27] hover:text-white transition"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pylon Bath Fittings on Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:border-[#DB2A27] hover:text-white transition"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:border-[#DB2A27] hover:text-white transition"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={catalogueUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download 2026-27 Catalogue PDF"
                title="Download 2026–27 Catalogue PDF"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-[11px] font-medium text-slate-300 hover:border-[#DB2A27] hover:text-white transition"
              >
                <Download className="h-3.5 w-3.5 text-[#DB2A27]" />
                E-Catalogue
              </a>
            </div>
          </div>

          {/* Column 2: Contact Details */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="font-display text-lg font-medium text-white">Contact</h3>
            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                <p className="text-slate-400">For general & trade inquiries:</p>
                <a
                  href={`mailto:${email}`}
                  className="mt-0.5 inline-block text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#DB2A27] transition"
                >
                  {email}
                </a>
              </div>

              <div>
                <p className="text-slate-400">Sales & dealer desk:</p>
                <a
                  href={`tel:${telDigits}`}
                  className="mt-0.5 inline-block text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#DB2A27] transition"
                >
                  {phone}
                </a>
              </div>

              <div>
                <p className="text-slate-400">Manufacturing unit:</p>
                <p className="mt-0.5 text-slate-300 leading-relaxed">{address}</p>
              </div>
            </div>
          </div>

          {/* Column 3: About & Navigation */}
          <div className="lg:col-span-2 space-y-5">
            <h3 className="font-display text-lg font-medium text-white">About</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              {[
                { label: "Factory & Heritage", href: "/about" },
                { label: "All Products", href: "/products" },
                { label: "2026–27 Catalogue", href: "/catalogue" },
                { label: "Design Journal", href: "/blogs" },
                { label: "Contact & Dealership", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Categories & Collections */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="font-display text-lg font-medium text-white">Collections</h3>
            <ul className="grid grid-cols-1 gap-2.5 text-xs sm:text-sm text-slate-400">
              {topCategories.map((cat) => (
                <li key={cat._id || cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-slate-300 hover:text-white transition"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              {topCollections.map((sub) => (
                <li key={sub._id || sub.slug}>
                  <Link
                    href={`/products/${sub.slug}`}
                    className="hover:text-[#DB2A27] transition"
                  >
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Full-Width Giant Editorial "Let's Collaborate" Display Trigger */}
        <div className="border-t border-white/10 pt-6 sm:pt-8 pb-4">
          <FooterCollaborateCta />
        </div>

        {/* Minimal Legal Row */}
        <div className="flex flex-col items-start justify-between gap-2 pt-3 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} Pylon Industries (Pylon Bath Fittings). All rights reserved.</p>
          <p>Mangolpuri Industrial Area, New Delhi — India</p>
        </div>
      </div>
    </footer>
  );
}
