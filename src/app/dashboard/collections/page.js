"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import DataTable from "@/components/dashboard/DataTable";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import SlugInput, { toSlug } from "@/components/dashboard/SlugInput";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import SeoFieldsSection from "@/components/dashboard/SeoFieldsSection";
import { FormField } from "@/components/dashboard/FormField";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { appendSeoToFormData } from "@/lib/form-helpers";

const EMPTY_FORM = {
  category: "",
  name: "",
  slug: "",
  tagline: "",
  description: "",
  existingImage: "",
  alt: "",
  isFeatured: false,
  isNew2026: false,
  sort: 0,
  isActive: true,
  metatag: "",
  metaDescription: "",
  metakeywords: [],
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  robots: "index, follow",
};

export default function CollectionsPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [subsRes, catsRes] = await Promise.all([
        fetch("/api/subcategories"),
        fetch("/api/categories"),
      ]);
      if (subsRes.ok) setItems(await subsRes.json());
      if (catsRes.ok) setCategories(await catsRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || "" });
    setImageFile(null);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      ...EMPTY_FORM,
      ...row,
      category: row.category?._id || row.category || "",
      existingImage: row.image || "",
    });
    setImageFile(null);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("category", form.category);
      fd.append("name", form.name.trim());
      fd.append("slug", form.slug.trim() || toSlug(form.name));
      fd.append("tagline", form.tagline || "");
      fd.append("description", form.description || "");
      fd.append("alt", form.alt || form.name.trim());
      fd.append("isFeatured", String(Boolean(form.isFeatured)));
      fd.append("isNew2026", String(Boolean(form.isNew2026)));
      fd.append("sort", String(form.sort || 0));
      fd.append("isActive", String(Boolean(form.isActive)));
      fd.append("existingImage", form.existingImage || "");
      if (imageFile) fd.append("image", imageFile);
      appendSeoToFormData(fd, form);

      const res = await fetch(
        editing ? `/api/subcategories/${editing._id}` : "/api/subcategories",
        {
          method: editing ? "PUT" : "POST",
          body: fd,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to save collection", "error");
        return;
      }

      showToast(editing ? "Collection updated" : "Collection created", "success");
      setModalOpen(false);
      loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/subcategories/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete collection", "error");
        return;
      }
      showToast("Collection deleted", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Collection / Series",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.image}
              alt={row.name}
              className="h-10 w-10 rounded-xl border border-[#E2E4E8] object-contain bg-[#F6F7F8] p-0.5"
            />
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-[#121417]">{row.name}</p>
              {row.isNew2026 && <Badge variant="destructive">2026–27</Badge>}
            </div>
            <p className="font-mono text-[11px] text-slate-400">/products/{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Parent Category",
      render: (row) => <span className="text-xs text-slate-600">{row.category?.name || "—"}</span>,
    },
    {
      key: "isFeatured",
      header: "Flags",
      render: (row) => (
        <div className="flex gap-1">
          <Badge variant={row.isActive ? "success" : "secondary"}>
            {row.isActive ? "Active" : "Hidden"}
          </Badge>
          {row.isFeatured && <Badge variant="default">Featured</Badge>}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {hasPermission("categories", "update") && (
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {hasPermission("categories", "delete") && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteTarget(row)}
              className="text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#121417]">
            Collections & Faucet Series
          </h1>
          <p className="text-xs text-slate-500">
            Manage designer lines (Kia, Cuba, Tik Tik, Aqua, Tiyago, Floor Drainers, Laboratory Series).
          </p>
        </div>
        {hasPermission("categories", "create") && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Collection
          </Button>
        )}
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchKeys={["name", "slug", "category.name"]}
        searchPlaceholder="Search collections..."
        loading={loading}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit: ${editing.name}` : "Create Collection"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Parent Category" required>
              <select
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="h-9 w-full rounded-xl border border-[#E2E4E8] bg-white px-3 text-xs text-[#121417]"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Collection Name" required>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((p) => ({
                      ...p,
                      name,
                      slug: editing ? p.slug : toSlug(name),
                    }));
                  }}
                />
              </FormField>
              <FormField label="URL Slug" required>
                <SlugInput
                  value={form.slug}
                  sourceText={form.name}
                  onChange={(slug) => setForm((p) => ({ ...p, slug }))}
                />
              </FormField>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Tagline">
                <Input
                  value={form.tagline}
                  onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                  placeholder="e.g., 2026–27 Addition / Architectural Edge"
                />
              </FormField>
              <FormField label="Sort Order">
                <Input
                  type="number"
                  value={form.sort}
                  onChange={(e) => setForm((p) => ({ ...p, sort: Number(e.target.value) }))}
                />
              </FormField>
            </div>

            <FormField label="Collection Summary">
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E4E8] px-3 py-2 text-xs text-[#121417]"
              />
            </FormField>

            <ImageUploadField
              label="Collection Thumbnail"
              value={form.existingImage}
              file={imageFile}
              onFileChange={setImageFile}
              onUrlChange={(url) => setForm((p) => ({ ...p, existingImage: url }))}
              alt={form.alt}
              onAltChange={(alt) => setForm((p) => ({ ...p, alt }))}
            />

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E2E4E8] p-3.5 text-xs">
              <label className="flex items-center gap-2 font-medium">
                <Switch
                  checked={Boolean(form.isActive)}
                  onCheckedChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
                />
                Active
              </label>
              <label className="flex items-center gap-2 font-medium">
                <Switch
                  checked={Boolean(form.isFeatured)}
                  onCheckedChange={(v) => setForm((p) => ({ ...p, isFeatured: v }))}
                />
                Featured
              </label>
              <label className="flex items-center gap-2 font-medium">
                <Switch
                  checked={Boolean(form.isNew2026)}
                  onCheckedChange={(v) => setForm((p) => ({ ...p, isNew2026: v }))}
                />
                2026–27 Badge
              </label>
            </div>

            <SeoFieldsSection values={form} onChange={setForm} />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Collection" : "Create Collection"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Collection"
        description={`Delete "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
