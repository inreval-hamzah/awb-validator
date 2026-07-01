"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, CreateUserPayload } from "../_types/users.types";
import { UserService } from "../_services/users.service";
import { toast } from "sonner";
import { UserRole } from "@/generated/prisma";

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: User | null;
}

export function UserFormModal({ isOpen, onClose, onSuccess, user }: UserFormModalProps) {
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData) as any;

    try {
      if (user) {
        await UserService.updateUser(user.id, data);
        toast.success("User diperbarui");
      } else {
        await UserService.createUser(data);
        toast.success("User dibuat");
      }
      onSuccess();
      onClose();
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{user ? "Edit User" : "Tambah User"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="name" defaultValue={user?.name} placeholder="Nama Lengkap" required />
          <Input name="email" type="email" defaultValue={user?.email} placeholder="Email" required />
          {!user && <Input name="password" type="password" placeholder="Password" required />}
          
          <select name="role" defaultValue={user?.role || UserRole.ADMIN} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm">
            {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
          </select>
          
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}