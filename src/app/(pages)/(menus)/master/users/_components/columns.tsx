"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, PowerOff, Power, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { UserFlat } from "../_types";
import { USER_ROLE_COLORS, USER_ROLE_LABELS } from "../_constants";

interface ColumnActions {
  onEdit: (user: UserFlat) => void;
  onToggleStatus: (user: UserFlat) => void;
}

export function getUserColumns({ onEdit, onToggleStatus }: ColumnActions): ColumnDef<UserFlat>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 font-bold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nama
          <ArrowUpDown className="ml-2 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-sm text-foreground leading-tight">{row.original.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{row.original.email}</p>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Peran",
      cell: ({ row }) => {
        const role = row.original.role;
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${USER_ROLE_COLORS[role]}`}
          >
            {USER_ROLE_LABELS[role]}
          </span>
        );
      },
    },
    {
      accessorKey: "warehouseName",
      header: "Gudang",
      cell: ({ row }) => (
        <span className="text-sm text-foreground/80">
          {row.original.warehouseName ?? (
            <span className="text-muted-foreground/50 italic text-xs">—</span>
          )}
        </span>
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
      cell: ({ row }) => {
        if (!row.original.createdAt) return <span className="text-muted-foreground/50">—</span>;
        return (
          <span className="text-xs text-muted-foreground">
            {new Date(row.original.createdAt).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Aksi",
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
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
              <DropdownMenuItem
                className="cursor-pointer text-sm"
                onClick={() => onEdit(user)}
              >
                <Pencil className="mr-2 h-3.5 w-3.5" />
                Edit Pengguna
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={`cursor-pointer text-sm ${user.isActive ? "text-destructive focus:text-destructive" : "text-emerald-600 focus:text-emerald-600"}`}
                onClick={() => onToggleStatus(user)}
              >
                {user.isActive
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
