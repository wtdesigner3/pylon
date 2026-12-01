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
  name: "",
  slug: "",
  description: "",
  breadcrumb: "",
  existingImage: "",
  alt: "",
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

export default function CategoriesPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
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
      const res = await fetch("/api/categories");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      ...EMPTY_FORM,
      ...row,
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
      fd.append("name", form.name.trim());
      fd.append("slug", form.slug.trim() || toSlug(form.name));
      fd.append("description", form.description || "");
      fd.append("breadcrumb", form.breadcrumb || form.name.trim());
      fd.append("alt", form.alt || form.name.trim());
      fd.append("sort", String(form.sort || 0));
      fd.append("isActive", String(Boolean(form.isActive)));
      fd.append("existingImage", form.existingImage || "");
      if (imageFile) fd.append("image", imageFile);
      appendSeoToFormData(fd, form);

      const res = await fetch(editing ? `/api/categories/${editing._id}` : "/api/categories", {
        method: editing ? "PUT" : "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to save category", "error");
        return;
      }

      showToast(editing ? "Category updated" : "Category created", "success");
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
      const res = await fetch(`/api/categories/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete category", "error");
        return;
      }
      showToast("Category deleted", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Category",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.image}
              alt={row.name}
              className="h-10 w-10 rounded-xl border border-[#E2E4E8] object-cover bg-[#F6F7F8]"
            />
          )}
          <div>
            <p className="font-semibold text-[#121417]">{row.name}</p>
            <p className="font-mono text-[11px] text-slate-400">/category/{row.slug}</p>
          </div>
        </div>
      ),
    },
    { key: "sort", header: "Sort Order" },
    {
      key: "isActive",
      header: "Status",
      render: (row) => (
        <Badge variant={row.isActive ? "success" : "secondary"}>
          {row.isActive ? "Active" : "Hidden"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {hasPermission("categories", "update") && (
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)} aria-label="Edit">
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {hasPermission("categories", "delete") && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteTarget(row)}
              aria-label="Delete"
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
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
          <h1 className="font-display text-2xl font-bold text-[#121417]">Product Categories</h1>
          <p className="text-xs text-slate-500">Top-level divisions (C.P Bath Fittings, PTMT, Showers, Accessories).</p>
        </div>
        {hasPermission("categories", "create") && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        )}
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchKeys={["name", "slug"]}
        searchPlaceholder="Search categories..."
        loading={loading}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit: ${editing.name}` : "Create Category"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Category Name" required>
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

            <FormField label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E4E8] px-3 py-2 text-xs text-[#121417] focus:border-[#DB2A27] focus:outline-none"
              />
            </FormField>

            <ImageUploadField
              label="Category Banner Image"
              value={form.existingImage}
              file={imageFile}
              onFileChange={setImageFile}
              onUrlChange={(url) => setForm((p) => ({ ...p, existingImage: url }))}
              alt={form.alt}
              onAltChange={(alt) => setForm((p) => ({ ...p, alt }))}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E4E8] p-3.5">
              <div className="flex items-center gap-3">
                <Switch
                  checked={Boolean(form.isActive)}
                  onCheckedChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
                />
                <span className="text-xs font-semibold text-[#121417]">Visible on Website</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Sort Order</span>
                <Input
                  type="number"
                  value={form.sort}
                  onChange={(e) => setForm((p) => ({ ...p, sort: Number(e.target.value) }))}
                  className="w-20 h-8 text-xs"
                />
              </div>
            </div>

            <SeoFieldsSection values={form} onChange={setForm} />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Category" : "Create Category"}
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
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Ensure linked products or collections are reassigned first.`}
      />
    </div>
  );
}
