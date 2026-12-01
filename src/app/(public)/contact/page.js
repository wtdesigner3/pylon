import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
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
  const email = settings?.primaryEmail || "info@pylonbathware.com";
  const address = settings?.address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085";
  const whatsappClean = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const telDigits = phone.replace(/[^+\d]/g, "");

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
        eyebrow={contact?.contactSubTitle || "Direct Manufacturer Support"}
        image={contact?.headerImage || banner?.image || "/uploads/catalogue-2026/showroom-clean.jpg"}
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      <section className="bg-[#F6F7F8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Contact Channels & Factory Details */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#DB2A27]">
                  {contact?.contactSubTitle || "Get In Touch"}
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#121417]">
                  {contact?.contactTitle || "Let's Build Your Bathware Business"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {contact?.contactDescription ||
                    "Whether you run a bathware showroom, manage commercial construction supply, or need spare cartridge specifications, our team responds quickly."}
                </p>
              </div>

              <div className="space-y-4">
                {locations.map((loc, idx) => (
                  <div
                    key={`${loc.title}-${idx}`}
                    className="rounded-3xl border border-[#E2E4E8] bg-white p-6 space-y-3 shadow-xs"
                  >
                    <h3 className="font-display text-base font-bold text-[#121417]">
                      {loc.title}
                    </h3>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-[#DB2A27] shrink-0 mt-0.5" />
                        <span>{loc.address}</span>
                      </p>
                      <a
                        href={`tel:${(loc.phone || phone).replace(/[^+\d]/g, "")}`}
                        className="flex items-center gap-2.5 font-medium text-[#121417] hover:text-[#DB2A27]"
                      >
                        <Phone className="h-4 w-4 text-[#DB2A27] shrink-0" />
                        <span>{loc.phone}</span>
                      </a>
                      <a
                        href={`mailto:${loc.email || email}`}
                        className="flex items-center gap-2.5 font-medium text-[#121417] hover:text-[#DB2A27]"
                      >
                        <Mail className="h-4 w-4 text-[#DB2A27] shrink-0" />
                        <span>{loc.email}</span>
                      </a>
                    </div>
                  </div>
                ))}

                <div className="rounded-3xl bg-[#121417] p-6 text-white space-y-3">
                  <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
                    <Clock className="h-4 w-4" />
                    <span>Monday – Saturday · 10:00 AM – 7:00 PM IST</span>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={`tel:${telDigits}`}
                      className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Sales Desk
                    </a>
                    <a
                      href={`https://wa.me/${whatsappClean}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1ebe5d]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Us
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Full Enquiry Form */}
            <div className="lg:col-span-7 rounded-3xl border border-[#E2E4E8] bg-white p-6 sm:p-10 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#121417]">
                Send an Official Enquiry
              </h2>
              <p className="mt-1 mb-6 text-sm text-slate-500">
                Direct delivery to our Delhi office team — zero third-party middlemen.
              </p>
              <EnquiryForm
                variant="full"
                whatsappNumber={settings?.whatsappNumber}
              />
            </div>
          </div>

          {contact?.mapIframeUrl && (
            <div className="overflow-hidden rounded-3xl border border-[#E2E4E8] bg-white shadow-xs">
              <iframe
                src={contact.mapIframeUrl}
                title="Pylon Industries New Delhi Location Map"
                className="h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
