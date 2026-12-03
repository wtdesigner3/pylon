"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  Send,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import "swiper/css";
import ProductCard from "@/components/features/ProductCard";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";
import WhatsAppIcon from "@/components/core/WhatsAppIcon";
import { sanitizeRichHtml, stripHtmlToText } from "@/lib/sanitize";
import { cleanProductSummary } from "@/lib/utils";

function isPngAsset(src) {
  return typeof src === "string" && /\.png(?:$|\?)/i.test(src);
}

/**
 * Sticky sculpted gallery showcase supporting transparent PNG cutouts and gallery thumbnails.
 */
function DetailGallery({ product, allImages, activeImage, onSelectImage }) {
  const pngCutout = isPngAsset(activeImage);

  return (
    <div className="space-y-4">
      <div className="relative flex aspect-square max-h-[540px] w-full items-center justify-center overflow-hidden rounded-[24px] sm:rounded-[28px] border border-[#E5E7EB] bg-gradient-to-b from-[#F4F6F9] via-[#ECEFF4] to-[#E2E6ED] px-6 pt-14 pb-7 sm:p-12 shadow-[0_12px_36px_rgba(17,24,39,0.06)]">
        {/* Studio spotlight ceiling glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 36% at 50% 6%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 100%)",
          }}
        />
        {/* Grounded pedestal reflection cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-7 left-1/2 h-5 w-48 -translate-x-1/2 rounded-full bg-[#121417]/10 blur-xl"
        />

        {/* Minimal badge pills */}
        <div className="absolute left-4 top-4 sm:left-5 sm:top-5 z-10 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/90 px-3.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#121417] shadow-xs backdrop-blur-sm">
            {product.subcategory?.name || product.category?.name || "Pylon Bathware"}
          </span>
          {product.isNew2026 && (
            <span className="rounded-full bg-[#DB2A27] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-xs">
              2026—27
            </span>
          )}
        </div>

        <img
          src={activeImage}
          alt={product.alt || product.name}
          className={`relative z-[1] max-h-full max-w-full object-contain transition-transform duration-500 hover:scale-[1.03] ${
            pngCutout
              ? "drop-shadow-[0_26px_38px_rgba(17,24,39,0.22)]"
              : "mix-blend-multiply"
          }`}
        />
      </div>

      {allImages.length > 1 && (
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {allImages.map((img, idx) => {
            const active = img === activeImage;
            const thumbPng = isPngAsset(img);
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => onSelectImage(img)}
                aria-label={`View gallery angle ${idx + 1}`}
                className={`relative flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-b from-[#F4F6F9] to-[#E6E9EF] p-2 transition ${
                  active
                    ? "border-[#121417] ring-2 ring-[#121417]/15"
                    : "border-[#E5E7EB] opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  className={`max-h-full max-w-full object-contain ${
                    thumbPng ? "drop-shadow-sm" : "mix-blend-multiply"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Expandable white description & custom rich-table specification card.
 */
function ExtraContentCard({ extraHtml, fallbackHtml, techSpecs, customSpecs }) {
  const [isOpen, setIsOpen] = useState(true);
  const contentHtml = extraHtml || fallbackHtml;

  const seenLabels = new Set();
  const normalizeSpecKey = (label) => {
    const clean = String(label || "").toLowerCase().trim();
    if (clean === "body material" || clean === "material") return "material";
    if (clean === "surface finish" || clean === "finish") return "finish";
    if (clean === "sku / code" || clean === "sku") return "sku";
    return clean;
  };

  const allRows = [
    ...techSpecs,
    ...(Array.isArray(customSpecs) ? customSpecs : []),
  ].filter((row) => {
    if (!row?.label || !row?.value) return false;
    const key = normalizeSpecKey(row.label);
    if (seenLabels.has(key)) return false;
    seenLabels.add(key);
    return true;
  });

  if (!contentHtml && allRows.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_1px_3px_rgba(16,24,40,0.03)] transition">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-sm font-semibold tracking-tight text-[#121417]">
          Product Details &amp; Technical Specifications
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#4B5563]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#4B5563]" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-[#F0F2F5] px-5 pb-5 pt-4 space-y-4">
          {contentHtml && (
            <div
              className="pylon-prose overflow-x-auto text-sm leading-relaxed text-[#4B5563]"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          )}

          {allRows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-[#ECEEF2]">
              <dl className="divide-y divide-[#ECEEF2]">
                {allRows.map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className={`grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-2.5 text-xs ${
                      idx % 2 === 1 ? "bg-[#F9FAFB]" : "bg-white"
                    }`}
                  >
                    <dt className="font-semibold text-[#121417]">{row.label}</dt>
                    <dd className="sm:col-span-2 text-[#4B5563]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Interactive Swiper carousel for related collection products.
 */
function RelatedProductsCarousel({ related, title, showMrpGlobally, collectionSlug }) {
  const swiperRef = useRef(null);
  if (!related?.length) return null;

  return (
    <section id="related-products" className="scroll-mt-24 border-t border-[#E6E8EC] bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 sm:mb-8 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B7280]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB2A27]" />
              Related Collection
            </span>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#121417]">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous related products"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#E2E4E8] bg-white text-[#121417] transition hover:border-[#121417] hover:bg-[#121417] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next related products"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#E2E4E8] bg-white text-[#121417] transition hover:border-[#121417] hover:bg-[#121417] hover:text-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href={collectionSlug ? `/products/${collectionSlug}` : "/products"}
              className="ml-1 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E8] bg-white px-4 py-2 text-xs font-semibold text-[#121417] transition hover:border-[#121417]"
            >
              View Series <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <Swiper
          modules={[Autoplay, Keyboard, A11y]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          loop={related.length > 4}
          speed={650}
          spaceBetween={16}
          autoplay={{
            delay: 3800,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          keyboard={{ enabled: true }}
          breakpoints={{
            0: { slidesPerView: 1.08, spaceBetween: 14 },
            480: { slidesPerView: 1.4, spaceBetween: 16 },
            640: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
            1280: { slidesPerView: 4, spaceBetween: 24 },
          }}
          className="!pb-2"
        >
          {related.map((item) => (
            <SwiperSlide key={item._id} className="h-auto">
              <ProductCard product={item} showMrpGlobally={showMrpGlobally} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}

export default function ProductDetailView({ product, related = [], settings }) {
  const { openEnquiryModal } = useEnquiryModal();
  const allImages = [product.image, ...(product.images || [])].filter(
    (img, idx, arr) => Boolean(img) && arr.indexOf(img) === idx
  );
  const [activeImage, setActiveImage] = useState(
    allImages[0] || "/images/placeholder-product.jpg"
  );

  const showPrice = Boolean(settings?.showMrpGlobally && product.showMrp && product.mrp > 0);
  const cleanWa = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const catalogueUrl = settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello Pylon Industries, I would like trade details & bulk quotation for ${product.name}${
      product.sku ? ` (SKU: ${product.sku})` : ""
    }.`
  )}`;

  const summaryText = cleanProductSummary(product);
  const safeExtraHtml = product.extraContent ? sanitizeRichHtml(product.extraContent) : "";
  const safeDescriptionHtml = product.description ? sanitizeRichHtml(product.description) : "";
  const plainDescLength = stripHtmlToText(safeDescriptionHtml).length;
  const hasRichDescription =
    Boolean(safeDescriptionHtml) &&
    (/<(table|h1|h2|h3|h4|ul|ol|blockquote|img)/i.test(safeDescriptionHtml) ||
      plainDescLength > summaryText.length + 25);

  const techSpecs = [
    { label: "SKU / Code", value: product.sku },
    { label: "Body Material", value: product.material },
    { label: "Surface Finish", value: product.finish },
    { label: "Cartridge / Valve", value: product.cartridgeType },
    { label: "Dimensions", value: product.dimensions },
    { label: "Flow Rate", value: product.flowRate },
    { label: "Warranty", value: product.warranty },
    { label: "Packaging", value: product.packing },
  ];

  const highlightPills = [
    product.sku && `SKU: ${product.sku}`,
    product.material,
    product.finish,
    product.cartridgeType,
    product.dimensions,
    product.warranty && `${product.warranty} Warranty`,
  ].filter(Boolean);

  return (
    <div className="bg-[#F8F9FB]">
      {/* Primary Product Detail Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Sticky Showcase Gallery Column */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <DetailGallery
              product={product}
              allImages={allImages}
              activeImage={activeImage}
              onSelectImage={setActiveImage}
            />
          </div>

          {/* Right Product Content Column */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {/* Compact Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#6B7280]"
            >
              <Link href="/products" className="hover:text-[#121417] transition">
                Products
              </Link>
              {product.category?.name && (
                <>
                  <span>/</span>
                  <Link
                    href={`/category/${product.category.slug}`}
                    className="hover:text-[#121417] transition"
                  >
                    {product.category.name}
                  </Link>
                </>
              )}
              {product.subcategory?.name && (
                <>
                  <span>/</span>
                  <Link
                    href={`/products/${product.subcategory.slug}`}
                    className="text-[#121417] font-semibold"
                  >
                    {product.subcategory.name}
                  </Link>
                </>
              )}
            </nav>

            {/* Title & MRP / Series */}
            <div>
              <h1 className="font-display text-3xl sm:text-[2.25rem] font-bold tracking-tight text-[#121417] leading-tight">
                {product.name}
              </h1>

              {showPrice ? (
                <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-[#121417]">
                    &#8377;{Number(product.mrp).toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-[#6B7280]">MRP Incl. of taxes</span>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-[#6B7280]">
                  {product.sku && (
                    <>
                      <span>CODE {product.sku}</span>
                      <span>•</span>
                    </>
                  )}
                  <span className="text-[#0F9D58] font-sans font-medium inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready for Trade &amp; OEM Supply
                  </span>
                </div>
              )}

              {/* Concise Little Description */}
              <p className="mt-3.5 text-[15px] leading-relaxed text-[#4B5563]">
                {summaryText}
              </p>
            </div>

            {/* Expandable White Description / Extra Rich Content & Table Box */}
            <ExtraContentCard
              extraHtml={safeExtraHtml}
              fallbackHtml={hasRichDescription ? safeDescriptionHtml : ""}
              techSpecs={techSpecs}
              customSpecs={product.specifications}
            />

            {/* Key Specifications Tag Pills */}
            {highlightPills.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#121417]">
                  Key Specifications
                </div>
                <div className="flex flex-wrap gap-2">
                  {highlightPills.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#374151]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons Row */}
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center pt-2">
              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    enquiryType: "product",
                    categoryName: product.category?.name || "",
                    collectionName: product.subcategory?.name || "",
                    productName: product.name,
                    productSku: product.sku || "",
                    productId: product._id || "",
                  })
                }
                className="inline-flex min-h-12 h-12 w-full sm:w-auto sm:flex-1 shrink-0 items-center justify-center gap-2 rounded-full bg-[#121417] px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-[#DB2A27] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Enquiry Now
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 h-12 w-full sm:w-auto sm:flex-1 shrink-0 items-center justify-center gap-2 rounded-full border border-[#D1D5DB] bg-white px-6 text-sm font-semibold text-[#121417] transition hover:border-[#121417] hover:bg-[#F3F4F6]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] text-[#25D366]" />
                WhatsApp Quote
              </a>

              {catalogueUrl && (
                <a
                  href={catalogueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Download 2026-27 Catalogue PDF"
                  className="inline-flex min-h-12 h-12 w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-full border border-[#D1D5DB] bg-white px-4 text-sm font-medium text-[#4B5563] transition hover:border-[#121417] hover:text-[#121417]"
                >
                  <FileDown className="h-4 w-4" />
                  <span className="sm:hidden">Catalogue PDF</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Next Section: Related Products Swiper Carousel */}
      <RelatedProductsCarousel
        related={related}
        title={
          product.subcategory?.name
            ? `More from ${product.subcategory.name}`
            : "Related Products"
        }
        showMrpGlobally={settings?.showMrpGlobally}
        collectionSlug={product.subcategory?.slug}
      />
    </div>
  );
}
