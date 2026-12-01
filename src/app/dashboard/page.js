"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  ArrowRight,
  FolderTree,
  Layers,
  MessageSquareQuote,
  Package,
  FileText,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [statsData, setStatsData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/stats").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/analytics/stats").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([s, a]) => {
        if (s?.stats) setStatsData(s);
        if (a?.success) setAnalytics(a);
      })
      .finally(() => setLoading(false));
  }, []);

  const s = statsData?.stats || {};
  const recent = statsData?.recentEnquiries || [];

  const cards = [
    {
      label: "Total Products",
      value: s.products ?? "—",
      icon: Package,
      href: "/dashboard/products",
      accent: "text-[#DB2A27] bg-[#DB2A27]/10",
    },
    {
      label: "Collections",
      value: s.subcategories ?? "—",
      icon: Layers,
      href: "/dashboard/collections",
      accent: "text-slate-700 bg-slate-100",
    },
    {
      label: "Categories",
      value: s.categories ?? "—",
      icon: FolderTree,
      href: "/dashboard/categories",
      accent: "text-indigo-700 bg-indigo-100",
    },
    {
      label: "Unread Enquiries",
      value: s.unreadEnquiries ?? "—",
      sub: `${s.enquiries ?? 0} total leads`,
      icon: MessageSquareQuote,
      href: "/dashboard/enquiries",
      accent: "text-[#DB2A27] bg-red-50",
    },
    {
      label: "30-Day Page Views",
      value: analytics?.totalVisits ?? "—",
      icon: TrendingUp,
      href: "/dashboard/seo-system",
      accent: "text-emerald-700 bg-emerald-100",
    },
    {
      label: "Published Blogs",
      value: s.blogs ?? "—",
      icon: FileText,
      href: "/dashboard/blogs",
      accent: "text-amber-700 bg-amber-100",
    },
  ];

  const chartData = (analytics?.daily || []).map((d) => ({
    date: d._id?.slice(5) || "",
    views: d.views || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#121417]">
            Welcome back, {user?.name || "Admin"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Live overview of Pylon Bath Fittings catalogue, leads, and website traffic.
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link
            href="/dashboard/products"
            className="rounded-xl bg-[#DB2A27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91E1C]"
          >
            Manage Products
          </Link>
          <Link
            href="/dashboard/enquiries"
            className="rounded-xl border border-[#E2E4E8] bg-white px-4 py-2 text-xs font-semibold text-[#121417] hover:border-[#DB2A27]"
          >
            View Enquiries
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-[#DB2A27]/40 hover:shadow-md">
                <CardContent className="p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{c.label}</p>
                    <p className="mt-1.5 font-display text-2xl font-extrabold text-[#121417]">
                      {loading ? "…" : c.value}
                    </p>
                    {c.sub && <p className="mt-0.5 text-[11px] text-slate-400">{c.sub}</p>}
                  </div>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${c.accent}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Traffic Chart + Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Public Website Traffic (Last 30 Days)</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily visitor impressions across public product & journal pages
              </p>
            </div>
          </CardHeader>
          <CardContent className="h-72">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="pylonViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DB2A27" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#DB2A27" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="#DB2A27"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#pylonViews)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Traffic data will populate as visitors browse the live website.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Enquiries</CardTitle>
            <Link
              href="/dashboard/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#DB2A27] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recent.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {recent.map((enq) => (
                  <li key={enq._id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#121417]">
                          {enq.name}{" "}
                          <span className="font-normal text-slate-500">· {enq.phone}</span>
                        </p>
                        <p className="truncate text-[11px] text-slate-500 mt-0.5">
                          {enq.productName || enq.enquiryType || "General Enquiry"} — {enq.message}
                        </p>
                      </div>
                      <Badge
                        variant={
                          enq.status === "new"
                            ? "destructive"
                            : enq.status === "replied"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {enq.status || "new"}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-12 text-center text-xs text-slate-400">
                No enquiries recorded yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
