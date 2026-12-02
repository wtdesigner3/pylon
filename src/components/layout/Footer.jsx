import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import FooterCollaborateCta from "@/components/layout/FooterCollaborateCta";

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer({ settings, categories = [] }) {
  const year = new Date().getFullYear();
  const phone = settings?.primaryPhone || "+91 - 9873253613";
  const email = settings?.primaryEmail || "info@pylonbathware.com";
  const address =
    settings?.address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085";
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

  return (
    <footer className="relative overflow-hidden bg-[#07080A] text-slate-300 border-t border-white/10">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-14">
        {/* Top Row: Brand Statement + Social Icons & 3 Architectural Navigation Columns */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 pt-[60px] pb-[60px] items-start">
          {/* Left Bold Editorial Statement + Social Icons */}
          <div className="lg:col-span-5 space-y-5">
            <p className="font-display max-w-md text-2xl sm:text-[1.75rem] font-semibold tracking-tight leading-[1.2] text-white">
              Pylon Industries your trusted partner in bathware excellence
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pylon Bath Fittings on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white/85 transition hover:border-white hover:bg-white hover:text-[#07080A]"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pylon Bath Fittings on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white/85 transition hover:border-white hover:bg-white hover:text-[#07080A]"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Pylon Industries on WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white/85 transition hover:border-white hover:bg-white hover:text-[#07080A]"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.75]" />
              </a>
            </div>
          </div>

          {/* Right 3-Column Navigation with Full Contact Listing */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-8 sm:grid-cols-12">
            {/* Column 1: Collections */}
            <div className="sm:col-span-4">
              <h3 className="mb-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                Collections
              </h3>
              <ul className="space-y-2 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400">
                {topCategories.length > 0 ? (
                  topCategories.map((cat) => (
                    <li key={cat._id || cat.slug}>
                      <Link
                        href={`/category/${cat.slug}`}
                        className="hover:text-white transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link href="/products" className="hover:text-white transition-colors">
                      All Products
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Column 2: Company */}
            <div className="sm:col-span-3">
              <h3 className="mb-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                Company
              </h3>
              <ul className="space-y-2 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400">
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="hover:text-white transition-colors">
                    Shop Range
                  </Link>
                </li>
                <li>
                  <Link href="/catalogue" className="hover:text-white transition-colors">
                    2026–27 Catalogue
                  </Link>
                </li>
                <li>
                  <Link href="/blogs" className="hover:text-white transition-colors">
                    Design Journal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Us with Minimal White Icons, Email, Number & Office Address */}
            <div className="sm:col-span-5">
              <h3 className="mb-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                Contact Us
              </h3>
              <ul className="space-y-3 text-xs text-slate-300">
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="group inline-flex items-start gap-2.5 hover:text-white transition-colors"
                  >
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/85 stroke-[1.6]" aria-hidden="true" />
                    <span className="break-all">{email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${telDigits}`}
                    className="group inline-flex items-start gap-2.5 hover:text-white transition-colors"
                  >
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/85 stroke-[1.6]" aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/85 stroke-[1.6]" aria-hidden="true" />
                  <span className="leading-relaxed">{address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Monumental PYLON Brand Wordmark + Floating Mirror-Chrome Hardware */}
        <div className="border-t border-white/10">
          <FooterCollaborateCta />
        </div>

        {/* Final Legal Baseline Strip */}
        <div className="border-t border-white/10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
          <a
            href={catalogueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            E-Catalogue
          </a>

          <p className="text-center">© {year} Pylon Industries. All rights reserved.</p>

          <Link href="/contact" className="hover:text-white transition-colors">
            New Delhi, IN
          </Link>
        </div>
      </div>
    </footer>
  );
}
