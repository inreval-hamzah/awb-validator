"use client";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { WarehouseFlat } from "../_types";
import { useWarehouseMutation } from "../_hooks/use-warehouse-mutation";

interface WarehouseStatusModalProps {
  warehouse: WarehouseFlat | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WarehouseStatusModal({ warehouse, isOpen, onClose }: WarehouseStatusModalProps) {
  const { toggleStatusMutation } = useWarehouseMutation(onClose);
  const isActivating = !warehouse?.isActive;

  const handleConfirm = () => {
    if (!warehouse) return;
    toggleStatusMutation.mutate({ id: warehouse.id, isActive: !warehouse.isActive });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-card border-border">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground">
            {isActivating ? "Aktifkan Gudang?" : "Nonaktifkan Gudang?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            {isActivating
              ? `Gudang "${warehouse?.name}" (${warehouse?.code}) akan diaktifkan kembali dan siap menerima operasional.`
              : `Gudang "${warehouse?.name}" (${warehouse?.code}) akan dinonaktifkan. Riwayat data AWB dan handover tetap tersimpan.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={toggleStatusMutation.isPending}>
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={toggleStatusMutation.isPending}
            className={isActivating
              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
              : "bg-destructive hover:bg-destructive/90 text-destructive-foreground"}
          >
            {toggleStatusMutation.isPending
              ? "Memproses..."
              : isActivating ? "Ya, Aktifkan" : "Ya, Nonaktifkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
