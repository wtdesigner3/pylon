"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, RotateCcw, Search, Sparkles } from "lucide-react";
import ProductCard from "@/components/features/ProductCard";

const PAGE_SIZE = 12;

export default function ProductCatalogBrowser({
  initialProducts = [],
  categories = [],
  subcategories = [],
  activeCategorySlug = "",
  activeSubcategorySlug = "",
  showMrpGlobally = false,
  initialQuery = "",
}) {
  const [search, setSearch] = useState(initialQuery);
  const [selectedCat, setSelectedCat] = useState(activeCategorySlug);
  const [selectedSub, setSelectedSub] = useState(activeSubcategorySlug);
  const [onlyNew2026, setOnlyNew2026] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);

  const visibleSubcategories = useMemo(() => {
    if (!selectedCat) return subcategories;
    return subcategories.filter((s) => s.category?.slug === selectedCat);
  }, [subcategories, selectedCat]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      if (selectedCat && p.category?.slug !== selectedCat) return false;
      if (selectedSub && p.subcategory?.slug !== selectedSub) return false;
      if (onlyNew2026 && !p.isNew2026) return false;
      if (!q) return true;
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.material || "").toLowerCase().includes(q) ||
        (p.finish || "").toLowerCase().includes(q) ||
        (p.subcategory?.name || "").toLowerCase().includes(q) ||
        (p.category?.name || "").toLowerCase().includes(q)
      );
    });

    if (sortBy === "name-asc") {
      list = [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    } else if (sortBy === "new-first") {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.isNew2026)) - Number(Boolean(a.isNew2026))
      );
    }
    return list;
  }, [initialProducts, search, selectedCat, selectedSub, onlyNew2026, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function resetFilters() {
    setSearch("");
    setSelectedCat(activeCategorySlug);
    setSelectedSub(activeSubcategorySlug);
    setOnlyNew2026(false);
    setSortBy("default");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="rounded-3xl border border-[#E2E4E8] bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by product name, SKU, brass/SS-304..."
              className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] py-2.5 pl-10 pr-4 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                setSelectedSub("");
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3.5 py-2.5 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by collection"
              value={selectedSub}
              onChange={(e) => {
                setSelectedSub(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3.5 py-2.5 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none"
            >
              <option value="">All Collections</option>
              {visibleSubcategories.map((sub) => (
                <option key={sub._id} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3.5 py-2.5 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none"
            >
              <option value="default">Featured Order</option>
              <option value="new-first">2026–27 First</option>
              <option value="name-asc">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Filter className="h-3.5 w-3.5 text-[#DB2A27]" />
              Showing <strong className="text-[#121417]">{filtered.length}</strong> fittings
            </span>

            <button
              type="button"
              onClick={() => {
                setOnlyNew2026((v) => !v);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                onlyNew2026
                  ? "bg-[#DB2A27] text-white"
                  : "border border-[#E2E4E8] bg-[#F6F7F8] text-slate-700 hover:border-[#DB2A27]/40"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              2026–27 New Editions Only
            </button>
          </div>

          {(search || selectedCat !== activeCategorySlug || selectedSub !== activeSubcategorySlug || onlyNew2026 || sortBy !== "default") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DB2A27] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {pagedItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pagedItems.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              showMrpGlobally={showMrpGlobally}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#E2E4E8] bg-[#F6F7F8] px-6 py-16 text-center">
          <p className="font-display text-lg font-bold text-[#121417]">
            No matching bath fittings found
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Try clearing your search or exploring the complete Pylon catalogue.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full bg-[#DB2A27] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B91E1C]"
            >
              Reset View
            </button>
            <Link
              href="/products"
              className="rounded-full border border-[#E2E4E8] bg-white px-5 py-2.5 text-xs font-semibold text-[#121417]"
            >
              Browse All
            </Link>
          </div>
        </div>
      )}

      {/* Real Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E4E8] pt-6">
          <p className="text-xs text-slate-500">
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#121417] disabled:opacity-40 hover:border-[#DB2A27]"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - currentPage) <= 1
              )
              .map((p, idx, arr) => {
                const showGap = idx > 0 && p - arr[idx - 1] > 1;
                return (
                  <span key={p} className="inline-flex items-center gap-2">
                    {showGap && <span className="text-xs text-slate-400">…</span>}
                    <button
                      type="button"
                      onClick={() => setPage(p)}
                      className={`h-9 min-w-[36px] rounded-xl px-2.5 text-xs font-semibold transition ${
                        p === currentPage
                          ? "bg-[#DB2A27] text-white"
                          : "border border-[#E2E4E8] bg-white text-slate-700 hover:border-[#DB2A27]"
                      }`}
                    >
                      {p}
                    </button>
                  </span>
                );
              })}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#121417] disabled:opacity-40 hover:border-[#DB2A27]"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
