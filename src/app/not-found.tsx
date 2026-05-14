"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Construction, HelpCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-background p-6 antialiased select-none">
      {/* Background Matrix & Blur Efek Halus */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.02)_1px,transparent_1px)] bg-size-[20px_20px] mask-[radial-gradient(circle_at_center,#000_60%,transparent_100%)] pointer-events-none" />
      <div className="absolute h-72 w-72 rounded-full bg-primary/5 blur-3xl animate-pulse pointer-events-none" />

      {/* Konten Utama Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="flex flex-col items-center text-center max-w-sm space-y-6 relative z-10"
      >
        {/* Kontainer Logo Inreval dengan Badge Notifikasi Konstruksi */}
        <div className="relative p-1 rounded-3xl bg-linear-to-b from-primary/10 to-transparent border border-primary/20 shadow-md">
          <Image
            src="/inreval.webp"
            alt="Inreval Logo"
            width={80}
            height={80}
            className="rounded-2xl object-cover"
            priority
          />
          {/* Badge Mini Mengambang di Pojok Logo */}
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-amber-950 shadow-xs border border-background animate-bounce">
            <Construction className="h-3 w-3" />
          </span>
        </div>

        {/* Teks Status Gen-Z */}
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/10 px-3 py-0.5 text-[10px] font-black tracking-wider text-destructive uppercase">
            Error 404: Link-nya Gaib
          </div>
          
          <h1 className="text-xl font-black tracking-tight text-foreground">
            Waduh, Halamannya <span className="text-primary font-medium">Lagi Diracik!</span>
          </h1>
          
          <p className="text-xs leading-relaxed text-muted-foreground font-medium px-2">
            Rute yang kamu tuju belum matang atau emang ga ada, nih. Tim developer Inreval lagi sibuk 
            ngoding biar fitur stasiun hub ini makin sat-set dan antirungkad. 
          </p>
        </div>

        {/* Tombol Navigasi Penyelamat */}
        <div className="w-full pt-2 flex flex-col gap-2">
          {/* Tombol Utama: Balik ke Beranda Sesi */}
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-sm transition-all active:scale-95 hover:bg-primary/90 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Balik ke Basecamp
          </Link>

          {/* Tombol Sekunder: Laporkan Masalah Bug */}
          {/* <Link
            href="mailto:support@://inreval.com Bug 404 AWB Validator"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-xs font-bold text-muted-foreground hover:text-foreground transition-all active:scale-95 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            Hubungi Admin Hub
          </Link> */}
        </div>
      </motion.div>

      {/* Identitas Footer Tipis di Bawah */}
      <div className="absolute bottom-6 text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">
        <div className="flex items-center gap-1.5 font-bold text-foreground">
          <span>AWB</span> <span className="text-primary font-normal">Validator</span>
          <span className="text-[10px] text-muted-foreground font-normal border-l border-border pl-2">© {new Date().getFullYear()} Inreval</span>
        </div>
      </div>
    </div>
  );
}
