"use client";

import { Button } from "@/components/tailgrids/core/button";
import { Card } from "@/components/tailgrids/core/card";
import { Input } from "@/components/tailgrids/core/input";
import { Pagination } from "@/components/tailgrids/core/pagination";
import { Skeleton } from "@/components/tailgrids/core/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from "@/components/tailgrids/core/table";
import type { PaginationMeta } from "@/types/hr";
import { cn } from "@/utils/cn";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { useEffect, useState } from "react";

export interface ServerTableState {
  page: number;
  per_page: number;
  search: string;
  sort_by: string;
  sort_dir: "asc" | "desc";
  [key: string]: string | number | boolean | undefined | null;
}

interface ServerDataTableProps<T> {
  title?: string;
  description?: string;
  columns: ColumnDef<T, unknown>[];
  data: T[];
  meta?: PaginationMeta | null;
  isLoading?: boolean;
  state: ServerTableState;
  onStateChange: (next: Partial<ServerTableState>) => void;
  searchPlaceholder?: string;
  filterSlot?: React.ReactNode;
  headerActions?: React.ReactNode;
  emptyMessage?: string;
  sortableKeys?: string[];
}

export function ServerDataTable<T>({
  title,
  description,
  columns,
  data,
  meta,
  isLoading = false,
  state,
  onStateChange,
  searchPlaceholder = "Cari data...",
  filterSlot,
  headerActions,
  emptyMessage = "Tidak ada data yang sesuai.",
  sortableKeys = [],
}: ServerDataTableProps<T>) {
  const [searchInput, setSearchInput] = useState(state.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== state.search) {
        onStateChange({ search: searchInput, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, state.search, onStateChange]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const handleSort = (colId: string) => {
    if (!sortableKeys.includes(colId)) return;
    const isSame = state.sort_by === colId;
    const nextDir: "asc" | "desc" = isSame && state.sort_dir === "asc" ? "desc" : "asc";
    onStateChange({ sort_by: colId, sort_dir: nextDir, page: 1 });
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border-primary p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {title && <h2 className="text-base font-semibold text-text-primary">{title}</h2>}
          {description && <p className="mt-0.5 text-xs text-text-tertiary">{description}</p>}
        </div>
        {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
      </div>

      <div className="flex flex-col gap-3 border-b border-border-primary bg-background-gray-secondary_alt/40 px-5 py-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="w-full sm:max-w-xs">
            <Input
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full py-2 text-sm"
            />
          </div>
          {filterSlot}
        </div>

        <div className="flex items-center gap-2 text-xs text-text-tertiary">
          <span>Baris:</span>
          <select
            aria-label="Jumlah baris per halaman"
            value={state.per_page}
            onChange={(e) => onStateChange({ per_page: Number(e.target.value), page: 1 })}
            className="rounded-lg border border-card-border bg-input-background py-1.5 pl-2.5 pr-8 text-xs font-medium text-text-primary outline-none focus:border-input-primary-focus-border"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <TableRoot fullBleed>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((header) => {
                const colId = header.column.id;
                const isSortable = sortableKeys.includes(colId);
                const isActiveSort = state.sort_by === colId;
                return (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {header.isPlaceholder ? null : isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(colId)}
                        className="inline-flex items-center gap-1.5 font-medium text-title-50 hover:text-primary-500"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <span className="text-[10px]">
                          {isActiveSort ? (state.sort_dir === "asc" ? "▲" : "▼") : "⇅"}
                        </span>
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {isLoading ? (
            Array.from({ length: Math.min(state.per_page, 5) }).map((_, rowIdx) => (
              <TableRow key={`sk-${rowIdx}`}>
                {columns.map((_, colIdx) => (
                  <TableCell key={`sk-cell-${colIdx}`}>
                    <Skeleton className="h-4 w-full max-w-36" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-12 text-center text-sm text-text-tertiary">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="hover:bg-background-gray-secondary_alt/50 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={cn("text-sm")}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </TableRoot>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-border-primary px-5 py-3.5 sm:flex-row">
        <p className="text-xs text-text-tertiary">
          Menampilkan{" "}
          <span className="font-medium text-text-primary">
            {meta && meta.total > 0 ? (meta.page - 1) * meta.per_page + 1 : 0}
          </span>
          {" - "}
          <span className="font-medium text-text-primary">
            {meta ? Math.min(meta.page * meta.per_page, meta.total) : 0}
          </span>{" "}
          dari <span className="font-medium text-text-primary">{meta?.total ?? 0}</span> data
        </p>

        {meta && meta.last_page > 1 && (
          <div className="w-full sm:w-auto">
            <Pagination
              currentPage={meta.page}
              totalPages={meta.last_page}
              onPageChange={(page) => onStateChange({ page })}
              sideLayout="icon"
            />
          </div>
        )}
      </div>
    </Card>
  );
}
