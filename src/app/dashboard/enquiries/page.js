"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Eye, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import DataTable from "@/components/dashboard/DataTable";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function EnquiriesPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/enquiries");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filtered =
    statusFilter === "all" ? items : items.filter((e) => e.status === statusFilter);

  async function updateEnquiry(id, patch) {
    setSavingStatus(true);
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        showToast("Failed to update enquiry", "error");
        return;
      }
      const data = await res.json();
      setSelected(data.data || null);
      showToast("Enquiry updated", "success");
      loadData();
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/enquiries/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Failed to delete enquiry", "error");
        return;
      }
      showToast("Enquiry deleted", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Lead",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#121417]">{row.name}</p>
          <p className="text-[11px] text-slate-500">
            {row.phone} {row.city ? `· ${row.city}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "enquiryType",
      header: "Type / Subject",
      render: (row) => (
        <div className="text-xs">
          <Badge variant="default" className="uppercase">{row.enquiryType || "general"}</Badge>
          {row.productName && (
            <p className="mt-1 font-medium text-[#121417] truncate max-w-[200px]">
              {row.productName} {row.productSku ? `(${row.productSku})` : ""}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Received",
      render: (row) => (
        <span className="text-xs text-slate-500">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString("en-IN") : "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge
          variant={
            row.status === "new"
              ? "destructive"
              : row.status === "replied"
              ? "success"
              : "secondary"
          }
        >
          {row.status || "new"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelected(row);
              setNotes(row.notes || "");
            }}
            aria-label="Inspect enquiry"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {hasPermission("enquiries", "delete") && (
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
            Trade & Product Enquiries ({items.length})
          </h1>
          <p className="text-xs text-slate-500">
            Track buyer leads, quote requests, dealership applications, and CSV exports.
          </p>
        </div>

        <Button onClick={() => window.location.assign("/api/enquiries/export")}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchKeys={["name", "phone", "email", "productName", "productSku", "city", "message"]}
        searchPlaceholder="Search name, phone, SKU, city..."
        loading={loading}
        toolbarExtra={
          <div className="flex gap-1.5">
            {["all", "new", "replied", "closed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  statusFilter === st
                    ? "bg-[#DB2A27] text-white"
                    : "border border-[#E2E4E8] bg-white text-slate-600"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      <Dialog open={Boolean(selected)} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enquiry from {selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8] p-4">
                <div>
                  <span className="text-slate-400">Phone</span>
                  <p className="font-semibold text-[#121417]">{selected.phone}</p>
                </div>
                <div>
                  <span className="text-slate-400">Email</span>
                  <p className="font-semibold text-[#121417]">{selected.email || "—"}</p>
                </div>
                <div>
                  <span className="text-slate-400">Company / Showroom</span>
                  <p className="font-semibold text-[#121417]">{selected.companyName || "—"}</p>
                </div>
                <div>
                  <span className="text-slate-400">City / Volume</span>
                  <p className="font-semibold text-[#121417]">
                    {selected.city || "—"} {selected.quantity ? `· ${selected.quantity}` : ""}
                  </p>
                </div>
                {selected.productName && (
                  <div className="col-span-2">
                    <span className="text-slate-400">Product / SKU</span>
                    <p className="font-semibold text-[#DB2A27]">
                      {selected.productName} {selected.productSku ? `(${selected.productSku})` : ""}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E2E4E8] p-4">
                <span className="text-slate-400">Requirement Message</span>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[#121417]">{selected.message}</p>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-[#121417]">Internal Follow-up Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E4E8] p-3 text-xs"
                  placeholder="Record quotation reference or dispatch callback notes..."
                />
              </div>

              {hasPermission("enquiries", "update") && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex gap-2">
                    {["new", "replied", "closed"].map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={selected.status === st ? "default" : "outline"}
                        disabled={savingStatus}
                        onClick={() =>
                          updateEnquiry(selected._id, {
                            status: st,
                            isRead: true,
                            notes,
                          })
                        }
                      >
                        Mark {st}
                      </Button>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    disabled={savingStatus}
                    onClick={() => updateEnquiry(selected._id, { notes, isRead: true })}
                  >
                    Save Notes
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Enquiry"
        description={`Remove enquiry from ${deleteTarget?.name}?`}
      />
    </div>
  );
}
