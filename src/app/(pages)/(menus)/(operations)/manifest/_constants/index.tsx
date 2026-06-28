import { ColumnDef } from "@tanstack/react-table";
import { ManifestBatch } from "../_types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Eye, Printer, Package } from "lucide-react";

export const getManifestColumns = (
  onDetail: (manifest: ManifestBatch) => void,
  onPrint: (handoverCode: string) => void
): ColumnDef<ManifestBatch>[] => [
  {
    accessorKey: "handoverCode",
    header: "Kode Manifest",
    cell: ({ row }) => (
      <span className="font-mono font-bold text-primary text-sm">{row.getValue("handoverCode")}</span>
    ),
  },
  {
    id: "vendor",
    header: "Ekspedisi",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-semibold">
        {row.original.vendor.name}
      </Badge>
    ),
  },
  {
    accessorKey: "courierName",
    header: "Nama Kurir",
    cell: ({ row }) => <span className="font-medium">{row.getValue("courierName")}</span>,
  },
  {
    accessorKey: "vehiclePlate",
    header: "Plat Kendaraan",
    cell: ({ row }) => (
      <span className="font-mono font-bold uppercase bg-muted px-2 py-0.5 rounded text-sm">
        {row.getValue("vehiclePlate")}
      </span>
    ),
  },
  {
    id: "itemCount",
    header: "Total Resi",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <Package className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-bold text-sm">{row.original.itemCount ?? "—"}</span>
      </div>
    ),
  },
  {
    accessorKey: "handedOverAt",
    header: "Tanggal Serah Terima",
    cell: ({ row }) =>
      format(new Date(row.getValue("handedOverAt")), "dd MMM yyyy, HH:mm", { locale: idLocale }),
  },
  {
    id: "dispatcher",
    header: "Dispatcher",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.dispatcher.name}</span>
    ),
  },
  {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => {
      const manifest = row.original;
      return (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-7 gap-1.5 text-xs"
            onClick={() => onDetail(manifest)}
          >
            <Eye className="h-3.5 w-3.5" />
            Detail
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 gap-1.5 text-xs"
            onClick={() => onPrint(manifest.handoverCode)}
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak
          </Button>
        </div>
      );
    },
  },
];
