"use client";

import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  Printer, Package, Truck, User, Building2, Hash,
  CalendarDays, FileText, Info,
} from "lucide-react";
import { ManifestBatch } from "../_types";

interface ManifestDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  manifest: ManifestBatch | null;
  onPrint: (handoverCode: string) => void;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  READY_TO_SHIP: { label: "Siap Kirim", color: "bg-blue-100 text-blue-800" },
  DISPATCH_SCANNED: { label: "Discan Kurir", color: "bg-yellow-100 text-yellow-800" },
  HANDED_OVER: { label: "Diserahkan", color: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "Dibatalkan", color: "bg-red-100 text-red-800" },
};

export function ManifestDetailModal({ isOpen, onClose, manifest, onPrint }: ManifestDetailModalProps) {
  if (!manifest) return null;

  const items = manifest.items ?? [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Detail Manifest Serah Terima
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-auto pr-2">
          <div className="space-y-5 py-2">
            {/* Kode Manifest */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Kode Manifest</span>
              </div>
              <span className="font-mono font-black text-primary text-lg">{manifest.handoverCode}</span>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <InfoCard icon={<Truck className="h-4 w-4 text-blue-500" />} label="Ekspedisi" value={manifest.vendor.name} />
              <InfoCard icon={<User className="h-4 w-4 text-purple-500" />} label="Nama Kurir" value={manifest.courierName} />
              <InfoCard icon={<Building2 className="h-4 w-4 text-orange-500" />} label="Gudang" value={`${manifest.warehouse.name} (${manifest.warehouse.code})`} />
              <InfoCard
                icon={<span className="text-sm font-bold text-muted-foreground">🚗</span>}
                label="Plat Kendaraan"
                value={<span className="font-mono font-bold uppercase">{manifest.vehiclePlate}</span>}
              />
              <InfoCard icon={<CalendarDays className="h-4 w-4 text-emerald-500" />} label="Tgl. Serah Terima" value={format(new Date(manifest.handedOverAt), "dd MMM yyyy, HH:mm", { locale: idLocale })} />
              <InfoCard icon={<User className="h-4 w-4 text-indigo-500" />} label="Dispatcher" value={manifest.dispatcher.name} />
            </div>

            {/* Catatan */}
            {manifest.notes && (
              <div className="p-3 rounded-lg bg-muted/50 border border-border flex gap-2">
                <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Catatan</p>
                  <p className="text-sm">{manifest.notes}</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Daftar Resi */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="font-bold text-sm">Daftar Resi ({items.length})</span>
                </div>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {items.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">Data resi belum dimuat</p>
                ) : (
                  items.map((item, idx) => {
                    const statusMeta = STATUS_LABELS[item.awb.status] ?? { label: item.awb.status, color: "bg-gray-100 text-gray-700" };
                    return (
                      <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-muted-foreground w-6 text-right">{idx + 1}.</span>
                          <span className="font-mono font-bold text-sm">{item.awb.awbNumber}</span>
                        </div>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <Button variant="outline" onClick={onClose}>Tutup</Button>
          <Button onClick={() => onPrint(manifest.handoverCode)} className="gap-2">
            <Printer className="h-4 w-4" />
            Cetak Manifest
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoCard({
  icon, label, value,
}: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 p-3 rounded-lg border border-border bg-muted/20">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
