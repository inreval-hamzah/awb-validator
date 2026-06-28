"use client";

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { User, Mail, KeyRound, Warehouse, Shield } from "lucide-react";
import { UserFlat, UserFormValues } from "../_types";
import { useUserForm, useUserMutation, useWarehouseOptions } from "../_hooks/use-user-mutation";
import { USER_ROLE_OPTIONS } from "../_constants";

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: UserFlat | null;
}

export function UserFormModal({ isOpen, onClose, user }: UserFormModalProps) {
  const { form, isEdit } = useUserForm(user);
  const { createMutation, updateMutation } = useUserMutation(onClose);
  const { data: warehouseOptions = [], isLoading: isLoadingWarehouses } = useWarehouseOptions();

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (data: UserFormValues) => {
    if (isEdit && user) {
      updateMutation.mutate({ id: user.id, payload: data });
    } else {
      createMutation.mutate(data);
    }
  };

  const selectedRole = form.watch("role");
  const isActive = form.watch("isActive");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] bg-card border border-border">
        <form onSubmit={form.handleSubmit(handleSubmit as any)}>
          <DialogHeader className="space-y-1.5 pb-4">
            <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
              {isEdit ? "Edit Pengguna" : "Tambah Pengguna Baru"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {isEdit
                ? "Perbarui informasi pengguna. Kosongkan kolom sandi jika tidak ingin mengubahnya."
                : "Isi formulir berikut untuk mendaftarkan pengguna baru ke sistem."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {/* Nama */}
            <div className="space-y-1.5">
              <Label htmlFor="user-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Nama Lengkap
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="user-name"
                  placeholder="Nama lengkap pengguna"
                  disabled={isLoading}
                  {...form.register("name")}
                  className="pl-10 bg-background"
                />
              </div>
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="user-email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="user-email"
                  type="email"
                  placeholder="nama@inreval.com"
                  disabled={isLoading}
                  {...form.register("email")}
                  className="pl-10 bg-background"
                />
              </div>
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="user-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Kata Sandi{" "}
                {isEdit && (
                  <span className="font-normal normal-case text-muted-foreground/60">(kosongkan jika tidak diubah)</span>
                )}
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="user-password"
                  type="password"
                  placeholder={isEdit ? "••••••••" : "Minimal 8 karakter"}
                  disabled={isLoading}
                  {...form.register("password")}
                  className="pl-10 bg-background"
                />
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              )}
            </div>

            {/* Role & Warehouse */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Peran</Label>
                <Select
                  disabled={isLoading}
                  value={selectedRole ?? ""}
                  onValueChange={(val) => form.setValue("role", val as any, { shouldValidate: true })}
                >
                  <SelectTrigger className="bg-background">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground/60" />
                      <SelectValue placeholder="Pilih peran..." />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.role && (
                  <p className="text-xs text-destructive">{form.formState.errors.role.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gudang</Label>
                <Select
                  disabled={isLoading || isLoadingWarehouses}
                  value={form.watch("warehouseId") ?? ""}
                  onValueChange={(val) => form.setValue("warehouseId", val === "__none__" ? "" : val)}
                >
                  <SelectTrigger className="bg-background">
                    <div className="flex items-center gap-2">
                      <Warehouse className="h-4 w-4 text-muted-foreground/60" />
                      <SelectValue placeholder={isLoadingWarehouses ? "Memuat..." : "Pilih gudang..."} />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">— Tidak ada —</SelectItem>
                    {warehouseOptions.map((wh) => (
                      <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.warehouseId && (
                  <p className="text-xs text-destructive">{form.formState.errors.warehouseId.message}</p>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">Status Akun</p>
                <p className="text-xs text-muted-foreground">
                  {isActive ? "Pengguna dapat login ke sistem" : "Pengguna tidak dapat login"}
                </p>
              </div>
              <Switch
                id="user-isActive"
                checked={!!isActive}
                onCheckedChange={(checked) => form.setValue("isActive", checked)}
                disabled={isLoading}
              />
            </div>
          </div>

          <DialogFooter className="pt-4 gap-2">
            <Button type="button" variant="outline" disabled={isLoading} onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {isLoading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambahkan Pengguna"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
