"use client";
import {
 ColumnDef, flexRender, getCoreRowModel, useReactTable,
 getPaginationRowModel, getSortedRowModel, SortingState,
 getFilteredRowModel, ColumnFiltersState,
} from "@tanstack/react-table";
import { useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Search, Download } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DataTableProps<TData, TValue> {
 columns: ColumnDef<TData, TValue>[];
 data: TData[];
 isLoading?: boolean;
 searchKey?: string;
 searchPlaceholder?: string;
 pagination?: {
 total: number;
 page: number;
 limit: number;
 totalPages: number;
 };
 onPageChange?: (page: number) => void;
 onExport?: () => void;
 toolbar?: React.ReactNode;
}

function SkeletonRow({ cols }: { cols: number }) {
 return (
 <tr>
 {Array.from({ length: cols }).map((_, i) => (
 <td key={i} className="px-4 py-3">
 <div className="skeleton h-4 rounded w-24" />
 </td>
 ))}
 </tr>
 );
}

export function DataTable<TData, TValue>({
 columns, data, isLoading, searchKey, searchPlaceholder = "Search...",
 pagination, onPageChange, onExport, toolbar,
}: DataTableProps<TData, TValue>) {
 const [sorting, setSorting] = useState<SortingState>([]);
 const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
 const [globalFilter, setGlobalFilter] = useState("");

 const table = useReactTable({
 data,
 columns,
 getCoreRowModel: getCoreRowModel(),
 getPaginationRowModel: getPaginationRowModel(),
 getSortedRowModel: getSortedRowModel(),
 getFilteredRowModel: getFilteredRowModel(),
 onSortingChange: setSorting,
 onColumnFiltersChange: setColumnFilters,
 onGlobalFilterChange: setGlobalFilter,
 state: { sorting, columnFilters, globalFilter },
 manualPagination: !!pagination,
 pageCount: pagination?.totalPages,
 });

 return (
 <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
 {/* Toolbar */}
 <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-slate-100 ">
 {searchKey && (
 <div className="relative flex-1 max-w-sm">
 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
 <input
 value={globalFilter}
 onChange={(e) => setGlobalFilter(e.target.value)}
 placeholder={searchPlaceholder}
 className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700 placeholder-slate-400"
 />
 </div>
 )}
 <div className="flex items-center gap-2 sm:ml-auto">
 {toolbar}
 {onExport && (
 <button
 onClick={onExport}
 className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 :bg-gray-700 transition-colors"
 >
 <Download className="w-4 h-4" />
 Export
 </button>
 )}
 </div>
 </div>

  {/* Table */}
  <div className="overflow-x-auto">
  <table className="w-full data-table">
  <thead>
  {table.getHeaderGroups().map((headerGroup) => (
  <tr key={headerGroup.id}>
  {headerGroup.headers.map((header) => (
  <th key={header.id} className="text-left font-semibold text-[11px] uppercase tracking-wider text-slate-500 bg-slate-50/50 py-3 px-4 border-b border-slate-100" style={{ width: header.getSize() }}>
  {header.isPlaceholder ? null : (
  <div
  className={cn("flex items-center gap-1", header.column.getCanSort() && "cursor-pointer select-none hover:text-slate-900 transition-colors")}
  onClick={header.column.getToggleSortingHandler()}
  >
  {flexRender(header.column.columnDef.header, header.getContext())}
  {header.column.getIsSorted() === "asc" && <ChevronUp className="w-3 h-3" />}
  {header.column.getIsSorted() === "desc" && <ChevronDown className="w-3 h-3" />}
  </div>
  )}
  </th>
  ))}
  </tr>
  ))}
  </thead>
  <tbody className="divide-y divide-slate-50">
  {isLoading ? (
  Array.from({ length: 8 }).map((_, i) => (
  <tr key={i}>
  {Array.from({ length: columns.length }).map((_, j) => (
  <td key={j} className="px-4 py-3">
  <div className="animate-pulse bg-slate-100 rounded h-4 w-3/4 max-w-[120px]" />
  </td>
  ))}
  </tr>
  ))
  ) : table.getRowModel().rows.length === 0 ? (
  <tr>
  <td colSpan={columns.length} className="p-0 border-0">
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
  <Search className="w-6 h-6 text-slate-300" />
  </div>
  <p className="text-sm font-semibold text-slate-900 mb-1">No records found</p>
  <p className="text-sm text-slate-500 max-w-sm">We couldn't find any data matching your current filters.</p>
  </div>
  </td>
  </tr>
  ) : (
  table.getRowModel().rows.map((row, i) => (
  <motion.tr
  key={row.id}
  initial={{ opacity: 0, y: 4 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: Math.min(i * 0.02, 0.2) }}
  className="hover:bg-slate-50 transition-colors group cursor-default"
  >
  {row.getVisibleCells().map((cell) => (
  <td key={cell.id} className="px-4 py-3">
  {flexRender(cell.column.columnDef.cell, cell.getContext())}
  </td>
  ))}
  </motion.tr>
  ))
  )}
  </tbody>
  </table>
  </div>

 {/* Pagination */}
 {pagination && (
 <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 ">
 <p className="text-sm text-slate-500 ">
 Showing {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} records
 </p>
 <div className="flex items-center gap-1">
 <button
 onClick={() => onPageChange?.(pagination.page - 1)}
 disabled={pagination.page <= 1}
 className="p-2 rounded-lg hover:bg-slate-100 :bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
 >
 <ChevronLeft className="w-4 h-4 text-slate-500" />
 </button>
 {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
 const page = i + 1;
 return (
 <button
 key={page}
 onClick={() => onPageChange?.(page)}
 className={cn(
 "w-8 h-8 rounded-lg text-sm font-medium transition-colors",
 page === pagination.page
 ? "bg-blue-600 text-white"
 : "text-slate-600 hover:bg-slate-100 :bg-gray-800"
 )}
 >
 {page}
 </button>
 );
 })}
 <button
 onClick={() => onPageChange?.(pagination.page + 1)}
 disabled={pagination.page >= pagination.totalPages}
 className="p-2 rounded-lg hover:bg-slate-100 :bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
 >
 <ChevronRight className="w-4 h-4 text-slate-500" />
 </button>
 </div>
 </div>
 )}
 </div>
 );
}
