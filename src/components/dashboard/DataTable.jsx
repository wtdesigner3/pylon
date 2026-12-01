"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/**
 * Reusable Dashboard DataTable with working search, page-size, and pagination.
 */
export default function DataTable({
  data = [],
  columns = [],
  searchPlaceholder = "Search records...",
  searchKeys = [],
  pageSizeOptions = [10, 25, 50],
  defaultPageSize = 10,
  toolbarExtra = null,
  loading = false,
  emptyMessage = "No records found.",
}) {
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) => {
      if (searchKeys.length > 0) {
        return searchKeys.some((key) => {
          const val = key.split(".").reduce((acc, part) => acc?.[part], row);
          return String(val ?? "").toLowerCase().includes(q);
        });
      }
      return JSON.stringify(row).toLowerCase().includes(q);
    });
  }, [data, query, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const slice = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="rounded-2xl border border-[#E2E4E8] bg-white shadow-xs overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E4E8] p-4 bg-[#F6F7F8]/60">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className="pl-9 bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {toolbarExtra}
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 rounded-xl border border-[#E2E4E8] bg-white px-2.5 text-xs font-medium text-[#121417]"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col, idx) => (
              <TableHead key={col.key || idx} className={col.headClassName || ""}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-12 text-center text-slate-500">
                Loading data...
              </TableCell>
            </TableRow>
          ) : slice.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-12 text-center text-slate-500">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            slice.map((row, rowIdx) => (
              <TableRow key={row._id || row.id || rowIdx}>
                {columns.map((col, colIdx) => (
                  <TableCell key={col.key || colIdx} className={col.cellClassName || ""}>
                    {col.render ? col.render(row) : row[col.key] ?? "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Real Footer Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E4E8] px-4 py-3 text-xs text-slate-500 bg-[#F6F7F8]/40">
        <span>
          Showing <strong>{filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong>–
          <strong>{Math.min(currentPage * pageSize, filtered.length)}</strong> of{" "}
          <strong>{filtered.length}</strong> entries
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Button>
          <span className="px-2 font-medium text-[#121417]">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
