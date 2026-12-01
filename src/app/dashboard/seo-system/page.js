"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  DatabaseBackup,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/dashboard/FormField";

const TABS = [
  { key: "audit", label: "SEO Audit" },
  { key: "redirects", label: "Redirects (301/302)" },
  { key: "errors", label: "404 Monitor" },
  { key: "logs", label: "Activity Logs" },
  { key: "security", label: "Security & IP Guard" },
  { key: "system", label: "System, Backup & Cache" },
];

export default function SeoSystemDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("audit");
  const [loading, setLoading] = useState(true);

  const [audit, setAudit] = useState(null);
  const [redirects, setRedirects] = useState([]);
  const [newRedirect, setNewRedirect] = useState({ from: "/", to: "/products", type: 301 });
  const [errors, setErrors] = useState([]);
  const [logs, setLogs] = useState([]);
  const [security, setSecurity] = useState({
    blockedIps: [],
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 15,
  });
  const [blockedIpsText, setBlockedIpsText] = useState("");
  const [maintenance, setMaintenance] = useState({
    isMaintenanceMode: false,
    maintenanceMessage: "",
    emergencyShutdown: false,
  });
  const [backups, setBackups] = useState([]);
  const [health, setHealth] = useState(null);
  const [working, setWorking] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [au, red, err, lg, sec, mnt, bkp, hlth] = await Promise.all([
        fetch("/api/seo-audit").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/system/redirects").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/system/errors").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/logs").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/security").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/system/maintenance").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/system/backup").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/system/health").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (au?.success) setAudit(au);
      if (red?.data) setRedirects(red.data);
      if (err?.data) setErrors(err.data);
      if (lg?.data) setLogs(lg.data);
      if (sec?.data) {
        setSecurity(sec.data);
        setBlockedIpsText((sec.data.blockedIps || []).join("\n"));
      }
      if (mnt?.data) setMaintenance(mnt.data);
      if (bkp?.logs) setBackups(bkp.logs);
      if (hlth?.success) setHealth(hlth);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function addRedirect(e) {
    e.preventDefault();
    setWorking(true);
    try {
      const res = await fetch("/api/system/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newRedirect, type: Number(newRedirect.type) || 301 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(data.error || "Invalid redirect rule", "error");
      showToast("Redirect added", "success");
      setNewRedirect({ from: "/", to: "/products", type: 301 });
      loadAll();
    } finally {
      setWorking(false);
    }
  }

  async function deleteRedirect(id) {
    const res = await fetch(`/api/system/redirects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Redirect removed", "success");
      loadAll();
    }
  }

  async function toggleErrorResolved(id, resolved) {
    const res = await fetch("/api/system/errors", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, resolved }),
    });
    if (res.ok) loadAll();
  }

  async function saveSecurity(e) {
    e.preventDefault();
    setWorking(true);
    try {
      const blockedIps = blockedIpsText
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/security", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockedIps,
          maxLoginAttempts: Number(security.maxLoginAttempts) || 5,
          lockoutDurationMinutes: Number(security.lockoutDurationMinutes) || 15,
        }),
      });
      if (!res.ok) return showToast("Failed to save security settings", "error");
      showToast("Security policy updated", "success");
      loadAll();
    } finally {
      setWorking(false);
    }
  }

  async function saveMaintenance(e) {
    e.preventDefault();
    setWorking(true);
    try {
      const res = await fetch("/api/system/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(maintenance),
      });
      if (!res.ok) return showToast("Failed to update maintenance mode", "error");
      showToast("Maintenance mode updated", "success");
    } finally {
      setWorking(false);
    }
  }

  async function triggerBackup() {
    setWorking(true);
    try {
      const res = await fetch("/api/system/backup", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(data.error || "Backup failed", "error");
      const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.fileName || "pylon-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${data.totalDocs} records cleanly`, "success");
      loadAll();
    } finally {
      setWorking(false);
    }
  }

  async function purgeCache() {
    setWorking(true);
    try {
      const res = await fetch("/api/system/cache", { method: "POST" });
      if (!res.ok) return showToast("Cache purge failed", "error");
      showToast("Next.js ISR cache revalidated", "success");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">SEO, Security & System Control</h1>
        <p className="text-xs text-slate-500">
          Super Admin diagnostic suite: metadata coverage, URL redirects, 404 log monitor, IP security, backups, and cache purge.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E2E4E8] pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.key
                ? "bg-[#DB2A27] text-white"
                : "border border-[#E2E4E8] bg-white text-slate-600 hover:border-[#DB2A27]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-xs text-slate-500">Loading diagnostic data...</p>}

      {!loading && tab === "audit" && audit && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Catalog SEO Health Score: {audit.score}%</CardTitle>
              <p className="text-xs text-slate-500">
                {audit.failedChecks} findings across {audit.totalChecks} automated metadata & image checks
              </p>
            </div>
            <Badge variant={audit.score >= 85 ? "success" : "warning"}>{audit.score}%</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {(audit.issues || []).length === 0 ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 py-4">
                <CheckCircle2 className="h-4 w-4" />
                Every active product, category, collection, and article passes all SEO checks!
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {audit.issues.map((iss) => (
                  <li key={iss.id} className="flex items-center justify-between gap-4 py-2.5 text-xs">
                    <div>
                      <Badge variant={iss.severity === "high" ? "destructive" : "warning"} className="mr-2">
                        {iss.entity}
                      </Badge>
                      <span className="font-semibold text-[#121417]">{iss.name}</span>
                      <span className="ml-2 text-slate-500">— {iss.issue}</span>
                    </div>
                    <Link href={iss.link} className="font-semibold text-[#DB2A27] hover:underline shrink-0">
                      Fix →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && tab === "redirects" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Add URL Redirect Rule</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={addRedirect} className="grid gap-3 sm:grid-cols-12 items-end">
                <FormField label="From Path" className="sm:col-span-4">
                  <Input
                    required
                    value={newRedirect.from}
                    onChange={(e) => setNewRedirect((p) => ({ ...p, from: e.target.value }))}
                    placeholder="/old-slug"
                  />
                </FormField>
                <FormField label="To Path / URL" className="sm:col-span-5">
                  <Input
                    required
                    value={newRedirect.to}
                    onChange={(e) => setNewRedirect((p) => ({ ...p, to: e.target.value }))}
                    placeholder="/products/clean-slug"
                  />
                </FormField>
                <FormField label="Code" className="sm:col-span-2">
                  <select
                    value={newRedirect.type}
                    onChange={(e) => setNewRedirect((p) => ({ ...p, type: Number(e.target.value) }))}
                    className="h-9 w-full rounded-xl border border-[#E2E4E8] px-2 text-xs"
                  >
                    <option value={301}>301 Permanent</option>
                    <option value={302}>302 Temporary</option>
                  </select>
                </FormField>
                <Button type="submit" disabled={working} className="sm:col-span-1">
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <ul className="divide-y divide-slate-100 text-xs">
                {redirects.map((r) => (
                  <li key={r._id} className="flex items-center justify-between py-2.5">
                    <div className="font-mono">
                      <Badge variant="default" className="mr-2">{r.type}</Badge>
                      <span className="font-semibold">{r.from}</span> → <span className="text-[#DB2A27]">{r.to}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="text-red-600" onClick={() => deleteRedirect(r._id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
                {redirects.length === 0 && <p className="text-slate-400 py-4">No custom DB redirects configured yet.</p>}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && tab === "errors" && (
        <Card>
          <CardHeader>
            <CardTitle>404 Error Hits ({errors.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-100 text-xs">
              {errors.map((err) => (
                <li key={err._id} className="flex items-center justify-between py-2.5 gap-4">
                  <div>
                    <p className="font-mono font-semibold text-[#121417]">{err.path}</p>
                    <p className="text-slate-400">
                      {err.referrer ? `Ref: ${err.referrer}` : "Direct visit"} · {new Date(err.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={err.resolved ? "secondary" : "outline"}
                    onClick={() => toggleErrorResolved(err._id, !err.resolved)}
                  >
                    {err.resolved ? "Resolved" : "Mark Resolved"}
                  </Button>
                </li>
              ))}
              {errors.length === 0 && <p className="text-slate-400 py-4">No 404 routes logged yet.</p>}
            </ul>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "logs" && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Security & CMS Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-100 text-xs max-h-[500px] overflow-y-auto">
              {logs.map((l) => (
                <li key={l._id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <Badge variant="default" className="mr-2">{l.module}</Badge>
                    <span className="font-semibold">{l.action}</span>
                    {l.details && <span className="ml-2 text-slate-500">— {l.details}</span>}
                  </div>
                  <span className="text-slate-400 shrink-0">
                    {l.userEmail || l.ipAddress} · {new Date(l.createdAt).toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "security" && (
        <Card>
          <CardHeader>
            <CardTitle>Brute-Force & IP Blocking Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveSecurity} className="space-y-4 max-w-xl">
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="Max Failed Login Attempts">
                  <Input
                    type="number"
                    min={3}
                    max={20}
                    value={security.maxLoginAttempts || 5}
                    onChange={(e) => setSecurity((p) => ({ ...p, maxLoginAttempts: e.target.value }))}
                  />
                </FormField>
                <FormField label="Account Lockout (Minutes)">
                  <Input
                    type="number"
                    min={5}
                    max={1440}
                    value={security.lockoutDurationMinutes || 15}
                    onChange={(e) => setSecurity((p) => ({ ...p, lockoutDurationMinutes: e.target.value }))}
                  />
                </FormField>
              </div>
              <FormField label="Blocked IP Addresses (one per line)">
                <textarea
                  rows={4}
                  value={blockedIpsText}
                  onChange={(e) => setBlockedIpsText(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E4E8] p-3 font-mono text-xs"
                  placeholder="203.0.113.10"
                />
              </FormField>
              <Button type="submit" disabled={working}>
                <Save className="h-4 w-4" />
                Save Security Policy
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!loading && tab === "system" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Mode & Shutdown</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveMaintenance} className="space-y-4">
                <label className="flex items-center justify-between rounded-xl border border-[#E2E4E8] p-3.5 text-xs font-semibold">
                  <span>Enable Public Maintenance Screen</span>
                  <Switch
                    checked={Boolean(maintenance.isMaintenanceMode)}
                    onCheckedChange={(v) => setMaintenance((p) => ({ ...p, isMaintenanceMode: v }))}
                  />
                </label>
                <FormField label="Public Maintenance Notice">
                  <textarea
                    rows={3}
                    value={maintenance.maintenanceMessage || ""}
                    onChange={(e) => setMaintenance((p) => ({ ...p, maintenanceMessage: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
                  />
                </FormField>
                <Button type="submit" disabled={working}>Save Maintenance State</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Health, Backups & Cache</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {health && (
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8] p-4">
                  <div>
                    <span className="text-slate-400">Database</span>
                    <p className="font-bold capitalize text-[#121417]">{health.database}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Storage Mode</span>
                    <p className="font-bold text-[#121417]">
                      {health.cloudStorageEnabled ? "Cloudinary" : "Local /public"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Resend Email</span>
                    <p className="font-bold text-[#121417]">
                      {health.emailConfigured ? "Configured" : "Not Set"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Server Uptime</span>
                    <p className="font-bold text-[#121417]">{health.uptimeSeconds}s</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button onClick={triggerBackup} disabled={working}>
                  <DatabaseBackup className="h-4 w-4" />
                  Export JSON Backup
                </Button>
                <Button variant="outline" onClick={purgeCache} disabled={working}>
                  <RefreshCw className="h-4 w-4" />
                  Revalidate Site Cache
                </Button>
              </div>

              {backups.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="font-semibold text-slate-500 flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5" />
                    Recent Backups
                  </p>
                  {backups.slice(0, 4).map((b) => (
                    <p key={b._id} className="font-mono text-[11px] text-slate-500 truncate">
                      {b.fileName} ({Math.round((b.sizeBytes || 0) / 1024)} KB)
                    </p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
