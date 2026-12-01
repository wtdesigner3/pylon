"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageSquareQuote } from "lucide-react";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";

export default function ProductCard({ product, showMrpGlobally = false }) {
  const { openEnquiryModal } = useEnquiryModal();
  const displayMrp = Boolean(showMrpGlobally && product.showMrp && product.mrp > 0);
  const collectionName = product.subcategory?.name || "";
  const categoryName = product.category?.name || "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E4E8] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#DB2A27]/40 hover:shadow-xl">
      <Link
        href={`/product-detail/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6F7F8] p-5"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.alt || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Studio Image Coming Soon
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isNew2026 && (
            <span className="rounded-full bg-[#DB2A27] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
              2026–27
            </span>
          )}
          {product.sku && (
            <span className="rounded-full border border-[#E2E4E8] bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#121417] backdrop-blur-sm">
              {product.sku}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#DB2A27]">
          <span className="truncate">{collectionName || categoryName || "Bath Fitting"}</span>
          {displayMrp && (
            <span className="shrink-0 font-mono text-xs font-bold text-[#121417]">
              ₹{Number(product.mrp).toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-[#121417] line-clamp-2 group-hover:text-[#DB2A27] transition-colors">
          <Link href={`/product-detail/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-slate-500">
          {product.material && (
            <span className="rounded-md bg-[#F6F7F8] px-2 py-0.5 border border-slate-200/70">
              {product.material}
            </span>
          )}
          {product.finish && (
            <span className="rounded-md bg-[#F6F7F8] px-2 py-0.5 border border-slate-200/70">
              {product.finish}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4 mt-4">
          <button
            type="button"
            onClick={() =>
              openEnquiryModal({
                enquiryType: "product",
                categoryName,
                collectionName,
                productName: product.name,
                productSku: product.sku || "",
                productId: product._id || null,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DB2A27]/10 px-3 py-1.5 text-xs font-semibold text-[#DB2A27] hover:bg-[#DB2A27] hover:text-white transition"
          >
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Quote
          </button>

          <Link
            href={`/product-detail/${product.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#121417] hover:text-[#DB2A27] transition"
          >
            Specs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
