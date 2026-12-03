"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import DataTable from "@/components/dashboard/DataTable";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import SlugInput, { toSlug } from "@/components/dashboard/SlugInput";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import RichEditor from "@/components/dashboard/RichEditor";
import SeoFieldsSection from "@/components/dashboard/SeoFieldsSection";
import { FormField } from "@/components/dashboard/FormField";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { appendSeoToFormData } from "@/lib/form-helpers";

const EMPTY = {
  title: "",
  slug: "",
  existingCoverImage: "",
  alt: "",
  excerpt: "",
  content: "",
  author: "Pylon Editorial Team",
  category: "Bath Fittings Guide",
  tags: "",
  isPublished: true,
  sort: 0,
  metatag: "",
  metaDescription: "",
  metakeywords: [],
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  robots: "index, follow",
};

export default function BlogsDashboardPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/blog");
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
    setForm(EMPTY);
    setCoverFile(null);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      ...EMPTY,
      ...row,
      existingCoverImage: row.coverImage || "",
      tags: Array.isArray(row.tags) ? row.tags.join(", ") : "",
    });
    setCoverFile(null);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("slug", form.slug.trim() || toSlug(form.title));
      fd.append("existingCoverImage", form.existingCoverImage || "");
      fd.append("alt", form.alt || form.title.trim());
      fd.append("excerpt", form.excerpt || "");
      fd.append("content", form.content || "");
      fd.append("author", form.author || "Pylon Editorial Team");
      fd.append("category", form.category || "Bath Fittings Guide");
      fd.append("tags", form.tags || "");
      fd.append("isPublished", String(Boolean(form.isPublished)));
      fd.append("sort", String(form.sort || 0));
      if (coverFile) fd.append("coverImage", coverFile);
      appendSeoToFormData(fd, form);

      const res = await fetch(editing ? `/api/blog/${editing._id}` : "/api/blog", {
        method: editing ? "PUT" : "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to save blog post", "error");
        return;
      }

      showToast(editing ? "Article updated" : "Article published", "success");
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
      const res = await fetch(`/api/blog/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete article", "error");
        return;
      }
      showToast("Article deleted", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "title",
      header: "Article",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.coverImage}
              alt={row.title}
              className="h-10 w-14 rounded-xl border border-[#E2E4E8] object-cover"
            />
          )}
          <div>
            <p className="font-semibold text-[#121417] line-clamp-1">{row.title}</p>
            <p className="font-mono text-[11px] text-slate-400">/blog-detail/{row.slug}</p>
          </div>
        </div>
      ),
    },
    { key: "author", header: "Author" },
    {
      key: "isPublished",
      header: "Status",
      render: (row) => (
        <Badge variant={row.isPublished ? "success" : "secondary"}>
          {row.isPublished ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {hasPermission("blogs", "update") && (
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {hasPermission("blogs", "delete") && (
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
          <h1 className="font-display text-2xl font-bold text-[#121417]">Design Journal & Blogs</h1>
          <p className="text-xs text-slate-500">Manage technical guides and articles published under /blogs.</p>
        </div>
        {hasPermission("blogs", "create") && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Article
          </Button>
        )}
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchKeys={["title", "slug", "author", "category"]}
        searchPlaceholder="Search journal articles..."
        loading={loading}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Article` : "Write Journal Article"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Article Title" required>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((p) => ({
                      ...p,
                      title,
                      slug: editing ? p.slug : toSlug(title),
                    }));
                  }}
                />
              </FormField>
              <FormField label="URL Slug" required>
                <SlugInput
                  value={form.slug}
                  sourceText={form.title}
                  onChange={(slug) => setForm((p) => ({ ...p, slug }))}
                />
              </FormField>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <FormField label="Author">
                <Input
                  value={form.author}
                  onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                />
              </FormField>
              <FormField label="Category">
                <Input
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                />
              </FormField>
              <FormField label="Tags (comma separated)">
                <Input
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                />
              </FormField>
            </div>

            <FormField label="Short Excerpt">
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E4E8] px-3 py-2 text-xs"
              />
            </FormField>

            <ImageUploadField
              label="Cover Image"
              value={form.existingCoverImage}
              file={coverFile}
              onFileChange={setCoverFile}
              onUrlChange={(url) => setForm((p) => ({ ...p, existingCoverImage: url }))}
              alt={form.alt}
              onAltChange={(alt) => setForm((p) => ({ ...p, alt }))}
            />

            <FormField label="Article Content (Visual Text & HTML Code Editor)">
              <RichEditor
                value={form.content}
                minHeight={300}
                onChange={(html) => setForm((p) => ({ ...p, content: html }))}
              />
            </FormField>

            <div className="flex items-center gap-3 rounded-xl border border-[#E2E4E8] p-3.5 text-xs">
              <Switch
                checked={Boolean(form.isPublished)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, isPublished: v }))}
              />
              <span className="font-semibold">Published on Live Site & Sitemap</span>
            </div>

            <SeoFieldsSection values={form} onChange={setForm} />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Article" : "Publish Article"}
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
        title="Delete Article"
        description={`Delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
