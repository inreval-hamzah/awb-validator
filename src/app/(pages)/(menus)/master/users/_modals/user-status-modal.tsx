"use client";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserFlat } from "../_types";
import { useUserMutation } from "../_hooks/use-user-mutation";

interface UserStatusModalProps {
  user: UserFlat | null;
  isOpen: boolean;
  onClose: () => void;
}

export function UserStatusModal({ user, isOpen, onClose }: UserStatusModalProps) {
  const { toggleStatusMutation } = useUserMutation(onClose);
  const isActivating = !user?.isActive;

  const handleConfirm = () => {
    if (!user) return;
    toggleStatusMutation.mutate({ id: user.id, isActive: !user.isActive });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-card border-border">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground">
            {isActivating ? "Aktifkan Pengguna?" : "Nonaktifkan Pengguna?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            {isActivating
              ? `Akun milik "${user?.name}" akan diaktifkan kembali dan dapat login ke sistem.`
              : `Akun milik "${user?.name}" akan dinonaktifkan. Pengguna tidak akan dapat login, namun semua riwayat transaksinya tetap tersimpan.`}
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
