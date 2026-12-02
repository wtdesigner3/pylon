"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import SlugInput, { toSlug } from "@/components/dashboard/SlugInput";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import RichEditor from "@/components/dashboard/RichEditor";
import SeoFieldsSection from "@/components/dashboard/SeoFieldsSection";
import { FormField } from "@/components/dashboard/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { appendSeoToFormData } from "@/lib/form-helpers";

const EMPTY = {
  name: "",
  slug: "",
  sku: "",
  category: "",
  subcategory: "",
  material: "Solid Brass",
  finish: "Mirror Chrome",
  cartridgeType: "",
  warranty: "",
  moq: "",
  dimensions: "",
  flowRate: "",
  packing: "",
  mrp: "",
  showMrp: false,
  specifications: [],
  description: "",
  extraContent: "",
  breadcrumb: "",
  existingImage: "",
  existingImages: [],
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

function buildInitialProductForm(editing, categories) {
  if (!editing) {
    return { ...EMPTY, category: categories[0]?._id || "" };
  }
  return {
    ...EMPTY,
    ...editing,
    category: editing.category?._id || editing.category || "",
    subcategory: editing.subcategory?._id || editing.subcategory || "",
    mrp: editing.mrp !== null && editing.mrp !== undefined ? String(editing.mrp) : "",
    existingImage: editing.image || "",
    existingImages: Array.isArray(editing.images) ? editing.images : [],
    specifications: Array.isArray(editing.specifications) ? editing.specifications : [],
  };
}

export default function ProductModal(props) {
  const { open, onClose, editing } = props;
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      {open && (
        <ProductModalInner
          key={editing?._id || "new"}
          {...props}
        />
      )}
    </Dialog>
  );
}

