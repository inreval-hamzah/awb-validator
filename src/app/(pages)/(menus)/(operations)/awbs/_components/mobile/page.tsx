"use client";

import { useState, useRef } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { registerAwbs } from "../../_services/awb-service";

interface ScannedAwb {
  awbNumber: string;
  scannedAt: string;
}

export default function MobileScannerView() {
  const [scannedList, setScannedList] = useState<ScannedAwb[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const awb = inputValue.trim().toUpperCase();
      if (!awb) return;

      if (scannedList.some(s => s.awbNumber === awb)) {
        toast.error("Resi sudah ada di daftar");
        setInputValue("");
        return;
      }

      setScannedList(prev => [{ awbNumber: awb, scannedAt: new Date().toISOString() }, ...prev]);
      setInputValue("");
    }
  };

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
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Terjadi kesalahan";
      toast.error("Gagal", { description: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-4 bg-background">
      <h1 className="text-xl font-black mb-4">Mobile Scanner</h1>
      
      <Input
        ref={inputRef}
        placeholder="Scan Barcode..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-14 mb-4"
        autoFocus
      />

      <div className="flex-1 overflow-y-auto border rounded-xl p-2 space-y-2">
        {scannedList.map(s => (
          <div key={s.awbNumber} className="flex justify-between p-3 bg-muted rounded-lg text-sm">
            {s.awbNumber}
            <Trash2 className="h-5 w-5 cursor-pointer text-destructive" onClick={() => setScannedList(prev => prev.filter(i => i.awbNumber !== s.awbNumber))} />
          </div>
        ))}
      </div>

      <Button onClick={handleSubmit} disabled={isSubmitting || scannedList.length === 0} className="mt-4 h-14 w-full">
        {isSubmitting ? "Menyimpan..." : `Simpan ${scannedList.length} Resi`}
      </Button>
    </div>
  );
}
