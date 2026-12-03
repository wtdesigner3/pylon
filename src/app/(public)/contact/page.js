import { ArrowDownRight, ArrowUpRight, Clock, Mail, MapPin, Phone, Share2 } from "lucide-react";
import WhatsAppIcon from "@/components/core/WhatsAppIcon";
import { FacebookIcon, InstagramIcon } from "@/components/core/SocialIcons";
import { getContactPageData, getPageBanner, getPublicSettings } from "@/lib/public-data";
import { buildBreadcrumbJsonLd, buildSeoMetadata } from "@/lib/seo";
import PageBanner from "@/components/layout/PageBanner";
import EnquiryForm from "@/components/features/EnquiryForm";

export const revalidate = 300;

export async function generateMetadata() {
  const contact = await getContactPageData();
  return buildSeoMetadata({
    title: contact?.metatag || "Contact Us & Trade Enquiries | Pylon Bath Fittings",
    description:
      contact?.metaDescription ||
      "Contact Pylon Industries in Mangolpuri, New Delhi for wholesale bathware dealership, architectural BOQ enquiries, and 2026–27 catalogue support.",
    keywords: contact?.metakeywords || [],
    canonicalPath: "/contact",
    canonicalOverride: contact?.canonicalUrl || "",
    ogTitle: contact?.ogTitle || "",
    ogDescription: contact?.ogDescription || "",
    robots: contact?.robots || "index, follow",
  });
}