function ProductModalInner({
  onClose,
  editing,
  categories = [],
  subcategories = [],
  onSaved,
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState(() => buildInitialProductForm(editing, categories));
  const [primaryFile, setPrimaryFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const filteredSubs = subcategories.filter(
    (s) => !form.category || (s.category?._id || s.category) === form.category
  );

  function addSpecRow() {
    setForm((p) => ({
      ...p,
      specifications: [...(p.specifications || []), { label: "", value: "" }],
    }));
  }

  function updateSpecRow(idx, key, val) {
    setForm((p) => ({
      ...p,
      specifications: p.specifications.map((row, i) =>
        i === idx ? { ...row, [key]: val } : row
      ),
    }));
  }

  function removeSpecRow(idx) {
    setForm((p) => ({
      ...p,
      specifications: p.specifications.filter((_, i) => i !== idx),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.category) {
      showToast("Please select a category", "error");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("slug", form.slug.trim() || toSlug(form.name));
      fd.append("sku", form.sku || "");
      fd.append("category", form.category);
      fd.append("subcategory", form.subcategory || "");
      fd.append("material", form.material || "Solid Brass");
      fd.append("finish", form.finish || "Mirror Chrome");
      fd.append("cartridgeType", form.cartridgeType || "");
      fd.append("warranty", form.warranty || "");
      fd.append("moq", form.moq || "");
      fd.append("dimensions", form.dimensions || "");
      fd.append("flowRate", form.flowRate || "");
      fd.append("packing", form.packing || "");
      if (form.mrp !== "") fd.append("mrp", form.mrp);
      fd.append("showMrp", String(Boolean(form.showMrp)));
      fd.append("specifications", JSON.stringify(form.specifications || []));
      fd.append("description", form.description || "");
      fd.append("extraContent", form.extraContent || "");
      fd.append("breadcrumb", form.breadcrumb || form.name.trim());
      fd.append("alt", form.alt || form.name.trim());
      fd.append("isFeatured", String(Boolean(form.isFeatured)));
      fd.append("isNew2026", String(Boolean(form.isNew2026)));
      fd.append("sort", String(form.sort || 0));
      fd.append("isActive", String(Boolean(form.isActive)));
      fd.append("existingImage", form.existingImage || "");
      fd.append("existingImages", JSON.stringify(form.existingImages || []));

      if (primaryFile) fd.append("image", primaryFile);
      for (const file of galleryFiles) {
        fd.append("galleryImages", file);
      }

      appendSeoToFormData(fd, form);

      const res = await fetch(
        editing ? `/api/products/${editing._id}` : "/api/products",
        {
          method: editing ? "PUT" : "POST",
          body: fd,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to save product", "error");
        return;
      }

      showToast(editing ? "Product updated" : "Product created", "success");
      onSaved?.();
      onClose?.();
    } finally {
      setSaving(false);
    }
  }

  return (
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {editing ? `Edit Product: ${editing.name}` : "Add New Bath Fitting"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Identity */}
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField label="Product Name" required>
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
            <FormField label="SKU / Model Code">
              <Input
                value={form.sku}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                placeholder="e.g., TT-1001"
                className="font-mono"
              />
            </FormField>
          </div>

          {/* Classification */}
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Category" required>
              <select
                required
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value, subcategory: "" }))
                }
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

            <FormField label="Collection / Series">
              <select
                value={form.subcategory}
                onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
                className="h-9 w-full rounded-xl border border-[#E2E4E8] bg-white px-3 text-xs text-[#121417]"
              >
                <option value="">General / Unassigned</option>
                {filteredSubs.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Technical Properties & MRP */}
          <div className="grid gap-3 sm:grid-cols-4">
            <FormField label="Material">
              <Input
                value={form.material}
                onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
              />
            </FormField>
            <FormField label="Finish">
              <Input
                value={form.finish}
                onChange={(e) => setForm((p) => ({ ...p, finish: e.target.value }))}
              />
            </FormField>
            <FormField label="Cartridge / Valve">
              <Input
                value={form.cartridgeType}
                onChange={(e) => setForm((p) => ({ ...p, cartridgeType: e.target.value }))}
                placeholder="e.g., 15mm Ceramic Disc"
              />
            </FormField>
            <FormField label="Warranty">
              <Input
                value={form.warranty}
                onChange={(e) => setForm((p) => ({ ...p, warranty: e.target.value }))}
                placeholder="e.g., 7 Years"
              />
            </FormField>
            <FormField label="MOQ">
              <Input
                value={form.moq}
                onChange={(e) => setForm((p) => ({ ...p, moq: e.target.value }))}
                placeholder="e.g., 10 pcs"
              />
            </FormField>
            <FormField label="Dimensions">
              <Input
                value={form.dimensions}
                onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                placeholder="e.g., 5x5 inches"
              />
            </FormField>
            <FormField label="MRP (₹)" hint="Shown only when enabled below & globally">
              <Input
                type="number"
                min="0"
                step="1"
                value={form.mrp}
                onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
                placeholder="Optional price"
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

          {/* Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-[#E2E4E8] p-4 text-xs">
            <label className="flex items-center gap-2 font-semibold">
              <Switch
                checked={Boolean(form.isActive)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
              />
              Active
            </label>
            <label className="flex items-center gap-2 font-semibold">
              <Switch
                checked={Boolean(form.isFeatured)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, isFeatured: v }))}
              />
              Featured
            </label>
            <label className="flex items-center gap-2 font-semibold">
              <Switch
                checked={Boolean(form.isNew2026)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, isNew2026: v }))}
              />
              2026–27 Badge
            </label>
            <label className="flex items-center gap-2 font-semibold">
              <Switch
                checked={Boolean(form.showMrp)}
                onCheckedChange={(v) => setForm((p) => ({ ...p, showMrp: v }))}
              />
              Show MRP Publicly
            </label>
          </div>

          {/* Images */}
          <ImageUploadField
            label="Primary Studio Photograph"
            value={form.existingImage}
            file={primaryFile}
            onFileChange={setPrimaryFile}
            onUrlChange={(url) => setForm((p) => ({ ...p, existingImage: url }))}
            alt={form.alt}
            onAltChange={(alt) => setForm((p) => ({ ...p, alt }))}
          />

          <div className="rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#121417]">
                Additional Gallery Images ({(form.existingImages || []).length + galleryFiles.length})
              </span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
                className="text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-[#DB2A27] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
              />
            </div>
            {(form.existingImages || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.existingImages.map((imgUrl, idx) => (
                  <div key={`${imgUrl}-${idx}`} className="relative h-14 w-14 rounded-lg border border-[#E2E4E8] bg-white p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl} alt="" className="h-full w-full object-contain" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          existingImages: p.existingImages.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove gallery image"
                      className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full bg-red-600 text-[10px] font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Custom Specifications Key-Value Builder */}
          <div className="rounded-2xl border border-[#E2E4E8] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#121417]">
                Custom Specifications Table
              </span>
              <Button variant="outline" size="sm" onClick={addSpecRow}>
                <Plus className="h-3.5 w-3.5" />
                Add Spec Row
              </Button>
            </div>
            {(form.specifications || []).map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  value={row.label}
                  onChange={(e) => updateSpecRow(idx, "label", e.target.value)}
                  placeholder="Spec Label (e.g., Valve Seat)"
                  className="col-span-5"
                />
                <Input
                  value={row.value}
                  onChange={(e) => updateSpecRow(idx, "value", e.target.value)}
                  placeholder="Value (e.g., Brass 40mm)"
                  className="col-span-6"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSpecRow(idx)}
                  className="col-span-1 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Short Description + Custom Rich Extra Content & Tables Editor */}
          <FormField
            label="Short Product Summary"
            hint="Concise intro paragraph displayed next to the product title on the detail page."
          >
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Concise overview of finish, alloy grade, cartridge, and ideal architectural applications..."
              className="w-full rounded-xl border border-[#e2e4e8] bg-white px-3.5 py-2.5 text-sm text-[#121417] placeholder:text-[#9CA3AF] focus:border-[#121417] focus:outline-none"
            />
          </FormField>

          <FormField
            label="Extra Content & Custom Tables (Rich Editor)"
            hint="Add formatted notes, size charts, hydraulic pressure tables, installation guides, or HTML blocks."
          >
            <RichEditor
              value={form.extraContent}
              onChange={(html) => setForm((p) => ({ ...p, extraContent: html }))}
              placeholder="Write extra product details, insert formatted specification tables, lists, or installation notes..."
              minHeight={240}
            />
          </FormField>

          <SeoFieldsSection values={form} onChange={setForm} />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
  );
}
