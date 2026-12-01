"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function ImageUploadField({
  label = "Image",
  value = "",
  file = null,
  onFileChange,
  onUrlChange,
  alt = "",
  onAltChange,
}) {
  const [preview, setPreview] = useState({ file: null, url: "" });

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const id = requestAnimationFrame(() => setPreview({ file, url }));
    return () => {
      cancelAnimationFrame(id);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const activeImg = (file && preview.file === file ? preview.url : "") || value;

  return (
    <div className="space-y-2 rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8]/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#121417]">{label}</span>
        {activeImg && (
          <button
            type="button"
            onClick={() => {
              onFileChange?.(null);
              onUrlChange?.("");
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E4E8] bg-white">
          {activeImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={activeImg} alt={alt || label} className="h-full w-full object-contain p-1" />
          ) : (
            <ImagePlus className="h-6 w-6 text-slate-300" />
          )}
        </div>

        <div className="flex-1 space-y-2 min-w-0">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={(e) => onFileChange?.(e.target.files?.[0] || null)}
            className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#DB2A27] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#B91E1C]"
          />
          {onUrlChange && (
            <Input
              value={value || ""}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="/uploads/... or Cloudinary URL"
              className="h-8 text-xs bg-white"
            />
          )}
          {onAltChange && (
            <Input
              value={alt || ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Image alt text for SEO"
              className="h-8 text-xs bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