export default async function ContactPage() {
  const [settings, contact, banner] = await Promise.all([
    getPublicSettings(),
    getContactPageData(),
    getPageBanner("contact"),
  ]);

  const phone = settings?.primaryPhone || "+91 - 9873253613";
  const secondaryPhone = settings?.secondaryPhone || "";
  const email = settings?.primaryEmail || "info@pylonbathware.com";
  const secondaryEmail = settings?.secondaryEmail || "";
  const address =
    settings?.address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085";
  const whatsappClean = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const telDigits = phone.replace(/[^+\d]/g, "");

  const socialMap = new Map(
    (settings?.socialLinks || [])
      .filter((s) => s.isActive && s.url)
      .map((s) => [String(s.platform || "").toLowerCase(), s.url])
  );
  const fbUrl = socialMap.get("facebook") || "https://www.facebook.com/PylonBathIndustries";
  const igUrl = socialMap.get("instagram") || "https://www.instagram.com/pylon_bath";

  const locations =
    contact?.locations?.filter((l) => l.isActive !== false)?.length > 0
      ? contact.locations.filter((l) => l.isActive !== false)
      : [
          {
            title: "Head Office & Manufacturing Unit",
            address,
            phone,
            email,
          },
        ];

  const primaryLocation = locations[0];
  const extraLocations = locations.slice(1);
  const mapSrc =
    contact?.mapIframeUrl ||
    `https://www.google.com/maps?q=${encodeURIComponent(primaryLocation?.address || address)}&output=embed`;
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Pylon Bath Fittings ${primaryLocation?.address || address}`
  )}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Contact Us", path: "/contact" },
            ])
          ),
        }}
      />

      <PageBanner
        title={contact?.headerTitle || banner?.title || "Contact Pylon Industries"}
        subtitle={
          banner?.subtitle ||
          contact?.contactDescription ||
          "Connect directly with our factory sales desk for dealership onboarding, bulk quotations, and product specifications."
        }
        eyebrow={contact?.contactSubTitle || "Factory & Trade Desk"}
        image={contact?.headerImage || banner?.image || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      <section className="border-t border-[#E2E5EC] bg-[#EEF0F4] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
          {/* Two-Column Architectural Split: Left Contact Cards / Right Elevated Form Card */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left Column: Heading + Crisp 2x2 White Contact Info Cards */}
            <div className="lg:col-span-6 space-y-7">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#525866]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
                  {contact?.contactSubTitle || "Factory & Trade Desk"}
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-[#121417]">
                  {contact?.contactTitle || "We Are Always Ready to Support Your Project"}
                </h2>
                <p className="mt-3.5 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#4B5563]">
                  {contact?.contactDescription ||
                    "Contact Pylon Industries in Mangolpuri Industrial Area, Delhi for dealer enquiries, bulk project pricing, or product specifications."}
                </p>
              </div>

              {/* Clean 2x2 Elevated White Contact Detail Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#D8DCE4] bg-white p-5 shadow-[0_6px_18px_-8px_rgba(18,20,23,0.08)]">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#121417]">
                    <Phone className="h-4 w-4 text-[#DB2A27]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#121417]">
                    Call Sales Desk
                  </p>
                  <div className="mt-2 space-y-1">
                    <a
                      href={`tel:${telDigits}`}
                      className="block text-sm font-semibold text-[#121417] transition-colors hover:text-[#DB2A27]"
                    >
                      {primaryLocation?.phone || phone}
                    </a>
                    {secondaryPhone && (
                      <a
                        href={`tel:${secondaryPhone.replace(/[^+\d]/g, "")}`}
                        className="block text-sm font-medium text-[#374151] transition-colors hover:text-[#DB2A27]"
                      >
                        {secondaryPhone}
                      </a>
                    )}
                    <p className="flex items-center gap-1.5 pt-1 text-xs text-[#6B7280]">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#8A919C]" />
                      Mon – Sat · 10:00 AM – 7:00 PM
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#D8DCE4] bg-white p-5 shadow-[0_6px_18px_-8px_rgba(18,20,23,0.08)]">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#121417]">
                    <MapPin className="h-4 w-4 text-[#DB2A27]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#121417]">
                    Our Location
                  </p>
                  <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#4B5563]">
                    {primaryLocation?.address || address}
                  </p>
                  <a
                    href="#contact-map"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#121417] underline decoration-[#D1D5DB] underline-offset-4 transition-colors hover:text-[#DB2A27] hover:decoration-[#DB2A27]"
                  >
                    View Map
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="rounded-2xl border border-[#D8DCE4] bg-white p-5 shadow-[0_6px_18px_-8px_rgba(18,20,23,0.08)]">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#121417]">
                    <Mail className="h-4 w-4 text-[#DB2A27]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#121417]">
                    Email
                  </p>
                  <div className="mt-2 space-y-1">
                    <a
                      href={`mailto:${primaryLocation?.email || email}`}
                      className="block break-all text-sm font-semibold text-[#121417] transition-colors hover:text-[#DB2A27]"
                    >
                      {primaryLocation?.email || email}
                    </a>
                    {secondaryEmail && (
                      <a
                        href={`mailto:${secondaryEmail}`}
                        className="block break-all text-sm font-medium text-[#374151] transition-colors hover:text-[#DB2A27]"
                      >
                        {secondaryEmail}
                      </a>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#D8DCE4] bg-white p-5 shadow-[0_6px_18px_-8px_rgba(18,20,23,0.08)]">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#121417]">
                    <Share2 className="h-4 w-4 text-[#DB2A27]" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#121417]">
                    Social &amp; Direct Chat
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <a
                      href={fbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Pylon Bath Fittings on Facebook"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#F8F9FB] text-[#121417] transition hover:border-[#121417] hover:bg-[#121417] hover:text-white"
                    >
                      <FacebookIcon className="h-4 w-4" />
                    </a>
                    <a
                      href={igUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Pylon Bath Fittings on Instagram"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#F8F9FB] text-[#121417] transition hover:border-[#121417] hover:bg-[#121417] hover:text-white"
                    >
                      <InstagramIcon className="h-4 w-4" />
                    </a>
                    <a
                      href={`https://wa.me/${whatsappClean}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#25D366]/35 bg-[#ECFDF3] px-3 text-xs font-semibold text-[#15803D] transition hover:bg-[#25D366] hover:text-white"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

              {extraLocations.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {extraLocations.map((loc, idx) => (
                    <div
                      key={`${loc.title}-${idx}`}
                      className="rounded-2xl border border-[#D8DCE4] bg-white p-4 space-y-1.5 text-xs text-[#4B5563] shadow-[0_6px_18px_-8px_rgba(18,20,23,0.06)]"
                    >
                      <p className="font-display text-sm font-bold text-[#121417]">{loc.title}</p>
                      <p>{loc.address}</p>
                      {loc.phone && <p className="font-medium text-[#121417]">{loc.phone}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Elevated White Enquiry Form Card */}
            <div className="lg:col-span-6">
              <div className="rounded-[28px] border border-[#D8DCE4] bg-white p-6 sm:p-10 shadow-[0_22px_48px_-18px_rgba(18,20,23,0.13)]">
                <div className="mb-6 border-b border-[#ECEEF2] pb-5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
                    Send An Enquiry
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#121417]">
                    Get In Touch
                  </h3>
                  <p className="mt-1 text-sm text-[#5C6470]">
                    Direct delivery to our Delhi office team — share your dealership, BOQ, or product enquiry.
                  </p>
                </div>

                <EnquiryForm
                  variant="contact"
                  whatsappNumber={settings?.whatsappNumber}
                />
              </div>
            </div>
          </div>

          {/* Dedicated Full-Width Location Map Section */}
          <div id="contact-map" className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#525866]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
                  Location Map
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#121417]">
                  Visit Our Manufacturing Unit &amp; Display Center
                </h3>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {primaryLocation?.address || address}
                </p>
              </div>

              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DCE4] bg-white px-4 py-2 text-xs font-semibold text-[#121417] shadow-xs transition hover:border-[#121417] hover:bg-[#121417] hover:text-white"
              >
                <span>Get Directions</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="rounded-[28px] border border-[#D8DCE4] bg-white p-2.5 sm:p-3.5 shadow-[0_14px_34px_-14px_rgba(18,20,23,0.10)]">
              <div className="overflow-hidden rounded-[20px] bg-[#EEF0F4]">
                <iframe
                  src={mapSrc}
                  title="Pylon Industries New Delhi Location Map"
                  className="h-[380px] sm:h-[440px] w-full border-0 grayscale-[65%] contrast-[1.03] transition-[filter] duration-500 hover:grayscale-0"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
