"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TableProperties } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DatatableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageSizeChange: (size: number) => void;
  enableRowSelection?: boolean;
  selectedRowIds?: string[];
  onRowSelectionChange?: (selectedIds: string[]) => void;
  getRowId?: (row: TData) => string;
  enableColumnVisibility?: boolean;
  isLoading?: boolean;
  emptyMessage?: string;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function Datatable<TData, TValue>({
  columns,
  data,
  pageCount,
  currentPage,
  onPageChange,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageSizeChange,
  enableRowSelection = false,
  selectedRowIds = [],
  onRowSelectionChange,
  getRowId = (row: TData) => (row as any).id as string,
  enableColumnVisibility = false,
  isLoading = false,
  emptyMessage = "No data available.",
}: DatatableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>(() =>
    selectedRowIds.reduce((acc, id) => ({ ...acc, [id]: true }), {})
  );

  const serializedSelectedIds = React.useMemo(() => [...selectedRowIds].sort().join(","), [selectedRowIds]);

  React.useEffect(() => {
    const newSelection = selectedRowIds.reduce((acc, id) => ({ ...acc, [id]: true }), {});
    setRowSelection(newSelection);
  }, [serializedSelectedIds]);

  const handleRowSelectionChange = React.useCallback(
    (updater: any) => {
      const newSelection = typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(newSelection);
      const selectedIds = Object.keys(newSelection).filter((key) => newSelection[key]);
      onRowSelectionChange?.(selectedIds);
    },
    [rowSelection, onRowSelectionChange]
  );

  const tableColumns = React.useMemo(() => {
    if (!enableRowSelection) return columns;
    const selectionCol: ColumnDef<TData, any> = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    };
    return [selectionCol, ...columns];
  }, [columns, enableRowSelection]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: { sorting, columnFilters, columnVisibility, rowSelection },
    enableRowSelection,
    onRowSelectionChange: handleRowSelectionChange,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    const left = Math.max(1, currentPage - delta);
    const right = Math.min(pageCount, currentPage + delta);
    for (let i = left; i <= right; i++) range.push(i);
    if (left > 2) range.unshift("...");
    if (left > 1) range.unshift(1);
    if (right < pageCount - 1) range.push("...");
    if (right < pageCount) range.push(pageCount);
    return range;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="w-full flex flex-col gap-3">
      {enableColumnVisibility && (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-2 border-border text-xs">
                <TableProperties className="h-3.5 w-3.5" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {table.getAllColumns().filter((col) => col.getCanHide()).map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  className="capitalize text-xs cursor-pointer"
                  checked={col.getIsVisible()}
                  onCheckedChange={(val) => col.toggleVisibility(!!val)}
                >
                  {col.id}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent border-border">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="h-11 px-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <TableRow key={idx} className="border-b border-border/50">
                  {tableColumns.map((_, colIdx) => (
                    <TableCell key={colIdx} className="px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={getRowId(row.original)} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="px-4 py-3 text-xs text-foreground">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={tableColumns.length} className="h-32 text-center text-xs text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {pageCount > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 px-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Rows per page</span>
            <Select value={pageSize.toString()} onValueChange={(val) => onPageSizeChange(Number(val))}>
              <SelectTrigger className="h-8 w-16 text-xs bg-background border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={size.toString()} className="text-xs">{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <PaginationButton onClick={() => onPageChange(1)} disabled={currentPage <= 1} icon={<ChevronsLeft className="h-3.5 w-3.5" />} />
            <PaginationButton onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} icon={<ChevronLeft className="h-3.5 w-3.5" />} />
            
            {pageNumbers.map((page, idx) =>
              typeof page === "number" ? (
                <Button key={idx} variant={currentPage === page ? "default" : "outline"} size="sm" className="h-8 w-8 p-0 text-xs rounded-lg" onClick={() => onPageChange(page)}>
                  {page}
                </Button>
              ) : (
                <span key={idx} className="px-1 text-xs text-muted-foreground">...</span>
              )
            )}

            <PaginationButton onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= pageCount} icon={<ChevronRight className="h-3.5 w-3.5" />} />
            <PaginationButton onClick={() => onPageChange(pageCount)} disabled={currentPage >= pageCount} icon={<ChevronsRight className="h-3.5 w-3.5" />} />
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-komponen bantu agar bersih
function PaginationButton({ onClick, disabled, icon }: { onClick: () => void; disabled: boolean; icon: React.ReactNode }) {
  return (
    <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-border text-muted-foreground" onClick={onClick} disabled={disabled}>
      {icon}
    </Button>
  );
}