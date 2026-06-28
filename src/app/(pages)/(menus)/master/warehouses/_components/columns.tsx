"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, PowerOff, Power, ArrowUpDown, Users, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WarehouseFlat } from "../_types";

interface ColumnActions {
  onEdit: (warehouse: WarehouseFlat) => void;
  onToggleStatus: (warehouse: WarehouseFlat) => void;
}

export function getWarehouseColumns({ onEdit, onToggleStatus }: ColumnActions): ColumnDef<WarehouseFlat>[] {
  return [
    {
      accessorKey: "code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 font-bold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Kode
          <ArrowUpDown className="ml-2 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold bg-muted px-2 py-0.5 rounded-md border border-border/50">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 font-bold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nama Gudang
          <ArrowUpDown className="ml-2 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-sm text-foreground">{row.original.name}</p>
          {row.original.address && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[220px]">{row.original.address}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "timezone",
      header: "Timezone",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.timezone || <span className="italic opacity-50">—</span>}
        </span>
      ),
    },
    {
      id: "stats",
      header: "Statistik",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            <span className="font-semibold text-foreground">{row.original.userCount}</span>
            <span>operator</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Package className="h-3 w-3" />
            <span className="font-semibold text-foreground">{row.original.awbCount}</span>
            <span>AWB</span>
          </span>
        </div>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const active = row.original.isActive;
        return (
          <Badge
            variant="outline"
            className={
              active
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]"
                : "border-zinc-500/30 bg-zinc-500/10 text-zinc-500 font-semibold text-[11px]"
            }
          >
            {active ? "Aktif" : "Nonaktif"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Dibuat",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.createdAt
            ? new Date(row.original.createdAt).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Aksi",
      enableHiding: false,
      cell: ({ row }) => {
        const warehouse = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Buka menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 bg-card border-border">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Tindakan</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-sm" onClick={() => onEdit(warehouse)}>
                <Pencil className="mr-2 h-3.5 w-3.5" />
                Edit Gudang
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={`cursor-pointer text-sm ${warehouse.isActive ? "text-destructive focus:text-destructive" : "text-emerald-600 focus:text-emerald-600"}`}
                onClick={() => onToggleStatus(warehouse)}
              >
                {warehouse.isActive
                  ? <><PowerOff className="mr-2 h-3.5 w-3.5" />Nonaktifkan</>
                  : <><Power className="mr-2 h-3.5 w-3.5" />Aktifkan</>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
