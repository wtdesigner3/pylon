import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cleanProductSummary } from "@/lib/utils";

export default function ProductCard({ product, showMrpGlobally = false }) {
  const displayMrp = Boolean(showMrpGlobally && product.showMrp && Number(product.mrp) > 0);
  const detailHref = `/product-detail/${product.slug}`;
  const seriesLabel = product.subcategory?.name || product.category?.name || "";
  const footerMeta = product.sku || product.material || product.finish || "Solid Brass";
  const isPngCutout =
    typeof product.image === "string" &&
    product.image.toLowerCase().endsWith(".png") &&
    !product.image.includes("tiktik-wall-mixer-l-bend");

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5E8EE] bg-white p-3.5 shadow-[0_12px_32px_-16px_rgba(18,20,23,0.12),0_2px_6px_-1px_rgba(18,20,23,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#CFD5DF] hover:shadow-[0_26px_52px_-18px_rgba(18,20,23,0.20),0_4px_12px_-2px_rgba(18,20,23,0.06)]">
      {/* Sculpted Gallery Light-Grey Image Stage */}
      <Link
        href={detailHref}
        className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#F4F6F9] to-[#E8ECEF] ring-1 ring-inset ring-black/[0.04]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.92)_0%,rgba(232,236,239,0)_72%)]"
        />

        {product.image ? (
          <Image
            src={product.image}
            alt={product.alt || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
              isPngCutout
                ? "drop-shadow-[0_10px_18px_rgba(18,20,23,0.12)]"
                : "mix-blend-multiply"
            }`}
          />
        ) : (
          <div className="relative flex h-full items-center justify-center text-xs text-slate-400">
            Studio Image Coming Soon
          </div>
        )}

        {seriesLabel && (
          <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#121417]/80 shadow-xs ring-1 ring-black/[0.05] backdrop-blur-sm">
            {seriesLabel}
          </span>
        )}
      </Link>

      {/* Structured Editorial Body & Action Row */}
      <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
        <h3 className="font-display text-[15px] sm:text-base font-semibold tracking-tight leading-snug text-[#121417] line-clamp-1 transition-colors group-hover:text-[#DB2A27]">
          <Link href={detailHref}>{product.name}</Link>
        </h3>

        <p className="mt-1.5 min-h-[2.25rem] text-xs font-normal leading-relaxed text-slate-500 line-clamp-2">
          {cleanProductSummary(product)}
        </p>

        <div className="mt-4 pt-3.5 border-t border-[#ECEEF1] flex items-center justify-between gap-3">
          {displayMrp ? (
            <span className="shrink-0 font-display text-sm font-semibold text-[#121417] tabular-nums">
              ₹{Number(product.mrp).toLocaleString("en-IN")}
            </span>
          ) : (
            <span className="min-w-0 truncate font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {footerMeta}
            </span>
          )}

          <Link
            href={detailHref}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#121417] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_6px_14px_-4px_rgba(18,20,23,0.4)] transition-all duration-200 group-hover:bg-[#DB2A27] group-hover:shadow-[0_8px_18px_-4px_rgba(219,42,39,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DB2A27]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
