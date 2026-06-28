import { ColumnDef } from "@tanstack/react-table";
import { Vendor } from "../_types";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export const getVendorColumns = (
  onEdit: (vendor: Vendor) => void,
  onDelete: (vendor: Vendor) => void
): ColumnDef<Vendor>[] => [
  {
    accessorKey: "name",
    header: "Nama Vendor",
    cell: ({ row }) => <div className="font-semibold">{row.getValue("name")}</div>,
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("isActive") as boolean;
      return (
        <Badge variant={isActive ? "default" : "destructive"}>
          {isActive ? "Aktif" : "Nonaktif"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Tanggal Dibuat",
    cell: ({ row }) => {
      return format(new Date(row.getValue("createdAt")), "dd MMM yyyy, HH:mm", { locale: id });
    },
  },
  {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => {
      const vendor = row.original;
      return (
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(vendor)}
            className="text-sm font-medium text-primary hover:underline"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(vendor)}
            className="text-sm font-medium text-destructive hover:underline"
          >
            Hapus
          </button>
        </div>
      );
    },
  },
];
