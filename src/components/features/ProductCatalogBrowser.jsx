"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard from "@/components/features/ProductCard";

const PAGE_SIZE = 12;
const COLLAPSED_LIST_LIMIT = 6;

function toggleArrayValue(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/**
 * Custom styled multi-select checkbox row with right-aligned item count.
 */
function CheckboxFilterRow({ label, count, checked, badge = "", onChange }) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-2.5 rounded-lg py-1.5 px-1 transition hover:bg-[#F7F8FA]">
      <span className="flex items-center gap-2.5 min-w-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-all ${
            checked
              ? "border-[#121417] bg-[#121417] text-white shadow-2xs"
              : "border-[#CBD5E1] bg-white text-transparent group-hover:border-[#121417]/60"
          }`}
        >
          <Check className="h-3 w-3 stroke-[3]" />
        </span>
        <span
          className={`truncate text-[13px] transition-colors ${
            checked
              ? "font-semibold text-[#121417]"
              : "font-normal text-[#374151] group-hover:text-[#121417]"
          }`}
        >
          {label}
        </span>
        {badge && (
          <span className="shrink-0 rounded bg-[#DB2A27]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#DB2A27]">
            {badge}
          </span>
        )}
      </span>

      {typeof count === "number" && (
        <span
          className={`shrink-0 font-mono text-[11px] tabular-nums ${
            checked ? "font-semibold text-[#121417]" : "text-[#6B7280]"
          }`}
        >
          {count}
        </span>
      )}
    </label>
  );
}

/**
 * Collapsible accordion section header with section-level Reset & +/- toggle.
 */
function FilterAccordion({
  title,
  defaultOpen = true,
  activeCount = 0,
  onResetSection,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="py-4 first:pt-2 last:pb-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex flex-1 items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <span className="font-display text-[13px] font-bold tracking-tight text-[#121417]">
              {title}
            </span>
            {activeCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#121417] px-1.5 font-mono text-[10px] font-semibold text-white">
                {activeCount}
              </span>
            )}
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-md text-[#4B5563] hover:bg-[#F3F5F8] hover:text-[#121417]">
            {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </span>
        </button>

        {activeCount > 0 && onResetSection && (
          <button
            type="button"
            onClick={onResetSection}
            className="text-[11px] font-medium text-[#6B7280] hover:text-[#DB2A27] transition cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {open && <div className="mt-2.5">{children}</div>}
    </div>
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
  const [selectedCats, setSelectedCats] = useState(() =>
    activeCategorySlug ? [activeCategorySlug] : []
  );
  const [selectedSubs, setSelectedSubs] = useState(() =>
    activeSubcategorySlug ? [activeSubcategorySlug] : []
  );

  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showAllCollections, setShowAllCollections] = useState(false);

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

  const visibleCategories = useMemo(
    () =>
      categories.filter(
        (c) => (catCounts.get(c.slug) || 0) > 0 || selectedCats.includes(c.slug)
      ),
    [categories, catCounts, selectedCats]
  );

  const visibleSubcategories = useMemo(() => {
    const base =
      selectedCats.length === 0
        ? subcategories
        : subcategories.filter((s) => selectedCats.includes(s.category?.slug));
    return base.filter(
      (s) => (subCounts.get(s.slug) || 0) > 0 || selectedSubs.includes(s.slug)
    );
  }, [subcategories, selectedCats, subCounts, selectedSubs]);

  const displayedSubcategories =
    showAllCollections || visibleSubcategories.length <= COLLAPSED_LIST_LIMIT
      ? visibleSubcategories
      : visibleSubcategories.slice(0, COLLAPSED_LIST_LIMIT);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      if (selectedCats.length > 0 && !selectedCats.includes(p.category?.slug)) {
        return false;
      }
      if (selectedSubs.length > 0 && !selectedSubs.includes(p.subcategory?.slug)) {
        return false;
      }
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
  }, [initialProducts, search, selectedCats, selectedSubs, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasAnyFilter = Boolean(
    search ||
      selectedCats.length > 0 ||
      selectedSubs.length > 0 ||
      sortBy !== "default"
  );

  function resetAllFilters() {
    setSearch("");
    setSelectedCats([]);
    setSelectedSubs([]);
    setSortBy("default");
    setPage(1);
  }

  function handleToggleCategory(slug) {
    setSelectedCats((prev) => {
      const nextCats = toggleArrayValue(prev, slug);
      if (nextCats.length > 0) {
        const allowedSubSlugs = new Set(
          subcategories
            .filter((s) => nextCats.includes(s.category?.slug))
            .map((s) => s.slug)
        );
        setSelectedSubs((subs) => subs.filter((s) => allowedSubSlugs.has(s)));
      }
      return nextCats;
    });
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
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE0E7] bg-white px-4 py-3 shadow-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#121417]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#DB2A27]" />
          <span>{mobileFiltersOpen ? "Hide Filters" : "Filter Catalogue"}</span>
        </button>

        <span className="text-xs text-slate-500">
          <strong className="text-[#121417]">{filtered.length}</strong> fittings
        </span>
      </div>

      {/* Left Sticky Checkbox + Accordion Filter Sidebar */}
      <aside
        className={`lg:col-span-3 lg:sticky lg:top-24 ${
          mobileFiltersOpen ? "block" : "hidden lg:block"
        }`}
      >
        <div className="overflow-hidden rounded-3xl border border-[#DCE0E7] bg-white shadow-[0_14px_38px_-20px_rgba(18,20,23,0.14)]">
          {/* Top Bar + Active Chips Inside Sidebar (matches Filters / Clear All pattern) */}
          <div className="border-b border-[#ECEEF2] bg-[#F8F9FB] px-5 py-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#121417]" />
                <h2 className="font-display text-sm font-bold tracking-tight text-[#121417]">
                  Filters
                </h2>
              </div>

              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#DB2A27] underline decoration-[#DB2A27]/40 underline-offset-4 hover:decoration-[#DB2A27] cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {hasAnyFilter && (
              <div className="flex flex-wrap gap-1.5">
                {selectedCats.map((slug) => {
                  const cat = categories.find((c) => c.slug === slug);
                  return (
                    <ActiveFilterChip
                      key={`sb-cat-${slug}`}
                      label={`Category: ${cat?.name || slug}`}
                      onRemove={() => handleToggleCategory(slug)}
                    />
                  );
                })}
                {selectedSubs.map((slug) => {
                  const sub = subcategories.find((s) => s.slug === slug);
                  return (
                    <ActiveFilterChip
                      key={`sb-sub-${slug}`}
                      label={`Series: ${sub?.name || slug}`}
                      onRemove={() => {
                        setSelectedSubs((prev) => toggleArrayValue(prev, slug));
                        setPage(1);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Search Input */}
          <div className="border-b border-[#ECEEF2] px-5 py-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
              <input
                id="catalog-search-input"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search SKU or model..."
                className="w-full rounded-xl border border-[#DCE0E7] bg-[#F6F7F9] py-2 pl-9 pr-8 text-xs font-medium text-[#121417] placeholder:text-[#6B7280] focus:border-[#121417] focus:bg-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B7280] hover:text-[#121417]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Accordion Groups */}
          <div className="divide-y divide-[#ECEEF2] px-5 py-2">
            {/* Categories Accordion */}
            <FilterAccordion
              title="Category"
              defaultOpen
              activeCount={selectedCats.length}
              onResetSection={() => {
                setSelectedCats([]);
                setSelectedSubs([]);
                setPage(1);
              }}
            >
              <div className="space-y-0.5">
                {visibleCategories.map((cat) => (
                  <CheckboxFilterRow
                    key={cat._id}
                    label={cat.name}
                    count={catCounts.get(cat.slug) || 0}
                    checked={selectedCats.includes(cat.slug)}
                    onChange={() => handleToggleCategory(cat.slug)}
                  />
                ))}
              </div>
            </FilterAccordion>

            {/* Collections Accordion with + View More Toggle */}
            {visibleSubcategories.length > 0 && (
              <FilterAccordion
                title="Collection / Series"
                defaultOpen
                activeCount={selectedSubs.length}
                onResetSection={() => {
                  setSelectedSubs([]);
                  setPage(1);
                }}
              >
                <div className="space-y-0.5">
                  {displayedSubcategories.map((sub) => (
                    <CheckboxFilterRow
                      key={sub._id}
                      label={sub.name}
                      count={subCounts.get(sub.slug) || 0}
                      badge={sub.isNew2026 ? "2026" : ""}
                      checked={selectedSubs.includes(sub.slug)}
                      onChange={() => {
                        setSelectedSubs((prev) => toggleArrayValue(prev, sub.slug));
                        setPage(1);
                      }}
                    />
                  ))}
                </div>

                {visibleSubcategories.length > COLLAPSED_LIST_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllCollections((v) => !v)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#DB2A27] hover:underline cursor-pointer"
                  >
                    {showAllCollections
                      ? "− Show Less"
                      : `+ View All ${visibleSubcategories.length}`}
                  </button>
                )}
              </FilterAccordion>
            )}
          </div>
        </div>
      </aside>

      {/* Right Products Column */}
      <div className="lg:col-span-9 min-w-0 space-y-6">
        {/* Compact Top Results & Active Filter Chips Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E8EE] bg-white px-5 py-3.5 shadow-[0_8px_24px_-16px_rgba(18,20,23,0.08)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#4B5563]">
              Showing <strong className="text-[#121417]">{filtered.length}</strong> bath fittings
            </span>

            {selectedCats.map((slug) => {
              const cat = categories.find((c) => c.slug === slug);
              return (
                <ActiveFilterChip
                  key={`chip-cat-${slug}`}
                  label={cat?.name || slug}
                  onRemove={() => handleToggleCategory(slug)}
                />
              );
            })}

            {selectedSubs.map((slug) => {
              const sub = subcategories.find((s) => s.slug === slug);
              return (
                <ActiveFilterChip
                  key={`chip-sub-${slug}`}
                  label={sub?.name || slug}
                  onRemove={() => {
                    setSelectedSubs((prev) => toggleArrayValue(prev, slug));
                    setPage(1);
                  }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <label htmlFor="catalog-sort-select" className="text-xs text-[#4B5563]">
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
              className="rounded-xl border border-[#DCE0E7] bg-[#F6F7F9] px-3 py-1.5 text-xs font-medium text-[#121417] focus:border-[#121417] focus:bg-white focus:outline-none"
            >
              <option value="default">Featured Order</option>
              <option value="new-first">2026–27 Releases First</option>
              <option value="name-asc">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {pagedItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pagedItems.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                showMrpGlobally={showMrpGlobally}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#E2E4E8] bg-white p-12 text-center shadow-xs">
            <p className="font-display text-lg font-bold text-[#121417]">
              No matching bath fittings found
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Try clearing one of your selected checkboxes or searching another SKU code.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#DB2A27] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B91E1C] transition cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E4E8] pt-6">
            <p className="text-xs font-mono text-slate-500">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#121417] disabled:opacity-40 hover:border-[#DB2A27] transition cursor-pointer"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (n) =>
                    n === 1 ||
                    n === totalPages ||
                    Math.abs(n - currentPage) <= 1
                )
                .map((n, idx, arr) => {
                  const showEllipsis = idx > 0 && n - arr[idx - 1] > 1;
                  return (
                    <span key={n} className="inline-flex items-center gap-1.5">
                      {showEllipsis && (
                        <span className="px-1 text-xs text-slate-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePageChange(n)}
                        className={`h-9 min-w-[36px] rounded-xl px-2.5 text-xs font-semibold transition cursor-pointer ${
                          n === currentPage
                            ? "bg-[#DB2A27] text-white"
                            : "border border-[#E2E4E8] bg-white text-[#121417] hover:border-[#DB2A27]"
                        }`}
                      >
                        {n}
                      </button>
                    </span>
                  );
                })}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="rounded-xl border border-[#E2E4E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#121417] disabled:opacity-40 hover:border-[#DB2A27] transition cursor-pointer"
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

function ActiveFilterChip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE0E7] bg-[#F8F9FB] px-3 py-1 text-[11px] font-semibold text-[#121417] hover:border-[#DB2A27] hover:text-[#DB2A27] transition cursor-pointer"
    >
      <span>{label}</span>
      <X className="h-3 w-3" />
    </button>
  );
}
