"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import RichEditor from "@/components/dashboard/RichEditor";
import SlugInput, { toSlug } from "@/components/dashboard/SlugInput";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TABS = [
  { key: "banners", label: "Hero Banners" },
  { key: "about", label: "About & Foundry" },
  { key: "achievements", label: "Achievements" },
  { key: "process", label: "How We Do It" },
  { key: "testimonials", label: "Testimonials" },
  { key: "seo", label: "Headings & Home SEO" },
];

export default function HomeCmsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("banners");
  const [loading, setLoading] = useState(true);

  const [banners, setBanners] = useState([]);
  const [about, setAbout] = useState({});
  const [expFile, setExpFile] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [processSteps, setProcessSteps] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [extra, setExtra] = useState({});
  const [homeSeo, setHomeSeo] = useState({});

  // Shared modal state for list tabs (banners / achievements / process / testimonials)
  const [modal, setModal] = useState({ open: false, kind: "", item: null });
  const [draft, setDraft] = useState({});
  const [draftFile, setDraftFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [b, a, ach, p, t, ex, seo] = await Promise.all([
        fetch("/api/banner").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/home-about").then((r) => (r.ok ? r.json() : {})),
        fetch("/api/achievements").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/process").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/testimonials").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/home-extra").then((r) => (r.ok ? r.json() : {})),
        fetch("/api/home-seo").then((r) => (r.ok ? r.json() : {})),
      ]);
      if (Array.isArray(b)) setBanners(b);
      if (a?.data) setAbout(a.data);
      if (Array.isArray(ach)) setAchievements(ach);
      if (Array.isArray(p)) setProcessSteps(p);
      if (Array.isArray(t)) setTestimonials(t);
      if (ex?.data) setExtra(ex.data);
      if (seo?.data) setHomeSeo(seo.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function saveAbout(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      for (const k of [
        "title1", "title2", "subtitle", "shortDescription", "detailContent",
        "experienceYears", "experienceLabel1", "experienceLabel2", "leanTitle", "leanDescription",
      ]) {
        fd.append(k, about[k] || "");
      }
      fd.append("existingExperienceImage", about.experienceImage || "");
      if (expFile) fd.append("experienceImage", expFile);
      const res = await fetch("/api/home-about", { method: "PUT", body: fd });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        return showToast(d.error || "Failed to save About section", "error");
      }
      showToast("About content updated", "success");
      setExpFile(null);
      loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function saveHeadingsAndSeo(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch("/api/home-extra", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(extra),
        }),
        fetch("/api/home-seo", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(homeSeo),
        }),
      ]);
      if (!r1.ok || !r2.ok) {
        const d1 = !r1.ok ? await r1.json().catch(() => ({})) : {};
        const d2 = !r2.ok ? await r2.json().catch(() => ({})) : {};
        return showToast(d1.error || d2.error || "Failed to save headings or SEO", "error");
      }
      showToast("Home headings and SEO updated", "success");
      loadAll();
    } finally {
      setSaving(false);
    }
  }

  function openListModal(kind, item = null) {
    setDraftFile(null);
    if (kind === "banner") {
      setDraft(
        item
          ? { ...item, existingImage: item.image || "" }
          : { eyebrow: "", title: "", subtitle: "", url: "/products", buttonText: "Explore", existingImage: "", status: "active", sort: 0 }
      );
    } else if (kind === "achievement") {
      setDraft(item ? { ...item } : { number: 100, suffix: "+", title: "", sort: 0, isActive: true });
    } else if (kind === "process") {
      setDraft(
        item
          ? { ...item, existingImage: item.image || "" }
          : { stepNumber: "01", title: "", slug: "", shortDescription: "", description: "", existingImage: "", sort: 0, isActive: true }
      );
    } else if (kind === "testimonial") {
      setDraft(
        item
          ? { ...item, existingAvatar: item.avatar || "" }
          : { name: "", location: "", role: "Authorized Dealer", quote: "", rating: 5, existingAvatar: "", sort: 0, isActive: true }
      );
    }
    setModal({ open: true, kind, item });
  }

  async function submitListModal(e) {
    e.preventDefault();
    setSaving(true);
    const { kind, item } = modal;
    try {
      let res;
      if (kind === "achievement") {
        res = await fetch(item ? `/api/achievements/${item._id}` : "/api/achievements", {
          method: item ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
      } else {
        const fd = new FormData();
        Object.entries(draft).forEach(([k, v]) => {
          if (v !== undefined && v !== null && typeof v !== "object") {
            fd.append(k, String(v));
          }
        });
        if (kind === "banner" && draftFile) fd.append("image", draftFile);
        if (kind === "process" && draftFile) fd.append("image", draftFile);
        if (kind === "testimonial" && draftFile) fd.append("avatar", draftFile);

        const base =
          kind === "banner"
            ? "/api/banner"
            : kind === "process"
            ? "/api/process"
            : "/api/testimonials";
        res = await fetch(item ? `${base}/${item._id}` : base, {
          method: item ? "PUT" : "POST",
          body: fd,
        });
      }

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        return showToast(d.error || "Save failed", "error");
      }
      showToast("Saved successfully", "success");
      setModal({ open: false, kind: "", item: null });
      loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function deleteListItem(kind, id) {
    if (!confirm("Delete this item permanently?")) return;
    const base =
      kind === "banner"
        ? "/api/banner"
        : kind === "achievement"
        ? "/api/achievements"
        : kind === "process"
        ? "/api/process"
        : "/api/testimonials";
    const res = await fetch(`${base}/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Deleted", "success");
      loadAll();
    } else {
      showToast("Delete failed", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">Homepage & Story CMS</h1>
        <p className="text-xs text-slate-500">
          Manage hero banners, About Pylon foundry story, statistics, manufacturing steps, testimonials, and homepage SEO.
        </p>
      </div>

      {/* Tabs */}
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

      {loading ? (
        <p className="text-xs text-slate-500 py-8">Loading homepage sections...</p>
      ) : null}

      {/* Banners */}
      {!loading && tab === "banners" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Hero Slider Banners ({banners.length})</CardTitle>
            <Button size="sm" onClick={() => openListModal("banner")}>
              <Plus className="h-4 w-4" />
              Add Banner
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {banners.map((b) => (
              <div
                key={b._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E4E8] p-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {b.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.image} alt={b.title} className="h-14 w-24 rounded-xl object-cover border" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#121417] truncate">{b.title || "(Untitled Banner)"}</p>
                    <p className="text-xs text-slate-500 truncate">{b.subtitle}</p>
                    <Badge variant={b.status === "active" ? "success" : "secondary"} className="mt-1">
                      {b.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="ghost" size="icon" onClick={() => openListModal("banner", b)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-600"
                    onClick={() => deleteListItem("banner", b._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* About & Foundry */}
      {!loading && tab === "about" && (
        <Card>
          <CardHeader>
            <CardTitle>Company Overview & /about Story</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveAbout} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <FormField label="Eyebrow Title (`title1`)">
                  <Input
                    value={about.title1 || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, title1: e.target.value }))}
                  />
                </FormField>
                <FormField label="Main Heading (`title2`)">
                  <Input
                    value={about.title2 || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, title2: e.target.value }))}
                  />
                </FormField>
                <FormField label="Accent Subtitle">
                  <Input
                    value={about.subtitle || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, subtitle: e.target.value }))}
                  />
                </FormField>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <FormField label="Experience Number (`15+`)">
                  <Input
                    value={about.experienceYears || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, experienceYears: e.target.value }))}
                  />
                </FormField>
                <FormField label="Experience Label 1">
                  <Input
                    value={about.experienceLabel1 || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, experienceLabel1: e.target.value }))}
                  />
                </FormField>
                <FormField label="Experience Label 2">
                  <Input
                    value={about.experienceLabel2 || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, experienceLabel2: e.target.value }))}
                  />
                </FormField>
              </div>

              <FormField label="Short Introduction">
                <textarea
                  rows={3}
                  value={about.shortDescription || ""}
                  onChange={(e) => setAbout((p) => ({ ...p, shortDescription: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
                />
              </FormField>

              <ImageUploadField
                label="Factory / Foundry Photograph"
                value={about.experienceImage || ""}
                file={expFile}
                onFileChange={setExpFile}
                onUrlChange={(u) => setAbout((p) => ({ ...p, experienceImage: u }))}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="Lean Block Title">
                  <Input
                    value={about.leanTitle || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, leanTitle: e.target.value }))}
                  />
                </FormField>
                <FormField label="Lean Summary">
                  <Input
                    value={about.leanDescription || ""}
                    onChange={(e) => setAbout((p) => ({ ...p, leanDescription: e.target.value }))}
                  />
                </FormField>
              </div>

              <FormField label="Extended About Page Story">
                <RichEditor
                  value={about.detailContent || ""}
                  onChange={(html) => setAbout((p) => ({ ...p, detailContent: html }))}
                  minHeight={180}
                />
              </FormField>

              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save About Section"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Achievements */}
      {!loading && tab === "achievements" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Stat Counters ({achievements.length})</CardTitle>
            <Button size="sm" onClick={() => openListModal("achievement")}>
              <Plus className="h-4 w-4" />
              Add Counter
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((a) => (
              <div key={a._id} className="rounded-2xl border border-[#E2E4E8] p-4 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#DB2A27]">
                    {a.number}{a.suffix}
                  </p>
                  <p className="text-xs font-semibold text-[#121417]">{a.title}</p>
                </div>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openListModal("achievement", a)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-600" onClick={() => deleteListItem("achievement", a._id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Process */}
      {!loading && tab === "process" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Manufacturing Process Steps ({processSteps.length})</CardTitle>
            <Button size="sm" onClick={() => openListModal("process")}>
              <Plus className="h-4 w-4" />
              Add Process Step
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {processSteps.map((step) => (
              <div key={step._id} className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2E4E8] p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Badge variant="default">STEP {step.stepNumber}</Badge>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#121417] truncate">{step.title}</p>
                    <p className="text-xs text-slate-500 truncate">{step.shortDescription}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openListModal("process", step)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-600" onClick={() => deleteListItem("process", step._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Testimonials */}
      {!loading && tab === "testimonials" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Partner & Customer Testimonials ({testimonials.length})</CardTitle>
            <Button size="sm" onClick={() => openListModal("testimonial")}>
              <Plus className="h-4 w-4" />
              Add Testimonial
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <div key={t._id} className="rounded-2xl border border-[#E2E4E8] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm text-[#121417]">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role} {t.location ? `· ${t.location}` : ""}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openListModal("testimonial", t)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-600" onClick={() => deleteListItem("testimonial", t._id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-slate-600">“{t.quote}”</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Headings & SEO */}
      {!loading && tab === "seo" && (
        <Card>
          <CardHeader>
            <CardTitle>Homepage Section Copy & Meta Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveHeadingsAndSeo} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <FormField label="Categories Badge">
                  <Input value={extra.productBadge || ""} onChange={(e) => setExtra((p) => ({ ...p, productBadge: e.target.value }))} />
                </FormField>
                <FormField label="Categories Title">
                  <Input value={extra.productTitle || ""} onChange={(e) => setExtra((p) => ({ ...p, productTitle: e.target.value }))} />
                </FormField>
                <FormField label="Categories Subtitle">
                  <Input value={extra.productSubtitle || ""} onChange={(e) => setExtra((p) => ({ ...p, productSubtitle: e.target.value }))} />
                </FormField>
                <FormField label="Collections Badge">
                  <Input value={extra.collectionsBadge || ""} onChange={(e) => setExtra((p) => ({ ...p, collectionsBadge: e.target.value }))} />
                </FormField>
                <FormField label="Collections Title">
                  <Input value={extra.collectionsTitle || ""} onChange={(e) => setExtra((p) => ({ ...p, collectionsTitle: e.target.value }))} />
                </FormField>
                <FormField label="Collections Subtitle">
                  <Input value={extra.collectionsSubtitle || ""} onChange={(e) => setExtra((p) => ({ ...p, collectionsSubtitle: e.target.value }))} />
                </FormField>
                <FormField label="Process Badge">
                  <Input value={extra.processBadge || ""} onChange={(e) => setExtra((p) => ({ ...p, processBadge: e.target.value }))} />
                </FormField>
                <FormField label="Process Title">
                  <Input value={extra.processTitle || ""} onChange={(e) => setExtra((p) => ({ ...p, processTitle: e.target.value }))} />
                </FormField>
                <FormField label="Process Subtitle">
                  <Input value={extra.processSubtitle || ""} onChange={(e) => setExtra((p) => ({ ...p, processSubtitle: e.target.value }))} />
                </FormField>
                <FormField label="Testimonials Badge">
                  <Input value={extra.testimonialBadge || ""} onChange={(e) => setExtra((p) => ({ ...p, testimonialBadge: e.target.value }))} />
                </FormField>
                <FormField label="Testimonials Title">
                  <Input value={extra.testimonialTitle || ""} onChange={(e) => setExtra((p) => ({ ...p, testimonialTitle: e.target.value }))} />
                </FormField>
                <FormField label="Testimonials Subtitle">
                  <Input value={extra.testimonialSubtitle || ""} onChange={(e) => setExtra((p) => ({ ...p, testimonialSubtitle: e.target.value }))} />
                </FormField>
              </div>

              <div className="border-t border-[#E2E4E8] pt-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#DB2A27]">Bottom Trade CTA Section</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="CTA Heading">
                    <Input value={extra.ctaTitle || ""} onChange={(e) => setExtra((p) => ({ ...p, ctaTitle: e.target.value }))} />
                  </FormField>
                  <FormField label="CTA Subtitle">
                    <Input value={extra.ctaSubtitle || ""} onChange={(e) => setExtra((p) => ({ ...p, ctaSubtitle: e.target.value }))} />
                  </FormField>
                  <FormField label="CTA Button Label">
                    <Input value={extra.ctaButtonText || ""} onChange={(e) => setExtra((p) => ({ ...p, ctaButtonText: e.target.value }))} />
                  </FormField>
                  <FormField label="CTA Button Link">
                    <Input value={extra.ctaButtonUrl || ""} onChange={(e) => setExtra((p) => ({ ...p, ctaButtonUrl: e.target.value }))} />
                  </FormField>
                </div>
              </div>

              <div className="border-t border-[#E2E4E8] pt-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#DB2A27]">Homepage SEO Overrides</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="Meta Title">
                    <Input value={homeSeo.title || ""} onChange={(e) => setHomeSeo((p) => ({ ...p, title: e.target.value }))} />
                  </FormField>
                  <FormField label="Canonical URL">
                    <Input value={homeSeo.canonicalUrl || ""} onChange={(e) => setHomeSeo((p) => ({ ...p, canonicalUrl: e.target.value }))} />
                  </FormField>
                </div>
                <FormField label="Meta Description">
                  <textarea
                    rows={2}
                    value={homeSeo.metaDescription || ""}
                    onChange={(e) => setHomeSeo((p) => ({ ...p, metaDescription: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
                  />
                </FormField>
              </div>

              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Headings & SEO"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List Item Modal */}
      <Dialog open={modal.open} onOpenChange={(v) => !v && setModal({ open: false, kind: "", item: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">
              {modal.item ? `Edit ${modal.kind}` : `Add ${modal.kind}`}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={submitListModal} className="space-y-4">
            {modal.kind === "banner" && (
              <>
                <FormField label="Eyebrow Pill">
                  <Input value={draft.eyebrow || ""} onChange={(e) => setDraft((p) => ({ ...p, eyebrow: e.target.value }))} />
                </FormField>
                <FormField label="Banner Headline" required>
                  <Input required value={draft.title || ""} onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))} />
                </FormField>
                <FormField label="Subtitle">
                  <textarea rows={2} value={draft.subtitle || ""} onChange={(e) => setDraft((p) => ({ ...p, subtitle: e.target.value }))} className="w-full rounded-xl border border-[#E2E4E8] p-2.5 text-xs" />
                </FormField>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="CTA Button Text">
                    <Input value={draft.buttonText || ""} onChange={(e) => setDraft((p) => ({ ...p, buttonText: e.target.value }))} />
                  </FormField>
                  <FormField label="Target URL">
                    <Input value={draft.url || "/products"} onChange={(e) => setDraft((p) => ({ ...p, url: e.target.value }))} />
                  </FormField>
                </div>
                <ImageUploadField label="Banner Image" value={draft.existingImage} file={draftFile} onFileChange={setDraftFile} onUrlChange={(u) => setDraft((p) => ({ ...p, existingImage: u }))} />
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 font-semibold">
                    <Switch checked={draft.status !== "inactive"} onCheckedChange={(v) => setDraft((p) => ({ ...p, status: v ? "active" : "inactive" }))} />
                    Active
                  </label>
                  <Input type="number" className="w-24 h-8" value={draft.sort || 0} onChange={(e) => setDraft((p) => ({ ...p, sort: Number(e.target.value) }))} />
                </div>
              </>
            )}

            {modal.kind === "achievement" && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField label="Number" required>
                    <Input type="number" required value={draft.number ?? 0} onChange={(e) => setDraft((p) => ({ ...p, number: Number(e.target.value) }))} />
                  </FormField>
                  <FormField label="Suffix">
                    <Input value={draft.suffix ?? "+"} onChange={(e) => setDraft((p) => ({ ...p, suffix: e.target.value }))} />
                  </FormField>
                  <FormField label="Sort Order">
                    <Input type="number" value={draft.sort || 0} onChange={(e) => setDraft((p) => ({ ...p, sort: Number(e.target.value) }))} />
                  </FormField>
                </div>
                <FormField label="Label" required>
                  <Input required value={draft.title || ""} onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))} />
                </FormField>
              </>
            )}

            {modal.kind === "process" && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField label="Step Number">
                    <Input value={draft.stepNumber || "01"} onChange={(e) => setDraft((p) => ({ ...p, stepNumber: e.target.value }))} />
                  </FormField>
                  <FormField label="Title" required>
                    <Input
                      required
                      value={draft.title || ""}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value, slug: modal.item ? p.slug : toSlug(e.target.value) }))}
                    />
                  </FormField>
                  <FormField label="Slug" required>
                    <SlugInput value={draft.slug || ""} sourceText={draft.title || ""} onChange={(s) => setDraft((p) => ({ ...p, slug: s }))} />
                  </FormField>
                </div>
                <FormField label="Short Description">
                  <textarea rows={2} value={draft.shortDescription || ""} onChange={(e) => setDraft((p) => ({ ...p, shortDescription: e.target.value }))} className="w-full rounded-xl border border-[#E2E4E8] p-2.5 text-xs" />
                </FormField>
                <FormField label="Full Description (Details Modal)">
                  <textarea rows={3} value={draft.description || ""} onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))} className="w-full rounded-xl border border-[#E2E4E8] p-2.5 text-xs" />
                </FormField>
                <ImageUploadField label="Step Photo" value={draft.existingImage} file={draftFile} onFileChange={setDraftFile} onUrlChange={(u) => setDraft((p) => ({ ...p, existingImage: u }))} />
              </>
            )}

            {modal.kind === "testimonial" && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField label="Author Name" required>
                    <Input required value={draft.name || ""} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} />
                  </FormField>
                  <FormField label="Role / Business">
                    <Input value={draft.role || ""} onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))} />
                  </FormField>
                  <FormField label="City / Location">
                    <Input value={draft.location || ""} onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))} />
                  </FormField>
                </div>
                <FormField label="Testimonial Quote" required>
                  <textarea required rows={3} value={draft.quote || ""} onChange={(e) => setDraft((p) => ({ ...p, quote: e.target.value }))} className="w-full rounded-xl border border-[#E2E4E8] p-2.5 text-xs" />
                </FormField>
                <FormField label="Rating (1–5)">
                  <Input type="number" min={1} max={5} value={draft.rating || 5} onChange={(e) => setDraft((p) => ({ ...p, rating: Number(e.target.value) }))} />
                </FormField>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModal({ open: false, kind: "", item: null })}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
