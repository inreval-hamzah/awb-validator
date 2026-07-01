"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2 } from "lucide-react";
import { Datatable } from "@/components/main/datatable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { User as UserType } from "../../_types/users.types";
import { UserService } from "../../_services/users.service";
import { toast } from "sonner";

interface UserTableProps {
  data: UserType[];
  isLoading: boolean;
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  onRefresh: () => void;
  onEdit: (user: UserType) => void;
}

export function UserTable(props: UserTableProps) {
  
  // Handler untuk Hapus (Nonaktifkan)
  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menonaktifkan pengguna ini?")) return;
    try {
      await UserService.deleteUser(id);
      toast.success("Pengguna berhasil dinonaktifkan");
      props.onRefresh();
    } catch (error) {
      toast.error("Gagal menonaktifkan pengguna");
    }
  };

  // Handler untuk Toggle Active via Switch
  const handleToggleActive = async (user: UserType) => {
    try {
      await UserService.updateUser(user.id, { isActive: !user.isActive });
      toast.success(`Status ${user.name} berhasil diperbarui`);
      props.onRefresh();
    } catch (error) {
      toast.error("Gagal memperbarui status");
    }
  };

  const columns: ColumnDef<UserType>[] = [
    { accessorKey: "name", header: "Nama Lengkap" },
    { accessorKey: "email", header: "Email" },
    { 
      accessorKey: "warehouse", 
      header: "Gudang",
      cell: ({ row }) => row.original.warehouse?.name ?? "-"
    },
    { 
      accessorKey: "role", 
      header: "Role",
      cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.original.role.toLowerCase()}</Badge>
    },
    { 
      accessorKey: "isActive", 
      header: "Aktif",
      cell: ({ row }) => (
        <Switch 
          checked={row.original.isActive} 
          onCheckedChange={() => handleToggleActive(row.original)}
        />
      )
    },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => props.onEdit(row.original)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-destructive hover:bg-destructive/10"
            onClick={() => handleDelete(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return <Datatable {...props} columns={columns} />;
}