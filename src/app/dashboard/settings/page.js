"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/dashboard/FormField";

export default function GlobalSettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    siteName: "Pylon Bath Fittings",
    tagline: "",
    adminTitle: "Pylon CMS",
    footerDescription: "",
    primaryEmail: "",
    secondaryEmail: "",
    primaryPhone: "",
    secondaryPhone: "",
    whatsappNumber: "",
    address: "",
    catalogueTitle: "",
    catalogueUrl: "",
    showMrpGlobally: false,
    socialLinks: [],
    googleAnalyticsId: "",
    googleTagManagerId: "",
    googleSearchConsoleKey: "",
    isMaintenanceMode: false,
    maintenanceMessage: "",
  });
  const [catalogueFile, setCatalogueFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/global-settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.data) {
          setForm((p) => ({
            ...p,
            ...d.data,
            socialLinks: Array.isArray(d.data.socialLinks) ? d.data.socialLinks : [],
          }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      const textFields = [
        "siteName", "tagline", "adminTitle", "footerDescription",
        "primaryEmail", "secondaryEmail", "primaryPhone", "secondaryPhone",
        "whatsappNumber", "address", "catalogueTitle",
        "maintenanceMessage", "googleAnalyticsId", "googleTagManagerId", "googleSearchConsoleKey",
      ];
      for (const f of textFields) fd.append(f, form[f] || "");
      fd.append("showMrpGlobally", String(Boolean(form.showMrpGlobally)));
      fd.append("isMaintenanceMode", String(Boolean(form.isMaintenanceMode)));
      fd.append("socialLinks", JSON.stringify(form.socialLinks || []));
      if (catalogueFile) fd.append("catalogueFile", catalogueFile);

      const res = await fetch("/api/global-settings", { method: "PUT", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(data.error || "Failed to update settings", "error");
      showToast("Global settings saved", "success");
      setCatalogueFile(null);
      if (data.data) setForm((p) => ({ ...p, ...data.data }));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-xs text-slate-500">Loading Global Settings...</p>;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">Global Website & Catalogue Settings</h1>
        <p className="text-xs text-slate-500">Control branding, public contact email/phone, WhatsApp, MRP visibility, E-Catalogue PDF, and analytics IDs.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Brand Identity & Contact Desk</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Site Name">
                <Input value={form.siteName} onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))} />
              </FormField>
              <FormField label="Tagline">
                <Input value={form.tagline} onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))} />
              </FormField>
              <FormField label="Primary Display Email">
                <Input value={form.primaryEmail} onChange={(e) => setForm((p) => ({ ...p, primaryEmail: e.target.value }))} />
              </FormField>
              <FormField label="Secondary Email">
                <Input value={form.secondaryEmail} onChange={(e) => setForm((p) => ({ ...p, secondaryEmail: e.target.value }))} />
              </FormField>
              <FormField label="Primary Phone">
                <Input value={form.primaryPhone} onChange={(e) => setForm((p) => ({ ...p, primaryPhone: e.target.value }))} />
              </FormField>
              <FormField label="WhatsApp Number (Digits with Country Code)">
                <Input value={form.whatsappNumber} onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))} />
              </FormField>
            </div>
            <FormField label="Factory / Office Address">
              <Input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
            </FormField>
            <FormField label="Footer Brand Bio">
              <textarea
                rows={2}
                value={form.footerDescription}
                onChange={(e) => setForm((p) => ({ ...p, footerDescription: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
              />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2026–27 Catalogue & MRP Pricing Control</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8] p-4">
              <div>
                <p className="text-xs font-bold text-[#121417]">Display MRP Prices Globally</p>
                <p className="text-[11px] text-slate-500">
                  Off by default (B2B quote-only). Turn ON to reveal MRP on products that also have `showMrp` enabled.
                </p>
              </div>
              <Switch
                checked={Boolean(form.showMrpGlobally)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, showMrpGlobally: v }))}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Catalogue Title">
                <Input value={form.catalogueTitle} onChange={(e) => setForm((p) => ({ ...p, catalogueTitle: e.target.value }))} />
              </FormField>
              <FormField label="Replace Catalogue PDF (max 15MB)" hint={`Active URL: ${form.catalogueUrl || "default"}`}>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setCatalogueFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#DB2A27] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Social Profiles & Analytics IDs</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  socialLinks: [...(p.socialLinks || []), { platform: "", url: "", icon: "", isActive: true }],
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Social
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {(form.socialLinks || []).map((s, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  placeholder="Instagram / Facebook"
                  value={s.platform}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      socialLinks: p.socialLinks.map((row, i) =>
                        i === idx ? { ...row, platform: e.target.value } : row
                      ),
                    }))
                  }
                  className="col-span-4"
                />
                <Input
                  placeholder="https://..."
                  value={s.url}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      socialLinks: p.socialLinks.map((row, i) =>
                        i === idx ? { ...row, url: e.target.value } : row
                      ),
                    }))
                  }
                  className="col-span-7"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="col-span-1 text-red-600"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      socialLinks: p.socialLinks.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <div className="grid gap-3 sm:grid-cols-3 border-t border-[#E2E4E8] pt-4">
              <FormField label="GA4 Measurement ID">
                <Input value={form.googleAnalyticsId || ""} onChange={(e) => setForm((p) => ({ ...p, googleAnalyticsId: e.target.value }))} placeholder="G-XXXXXXXXXX" />
              </FormField>
              <FormField label="GTM Container ID">
                <Input value={form.googleTagManagerId || ""} onChange={(e) => setForm((p) => ({ ...p, googleTagManagerId: e.target.value }))} placeholder="GTM-XXXXXXX" />
              </FormField>
              <FormField label="Google Search Console Verification">
                <Input value={form.googleSearchConsoleKey || ""} onChange={(e) => setForm((p) => ({ ...p, googleSearchConsoleKey: e.target.value }))} />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving Settings..." : "Save Global Settings"}
        </Button>
      </form>
    </div>
  );
}
