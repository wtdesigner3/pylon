"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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

export default function Header({ settings, categories = [], subcategories = [] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openEnquiryModal } = useEnquiryModal();

  const [menuState, setMenuState] = useState({ kind: null, path: "" });
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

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

  const megaRef = useRef(null);
  const searchInputRef = useRef(null);

  const catalogueUrl = settings?.catalogueUrl || "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf";

  // Close mega menu on outside click
  useEffect(() => {
    if (!megaOpen) return;
    const onDown = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMenuState({ kind: null, path: "" });
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [megaOpen]);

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
            <div className="relative" ref={megaRef}>
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
                className={`inline-flex items-center gap-1 ${linkClass(
                  pathname.startsWith("/products") ||
                    pathname.startsWith("/category") ||
                    pathname.startsWith("/product-detail")
                )}`}
              >
                <span>Collection</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
              </button>

              {megaOpen && (
                <div className="fixed inset-x-0 top-16 mx-auto max-w-6xl px-4 z-50 pt-2">
                  <div className="rounded-3xl border border-[#E2E4E8] bg-white p-6 text-[#121417] shadow-2xl">
                    <div className="mb-4 flex items-center justify-between border-b border-[#E2E4E8] pb-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#DB2A27]">
                          Explore Complete Range
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#121417]">
                          Faucets, Showers, Accessories & Architectural Drainers
                        </h3>
                      </div>
                      <Link
                        href="/products"
                        onClick={() => setMegaOpen(false)}
                        className="rounded-full bg-[#DB2A27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91E1C] transition"
                      >
                        View All Products
                      </Link>
                    </div>

                    {grouped.length > 0 ? (
                      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {grouped.map((cat) => (
                          <div key={cat._id} className="space-y-2.5">
                            <Link
                              href={`/category/${cat.slug}`}
                              onClick={() => setMegaOpen(false)}
                              className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#121417] hover:text-[#DB2A27]"
                            >
                              {cat.name}
                            </Link>
                            <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-2">
                              {cat.collections.map((sub) => (
                                <li key={sub._id}>
                                  <Link
                                    href={`/products/${sub.slug}`}
                                    onClick={() => setMegaOpen(false)}
                                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs text-slate-600 hover:bg-[#F6F7F8] hover:text-[#DB2A27] transition"
                                  >
                                    <span className="truncate">{sub.name}</span>
                                    {sub.isNew2026 ? (
                                      <span className="inline-flex items-center gap-0.5 rounded bg-[#DB2A27]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#DB2A27]">
                                        2026
                                      </span>
                                    ) : sub.productCount > 0 ? (
                                      <span className="text-[11px] text-slate-400">{sub.productCount}</span>
                                    ) : null}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-sm text-slate-500">
                        <Link
                          href="/products"
                          onClick={() => setMegaOpen(false)}
                          className="font-semibold text-[#DB2A27] hover:underline"
                        >
                          Browse Full Pylon Product Catalogue →
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link href="/catalogue" className={linkClass(pathname === "/catalogue")}>
              Catalogue
            </Link>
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
              aria-label="Search products or SKU codes"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              <Search className="h-4 w-4" />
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
            aria-label="Search products or SKU codes"
            className="justify-self-end inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 hover:border-[#DB2A27] hover:text-white"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Expandable SKU & Product Quick Search Bar */}
      {searchOpen && (
        <div className="border-t border-white/10 bg-[#121417] px-4 py-3 text-[#121417]">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by product name or SKU (e.g. TT-1001, Diverter, Aura, Floor Drainer)..."
                className="w-full rounded-xl border border-[#E2E4E8] bg-white py-2.5 pl-10 pr-24 text-sm text-[#121417] focus:border-[#DB2A27] focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 rounded-lg bg-[#DB2A27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91E1C]"
              >
                Search
              </button>
            </form>

            {query.trim().length >= 2 && (
              <div className="mt-2 rounded-2xl border border-[#E2E4E8] bg-white p-2 shadow-lg">
                {searching ? (
                  <p className="px-3 py-2 text-xs text-slate-500">Searching Pylon catalogue...</p>
                ) : visibleResults.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {visibleResults.map((item) => (
                      <li key={item._id}>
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
                                sizes="40px"
                                className="object-contain p-1"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#121417]">{item.name}</p>
                            <p className="truncate text-xs text-slate-500">
                              {item.subcategory?.name || item.category?.name || "Bath Fitting"}
                              {item.sku ? ` · ${item.sku}` : ""}
                            </p>
                          </div>
                        </Link>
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
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0B0C0E] px-4 py-5 max-h-[82vh] overflow-y-auto space-y-5 text-white">
          <div className="flex flex-col space-y-2">
            {[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "All Collections", href: "/products" },
              { label: "2026–27 Catalogue", href: "/catalogue" },
              { label: "Journal", href: "/blogs" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2.5 text-xs uppercase tracking-[0.18em] font-medium ${
                  pathname === item.href
                    ? "bg-[#DB2A27]/15 text-white border border-[#DB2A27]/40 font-semibold"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {grouped.length > 0 && (
            <div className="space-y-3 border-t border-white/10 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Categories
              </p>
              <div className="grid grid-cols-1 gap-2">
                {grouped.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/category/${cat.slug}`}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-white"
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] text-slate-400">{cat.collections.length} series</span>
                  </Link>
                ))}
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
