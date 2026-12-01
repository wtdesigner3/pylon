"use client";

import { RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";

export function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function SlugInput({
  value = "",
  onChange,
  sourceText = "",
  placeholder = "url-friendly-slug",
}) {
  return (
    <div className="flex items-center gap-2">
      <Input
        value={value}
        onChange={(e) => onChange?.(toSlug(e.target.value))}
        placeholder={placeholder}
        className="font-mono text-xs"
      />
      {sourceText && (
        <button
          type="button"
          title="Regenerate slug from title"
          onClick={() => onChange?.(toSlug(sourceText))}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3 text-xs font-medium text-slate-600 hover:border-[#DB2A27] hover:text-[#DB2A27]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Auto
        </button>
      )}
    </div>
  );
}
