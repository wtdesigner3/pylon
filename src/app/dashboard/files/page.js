"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Search, Trash2, Upload } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import ConfirmDeleteModal from "@/components/dashboard/ConfirmDeleteModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function MediaFilesPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const [files, setFiles] = useState([]);
  const [source, setSource] = useState("local");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch("/api/files");
      if (res.ok) {
        const d = await res.json();
        setFiles(d.data || []);
        setSource(d.source || "local");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "manager");
      const res = await fetch("/api/files/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(data.error || "Upload failed", "error");
      showToast("Uploaded successfully", "success");
      loadFiles();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/files?url=${encodeURIComponent(deleteTarget.url)}`, {
        method: "DELETE",
      });
      if (!res.ok) return showToast("Failed to delete file", "error");
      showToast("File deleted", "success");
      setDeleteTarget(null);
      loadFiles();
    } finally {
      setDeleting(false);
    }
  }

  const filtered = files.filter((f) =>
    f.url.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#121417]">
            Media Library ({filtered.length})
          </h1>
          <p className="text-xs text-slate-500">
            Active storage driver: <Badge variant="default" className="uppercase">{source}</Badge>
          </p>
        </div>

        {hasPermission("file_manager", "create") && (
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-[#DB2A27] px-4 text-xs font-semibold text-white hover:bg-[#B91E1C]">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload Image / PDF"}
            <input
              type="file"
              disabled={uploading}
              accept="image/*,application/pdf"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by filename or path..."
          className="pl-9"
        />
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-8">Loading media files...</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.slice(0, 60).map((f) => {
            const isImg = ["png", "jpg", "jpeg", "webp", "svg", "gif"].includes(f.format);
            return (
              <div
                key={f.id}
                className="group overflow-hidden rounded-2xl border border-[#E2E4E8] bg-white p-2.5 flex flex-col justify-between gap-2"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F6F7F8] flex items-center justify-center">
                  {isImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.url} alt="" className="h-full w-full object-contain p-1.5" loading="lazy" />
                  ) : (
                    <span className="font-mono text-xs font-bold uppercase text-slate-400">
                      .{f.format || "file"}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="truncate font-mono text-[10px] text-slate-600" title={f.url}>
                    {f.url.split("/").pop()}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">
                      {Math.round((f.sizeBytes || 0) / 1024)} KB
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(f.url);
                          showToast("Copied file URL", "success");
                        }}
                        aria-label="Copy URL"
                        className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {hasPermission("file_manager", "delete") && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(f)}
                          aria-label="Delete file"
                          className="rounded-md p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Media File"
        description={`Delete "${deleteTarget?.url}"? Ensure no active products link to this asset before deleting.`}
      />
    </div>
  );
}
