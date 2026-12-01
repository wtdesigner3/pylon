"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import SeoFieldsSection from "@/components/dashboard/SeoFieldsSection";
import { appendSeoToFormData } from "@/lib/form-helpers";

export default function ContactCmsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    headerTitle: "Contact Us",
    existingHeaderImage: "",
    contactSubTitle: "Get In Touch",
    contactTitle: "Let's Build Your Bathroom Vision",
    contactDescription: "",
    mapIframeUrl: "",
    locations: [],
  });
  const [headerFile, setHeaderFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/contact-page")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.data) {
          setForm((p) => ({
            ...p,
            ...d.data,
            existingHeaderImage: d.data.headerImage || "",
            locations: Array.isArray(d.data.locations) ? d.data.locations : [],
          }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function addLocation() {
    setForm((p) => ({
      ...p,
      locations: [
        ...(p.locations || []),
        { title: "Showroom / Factory", address: "", phone: "", email: "", isActive: true },
      ],
    }));
  }

  function updateLocation(idx, key, val) {
    setForm((p) => ({
      ...p,
      locations: p.locations.map((loc, i) => (i === idx ? { ...loc, [key]: val } : loc)),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("headerTitle", form.headerTitle || "");
      fd.append("contactSubTitle", form.contactSubTitle || "");
      fd.append("contactTitle", form.contactTitle || "");
      fd.append("contactDescription", form.contactDescription || "");
      fd.append("mapIframeUrl", form.mapIframeUrl || "");
      fd.append("existingHeaderImage", form.existingHeaderImage || "");
      fd.append("locations", JSON.stringify(form.locations || []));
      if (headerFile) fd.append("headerImage", headerFile);
      appendSeoToFormData(fd, form);

      const res = await fetch("/api/contact-page", { method: "PUT", body: fd });
      if (!res.ok) return showToast("Failed to save contact settings", "error");
      showToast("Contact CMS updated", "success");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-xs text-slate-500">Loading Contact CMS...</p>;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">Contact Page & Locations CMS</h1>
        <p className="text-xs text-slate-500">Manage office/factory cards, map embed, and SEO tags for /contact.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contact Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <FormField label="Banner Title">
                <Input value={form.headerTitle} onChange={(e) => setForm((p) => ({ ...p, headerTitle: e.target.value }))} />
              </FormField>
              <FormField label="Section Eyebrow">
                <Input value={form.contactSubTitle} onChange={(e) => setForm((p) => ({ ...p, contactSubTitle: e.target.value }))} />
              </FormField>
              <FormField label="Section Heading">
                <Input value={form.contactTitle} onChange={(e) => setForm((p) => ({ ...p, contactTitle: e.target.value }))} />
              </FormField>
            </div>

            <FormField label="Contact Introduction">
              <textarea
                rows={3}
                value={form.contactDescription}
                onChange={(e) => setForm((p) => ({ ...p, contactDescription: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
              />
            </FormField>

            <FormField label="Google Maps Embed Iframe URL">
              <Input
                value={form.mapIframeUrl || ""}
                onChange={(e) => setForm((p) => ({ ...p, mapIframeUrl: e.target.value }))}
                placeholder="https://www.google.com/maps/embed?..."
              />
            </FormField>

            <ImageUploadField
              label="Contact Banner Background"
              value={form.existingHeaderImage}
              file={headerFile}
              onFileChange={setHeaderFile}
              onUrlChange={(u) => setForm((p) => ({ ...p, existingHeaderImage: u }))}
            />

            <div className="rounded-2xl border border-[#E2E4E8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#121417]">
                  Branch / Factory Locations
                </span>
                <Button variant="outline" size="sm" onClick={addLocation}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Location
                </Button>
              </div>
              {(form.locations || []).map((loc, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] p-3 sm:grid-cols-2">
                  <Input placeholder="Branch Title" value={loc.title} onChange={(e) => updateLocation(idx, "title", e.target.value)} />
                  <Input placeholder="Phone" value={loc.phone} onChange={(e) => updateLocation(idx, "phone", e.target.value)} />
                  <Input placeholder="Email" value={loc.email} onChange={(e) => updateLocation(idx, "email", e.target.value)} />
                  <div className="flex gap-2">
                    <Input placeholder="Address" value={loc.address} onChange={(e) => updateLocation(idx, "address", e.target.value)} />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-600"
                      onClick={() => setForm((p) => ({ ...p, locations: p.locations.filter((_, i) => i !== idx) }))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <SeoFieldsSection values={form} onChange={setForm} />

            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Contact Page"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
