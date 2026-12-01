"use client";

import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/dashboard/FormField";

export default function SeoFieldsSection({ values = {}, onChange }) {
  const [open, setOpen] = useState(false);

  const update = (key, val) => {
    onChange?.({ ...values, [key]: val });
  };

  const keywordsText = Array.isArray(values.metakeywords)
    ? values.metakeywords.join(", ")
    : values.metakeywords || "";

  return (
    <div className="rounded-2xl border border-[#E2E4E8] bg-[#F6F7F8]/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#DB2A27] hover:bg-slate-100/70 transition"
      >
        <span className="inline-flex items-center gap-2">
          <Globe className="h-4 w-4" />
          SEO, Canonical & OpenGraph Settings
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="space-y-3 border-t border-[#E2E4E8] p-4 bg-white">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Meta Title (`metatag`)">
              <Input
                value={values.metatag || ""}
                onChange={(e) => update("metatag", e.target.value)}
                placeholder="Page <title> override"
              />
            </FormField>
            <FormField label="Robots Directive">
              <Input
                value={values.robots || "index, follow"}
                onChange={(e) => update("robots", e.target.value)}
                placeholder="index, follow"
              />
            </FormField>
          </div>

          <FormField label="Meta Description">
            <textarea
              rows={2}
              value={values.metaDescription || ""}
              onChange={(e) => update("metaDescription", e.target.value)}
              placeholder="Concise search snippet (120–160 chars)"
              className="w-full rounded-xl border border-[#E2E4E8] bg-white px-3 py-2 text-xs text-[#121417] focus:border-[#DB2A27] focus:outline-none"
            />
          </FormField>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Keywords (comma separated)">
              <Input
                value={keywordsText}
                onChange={(e) =>
                  update(
                    "metakeywords",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
                placeholder="brass faucet, bib cock, pylon"
              />
            </FormField>
            <FormField label="Canonical URL Override">
              <Input
                value={values.canonicalUrl || ""}
                onChange={(e) => update("canonicalUrl", e.target.value)}
                placeholder="Leave empty for auto canonical"
              />
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="OG Title">
              <Input
                value={values.ogTitle || ""}
                onChange={(e) => update("ogTitle", e.target.value)}
                placeholder="Social share title"
              />
            </FormField>
            <FormField label="OG Description">
              <Input
                value={values.ogDescription || ""}
                onChange={(e) => update("ogDescription", e.target.value)}
                placeholder="Social share description"
              />
            </FormField>
          </div>
        </div>
      )}
    </div>
  );
}
