"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Download,
  Menu,
  Search,
  X,
} from "lucide-react";
import PylonBrandMark from "@/components/core/PylonBrandMark";
import { useEnquiryModal } from "@/components/core/EnquiryModalProvider";
import CollectionMegaMenu from "@/components/layout/CollectionMegaMenu";

export default function Header({ settings, categories = [], subcategories = [] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openEnquiryModal } = useEnquiryModal();

  const [menuState, setMenuState] = useState({ kind: null, path: "" });
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [mobileCatId, setMobileCatId] = useState(null);

  const mobileOpen = menuState.kind === "mobile" && menuState.path === pathname;
  const megaOpen = menuState.kind === "mega" && menuState.path === pathname;
  const searchOpen = menuState.kind === "search" && menuState.path === pathname;

  const setMegaOpen = (val) =>
    setMenuState((prev) => {
      const nextBool = typeof val === "function" ? val(prev.kind === "mega" && prev.path === pathname) : val;
      return nextBool ? { kind: "mega", path: pathname } : { kind: null, path: "" };
    });
  const setMobileOpen = (val) =>
    setMenuState((prev) => {
      const nextBool = typeof val === "function" ? val(prev.kind === "mobile" && prev.path === pathname) : val;
      return nextBool ? { kind: "mobile", path: pathname } : { kind: null, path: "" };
    });
  const setSearchOpen = (val) =>
    setMenuState((prev) => {
      const nextBool = typeof val === "function" ? val(prev.kind === "search" && prev.path === pathname) : val;
      return nextBool ? { kind: "search", path: pathname } : { kind: null, path: "" };
    });

  const headerRef = useRef(null);
  const megaRef = useRef(null);
  const megaTimerRef = useRef(null);
  const searchInputRef = useRef(null);

  const catalogueUrl = settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";

  const openMegaOnHover = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    setMegaOpen(true);
  };

  const closeMegaWithDelay = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    megaTimerRef.current = setTimeout(() => {
      setMenuState({ kind: null, path: "" });
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    };
  }, []);

  // Close open header menus / search bar on outside click or Escape
  useEffect(() => {
    if (!megaOpen && !searchOpen) return;
    const onDown = (e) => {
      if (megaOpen && megaRef.current && !megaRef.current.contains(e.target)) {
        setMenuState({ kind: null, path: "" });
      }
      if (searchOpen && headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuState({ kind: null, path: "" });
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuState({ kind: null, path: "" });
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [megaOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  // Debounced SKU / product search via API
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&active=true&page=1&limit=6`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(Array.isArray(data?.items) ? data.items : []);
        }
      } catch {
        // Ignore abort / offline errors gracefully
      } finally {
        setSearching(false);
      }
    }, 240);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  const visibleResults = query.trim().length >= 2 ? results : [];

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(trimmed)}`);
  }

  // Group subcategories under active categories
  const grouped = categories.map((cat) => ({
    ...cat,
    collections: subcategories.filter(
      (sub) => (sub.category?._id || sub.category)?.toString() === cat._id?.toString()
    ),
  }));

  const linkClass = (active) =>
    `text-[11px] font-medium uppercase tracking-[0.2em] transition ${
      active
        ? "text-white underline decoration-[#DB2A27] decoration-2 underline-offset-8"
        : "text-slate-300 hover:text-white"
    }`;

  return (
    <header
      ref={headerRef}
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0B0C0E]/95 text-white backdrop-blur-md"
    >
      {/* Desktop Symmetrical Split Header (Centered Logo Concept) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hidden lg:grid lg:grid-cols-3 lg:items-center h-16">
          {/* Left Menu */}
          <nav className="justify-self-start flex items-center gap-7" aria-label="Left Navigation">
            <Link href="/about" className={linkClass(pathname === "/about")}>
              About
            </Link>

            {/* Collections Mega-Menu Trigger */}
            <div
              className="relative flex h-16 items-center"
              ref={megaRef}
              onMouseEnter={openMegaOnHover}
              onMouseLeave={closeMegaWithDelay}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
                className={`inline-flex items-center gap-1 cursor-pointer ${linkClass(
                  megaOpen ||
                    pathname.startsWith("/products") ||
                    pathname.startsWith("/category") ||
                    pathname.startsWith("/product-detail")
                )}`}
              >
                <span>Collection</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${megaOpen ? "rotate-180 text-[#DB2A27]" : ""}`} />
              </button>

              {megaOpen && (
                <CollectionMegaMenu
                  groupedCategories={grouped}
                  catalogueUrl={catalogueUrl}
                  onClose={() => setMegaOpen(false)}
                />
              )}
            </div>

            <a
              href={catalogueUrl}
              download
              title="Download 2026–27 Catalogue PDF"
              className={`inline-flex items-center gap-1.5 ${linkClass(false)}`}
            >
              <span>Catalogue</span>
              <Download className="h-3 w-3 opacity-80" />
            </a>
          </nav>

          {/* Centered Brand Logo */}
          <div className="justify-self-center flex items-center">
            <PylonBrandMark variant="light" href="/" />
          </div>

          {/* Right Menu + Minimal Actions */}
          <nav className="justify-self-end flex items-center gap-6" aria-label="Right Navigation">
            <Link href="/blogs" className={linkClass(pathname.startsWith("/blogs") || pathname.startsWith("/blog-detail"))}>
              Journal
            </Link>

            <Link href="/contact" className={linkClass(pathname === "/contact")}>
              Contact
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Close product search" : "Search products or SKU codes"}
              aria-expanded={searchOpen}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200 cursor-pointer ${
                searchOpen
                  ? "bg-white/15 text-white ring-1 ring-[#DB2A27]/70"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Search
                className={`h-4 w-4 transition-all duration-200 ${
                  searchOpen ? "scale-75 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"
                }`}
              />
              <X
                className={`absolute h-4 w-4 transition-all duration-200 ${
                  searchOpen ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-90 opacity-0"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => openEnquiryModal({ enquiryType: "general" })}
              className="inline-flex items-center gap-1.5 rounded border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:border-[#DB2A27] hover:bg-[#DB2A27] transition"
            >
              Enquire
              <ArrowRight className="h-3 w-3" />
            </button>
          </nav>
        </div>

        {/* Mobile Header (Hamburger | Centered Logo | Search) */}
        <div className="grid grid-cols-3 items-center h-16 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="justify-self-start inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="justify-self-center">
            <PylonBrandMark variant="light" href="/" />
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close product search" : "Search products or SKU codes"}
            aria-expanded={searchOpen}
            className={`relative justify-self-end inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-200 ${
              searchOpen
                ? "border-[#DB2A27] bg-white/10 text-white"
                : "border-white/15 text-slate-200 hover:border-[#DB2A27] hover:text-white"
            }`}
          >
            <Search
              className={`h-4 w-4 transition-all duration-200 ${
                searchOpen ? "scale-75 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"
              }`}
            />
            <X
              className={`absolute h-4 w-4 transition-all duration-200 ${
                searchOpen ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-90 opacity-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expandable SKU & Product Quick Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <>
            {/* Subtle click-away backdrop */}
            <motion.div
              key="header-search-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={() => setSearchOpen(false)}
              aria-hidden="true"
              className="fixed inset-x-0 top-16 bottom-0 z-30 bg-[#0B0C0E]/35 backdrop-blur-[1px]"
            />

            {/* Floating Search Bar Strip (Zero Layout Shift) */}
            <motion.div
              key="header-search-panel"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full z-40 border-t border-white/10 border-b border-white/10 bg-[#101216]/95 px-4 py-4 text-[#121417] backdrop-blur-xl shadow-[0_24px_48px_-12px_rgba(0,0,0,0.65)]"
            >
              <div className="relative mx-auto max-w-3xl">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by product name or SKU (e.g. TT-1001, Diverter, Aura, Floor Drainer)..."
                    className={`w-full rounded-xl border border-[#E2E4E8] bg-white py-2.5 pl-10 text-sm text-[#121417] transition-all focus:border-[#DB2A27] focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/20 [&::-webkit-search-cancel-button]:appearance-none ${
                      query ? "pr-28" : "pr-22"
                    }`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search query"
                      className="absolute right-[80px] rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-lg bg-[#DB2A27] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B91E1C] cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                <AnimatePresence>
                  {query.trim().length >= 2 && (
                    <motion.div
                      key="header-search-results"
                      initial={{ opacity: 0, y: -8, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.99 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-0 top-full mt-3 z-50 max-h-[65vh] overflow-y-auto rounded-2xl border border-[#E2E4E8] bg-white p-2 shadow-2xl"
                    >
                      {searching ? (
                        <p className="px-3 py-2 text-xs text-slate-500">Searching Pylon catalogue...</p>
                      ) : visibleResults.length > 0 ? (
                        <ul className="divide-y divide-slate-100">
                          {visibleResults.map((item) => (
                            <li key={item._id} className="group/search relative">
                              <Link
                                href={`/product-detail/${item.slug}`}
                                onClick={() => setSearchOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#F6F7F8] transition"
                              >
                                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F6F7F8] border border-slate-200">
                                  {item.image && (
                                    <Image
                                      src={item.image}
                                      alt={item.name}
                                      fill
                                      unoptimized
                                      loading="eager"
                                      sizes="40px"
                                      className="object-contain p-1"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-[#121417] group-hover/search:text-[#DB2A27] transition">{item.name}</p>
                                  <p className="truncate text-xs text-slate-500">
                                    {item.subcategory?.name || item.category?.name || "Bath Fitting"}
                                    {item.sku ? ` · ${item.sku}` : ""}
                                  </p>
                                </div>
                              </Link>
                              {item.image && (
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute right-3 top-1/2 z-50 hidden w-36 -translate-y-1/2 rounded-2xl border border-[#E2E4E8] bg-white p-2 shadow-2xl opacity-0 scale-95 transition-all duration-150 lg:group-hover/search:opacity-100 lg:group-hover/search:scale-100 lg:block"
                                >
                                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#F4F6F9] to-[#E8ECEF]">
                                    <Image
                                      src={item.image}
                                      alt={item.name}
                                      fill
                                      unoptimized
                                      loading="eager"
                                      sizes="130px"
                                      className="object-contain p-2"
                                    />
                                  </div>
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-500">
                          <span>No exact match shown.</span>
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="font-semibold text-[#DB2A27] hover:underline"
                          >
                            Search all products for “{query.trim()}” →
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0B0C0E] px-4 py-5 max-h-[82vh] overflow-y-auto space-y-5 text-white">
          <div className="flex flex-col space-y-2">
            {[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "All Collections", href: "/products" },
              { label: "Journal", href: "/blogs" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-xs uppercase tracking-[0.18em] font-medium ${
                  pathname === item.href
                    ? "bg-[#DB2A27]/15 text-white border border-[#DB2A27]/40 font-semibold"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={catalogueUrl}
              download
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs uppercase tracking-[0.18em] font-medium text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <span>2026–27 Catalogue (PDF)</span>
              <Download className="h-3.5 w-3.5 text-[#DB2A27]" />
            </a>
          </div>

          {grouped.filter((c) => c.collections.length > 0 || c.productCount > 0).length > 0 && (
            <div className="space-y-3 border-t border-white/10 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Categories &amp; Collections
              </p>
              <div className="grid grid-cols-1 gap-2">
                {grouped
                  .filter((c) => c.collections.length > 0 || c.productCount > 0)
                  .map((cat) => {
                    const isOpen = mobileCatId === cat._id;
                    return (
                      <div
                        key={cat._id}
                        className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setMobileCatId(isOpen ? null : cat._id)}
                          className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-white"
                        >
                          <span>{cat.name}</span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                            {cat.collections.length} series
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                          </span>
                        </button>
                        {isOpen && (
                          <div className="border-t border-white/10 bg-white/[0.02] px-2 py-2 space-y-1">
                            <ul className="divide-y divide-white/[0.06]">
                              {cat.collections.map((sub) => {
                                const isSubActive = pathname === `/products/${sub.slug}`;
                                return (
                                  <li key={sub._id}>
                                    <Link
                                      href={`/products/${sub.slug}`}
                                      onClick={() => setMobileOpen(false)}
                                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                                        isSubActive
                                          ? "bg-[#DB2A27]/15 font-semibold text-white"
                                          : "font-medium text-slate-200 hover:bg-white/5 hover:text-white"
                                      }`}
                                    >
                                      <span className="truncate">{sub.name}</span>
                                      <span className="inline-flex items-center gap-2 shrink-0">
                                        {sub.isNew2026 ? (
                                          <span className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                                            2026
                                          </span>
                                        ) : sub.productCount > 0 ? (
                                          <span className="font-mono text-[10px] text-slate-400">
                                            {sub.productCount}
                                          </span>
                                        ) : null}
                                        <ArrowRight className="h-3 w-3 text-slate-400" />
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                            <div className="border-t border-white/10 px-2.5 pt-2 pb-1">
                              <Link
                                href={`/category/${cat.slug}`}
                                onClick={() => setMobileOpen(false)}
                                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#DB2A27] hover:text-white transition"
                              >
                                <span>View All {cat.name}</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <a
              href={catalogueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2.5 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5 text-[#DB2A27]" />
              Catalogue
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openEnquiryModal({ enquiryType: "general" });
              }}
              className="inline-flex items-center justify-center rounded-xl bg-[#DB2A27] px-3 py-2.5 text-xs font-semibold text-white"
            >
              Get Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
