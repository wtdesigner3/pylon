"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Paragraph,
  Heading,
  Link,
  List,
  BlockQuote,
  Table,
  TableToolbar,
  Image,
  ImageUpload,
  SimpleUploadAdapter,
  Alignment,
  RemoveFormat,
  SourceEditing,
  PasteFromOffice,
  FindAndReplace,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

const EDITOR_CONFIG = {
  licenseKey: "GPL",
  plugins: [
    Essentials,
    Paragraph,
    Heading,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Link,
    List,
    BlockQuote,
    Table,
    TableToolbar,
    Image,
    ImageUpload,
    SimpleUploadAdapter,
    Alignment,
    RemoveFormat,
    SourceEditing,
    PasteFromOffice,
    FindAndReplace,
  ],
  toolbar: [
    "undo",
    "redo",
    "|",
    "heading",
    "|",
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "|",
    "link",
    "bulletedList",
    "numberedList",
    "blockQuote",
    "|",
    "insertTable",
    "uploadImage",
    "alignment",
    "|",
    "findAndReplace",
    "removeFormat",
    "sourceEditing",
  ],
  simpleUpload: {
    uploadUrl: "/api/upload",
    withCredentials: true,
  },
  table: {
    contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
  },
};

export default function CKEditorInner({
  value = "",
  onChange,
  placeholder = "Enter rich HTML content...",
  minHeight = 220,
}) {
  return (
    <div
      className="pylon-ckeditor rounded-xl overflow-hidden border border-[#E2E4E8] bg-white text-sm"
      style={{ "--ck-min-height": `${minHeight}px` }}
    >
      <style>{`.pylon-ckeditor .ck-editor__editable { min-height: ${minHeight}px; }`}</style>
      <CKEditor
        editor={ClassicEditor}
        config={{ ...EDITOR_CONFIG, placeholder }}
        data={value || ""}
        onChange={(_, editor) => {
          onChange?.(editor.getData());
        }}
      />
    </div>
  );
}
