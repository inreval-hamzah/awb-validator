"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useViewport } from "@/providers/app-provider";
import {
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Truck,
  Warehouse,
} from "lucide-react";

// Variasi animasi stagger untuk kontainer kartu fitur bawah desktop
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

// Variasi animasi bouncy untuk setiap kartu fitur desktop
const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 240, damping: 18 } 
  }
} as const;

export default function WelcomePage() {
  const { isMobile } = useViewport();

  // Solusi ESLint: Lazy-initialization status login aman dari SSR & Hydration Error
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return document.cookie.split(";").some((item) => item.trim().startsWith("inreval_access_token="));
  });

  // ==========================================
  // 📱 1. TAMPILAN MOBILE: Minimalis, Middle-Center, Bebas Blokade Klik
  // ==========================================
  if (isMobile) {
    return (
      /* Ditambahkan relative z-10 untuk menaikkan lapisan di atas backdrop saat tertutup */
      <div className="relative z-10 flex h-[calc(100vh-120px)] w-full flex-col items-center justify-center overflow-hidden bg-background antialiased select-none">
        {/* Background Grid Pattern halus khusus mobile */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.02)_1px,transparent_1px)] bg-size-[20px_20px] mask-[radial-gradient(circle_at_center,#000_60%,transparent_100%)]" />
        <div className="absolute h-64 w-64 rounded-full bg-primary/5 blur-3xl animate-pulse" />

        {/* Konten Utama Middle-Center */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="flex flex-col items-center text-center max-w-xs space-y-6 relative z-20"
        >
          {/* Wadah Logo Inreval */}
          <div className="relative p-1 rounded-3xl bg-linear-to-b from-primary/10 to-transparent border border-primary/20 shadow-md">
            <Image 
              src="/inreval.webp" 
              alt="Inreval Logo" 
              width={74} 
              height={74} 
              className="rounded-2xl object-cover"
              priority
            />
          </div>

          {/* Teks Selamat Datang */}
          <div className="space-y-2">
            <h1 className="text-xl font-black tracking-tight text-foreground">
              AWB <span className="text-primary font-normal">Validator</span>
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground font-medium">
              Selamat datang di sistem validasi & handover operasional stasiun hub logistik realtime.
            </p>
          </div>

          {/* Tombol Aksi Masuk Dashboard Mobile */}
          {/* Menggunakan validasi penunjuk rute dinamis sesuai kondisi otentikasi kuki */}
          <div className="w-full pt-2">
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-sm transition-all active:scale-95 hover:bg-primary/90 cursor-pointer relative z-30"
            >
              {isLoggedIn ? "Masuk Dashboard" : "Masuk Sesi Operasional"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==========================================
  // 💻 2. TAMPILAN DESKTOP UTUH (Komponen Statistik & Scanner Lengkap)
  // ==========================================
  return (
    <div className="w-full space-y-16 py-6 antialiased selection:bg-primary selection:text-primary-foreground">
      {/* Background Matrix Grid Pattern & Glow Accent */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.03)_1px,transparent_1px)] bg-size-[20px_20px] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      <div className="absolute top-0 right-1/4 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl animate-pulse duration-5000 pointer-events-none" />

      {/* SEKSI HERO UTAMA (Workspace Node) */}
      <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 min-h-[500px]">
        
        {/* Sisi Kiri: Hero Meta Content */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col space-y-5 text-center lg:col-span-7 lg:text-left"
        >
          <div className="inline-flex items-center gap-2 self-center rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-bold text-secondary-foreground lg:self-start shadow-2xs">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Sistem Operasional Hub Realtime
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[54px]">
              Validasi AWB & <br className="hidden lg:inline" />
              Handover Barang <span className="text-primary font-medium">Realtime</span>
            </h1>
            <p className="mx-auto max-w-xl text-xs md:text-sm leading-relaxed text-muted-foreground lg:mx-0">
              Akselerasikan pemindaian kode resi logistik, tanggulangi anomali data manifestasi ganda, 
              dan kelola ekosistem serah terima kurir terluar dalam satu pusat kendali stasiun.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/dashboard"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-98"
            >
              Mulai Scan AWB
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="#fitur"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-5 py-3 text-xs font-bold text-card-foreground transition-all hover:bg-muted active:scale-98"
            >
              Lihat Komparasi Fitur
            </Link>
          </div>

          {/* Grid Mini Cards Statistik */}
          <div className="grid grid-cols-2 gap-2.5 pt-4 sm:grid-cols-4">
            {[
              { label: "AWB Diproses", value: "24K+" },
              { label: "Validasi Akurat", value: "99.9%" },
              { label: "Sinkronisasi", value: "Realtime" },
              { label: "Riwayat Audit", value: "Lengkap" },
            ].map((metric, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -3, scale: 1.02 }}
                className="rounded-xl border border-border bg-card/40 p-3.5 text-left shadow-2xs backdrop-blur-xs"
              >
                <p className="text-lg font-black tracking-tight text-foreground">{metric.value}</p>
                <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">{metric.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Sisi Kanan: Scanner Simulation Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center justify-center lg:col-span-5"
        >
          <div className="group relative w-full max-w-95 overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-xl transition-all duration-300 hover:shadow-2xl">
            
            {/* Animasi Garis Laser Pemindai */}
            <motion.div 
              animate={{ y: [0, 310, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="pointer-events-none absolute left-0 z-10 h-0.5 w-full bg-rose-500 opacity-80 shadow-[0_0_12px_4px_#f43f5e]"
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-rose-500/4 to-transparent" />

            {/* Struktur Atas Mockup */}
            <div className="flex items-center justify-between border-b border-border/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted border border-border/60">
                  <Warehouse className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Stasiun Aktif</p>
                  <p className="text-xs font-black text-foreground">Gudang Utama Jakarta</p>
                </div>
              </div>
              <div className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[9px] font-black tracking-wider text-primary">
                ONLINE
              </div>
            </div>

            {/* Area Tengah Simulasi Preview Scanner */}
            <div className="my-5 flex min-h-55 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/30 p-5 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-border bg-background shadow-2xs group-hover:scale-105 transition-transform duration-300">
                <QrCode className="h-11 w-11 text-muted-foreground/70 stroke-[1.5]" />
              </div>
              <div className="mt-4 space-y-2">
                <p className="font-mono text-xs font-bold tracking-[0.2em] text-muted-foreground">
                  AWB-98327491-ID
                </p>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  READY TO SHIP
                </div>
              </div>
            </div>

            {/* Struktur Bawah Mockup */}
            <div className="flex items-center justify-between border-t border-border/80 pt-4">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Aktivitas Hari Ini</p>
                <p className="mt-0.5 text-base font-black tracking-tight text-foreground">2.481 AWB</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-border/60 bg-muted/40 px-2.5 py-1.5 text-xs font-medium text-foreground/90">
                <PackageCheck className="h-3.5 w-3.5 text-primary" />
                <span>Sinkronisasi Aktif</span>
              </div>
            </div>

          </div>
        </motion.div>
      </div>

      {/* SEKSI BARIS KARTU FITUR INTI DESKTOP */}
      <section id="fitur" className="w-full pt-4 scroll-mt-20">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {[
            { icon: ShieldCheck, title: "Validasi Resi Otomatis", desc: "Saring anomali duplikasi kode resi masuk secara presisi sebelum masuk ke sistem penimbunan." },
            { icon: Truck, title: "Sinkronisasi Handover Kurir", desc: "Tata kelola manifes penyerahan berkas manifestasi luar kepada perwakilan armada ekspedisi vendor." },
            { icon: CheckCircle2, title: "Audit Trail Kronologis", desc: "Rekaman jejak aktivitas operator terdata menyeluruh guna minimalisir selisih kuantitas barang." }
          ].map((feat, idx) => (
            <motion.div 
              key={idx}
              variants={cardVariants}
              whileHover={{ y: -4, borderColor: "var(--color-primary)" }}
              className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-3xs group transition-all duration-200"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted text-primary group-hover:bg-primary/5 transition-colors">
                <feat.icon className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">{feat.title}</h3>
                <p className="text-[11px] leading-relaxed text-muted-foreground">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
