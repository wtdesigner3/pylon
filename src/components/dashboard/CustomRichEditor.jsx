"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Columns3,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  RemoveFormatting,
  Rows3,
  Strikethrough,
  Table2,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";

const TABLE_CELL_CLASS =
  "border border-[#e2e8f0] px-3 py-2 align-top min-w-[72px] focus:outline-none";

function getSelectionRange(editorEl) {
  if (typeof window === "undefined" || !editorEl) return null;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  return editorEl.contains(range.commonAncestorContainer) ? range : null;
}

function restoreSelectionRange(editorEl, range) {
  if (!editorEl) return;
  editorEl.focus({ preventScroll: true });
  const sel = window.getSelection();
  if (!sel || !range) return;
  sel.removeAllRanges();
  sel.addRange(range);
}

function getClosestElement(node, selector, boundaryEl) {
  let curr = node?.nodeType === 3 ? node.parentElement : node;
  while (curr && curr !== boundaryEl) {
    if (curr.matches?.(selector)) return curr;
    curr = curr.parentElement;
  }
  return null;
}

function buildTableNode({ rows = 3, cols = 3, includeHeader = true }) {
  const safeRows = Math.max(1, Math.min(20, Number(rows) || 3));
  const safeCols = Math.max(1, Math.min(12, Number(cols) || 3));
  const table = document.createElement("table");
  table.className = "w-full border-collapse my-3";

  let startBodyRow = 0;
  if (includeHeader && safeRows >= 1) {
    const thead = document.createElement("thead");
    const tr = document.createElement("tr");
    for (let c = 0; c < safeCols; c += 1) {
      const th = document.createElement("th");
      th.className = TABLE_CELL_CLASS;
      th.textContent = `Column ${c + 1}`;
      tr.appendChild(th);
    }
    thead.appendChild(tr);
    table.appendChild(thead);
    startBodyRow = 1;
  }

  const tbody = document.createElement("tbody");
  const bodyRows = Math.max(1, safeRows - startBodyRow);
  for (let r = 0; r < bodyRows; r += 1) {
    const tr = document.createElement("tr");
    for (let c = 0; c < safeCols; c += 1) {
      const td = document.createElement("td");
      td.className = TABLE_CELL_CLASS;
      td.innerHTML = "<br>";
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  return table;
}

function createEditableRow(colCount, tag = "td") {
  const tr = document.createElement("tr");
  for (let i = 0; i < colCount; i += 1) {
    const cell = document.createElement(tag);
    cell.className = TABLE_CELL_CLASS;
    cell.innerHTML = tag === "th" ? `Header ${i + 1}` : "<br>";
    tr.appendChild(cell);
  }
  return tr;
}

function focusCellStart(cell) {
  if (!cell) return;
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(cell);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Pure-React WYSIWYG rich-text & HTML table editor (zero CKEditor dependency).
 */
export default function CustomRichEditor({
  value = "",
  onChange,
  placeholder = "Write detailed content, tables, or specifications...",
  minHeight = 220,
}) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const savedRangeRef = useRef(null);
  const lastEmittedRef = useRef(value || "");
  const initializedRef = useRef(false);

  const [isSourceMode, setIsSourceMode] = useState(false);
  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const [hoverGrid, setHoverGrid] = useState({ r: 3, c: 3 });
  const [customRows, setCustomRows] = useState(4);
  const [customCols, setCustomCols] = useState(3);
  const [includeHeader, setIncludeHeader] = useState(true);

  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkText, setLinkText] = useState("");
  const [linkNewTab, setLinkNewTab] = useState(true);

  const [imageMenuOpen, setImageMenuOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [tableCtx, setTableCtx] = useState({ inTable: false, hasHeader: false });
  const [activeMarks, setActiveMarks] = useState({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    ul: false,
    ol: false,
    align: "left",
  });

  useEffect(() => {
    if (isSourceMode || !editorRef.current) return;
    const incoming = value || "";
    if (!initializedRef.current || (incoming !== lastEmittedRef.current && editorRef.current.innerHTML !== incoming)) {
      editorRef.current.innerHTML = incoming;
      lastEmittedRef.current = incoming;
      initializedRef.current = true;
    }
  }, [value, isSourceMode]);

  const emitHtml = useCallback(() => {
    if (!editorRef.current) return;
    const raw = editorRef.current.innerHTML;
    const cleaned = raw === "<br>" || raw === "<p><br></p>" ? "" : raw;
    lastEmittedRef.current = cleaned;
    onChange?.(cleaned);
  }, [onChange]);

  const syncToolbarState = useCallback(() => {
    const el = editorRef.current;
    if (!el || isSourceMode) return;
    const range = getSelectionRange(el);
    if (range) {
      savedRangeRef.current = range.cloneRange();
    }

    const cell = range ? getClosestElement(range.startContainer, "td,th", el) : null;
    const table = cell ? cell.closest("table") : null;
    setTableCtx({
      inTable: Boolean(table),
      hasHeader: Boolean(table?.querySelector("thead tr")),
    });

    const block = range
      ? getClosestElement(range.startContainer, "p,h1,h2,h3,h4,blockquote,li,td,th,div", el)
      : null;
    let align = "left";
    if (block?.classList?.contains("text-center")) align = "center";
    else if (block?.classList?.contains("text-right")) align = "right";

    try {
      setActiveMarks({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strike: document.queryCommandState("strikeThrough"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        align,
      });
    } catch {
      // Ignore queryCommandState errors on detached ranges
    }
  }, [isSourceMode]);

  function closePopovers() {
    setTableMenuOpen(false);
    setLinkMenuOpen(false);
    setImageMenuOpen(false);
  }

  function execCmd(command, arg = null) {
    if (isSourceMode || !editorRef.current) return;
    closePopovers();
    restoreSelectionRange(editorRef.current, savedRangeRef.current);
    document.execCommand(command, false, arg);
    emitHtml();
    syncToolbarState();
  }

  function applyBlockAlign(dir) {
    if (isSourceMode || !editorRef.current) return;
    closePopovers();
    restoreSelectionRange(editorRef.current, savedRangeRef.current);
    const range = getSelectionRange(editorRef.current);
    if (!range) return;

    let target = getClosestElement(range.startContainer, "p,h1,h2,h3,h4,blockquote,li,td,th", editorRef.current);
    if (!target || target === editorRef.current) {
      document.execCommand("formatBlock", false, "p");
      const updatedRange = getSelectionRange(editorRef.current);
      target = updatedRange
        ? getClosestElement(updatedRange.startContainer, "p,h1,h2,h3,h4,blockquote,li,td,th", editorRef.current)
        : null;
    }
    if (target) {
      target.classList.remove("text-left", "text-center", "text-right");
      if (dir !== "left") target.classList.add(`text-${dir}`);
      emitHtml();
      syncToolbarState();
    }
  }

  function clearAllFormatting() {
    if (isSourceMode || !editorRef.current) return;
    closePopovers();
    restoreSelectionRange(editorRef.current, savedRangeRef.current);
    document.execCommand("removeFormat", false, null);
    document.execCommand("formatBlock", false, "p");
    const range = getSelectionRange(editorRef.current);
    const block = range
      ? getClosestElement(range.startContainer, "p,h1,h2,h3,h4,blockquote,div", editorRef.current)
      : null;
    block?.classList?.remove("text-left", "text-center", "text-right");
    emitHtml();
    syncToolbarState();
  }

  function insertNodeAtCursor(node, followWithParagraph = false) {
    if (!editorRef.current) return;
    restoreSelectionRange(editorRef.current, savedRangeRef.current);
    let range = getSelectionRange(editorRef.current);
    if (!range) {
      range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
    }

    range.deleteContents();
    range.insertNode(node);

    if (followWithParagraph) {
      const p = document.createElement("p");
      p.innerHTML = "<br>";
      node.after(p);
    }

    emitHtml();
    syncToolbarState();
  }

  function handleInsertTable(rows, cols, withHeader) {
    if (isSourceMode || !editorRef.current) return;
    const table = buildTableNode({ rows, cols, includeHeader: withHeader });
    insertNodeAtCursor(table, true);
    const firstCell = table.querySelector("th, td");
    if (firstCell) focusCellStart(firstCell);
    closePopovers();
    syncToolbarState();
  }

  function getActiveTableParts() {
    const el = editorRef.current;
    if (!el) return null;
    restoreSelectionRange(el, savedRangeRef.current);
    const range = getSelectionRange(el);
    const cell = range ? getClosestElement(range.startContainer, "td,th", el) : null;
    const row = cell?.closest("tr");
    const table = row?.closest("table");
    if (!cell || !row || !table) return null;
    const colIndex = Array.from(row.children).indexOf(cell);
    return { cell, row, table, colIndex };
  }

  function handleAddRow(position) {
    const parts = getActiveTableParts();
    if (!parts) return;
    const colCount = parts.row.children.length || 1;
    const inThead = parts.row.parentElement?.tagName === "THEAD";

    if (inThead && position === "after") {
      let tbody = parts.table.querySelector("tbody");
      if (!tbody) {
        tbody = document.createElement("tbody");
        parts.table.appendChild(tbody);
      }
      const newRow = createEditableRow(colCount, "td");
      tbody.prepend(newRow);
      focusCellStart(newRow.children[Math.min(parts.colIndex, colCount - 1)]);
    } else {
      const tag = inThead ? "th" : "td";
      const newRow = createEditableRow(colCount, tag);
      if (position === "before") parts.row.before(newRow);
      else parts.row.after(newRow);
      focusCellStart(newRow.children[Math.min(parts.colIndex, colCount - 1)]);
    }
    emitHtml();
    syncToolbarState();
  }

  function handleDeleteRow() {
    const parts = getActiveTableParts();
    if (!parts) return;
    const allRows = parts.table.querySelectorAll("tr");
    if (allRows.length <= 1) {
      parts.table.remove();
    } else {
      const siblingRow = parts.row.nextElementSibling || parts.row.previousElementSibling;
      parts.row.remove();
      if (siblingRow?.children?.[0]) focusCellStart(siblingRow.children[0]);
    }
    emitHtml();
    syncToolbarState();
  }

  function handleAddCol(position) {
    const parts = getActiveTableParts();
    if (!parts) return;
    const rows = parts.table.querySelectorAll("tr");
    let targetCell = null;

    rows.forEach((tr) => {
      const refCell = tr.children[parts.colIndex] || tr.lastElementChild;
      const isHeader = tr.parentElement?.tagName === "THEAD";
      const cell = document.createElement(isHeader ? "th" : "td");
      cell.className = TABLE_CELL_CLASS;
      cell.innerHTML = isHeader ? "Header" : "<br>";
      if (refCell) {
        if (position === "before") refCell.before(cell);
        else refCell.after(cell);
      } else {
        tr.appendChild(cell);
      }
      if (tr === parts.row) targetCell = cell;
    });

    if (targetCell) focusCellStart(targetCell);
    emitHtml();
    syncToolbarState();
  }

  function handleDeleteCol() {
    const parts = getActiveTableParts();
    if (!parts) return;
    const rows = Array.from(parts.table.querySelectorAll("tr"));
    const maxCols = Math.max(...rows.map((r) => r.children.length));
    if (maxCols <= 1) {
      parts.table.remove();
    } else {
      rows.forEach((tr) => {
        if (tr.children[parts.colIndex]) tr.children[parts.colIndex].remove();
      });
    }
    emitHtml();
    syncToolbarState();
  }

  function handleToggleHeaderRow() {
    const parts = getActiveTableParts();
    if (!parts) return;
    let thead = parts.table.querySelector("thead");
    let tbody = parts.table.querySelector("tbody");
    if (!tbody) {
      tbody = document.createElement("tbody");
      parts.table.appendChild(tbody);
    }

    if (thead && thead.querySelector("tr")) {
      const headerRow = thead.querySelector("tr");
      const converted = document.createElement("tr");
      Array.from(headerRow.children).forEach((cell) => {
        const td = document.createElement("td");
        td.className = TABLE_CELL_CLASS;
        td.innerHTML = cell.innerHTML;
        converted.appendChild(td);
      });
      tbody.prepend(converted);
      thead.remove();
    } else {
      const firstRow = tbody.querySelector("tr");
      if (!firstRow) return;
      thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      Array.from(firstRow.children).forEach((cell) => {
        const th = document.createElement("th");
        th.className = TABLE_CELL_CLASS;
        th.innerHTML = cell.innerHTML;
        headerRow.appendChild(th);
      });
      thead.appendChild(headerRow);
      parts.table.prepend(thead);
      firstRow.remove();
    }
    emitHtml();
    syncToolbarState();
  }

  function handleDeleteTable() {
    const parts = getActiveTableParts();
    if (!parts) return;
    parts.table.remove();
    emitHtml();
    syncToolbarState();
  }

  function openLinkMenu() {
    if (isSourceMode) return;
    const el = editorRef.current;
    const range = getSelectionRange(el);
    if (range) {
      savedRangeRef.current = range.cloneRange();
      setLinkText(range.toString().trim());
      const anchor = getClosestElement(range.startContainer, "a", el);
      setLinkUrl(anchor?.getAttribute("href") || "https://");
    } else {
      setLinkText("");
      setLinkUrl("https://");
    }
    setTableMenuOpen(false);
    setImageMenuOpen(false);
    setLinkMenuOpen((v) => !v);
  }

  function handleInsertLink(e) {
    e.preventDefault();
    const safeUrl = linkUrl.trim();
    if (!safeUrl || safeUrl === "https://") {
      setLinkMenuOpen(false);
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = safeUrl;
    if (linkNewTab) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    anchor.textContent = linkText.trim() || safeUrl;
    insertNodeAtCursor(anchor, false);
    setLinkMenuOpen(false);
  }

  async function handleImageFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("upload", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        const img = document.createElement("img");
        img.src = data.url;
        img.alt = file.name.replace(/\.[^.]+$/, "");
        img.className = "rounded-xl my-3 max-w-full h-auto";
        insertNodeAtCursor(img, true);
        setImageMenuOpen(false);
      }
    } finally {
      setUploadingImage(false);
    }
  }

  function handleInsertImageUrl(e) {
    e.preventDefault();
    const url = imageUrl.trim();
    if (!url) return;
    const img = document.createElement("img");
    img.src = url;
    img.alt = "Product specification detail";
    img.className = "rounded-xl my-3 max-w-full h-auto";
    insertNodeAtCursor(img, true);
    setImageUrl("");
    setImageMenuOpen(false);
  }

  function handleEditorKeyDown(e) {
    if (e.key === "Tab" && tableCtx.inTable) {
      const range = getSelectionRange(editorRef.current);
      const cell = range ? getClosestElement(range.startContainer, "td,th", editorRef.current) : null;
      const table = cell?.closest("table");
      if (cell && table) {
        e.preventDefault();
        const cells = Array.from(table.querySelectorAll("th, td"));
        const idx = cells.indexOf(cell);
        if (!e.shiftKey) {
          if (idx + 1 < cells.length) {
            focusCellStart(cells[idx + 1]);
          } else {
            const tbody = table.querySelector("tbody") || table;
            const colCount = cell.closest("tr")?.children.length || 1;
            const nextRow = createEditableRow(colCount, "td");
            tbody.appendChild(nextRow);
            focusCellStart(nextRow.children[0]);
            emitHtml();
          }
        } else if (idx > 0) {
          focusCellStart(cells[idx - 1]);
        }
        syncToolbarState();
      }
    }
  }

  function toggleSourceView() {
    closePopovers();
    if (!isSourceMode) {
      emitHtml();
      initializedRef.current = false;
      setIsSourceMode(true);
    } else {
      initializedRef.current = false;
      setIsSourceMode(false);
    }
  }

  return (
    <div className="rounded-xl border border-[#e2e4e8] bg-white shadow-xs">
      {/* Main Toolbar */}
      <div className="relative flex flex-wrap items-center gap-1 border-b border-[#e2e4e8] bg-[#f8f9fb] px-2.5 py-2 rounded-t-xl">
        {/* Undo / Redo */}
        <ToolbarBtn title="Undo" disabled={isSourceMode} onClick={() => execCmd("undo")}>
          <Undo2 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Redo" disabled={isSourceMode} onClick={() => execCmd("redo")}>
          <Redo2 className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Block Headings */}
        <ToolbarBtn title="Paragraph" disabled={isSourceMode} onClick={() => execCmd("formatBlock", "p")}>
          <Pilcrow className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Heading 2" disabled={isSourceMode} onClick={() => execCmd("formatBlock", "h2")}>
          <Heading2 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Heading 3" disabled={isSourceMode} onClick={() => execCmd("formatBlock", "h3")}>
          <Heading3 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Heading 4" disabled={isSourceMode} onClick={() => execCmd("formatBlock", "h4")}>
          <Heading4 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Blockquote" disabled={isSourceMode} onClick={() => execCmd("formatBlock", "blockquote")}>
          <Quote className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Inline formatting */}
        <ToolbarBtn title="Bold" active={activeMarks.bold} disabled={isSourceMode} onClick={() => execCmd("bold")}>
          <Bold className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Italic" active={activeMarks.italic} disabled={isSourceMode} onClick={() => execCmd("italic")}>
          <Italic className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Underline" active={activeMarks.underline} disabled={isSourceMode} onClick={() => execCmd("underline")}>
          <Underline className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn title="Strikethrough" active={activeMarks.strike} disabled={isSourceMode} onClick={() => execCmd("strikeThrough")}>
          <Strikethrough className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Lists & Divider */}
        <ToolbarBtn
          title="Bullet List"
          active={activeMarks.ul}
          disabled={isSourceMode}
          onClick={() => execCmd("insertUnorderedList")}
        >
          <List className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Numbered List"
          active={activeMarks.ol}
          disabled={isSourceMode}
          onClick={() => execCmd("insertOrderedList")}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Horizontal Divider"
          disabled={isSourceMode}
          onClick={() => execCmd("insertHorizontalRule")}
        >
          <Minus className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Class-based Alignment (preserved cleanly by sanitizeRichHtml) */}
        <ToolbarBtn
          title="Align Left"
          active={activeMarks.align === "left"}
          disabled={isSourceMode}
          onClick={() => applyBlockAlign("left")}
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Align Center"
          active={activeMarks.align === "center"}
          disabled={isSourceMode}
          onClick={() => applyBlockAlign("center")}
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Align Right"
          active={activeMarks.align === "right"}
          disabled={isSourceMode}
          onClick={() => applyBlockAlign("right")}
        >
          <AlignRight className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Table Builder Button */}
        <div className="relative">
          <button
            type="button"
            disabled={isSourceMode}
            onClick={() => {
              const range = getSelectionRange(editorRef.current);
              if (range) savedRangeRef.current = range.cloneRange();
              setLinkMenuOpen(false);
              setImageMenuOpen(false);
              setTableMenuOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              tableMenuOpen || tableCtx.inTable
                ? "bg-[#121417] text-white"
                : "text-[#374151] hover:bg-[#e9ecf0]"
            } disabled:opacity-40`}
            title="Insert or configure HTML Table"
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Table</span>
          </button>

          {tableMenuOpen && (
            <div className="absolute left-0 top-full z-40 mt-2 w-64 rounded-2xl border border-[#e2e4e8] bg-white p-3.5 shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#121417]">Insert Table</span>
                <span className="font-mono text-[11px] text-[#6b7280]">
                  {hoverGrid.r} × {hoverGrid.c}
                </span>
              </div>

              {/* Visual grid picker */}
              <div className="grid grid-cols-6 gap-1 rounded-xl border border-[#eceef2] bg-[#f9fafb] p-2">
                {Array.from({ length: 36 }).map((_, idx) => {
                  const r = Math.floor(idx / 6) + 1;
                  const c = (idx % 6) + 1;
                  const selected = r <= hoverGrid.r && c <= hoverGrid.c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onMouseEnter={() => setHoverGrid({ r, c })}
                      onClick={() => handleInsertTable(r, c, includeHeader)}
                      aria-label={`Insert ${r} by ${c} table`}
                      className={`h-5 w-full rounded-[4px] border transition ${
                        selected
                          ? "border-[#db2a27] bg-[#db2a27]/15"
                          : "border-[#d8dce2] bg-white hover:border-[#9ca3af]"
                      }`}
                    />
                  );
                })}
              </div>

              {/* Header toggle & custom dims */}
              <label className="mt-3 flex cursor-pointer items-center justify-between text-xs text-[#374151]">
                <span>Include header row</span>
                <input
                  type="checkbox"
                  checked={includeHeader}
                  onChange={(e) => setIncludeHeader(e.target.checked)}
                  className="accent-[#db2a27]"
                />
              </label>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium uppercase text-[#6b7280]">Rows</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={customRows}
                    onChange={(e) => setCustomRows(Number(e.target.value) || 1)}
                    className="mt-0.5 w-full rounded-lg border border-[#e2e4e8] px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium uppercase text-[#6b7280]">Cols</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={customCols}
                    onChange={(e) => setCustomCols(Number(e.target.value) || 1)}
                    className="mt-0.5 w-full rounded-lg border border-[#e2e4e8] px-2 py-1 text-xs"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInsertTable(customRows, customCols, includeHeader)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#121417] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#db2a27]"
              >
                <Plus className="h-3.5 w-3.5" />
                Insert {customRows}×{customCols} Table
              </button>
            </div>
          )}
        </div>

        {/* Link Button + Popover */}
        <div className="relative">
          <ToolbarBtn title="Insert Link" active={linkMenuOpen} disabled={isSourceMode} onClick={openLinkMenu} useClick>
            <Link2 className="h-3.5 w-3.5" />
          </ToolbarBtn>

          {linkMenuOpen && (
            <form
              onSubmit={handleInsertLink}
              className="absolute right-0 top-full z-40 mt-2 w-72 space-y-2.5 rounded-2xl border border-[#e2e4e8] bg-white p-3.5 shadow-xl sm:left-0 sm:right-auto"
            >
              <div className="text-xs font-semibold text-[#121417]">Insert Hyperlink</div>
              <input
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-[#e2e4e8] px-2.5 py-1.5 text-xs focus:border-[#121417] focus:outline-none"
              />
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="Display text (optional)"
                className="w-full rounded-lg border border-[#e2e4e8] px-2.5 py-1.5 text-xs focus:border-[#121417] focus:outline-none"
              />
              <label className="flex items-center gap-2 text-xs text-[#4b5563]">
                <input
                  type="checkbox"
                  checked={linkNewTab}
                  onChange={(e) => setLinkNewTab(e.target.checked)}
                  className="accent-[#db2a27]"
                />
                Open in new tab
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLinkMenuOpen(false)}
                  className="rounded-lg border border-[#e2e4e8] px-2.5 py-1 text-xs text-[#4b5563]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#121417] px-3 py-1 text-xs font-medium text-white hover:bg-[#db2a27]"
                >
                  Apply Link
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Image Upload / URL Popover */}
        <div className="relative">
          <ToolbarBtn
            title="Insert Image"
            active={imageMenuOpen}
            disabled={isSourceMode}
            onClick={() => {
              const range = getSelectionRange(editorRef.current);
              if (range) savedRangeRef.current = range.cloneRange();
              setTableMenuOpen(false);
              setLinkMenuOpen(false);
              setImageMenuOpen((v) => !v);
            }}
            useClick
          >
            <ImagePlus className="h-3.5 w-3.5" />
          </ToolbarBtn>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFileChange}
            className="hidden"
          />

          {imageMenuOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-72 space-y-2.5 rounded-2xl border border-[#e2e4e8] bg-white p-3.5 shadow-xl">
              <div className="text-xs font-semibold text-[#121417]">Insert Image</div>
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-[#d1d5db] bg-[#f9fafb] px-3 py-2 text-xs font-medium text-[#121417] hover:border-[#121417] disabled:opacity-50"
              >
                {uploadingImage ? "Uploading..." : "Upload Image from Computer"}
              </button>
              <form onSubmit={handleInsertImageUrl} className="space-y-2 border-t border-[#eceef2] pt-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  className="w-full rounded-lg border border-[#e2e4e8] px-2.5 py-1.5 text-xs focus:border-[#121417] focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setImageMenuOpen(false)}
                    className="rounded-lg border border-[#e2e4e8] px-2.5 py-1 text-xs text-[#4b5563]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#121417] px-3 py-1 text-xs font-medium text-white hover:bg-[#db2a27]"
                  >
                    Insert URL
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Clear Formatting */}
        <ToolbarBtn title="Clear Formatting" disabled={isSourceMode} onClick={clearAllFormatting}>
          <RemoveFormatting className="h-3.5 w-3.5" />
        </ToolbarBtn>

        {/* Source Toggle */}
        <button
          type="button"
          onClick={toggleSourceView}
          className={`ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-mono font-medium transition ${
            isSourceMode
              ? "bg-[#db2a27] text-white"
              : "border border-[#e2e4e8] bg-white text-[#374151] hover:bg-[#eef0f3]"
          }`}
          title="Toggle HTML source code editor"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>{isSourceMode ? "Visual" : "HTML"}</span>
        </button>
      </div>

      {/* Contextual Table Bar (shown when caret is inside a table) */}
      {!isSourceMode && tableCtx.inTable && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#e2e4e8] bg-[#fef2f2]/70 px-3 py-1.5 text-[11px] font-medium text-[#121417]">
          <span className="mr-1 inline-flex items-center gap-1 rounded bg-[#121417] px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
            <Rows3 className="h-3 w-3" /> Table Tools
          </span>
          <TableActionBtn label="+ Row Above" onClick={() => handleAddRow("before")} />
          <TableActionBtn label="+ Row Below" onClick={() => handleAddRow("after")} />
          <TableActionBtn label="- Row" onClick={handleDeleteRow} danger />
          <span className="mx-1 h-3.5 w-px bg-[#d1d5db]" />
          <TableActionBtn label="+ Col Left" icon={Columns3} onClick={() => handleAddCol("before")} />
          <TableActionBtn label="+ Col Right" onClick={() => handleAddCol("after")} />
          <TableActionBtn label="- Col" onClick={handleDeleteCol} danger />
          <span className="mx-1 h-3.5 w-px bg-[#d1d5db]" />
          <TableActionBtn
            label={tableCtx.hasHeader ? "Unset Header Row" : "Set Header Row"}
            onClick={handleToggleHeaderRow}
          />
          <TableActionBtn label="Delete Table" icon={Trash2} onClick={handleDeleteTable} danger />
        </div>
      )}

      {/* Editor Body */}
      {isSourceMode ? (
        <textarea
          value={value || ""}
          onChange={(e) => {
            lastEmittedRef.current = e.target.value;
            onChange?.(e.target.value);
          }}
          style={{ minHeight }}
          placeholder="<p>Enter raw HTML or table markup...</p>"
          className="w-full resize-y rounded-b-xl bg-[#0d1016] p-4 font-mono text-xs leading-relaxed text-[#e5e7eb] focus:outline-none"
        />
      ) : (
        <div className="relative">
          {(!value || value === "<p><br></p>") && (
            <div className="pointer-events-none absolute left-4 top-3.5 text-sm text-[#9ca3af]">
              {placeholder}
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={() => {
              emitHtml();
              syncToolbarState();
            }}
            onKeyUp={syncToolbarState}
            onMouseUp={syncToolbarState}
            onFocus={syncToolbarState}
            onKeyDown={handleEditorKeyDown}
            onBlur={() => {
              const range = getSelectionRange(editorRef.current);
              if (range) savedRangeRef.current = range.cloneRange();
              emitHtml();
            }}
            style={{ minHeight }}
            className="pylon-prose max-w-none px-4 py-3 text-sm text-[#121417] focus:outline-none [&_table]:cursor-text [&_td]:min-w-[60px] [&_th]:min-w-[60px]"
          />
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({ title, active = false, disabled = false, onClick, useClick = false, children }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={!useClick ? (e) => {
        e.preventDefault();
        onClick?.();
      } : undefined}
      onClick={useClick ? onClick : undefined}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
        active
          ? "bg-[#121417] text-white shadow-xs"
          : "text-[#374151] hover:bg-[#e5e7eb]"
      } disabled:pointer-events-none disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-1 h-4 w-px bg-[#d5d8de]" />;
}

function TableActionBtn({ label, icon: Icon, onClick, danger = false }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
        danger
          ? "text-[#b91c1c] hover:bg-[#fee2e2]"
          : "bg-white text-[#121417] ring-1 ring-[#e2e4e8] hover:bg-[#f3f4f6]"
      }`}
    >
      {Icon && <Icon className="h-3 w-3" />}
      <span>{label}</span>
    </button>
  );
}
