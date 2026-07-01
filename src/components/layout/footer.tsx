import * as React from "react";

export default function Footer() {
  return (
    <footer className="sticky bottom-0 z-40 w-full h-14 border-t border-border bg-background shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] dark:shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.5)] shrink-0 flex items-center justify-between px-8 select-none transition-all duration-300">
      
      {/* SISI KIRI: Brand & Copyright */}
      <div className="flex items-center gap-4">
        <div className="flex items-center text-sm font-bold tracking-tight text-foreground">
          AWB <span className="cyber-title ml-1 text-sm">Validator</span>
        </div>
        
        <div className="w-[1px] h-4 bg-border rounded-full" />
        
        <span className="text-[11px] font-semibold text-muted-foreground tracking-wide">
          © {new Date().getFullYear()} Inreval
        </span>
      </div>

      {/* SISI KANAN: Tagline & System Status */}
      <div className="flex items-center gap-6">
        <p className="hidden md:block text-[11px] font-semibold text-muted-foreground tracking-wide">
          Sistem validasi operasional & handover logistik hub cerdas.
        </p>
        
        {/* Indikator Status Sistem - Menambah kesan premium & robust */}
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-secondary border border-border">
          <div className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
          </div>
          <span className="text-[9px] font-black text-foreground uppercase tracking-widest">
            Systems Online
          </span>
        </div>
      </div>
    </footer>
  );
}