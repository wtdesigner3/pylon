import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import PylonBrandMark from "@/components/core/PylonBrandMark";
import NotFoundReporter from "@/components/core/NotFoundReporter";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#121417] text-white flex items-center justify-center px-6 py-20">
      <NotFoundReporter />

      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.04] p-8 sm:p-12 text-center shadow-2xl">
        <div className="flex justify-center">
          <PylonBrandMark variant="light" href="/" />
        </div>

        <p className="mt-8 font-mono text-sm font-bold uppercase tracking-[0.28em] text-[#DB2A27]">
          Error 404 — Page Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Looking for a Pylon Bath Fitting?
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          The page you requested may have moved or been updated in our 2026–27 catalogue. Browse our collections or return to the homepage.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B91E1C] transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
          >
            <Search className="h-4 w-4" />
            Browse All Products
          </Link>
        </div>
      </div>
    </main>
  );
}
