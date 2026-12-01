"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import DataTable from "@/components/dashboard/DataTable";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import ProductModal from "@/app/dashboard/products/ProductModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ProductsDashboardPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filterCat, setFilterCat] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [pRes, cRes, sRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
        fetch("/api/subcategories"),
      ]);
      if (pRes.ok) setProducts(await pRes.json());
      if (cRes.ok) setCategories(await cRes.json());
      if (sRes.ok) setSubcategories(await sRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const visibleProducts = filterCat
    ? products.filter((p) => (p.category?._id || p.category) === filterCat)
    : products;

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete product", "error");
        return;
      }
      showToast("Product removed", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Product",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.image}
              alt={row.name}
              className="h-11 w-11 rounded-xl border border-[#E2E4E8] object-contain bg-[#F6F7F8] p-0.5"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-[#121417] truncate max-w-[230px]">{row.name}</p>
              {row.isNew2026 && <Badge variant="destructive">2026</Badge>}
            </div>
            <p className="font-mono text-[11px] text-slate-400">
              {row.sku || row.slug}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category / Series",
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-[#121417]">{row.category?.name || "—"}</p>
          <p className="text-slate-500">{row.subcategory?.name || "—"}</p>
        </div>
      ),
    },
    {
      key: "mrp",
      header: "MRP",
      render: (row) =>
        row.mrp ? (
          <span className="font-mono text-xs font-semibold">
            ₹{row.mrp} {row.showMrp ? "(Shown)" : "(Hidden)"}
          </span>
        ) : (
          <span className="text-xs text-slate-400">Quote Only</span>
        ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (row) => (
        <div className="flex gap-1">
          <Badge variant={row.isActive ? "success" : "secondary"}>
            {row.isActive ? "Active" : "Draft"}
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
          {hasPermission("products", "update") && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditing(row);
                setModalOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {hasPermission("products", "delete") && (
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
            Products Inventory ({visibleProducts.length})
          </h1>
          <p className="text-xs text-slate-500">
            Manage 250+ faucets, showers, laboratory series, and floor drainers.
          </p>
        </div>
        {hasPermission("products", "create") && (
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        )}
      </div>

      <DataTable
        data={visibleProducts}
        columns={columns}
        searchKeys={["name", "sku", "slug", "category.name", "subcategory.name", "material"]}
        searchPlaceholder="Search by name, SKU, brass, or collection..."
        loading={loading}
        defaultPageSize={25}
        toolbarExtra={
          <select
            aria-label="Filter by category"
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="h-9 rounded-xl border border-[#E2E4E8] bg-white px-3 text-xs font-medium text-[#121417]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        }
      />

      <ProductModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        categories={categories}
        subcategories={subcategories}
        onSaved={loadData}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product"
        description={`Delete "${deleteTarget?.name}" (${deleteTarget?.sku || "no SKU"}) permanently?`}
      />
    </div>
  );
}
