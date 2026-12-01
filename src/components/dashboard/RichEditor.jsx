"use client";

import dynamic from "next/dynamic";

const CKEditorInner = dynamic(() => import("./CKEditorInner"), {
  ssr: false,
  loading: () => (
    <div className="h-[220px] rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] p-4 text-xs text-slate-400">
      Loading rich text editor...
    </div>
  ),
});

export default function RichEditor({
  value = "",
  onChange,
  placeholder = "Enter description...",
  minHeight = 220,
}) {
  return (
    <CKEditorInner
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={minHeight}
    />
  );
}
