import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { registerAwbs } from "../_services/awb-service";

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function RegistrationModal({ isOpen, onClose, onSuccess }: RegistrationModalProps) {
  const [scannedList, setScannedList] = useState<{ awbNumber: string; scannedAt: string }[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (scannedList.length === 0) return;
    setIsSubmitting(true);
    try {
      const resUser = await fetch("/api/v1/me");
      const jsonUser = await resUser.json();
      const payload = {
        awbNumbers: scannedList.map(s => s.awbNumber),
        userId: jsonUser.data.id,
        warehouseId: jsonUser.data.relationships?.warehouse?.data?.id
      };
      await registerAwbs(payload);
      toast.success("Registrasi Berhasil");
      setScannedList([]);
      onClose();
      onSuccess();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Terjadi kesalahan";
      toast.error("Gagal", { description: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Registrasi Resi Baru</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
            <Input 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                    setScannedList(prev => [{ awbNumber: inputValue, scannedAt: new Date().toISOString() }, ...prev]);
                    setInputValue("");
                    }
                }}
                placeholder="Scan Barcode..."
            />
            <div className="h-64 overflow-y-auto border rounded-xl p-2 space-y-2">
                {scannedList.map(s => (
                <div key={s.awbNumber} className="flex justify-between p-2 bg-muted rounded-lg text-xs">
                    {s.awbNumber}
                    <Trash2 className="h-4 w-4 cursor-pointer" onClick={() => setScannedList(prev => prev.filter(i => i.awbNumber !== s.awbNumber))} />
                </div>
                ))}
            </div>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan Resi"}
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
