"use client";

import CustomRichEditor from "@/components/dashboard/CustomRichEditor";

/**
 * Unified pure-React rich-text and HTML table editor (replaces legacy CKEditor).
 */
export default function RichEditor({
  value = "",
  onChange,
  placeholder = "Write detailed content...",
  minHeight = 220,
}) {
  return (
    <CustomRichEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={minHeight}
    />
  );
}
