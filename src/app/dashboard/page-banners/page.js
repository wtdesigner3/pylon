"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";

const PAGE_KEYS = ["about", "products", "catalogue", "blogs", "contact", "404"];

export default function PageBannersDashboardPage() {
  const { showToast } = useToast();
  const [banners, setBanners] = useState({});
  const [activeKey, setActiveKey] = useState("about");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/page-banners");
    if (res.ok) {
      const data = await res.json();
      const map = {};
      (data.data || []).forEach((b) => {
        map[b.pageKey] = b;
      });
      setBanners(map);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/page-banners")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const map = {};
        (data.data || []).forEach((b) => {
          map[b.pageKey] = b;
        });
        setBanners(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const current = banners[activeKey] || {
    pageKey: activeKey,
    title: "",
    subtitle: "",
    image: "",
    isActive: true,
  };

  function updateField(k, v) {
    setBanners((prev) => ({
      ...prev,
      [activeKey]: { ...current, [k]: v },
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("pageKey", activeKey);
      fd.append("title", current.title || "");
      fd.append("subtitle", current.subtitle || "");
      fd.append("existingImage", current.image || "");
      fd.append("isActive", "true");
      if (file) fd.append("image", file);

      const res = await fetch("/api/page-banners", { method: "POST", body: fd });
      if (!res.ok) return showToast("Failed to save page banner", "error");
      showToast(`Banner updated for /${activeKey}`, "success");
      setFile(null);
      load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">Inner Page Hero Banners</h1>
        <p className="text-xs text-slate-500">Customize top hero banners across About, Products, Catalogue, Journal, and Contact pages.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PAGE_KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setActiveKey(k);
              setFile(null);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
              activeKey === k
                ? "bg-[#DB2A27] text-white"
                : "border border-[#E2E4E8] bg-white text-slate-600"
            }`}
          >
            /{k}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="uppercase text-sm tracking-wider text-[#DB2A27]">
            Configure /{activeKey} Banner
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <FormField label="Headline Title">
              <Input value={current.title || ""} onChange={(e) => updateField("title", e.target.value)} />
            </FormField>
            <FormField label="Subtitle">
              <textarea
                rows={2}
                value={current.subtitle || ""}
                onChange={(e) => updateField("subtitle", e.target.value)}
                className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
              />
            </FormField>
            <ImageUploadField
              label="Banner Image"
              value={current.image || ""}
              file={file}
              onFileChange={setFile}
              onUrlChange={(u) => updateField("image", u)}
            />
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Banner"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
