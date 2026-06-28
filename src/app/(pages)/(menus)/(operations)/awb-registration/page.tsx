"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ScanBarcode, Trash2, XCircle, PackagePlus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ScannedAwb } from "./_types";
import { registerAwbs } from "./_services/awb-service";

export default function AwbRegistrationPage() {
  const [scannedList, setScannedList] = useState<ScannedAwb[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Memuat antrean resi yang tersimpan di memori browser
  useEffect(() => {
    const saved = localStorage.getItem("awb_inbound_cache");
    if (saved) {
      try { setScannedList(JSON.parse(saved)); } catch (e) {}
    }
    setIsMounted(true);
  }, []);

  // Menyimpan ke browser hanya setelah data awal berhasil dimuat (isMounted)
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("awb_inbound_cache", JSON.stringify(scannedList));
    }
  }, [scannedList, isMounted]);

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

  // Auto-focus logic khusus untuk Zebra Scanner
  useEffect(() => {
    const focusInput = () => {
      if (inputRef.current && document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };
    
    focusInput();
    document.addEventListener("click", focusInput);
    return () => document.removeEventListener("click", focusInput);
  }, []);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const awb = inputValue.trim().toUpperCase();
      
      if (!awb || isSubmitting || isValidating) return;

      // Cek duplikat di sesi scan saat ini (frontend)
      if (scannedList.some((item) => item.awbNumber === awb)) {
        toast.error("Resi sudah di-scan dalam daftar antrean", { duration: 1500 });
        setInputValue("");
        return;
      }

      setIsValidating(true);
      try {
        // Cek secara realtime ke database untuk mencegah resi ganda
        const res = await fetch(`/api/v1/awb-registration/validate?awb=${awb}`);
        const data = await res.json();
        
        if (data.exists) {
          toast.error(`Ditolak: Resi ${awb} sudah pernah disimpan di database!`, { duration: 3000 });
          setInputValue("");
          return;
        }

        const newScan: ScannedAwb = {
          awbNumber: awb,
          scannedAt: new Date().toISOString(),
          status: "pending",
        };

        setScannedList((prev) => [newScan, ...prev]);
        setInputValue("");
      } catch (err) {
        toast.error("Terjadi kendala saat memvalidasi resi ke server.");
      } finally {
        setIsValidating(false);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    }
  };

  const handleRemove = (awbNumber: string) => {
    setScannedList((prev) => prev.filter((item) => item.awbNumber !== awbNumber));
  };

  const handleSubmit = async () => {
    if (scannedList.length === 0) return;
    
    setIsSubmitting(true);
    try {
      if (!userData || !userData.warehouseId) {
        throw new Error("Sesi pengguna tidak valid atau gudang tidak ditemukan.");
      }

      const payload = {
        awbNumbers: scannedList.map(s => s.awbNumber),
        userId: userData.id,
        warehouseId: userData.warehouseId
      };

      const res = await registerAwbs(payload);
      
      toast.success("Registrasi Berhasil", { 
        description: `${res.meta.registeredCount} resi berhasil diregistrasi. ${res.meta.duplicateCount > 0 ? `(${res.meta.duplicateCount} duplikat diabaikan)` : ""}` 
      });
      
      setScannedList([]);
      localStorage.removeItem("awb_inbound_cache");
    } catch (error: any) {
      toast.error("Gagal Mendaftarkan Resi", { description: error.message });
    } finally {
      setIsSubmitting(false);
      // Kembalikan fokus ke scanner
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Header Info */}
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
          <ScanBarcode className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tight text-foreground leading-tight">Registrasi Resi</h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
            Input Resi Masuk (INBOUND)
          </p>
        </div>
      </div>

      {/* Area Input Scanner Khusus Zebra */}
      <div className="bg-card border border-border p-3 rounded-2xl shadow-sm mb-4 shrink-0">
        <label className="text-xs font-bold text-muted-foreground mb-1.5 block uppercase tracking-wider">
          Arahkan Scanner & Tekan Tombol
        </label>
        <div className="relative">
          <Input
            ref={inputRef}
            type="text"
            placeholder="Scan Barcode Resi..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSubmitting || isValidating}
            autoComplete="off"
            autoFocus
            className={`w-full text-lg font-mono font-bold h-14 pl-4 pr-12 rounded-xl bg-background border-primary/30 focus-visible:ring-primary focus-visible:border-primary shadow-inner ${isValidating ? "opacity-70" : ""}`}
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
          <span className="text-xs font-bold uppercase tracking-wider">Daftar Scan ({scannedList.length})</span>
          {scannedList.length > 0 && (
            <span className="text-[10px] font-medium text-muted-foreground bg-background px-2 py-0.5 rounded-full border border-border">
              Belum disimpan
            </span>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 scroll-smooth">
          {scannedList.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
              <PackagePlus className="h-10 w-10 mb-3" />
              <p className="text-sm font-medium text-center">Belum ada resi yang di-scan</p>
              <p className="text-xs mt-1 max-w-[200px] text-center">Scan barcode fisik untuk menambahkan ke daftar registrasi.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {scannedList.map((item, index) => (
                  <motion.div
                    key={item.awbNumber}
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-background shadow-xs group"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-primary">{scannedList.length - index}</span>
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
                      onClick={() => handleRemove(item.awbNumber)}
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

        {/* Action Bottom Bar (Sticky dalam Card) */}
        {scannedList.length > 0 && (
          <div className="p-3 border-t border-border bg-card shrink-0">
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base shadow-md rounded-xl"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  Menyimpan...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 w-full">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Simpan {scannedList.length} Resi</span>
                </div>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
