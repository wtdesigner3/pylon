"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderTree,
  Layers,
  Package,
  MessageSquareQuote,
  FileText,
  Home,
  PhoneCall,
  Image as ImageIcon,
  FolderOpen,
  Users,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import PylonBrandMark from "@/components/core/PylonBrandMark";
import { useAuth } from "@/context/AuthContext";

const NAV_GROUPS = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Catalogue & Leads",
    items: [
      { label: "Categories", href: "/dashboard/categories", icon: FolderTree, module: "categories" },
      { label: "Collections", href: "/dashboard/collections", icon: Layers, module: "categories" },
      { label: "Products", href: "/dashboard/products", icon: Package, module: "products" },
      { label: "Enquiries", href: "/dashboard/enquiries", icon: MessageSquareQuote, module: "enquiries" },
    ],
  },
  {
    title: "Website Content",
    items: [
      { label: "Home CMS", href: "/dashboard/home", icon: Home, module: "home" },
      { label: "Design Journal", href: "/dashboard/blogs", icon: FileText, module: "blogs" },
      { label: "Contact CMS", href: "/dashboard/contact", icon: PhoneCall, module: "contact_cms" },
      { label: "Page Banners", href: "/dashboard/page-banners", icon: ImageIcon, superAdminOnly: true },
      { label: "Media Manager", href: "/dashboard/files", icon: FolderOpen, module: "file_manager" },
    ],
  },
  {
    title: "System & Admin",
    items: [
      { label: "Users & Roles", href: "/dashboard/users", icon: Users, superAdminOnly: true },
      { label: "Global Settings", href: "/dashboard/settings", icon: Settings, module: "global_settings" },
      { label: "SEO & Security", href: "/dashboard/seo-system", icon: ShieldCheck, superAdminOnly: true },
    ],
  },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const { user, hasPermission } = useAuth();

  const canAccess = (item) => {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    if (item.superAdminOnly) return false;
    if (!item.module) return true;
    return hasPermission(item.module, "read");
  };

  const navBody = (
    <div className="flex h-full flex-col bg-[#121417] text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <PylonBrandMark variant="light" compact={collapsed} href="/dashboard" />
        <button
          type="button"
          onClick={() => setCollapsed?.((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Dashboard Navigation">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(canAccess);
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              {!collapsed && (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  {group.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen?.(false)}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#DB2A27] text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span>View Live Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 border-r border-white/10 transition-all duration-200 ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{navBody}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-68 h-full" onClick={(e) => e.stopPropagation()}>
            {navBody}
          </div>
        </div>
      )}
    </>
  );
}
