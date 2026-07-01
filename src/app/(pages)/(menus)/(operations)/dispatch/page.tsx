"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  CheckCircle2, ScanBarcode, Trash2, XCircle, PackageCheck, 
  Truck, ArrowRight, ArrowLeft, Printer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
}
from "@/components/ui/select";
import { toast } from "sonner";

import { DispatchedAwb, dispatchFormSchema, DispatchFormValues } from "./_types";
import { validateAwb, submitDispatch, fetchVendorOptions } from "./_services/dispatch-service";

type Step = "SCAN" | "FORM" | "SUCCESS";

export default function DispatchPage() {
  const router = useRouter();
  
  const [userData, setUserData] = useState<{ id: string; warehouseId: string } | null>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/v1/me");
        if (res.ok) {
          const json = await res.json();
          const warehouseId = json.data.relationships?.warehouse?.data?.id;
          setUserData({
            id: json.data.id,
            warehouseId: warehouseId || "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    }
    fetchUser();
  }, []);

  const [step, setStep] = useState<Step>("SCAN");
  const [scannedList, setScannedList] = useState<DispatchedAwb[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [handoverCode, setHandoverCode] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage when component mounts
  useEffect(() => {
    const saved = localStorage.getItem("dispatch_outbound_cache");
    if (saved) {
      try {
        setScannedList(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse cached dispatch list", e);
      }
    }
    setIsMounted(true);
  }, []);

  // Save to localStorage whenever scannedList changes
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("dispatch_outbound_cache", JSON.stringify(scannedList));
    }
  }, [scannedList, isMounted]);

  const { data: vendors = [], isLoading: isLoadingVendors } = useQuery({
    queryKey: ["vendor-options"],
    queryFn: fetchVendorOptions,
    staleTime: 5 * 60 * 1000,
  });

  const form = useForm<DispatchFormValues>({
    resolver: zodResolver(dispatchFormSchema),
    defaultValues: { vendorId: "", courierName: "", vehiclePlate: "", notes: "" },
  });

  // Auto-focus logic khusus Zebra Scanner
  useEffect(() => {
    if (step === "SCAN") {
      const focusInput = () => {
        if (inputRef.current && document.activeElement !== inputRef.current) {
          inputRef.current.focus();
        }
      };
      focusInput();
      document.addEventListener("click", focusInput);
      return () => document.removeEventListener("click", focusInput);
    }
  }, [step]);

  const handleScan = async (awbNumber: string) => {
    if (!awbNumber) return;

    if (scannedList.some(item => item.awbNumber === awbNumber)) {
      toast.error("Resi sudah di-scan dalam sesi ini");
      setInputValue("");
      return;
    }

    setIsValidating(true);
    try {
      if (!userData?.warehouseId) {
        toast.error("Data gudang tidak ditemukan.");
        setInputValue("");
        return;
      }
      const result = await validateAwb(awbNumber, userData.warehouseId);
      setScannedList(prev => [
        { id: result.id, awbNumber: result.awbNumber, scannedAt: new Date().toISOString() },
        ...prev
      ]);
    } catch (error: any) {
      toast.error("Validasi Gagal", { description: error.message });
    } finally {
      setIsValidating(false);
      setInputValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleScan(inputValue.trim().toUpperCase());
    }
  };

  const handleRemove = (id: string) => {
    setScannedList(prev => prev.filter(item => item.id !== id));
  };

  const onSubmitForm = async (data: DispatchFormValues) => {
    setIsSubmitting(true);
    try {
      const payload = {
        awbIds: scannedList.map(s => s.id),
        warehouseId: userData!.warehouseId,
        dispatcherId: userData!.id,
        vendorId: data.vendorId,
        courierName: data.courierName,
        vehiclePlate: data.vehiclePlate,
        notes: data.notes,
      };

      const result = await submitDispatch(payload);
      setHandoverCode(result.handoverCode);
      setStep("SUCCESS");
      setScannedList([]);
      localStorage.removeItem("dispatch_outbound_cache");
      toast.success("Serah Terima Berhasil");
    } catch (error: any) {
      toast.error("Gagal Memproses Serah Terima", { description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================
  // RENDER: SUCCESS STEP
  // =====================================
  if (step === "SUCCESS") {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-6rem)] p-4 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="h-24 w-24 bg-emerald-500/20 text-emerald-600 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="h-12 w-12" />
        </motion.div>
        <h2 className="text-2xl font-black mb-2">Serah Terima Selesai</h2>
        <p className="text-muted-foreground text-sm mb-6 max-w-xs">
          {scannedList.length} resi telah berhasil diserahkan. Kode manifest Anda: <br/>
          <span className="font-mono font-bold text-foreground mt-2 block bg-muted py-2 rounded-xl">{handoverCode}</span>
        </p>
        
        <div className="flex flex-col w-full gap-3 mt-4">
          <Button 
            size="lg" 
            className="w-full h-14 text-lg font-bold"
            onClick={() => router.push(`/print/manifest/${handoverCode}`)}
          >
            <Printer className="mr-2 h-5 w-5" /> Cetak Surat Jalan
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            className="w-full h-14"
            onClick={() => {
              setScannedList([]);
              form.reset();
              setStep("SCAN");
            }}
          >
            Scan Sesi Baru
          </Button>
        </div>
      </div>
    );
  }

  // =====================================
  // RENDER: FORM STEP
  // =====================================
  if (step === "FORM") {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)]">
        <div className="flex items-center gap-3 mb-6 shrink-0">
          <Button variant="ghost" size="icon" onClick={() => setStep("SCAN")} className="h-10 w-10 shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-black tracking-tight text-foreground leading-tight">Data Kurir</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              Serah Terima {scannedList.length} Resi
            </p>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmitForm)} className="flex-1 flex flex-col min-h-0 bg-card border border-border rounded-2xl shadow-sm p-4 overflow-y-auto">
          <div className="space-y-4 flex-1">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">Vendor Logistik</Label>
              <Select 
                disabled={isSubmitting || isLoadingVendors} 
                onValueChange={(v) => form.setValue("vendorId", v)}
              >
                <SelectTrigger className="h-12 bg-background">
                  <SelectValue placeholder={isLoadingVendors ? "Memuat..." : "Pilih Vendor"} />
                </SelectTrigger>
                <SelectContent>
                  {vendors.map((v) => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.vendorId && (
                <p className="text-xs text-destructive">{form.formState.errors.vendorId.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">Nama Kurir (Driver)</Label>
              <Input 
                disabled={isSubmitting} 
                {...form.register("courierName")} 
                className="h-12 bg-background" 
                placeholder="Mis: Budi Santoso"
              />
              {form.formState.errors.courierName && (
                <p className="text-xs text-destructive">{form.formState.errors.courierName.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">Plat Nomor Kendaraan</Label>
              <Input 
                disabled={isSubmitting} 
                {...form.register("vehiclePlate")} 
                className="h-12 bg-background uppercase" 
                placeholder="Mis: B 1234 CD"
              />
              {form.formState.errors.vehiclePlate && (
                <p className="text-xs text-destructive">{form.formState.errors.vehiclePlate.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">Catatan Tambahan (Opsional)</Label>
              <textarea 
                disabled={isSubmitting} 
                {...form.register("notes")}
                rows={3}
                className="w-full p-3 text-sm rounded-md border border-input bg-background resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Catatan..."
              />
            </div>
          </div>

          <div className="pt-6 shrink-0 mt-auto">
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full h-14 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base shadow-md rounded-xl"
            >
              {isSubmitting ? "Memproses..." : "Konfirmasi Serah Terima"}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // =====================================
  // RENDER: SCAN STEP
  // =====================================
  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Header Info */}
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
          <Truck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tight text-foreground leading-tight">Dispatch</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
            Serah Terima Ke Vendor (OUTBOUND)
          </p>
        </div>
      </div>

      {/* Input Scanner */}
      <div className="bg-card border border-border p-3 rounded-2xl shadow-sm mb-4 shrink-0">
        <label className="text-xs font-bold text-muted-foreground mb-1.5 block uppercase tracking-wider">
          Arahkan Scanner & Tekan Tombol
        </label>
        <div className="relative">
          <Input
            ref={inputRef}
            type="text"
            placeholder="Scan Resi Siap Kirim..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isValidating}
            autoComplete="off"
            autoFocus
            className="w-full text-lg font-mono font-bold h-14 pl-4 pr-12 rounded-xl bg-background border-primary/30 focus-visible:ring-primary focus-visible:border-primary shadow-inner"
          />
          {inputValue && (
            <button 
              onClick={() => { setInputValue(""); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-muted/50 text-muted-foreground hover:bg-muted"
            >
              <XCircle className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* List Scanned AWBs */}
      <div className="flex-1 min-h-0 bg-card border border-border rounded-2xl shadow-sm flex flex-col relative overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/20 flex justify-between items-center shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider">Siap Diserahkan ({scannedList.length})</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 scroll-smooth">
          {scannedList.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
              <PackageCheck className="h-10 w-10 mb-3" />
              <p className="text-sm font-medium text-center">Belum ada resi yang di-scan</p>
              <p className="text-xs mt-1 max-w-[200px] text-center">Scan barcode resi yang akan diserahkan ke kurir.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {scannedList.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-background shadow-xs group"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="font-mono font-bold text-sm tracking-tight text-foreground truncate">
                          {item.awbNumber}
                        </span>
                        <span className="text-[9px] text-muted-foreground uppercase">
                          {new Date(item.scannedAt).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Action Bottom Bar */}
        {scannedList.length > 0 && (
          <div className="p-3 border-t border-border bg-card shrink-0">
            <Button 
              onClick={() => setStep("FORM")} 
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base shadow-md rounded-xl"
            >
              <div className="flex items-center justify-center gap-2 w-full">
                <span>Lanjutkan ({scannedList.length} Resi)</span>
                <ArrowRight className="h-5 w-5" />
              </div>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
