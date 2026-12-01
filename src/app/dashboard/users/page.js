"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useToast } from "@/components/dashboard/Toast";
import DataTable from "@/components/dashboard/DataTable";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import { FormField } from "@/components/dashboard/FormField";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MODULES = {
  home: ["read", "update"],
  categories: ["create", "read", "update", "delete"],
  products: ["create", "read", "update", "delete"],
  blogs: ["create", "read", "update", "delete"],
  enquiries: ["read", "update", "delete"],
  contact_cms: ["read", "update"],
  global_settings: ["read", "update"],
  file_manager: ["create", "read", "delete"],
};

export default function UsersDashboardPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    isActive: true,
    isLocked: false,
    permissions: {},
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/user");
      if (res.ok) {
        const d = await res.json();
        setUsers(d.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", email: "", password: "", isActive: true, isLocked: false, permissions: {} });
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      name: row.name,
      email: row.email,
      password: "",
      isActive: row.isActive !== false,
      isLocked: Boolean(row.isLocked),
      permissions: row.permissions || {},
    });
    setModalOpen(true);
  }

  function togglePerm(mod, act) {
    setForm((prev) => {
      const current = prev.permissions?.[mod] || [];
      const next = current.includes(act)
        ? current.filter((x) => x !== act)
        : [...current, act];
      return {
        ...prev,
        permissions: { ...prev.permissions, [mod]: next },
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        permissions: form.permissions,
        ...(editing ? { isActive: form.isActive, isLocked: form.isLocked } : {}),
        ...(form.password ? { password: form.password } : {}),
      };

      const res = await fetch(editing ? `/api/user/${editing._id}` : "/api/user", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(data.error || "Failed to save user", "error");
      showToast(editing ? "Admin updated" : "Admin created", "success");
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
      const res = await fetch(`/api/user/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) return showToast("Delete failed", "error");
      showToast("Admin deleted", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Admin User",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#121417]">{row.name}</p>
          <p className="text-[11px] text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (row) => (
        <div className="flex gap-1.5">
          <Badge variant={row.isActive ? "success" : "secondary"}>
            {row.isActive ? "Active" : "Disabled"}
          </Badge>
          {row.isLocked && <Badge variant="destructive">Locked</Badge>}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex gap-1.5">
          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(row)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#121417]">Admin Users & RBAC Matrix</h1>
          <p className="text-xs text-slate-500">Create delegated CMS accounts with granular per-module CRUD permissions.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Admin User
        </Button>
      </div>

      <DataTable data={users} columns={columns} searchKeys={["name", "email"]} loading={loading} />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Admin: ${editing.name}` : "Create Sub-Admin User"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Full Name" required>
                <Input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </FormField>
              <FormField label="Email" required>
                <Input type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </FormField>
            </div>

            <FormField label={editing ? "Reset Password (leave blank to keep current)" : "Password (min 8 chars)"} required={!editing}>
              <Input
                type="password"
                required={!editing}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              />
            </FormField>

            {editing && (
              <div className="flex gap-6 rounded-xl border border-[#E2E4E8] p-3 text-xs">
                <label className="flex items-center gap-2 font-semibold">
                  <Switch checked={form.isActive} onCheckedChange={(v) => setForm((p) => ({ ...p, isActive: v }))} />
                  Account Active
                </label>
                <label className="flex items-center gap-2 font-semibold">
                  <Switch checked={!form.isLocked} onCheckedChange={(v) => setForm((p) => ({ ...p, isLocked: !v }))} />
                  Unlocked
                </label>
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E4E8] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#DB2A27]">
                <ShieldCheck className="h-4 w-4" />
                Module Permissions
              </div>
              <div className="divide-y divide-slate-100">
                {Object.entries(MODULES).map(([mod, actions]) => (
                  <div key={mod} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <span className="font-mono font-semibold text-[#121417] capitalize">
                      {mod.replace(/_/g, " ")}
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {actions.map((act) => {
                        const checked = (form.permissions?.[mod] || []).includes(act);
                        return (
                          <label key={act} className="inline-flex items-center gap-1.5 cursor-pointer capitalize">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePerm(mod, act)}
                              className="h-3.5 w-3.5 accent-[#DB2A27]"
                            />
                            {act}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save User"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Admin User"
        description={`Remove "${deleteTarget?.name}" (${deleteTarget?.email}) permanently?`}
      />
    </div>
  );
}
