"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/features/ProductCard";

const PAGE_SIZE = 12;

function FilterOptionButton({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
        active
          ? "bg-[#121417] font-semibold text-white"
          : "text-slate-600 hover:bg-[#F4F5F7] hover:text-[#121417]"
      }`}
    >
      <span className="truncate">{label}</span>
      {typeof count === "number" && (
        <span
          className={`shrink-0 font-mono text-[10px] tabular-nums ${
            active ? "text-slate-300" : "text-slate-400"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function ProductCatalogBrowser({
  initialProducts = [],
  categories = [],
  subcategories = [],
  activeCategorySlug = "",
  activeSubcategorySlug = "",
  showMrpGlobally = false,
  initialQuery = "",
}) {
  const browserRef = useRef(null);
  const [search, setSearch] = useState(initialQuery);
  const [selectedCat, setSelectedCat] = useState(activeCategorySlug);
  const [selectedSub, setSelectedSub] = useState(activeSubcategorySlug);
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const visibleSubcategories = useMemo(() => {
    if (!selectedCat) return subcategories;
    return subcategories.filter((s) => s.category?.slug === selectedCat);
  }, [subcategories, selectedCat]);

  const { catCounts, subCounts } = useMemo(() => {
    const cMap = new Map();
    const sMap = new Map();
    for (const p of initialProducts) {
      const cs = p.category?.slug;
      const ss = p.subcategory?.slug;
      if (cs) cMap.set(cs, (cMap.get(cs) || 0) + 1);
      if (ss) sMap.set(ss, (sMap.get(ss) || 0) + 1);
    }
    return { catCounts: cMap, subCounts: sMap };
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      if (selectedCat && p.category?.slug !== selectedCat) return false;
      if (selectedSub && p.subcategory?.slug !== selectedSub) return false;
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
  }, [initialProducts, search, selectedCat, selectedSub, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasCustomFilter = Boolean(
    search ||
      selectedCat !== activeCategorySlug ||
      selectedSub !== activeSubcategorySlug ||
      sortBy !== "default"
  );

  const activeCategoryName =
    categories.find((c) => c.slug === selectedCat)?.name || "";
  const activeSubcategoryName =
    subcategories.find((s) => s.slug === selectedSub)?.name || "";

  function resetFilters() {
    setSearch("");
    setSelectedCat(activeCategorySlug);
    setSelectedSub(activeSubcategorySlug);
    setSortBy("default");
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    browserRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      ref={browserRef}
      className="scroll-mt-24 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start"
    >
      {/* Mobile Filter Drawer Toggle */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E8EE] bg-white px-4 py-3 shadow-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#121417]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#DB2A27]" />
          <span>{mobileFiltersOpen ? "Hide Filters" : "Show Filters"}</span>
        </button>

        <span className="text-xs text-slate-500">
          <strong className="text-[#121417]">{filtered.length}</strong> fittings
        </span>
      </div>

      {/* Left Sticky Filter Sidebar Column */}
      <aside
        className={`lg:col-span-3 lg:sticky lg:top-24 ${
          mobileFiltersOpen ? "block" : "hidden lg:block"
        }`}
      >
        <div className="rounded-3xl border border-[#E5E8EE] bg-white p-5 shadow-[0_12px_32px_-18px_rgba(18,20,23,0.10)] space-y-6">
          <div className="flex items-center justify-between border-b border-[#ECEEF1] pb-3.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#DB2A27]" />
              <h2 className="font-display text-sm font-semibold tracking-tight text-[#121417]">
                Filter Catalogue
              </h2>
            </div>

            {hasCustomFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB2A27] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Search Field */}
          <div className="space-y-2">
            <label
              htmlFor="catalog-search-input"
              className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400"
            >
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="catalog-search-input"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Name, SKU, brass..."
                className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] py-2 pl-9 pr-3 text-xs text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15"
              />
            </div>
          </div>

          {/* Category Filter List */}
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Categories
            </span>
            <div className="space-y-1">
              <FilterOptionButton
                label="All Categories"
                count={initialProducts.length}
                active={!selectedCat}
                onClick={() => {
                  setSelectedCat("");
                  setSelectedSub("");
                  setPage(1);
                }}
              />
              {categories.map((cat) => (
                <FilterOptionButton
                  key={cat._id}
                  label={cat.name}
                  count={catCounts.get(cat.slug) || 0}
                  active={selectedCat === cat.slug}
                  onClick={() => {
                    setSelectedCat(cat.slug);
                    setSelectedSub("");
                    setPage(1);
                  }}
                />
              ))}
            </div>
          </div>

          {/* Collection / Subcategory Filter List */}
          {visibleSubcategories.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Collections
              </span>
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
                <FilterOptionButton
                  label="All Collections"
                  active={!selectedSub}
                  onClick={() => {
                    setSelectedSub("");
                    setPage(1);
                  }}
                />
                {visibleSubcategories.map((sub) => (
                  <FilterOptionButton
                    key={sub._id}
                    label={sub.name}
                    count={subCounts.get(sub.slug) || 0}
                    active={selectedSub === sub.slug}
                    onClick={() => {
                      setSelectedSub(sub.slug);
                      setPage(1);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Right Products Column */}
      <div className="lg:col-span-9 min-w-0 space-y-6">
        {/* Compact Top Results & Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E8EE] bg-white px-5 py-3.5 shadow-[0_8px_24px_-16px_rgba(18,20,23,0.08)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-slate-600">
              Showing <strong className="text-[#121417]">{filtered.length}</strong> bath fittings
            </span>

            {activeCategoryName && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCat("");
                  setSelectedSub("");
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#121417] hover:bg-[#ECEEF1]"
              >
                <span>{activeCategoryName}</span>
                <X className="h-3 w-3 text-slate-500" />
              </button>
            )}

            {activeSubcategoryName && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSub("");
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#121417] hover:bg-[#ECEEF1]"
              >
                <span>{activeSubcategoryName}</span>
                <X className="h-3 w-3 text-slate-500" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <label htmlFor="catalog-sort-select" className="text-xs text-slate-500">
              Sort:
            </label>
            <select
              id="catalog-sort-select"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3 py-1.5 text-xs font-medium text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none"
            >
              <option value="default">Featured Order</option>
              <option value="new-first">2026–27 First</option>
              <option value="name-asc">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* 3-Column Product Card Grid */}
        {pagedItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pagedItems.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                showMrpGlobally={showMrpGlobally}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#E2E4E8] bg-white px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#121417]">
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
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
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
                        onClick={() => handlePageChange(p)}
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
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                className="rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#121417] disabled:opacity-40 hover:border-[#DB2A27]"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
