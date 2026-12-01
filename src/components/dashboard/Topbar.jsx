"use client";

import Link from "next/link";
import { LogOut, Menu, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Topbar({ onOpenMobile }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E4E8] bg-white/95 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open dashboard menu"
          className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#E2E4E8] text-slate-700"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="font-display text-sm font-bold text-[#121417]">
            Pylon Bath Fittings CMS
          </p>
          <p className="hidden sm:block text-[11px] text-slate-500">
            Unified Catalog, Lead Desk & SEO Administration
          </p>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2.5 rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3 py-1.5 hover:border-[#DB2A27]/40 transition"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DB2A27] text-white text-xs font-bold">
              {(user.name || "A").charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#121417]">{user.name}</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#DB2A27]">
                {user.role}
              </p>
            </div>
            <User className="h-3.5 w-3.5 text-slate-400 sm:hidden" />
          </Link>

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2E4E8] px-3 text-xs font-semibold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
}
