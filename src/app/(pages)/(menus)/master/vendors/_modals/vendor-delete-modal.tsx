import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Vendor } from "../_types";
import { Loader2 } from "lucide-react";

interface VendorDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: string) => void;
  isLoading: boolean;
  vendor: Vendor | null;
}

export function VendorDeleteModal({ isOpen, onClose, onConfirm, isLoading, vendor }: VendorDeleteModalProps) {
  if (!vendor) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Vendor {vendor.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus vendor ini secara permanen? Tindakan ini tidak dapat dibatalkan.
            {vendor.handoverBatchCount && vendor.handoverBatchCount > 0 ? (
              <span className="block mt-2 font-bold text-destructive">
                Peringatan: Vendor ini sudah terhubung dengan dokumen serah terima dan kemungkinan besar akan ditolak oleh sistem database jika dihapus.
              </span>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm(vendor.id);
            }}
            disabled={isLoading}
            className="bg-destructive hover:bg-destructive/90"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Hapus Permanen
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
