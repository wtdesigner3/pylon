"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Download,
  MessageCircle,
  MessageSquareQuote,
  ShieldCheck,
} from "lucide-react";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";
import ProductCard from "@/components/features/ProductCard";
import EnquiryForm from "@/components/features/EnquiryForm";

export default function ProductDetailView({
  product,
  related = [],
  settings = {},
}) {
  const { openEnquiryModal } = useEnquiryModal();
  const allImages = Array.from(
    new Set([product.image, ...(product.images || [])].filter(Boolean))
  );
  const [selectedImage, setSelectedImage] = useState(allImages[0] || "");

  const showPrice = Boolean(settings?.showMrpGlobally && product.showMrp && product.mrp > 0);
  const cleanWa = (settings?.whatsappNumber || "919873253613").replace(/\D/g, "");
  const catalogueUrl = settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";

  const quickSpecs = [
    { label: "SKU / Model Code", value: product.sku },
    { label: "Material Grade", value: product.material },
    { label: "Surface Finish", value: product.finish },
    { label: "Cartridge / Valve", value: product.cartridgeType },
    { label: "Warranty", value: product.warranty },
    { label: "Minimum Order Qty", value: product.moq },
    { label: "Dimensions", value: product.dimensions },
    { label: "Flow Rate", value: product.flowRate },
    { label: "Box Packing", value: product.packing },
  ].filter((row) => row.value);

  const customSpecs = (product.specifications || []).filter(
    (s) => s?.label && s?.value
  );

  const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello Pylon Bath Fittings, please share wholesale rates & details for ${product.name}${
      product.sku ? ` (SKU: ${product.sku})` : ""
    }.`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Main 2-Column Spec Stage */}
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Multi-Image Studio Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E2E4E8] bg-[#F6F7F8] p-6">
            {selectedImage ? (
              <Image
                src={selectedImage}
                alt={product.alt || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Studio Photograph Coming Soon
              </div>
            )}

            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {product.isNew2026 && (
                <span className="rounded-full bg-[#DB2A27] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  2026–27 Collection
                </span>
              )}
              {product.sku && (
                <span className="rounded-full border border-[#E2E4E8] bg-white px-3 py-1 font-mono text-xs font-semibold text-[#121417] shadow-xs">
                  SKU: {product.sku}
                </span>
              )}
            </div>
          </div>

          {allImages.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {allImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`relative aspect-square overflow-hidden rounded-xl border bg-[#F6F7F8] p-1.5 transition ${
                    selectedImage === imgUrl
                      ? "border-[#DB2A27] ring-2 ring-[#DB2A27]/20"
                      : "border-[#E2E4E8] hover:border-slate-400"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="96px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Technical Details & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#DB2A27]">
            {product.category?.slug && (
              <Link href={`/category/${product.category.slug}`} className="hover:underline">
                {product.category.name}
              </Link>
            )}
            {product.category?.slug && product.subcategory?.slug && <span>/</span>}
            {product.subcategory?.slug && (
              <Link href={`/products/${product.subcategory.slug}`} className="hover:underline">
                {product.subcategory.name}
              </Link>
            )}
          </div>

          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#121417]">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {showPrice ? (
                <div className="inline-flex items-baseline gap-2 rounded-xl bg-[#F6F7F8] border border-[#E2E4E8] px-4 py-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    MRP (Incl. taxes):
                  </span>
                  <span className="font-mono text-xl font-bold text-[#121417]">
                    ₹{Number(product.mrp).toLocaleString("en-IN")}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full bg-[#DB2A27]/10 px-4 py-1.5 text-xs font-semibold text-[#DB2A27]">
                  <ShieldCheck className="h-4 w-4" />
                  Trade / Wholesale Quote Available
                </div>
              )}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                openEnquiryModal({
                  enquiryType: "product",
                  categoryName: product.category?.name || "",
                  collectionName: product.subcategory?.name || "",
                  productName: product.name,
                  productSku: product.sku || "",
                  productId: product._id || null,
                })
              }
              className="inline-flex flex-1 min-w-[200px] items-center justify-center gap-2 rounded-xl bg-[#DB2A27] px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#B91E1C] transition"
            >
              <MessageSquareQuote className="h-4 w-4" />
              Request Product Quote
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#1ebe5d] transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp SKU
            </a>

            <a
              href={catalogueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E4E8] bg-white px-4 py-3.5 text-sm font-semibold text-[#121417] hover:border-[#DB2A27] transition"
            >
              <Download className="h-4 w-4 text-[#DB2A27]" />
              Catalogue
            </a>
          </div>

          {/* Engineering Specifications Table */}
          {(quickSpecs.length > 0 || customSpecs.length > 0) && (
            <div className="overflow-hidden rounded-2xl border border-[#E2E4E8] bg-white">
              <div className="border-b border-[#E2E4E8] bg-[#F6F7F8] px-5 py-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#121417]">
                  Technical Specifications
                </h2>
              </div>
              <dl className="divide-y divide-slate-100">
                {[...quickSpecs, ...customSpecs].map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className="grid grid-cols-12 px-5 py-3 text-sm"
                  >
                    <dt className="col-span-5 font-medium text-slate-500">{row.label}</dt>
                    <dd className="col-span-7 font-semibold text-[#121417]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Sanitized Description / Details from CMS */}
          {product.description && (
            <div className="rounded-2xl border border-[#E2E4E8] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#121417] mb-3">
                Product Overview & Engineering Notes
              </h2>
              <div
                className="pylon-prose"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}

          {/* Quality Assurance Strip */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 rounded-2xl border border-[#DB2A27]/15 bg-[#F6F7F8] p-4 text-xs font-medium text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DB2A27] shrink-0" />
              <span>Multi-Stage Chrome Finish</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DB2A27] shrink-0" />
              <span>Pressure Tested Assemblies</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DB2A27] shrink-0" />
              <span>PAN-India B2B Dispatch</span>
            </div>
          </div>

          {/* Inline Working Enquiry Form */}
          <div className="rounded-3xl border border-[#E2E4E8] bg-[#F6F7F8] p-6">
            <h2 className="font-display text-lg font-bold text-[#121417]">
              Direct Trade Enquiry — {product.name}
            </h2>
            <p className="mt-1 mb-4 text-xs text-slate-500">
              Need dealership pricing, box packing details, or bulk project rates? Submit below.
            </p>
            <EnquiryForm
              variant="inline"
              whatsappNumber={settings?.whatsappNumber}
              preset={{
                enquiryType: "product",
                categoryName: product.category?.name || "",
                collectionName: product.subcategory?.name || "",
                productName: product.name,
                productSku: product.sku || "",
                productId: product._id || null,
              }}
            />
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6 border-t border-[#E2E4E8] pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DB2A27]">
                Matching Fittings
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#121417]">
                More from {product.subcategory?.name || "This Collection"}
              </h2>
            </div>
            {product.subcategory?.slug && (
              <Link
                href={`/products/${product.subcategory.slug}`}
                className="text-sm font-semibold text-[#DB2A27] hover:underline"
              >
                View Complete Collection →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                showMrpGlobally={settings?.showMrpGlobally}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
