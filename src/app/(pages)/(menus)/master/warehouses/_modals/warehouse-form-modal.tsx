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
import { Hash, Building2, MapPin, Clock } from "lucide-react";
import { WarehouseFlat, WarehouseFormValues } from "../_types";
import { useWarehouseForm, useWarehouseMutation } from "../_hooks/use-warehouse-mutation";
import { TIMEZONE_OPTIONS } from "../_constants";

interface WarehouseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  warehouse?: WarehouseFlat | null;
}

export function WarehouseFormModal({ isOpen, onClose, warehouse }: WarehouseFormModalProps) {
  const { form, isEdit } = useWarehouseForm(warehouse);
  const { createMutation, updateMutation } = useWarehouseMutation(onClose);
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (data: WarehouseFormValues) => {
    if (isEdit && warehouse) {
      updateMutation.mutate({ id: warehouse.id, payload: data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isActive = form.watch("isActive");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] bg-card border border-border">
        <form onSubmit={form.handleSubmit(handleSubmit as any)}>
          <DialogHeader className="space-y-1.5 pb-4">
            <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
              {isEdit ? "Edit Gudang" : "Tambah Gudang Baru"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {isEdit
                ? "Perbarui informasi gudang yang ada."
                : "Daftarkan lokasi gudang baru ke dalam sistem."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {/* Kode & Nama dalam satu baris */}
            <div className="grid grid-cols-5 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="wh-code" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Kode
                </Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    id="wh-code"
                    placeholder="JKT01"
                    disabled={isLoading || isEdit}
                    {...form.register("code")}
                    className="pl-9 bg-background font-mono uppercase"
                    style={{ textTransform: "uppercase" }}
                  />
                </div>
                {form.formState.errors.code && (
                  <p className="text-xs text-destructive">{form.formState.errors.code.message}</p>
                )}
                {isEdit && (
                  <p className="text-[10px] text-muted-foreground/60">Kode tidak dapat diubah</p>
                )}
              </div>

              <div className="col-span-3 space-y-1.5">
                <Label htmlFor="wh-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Nama Gudang
                </Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    id="wh-name"
                    placeholder="Gudang Utama Jakarta"
                    disabled={isLoading}
                    {...form.register("name")}
                    className="pl-9 bg-background"
                  />
                </div>
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
            </div>

            {/* Alamat */}
            <div className="space-y-1.5">
              <Label htmlFor="wh-address" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Alamat <span className="font-normal lowercase text-muted-foreground/60">(opsional)</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/60" />
                <textarea
                  id="wh-address"
                  placeholder="Jl. Industri No. 1, Jakarta Utara"
                  disabled={isLoading}
                  {...form.register("address")}
                  rows={2}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-input bg-background resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
                />
              </div>
            </div>

            {/* Timezone */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Zona Waktu <span className="font-normal lowercase text-muted-foreground/60">(opsional)</span>
              </Label>
              <Select
                disabled={isLoading}
                value={form.watch("timezone") ?? ""}
                onValueChange={(val) => form.setValue("timezone", val === "__none__" ? "" : val)}
              >
                <SelectTrigger className="bg-background">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground/60" />
                    <SelectValue placeholder="Pilih zona waktu..." />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Tidak ditentukan —</SelectItem>
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">Status Gudang</p>
                <p className="text-xs text-muted-foreground">
                  {isActive ? "Gudang aktif dan dapat menerima operasional" : "Gudang dinonaktifkan"}
                </p>
              </div>
              <Switch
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
              {isLoading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Gudang"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
