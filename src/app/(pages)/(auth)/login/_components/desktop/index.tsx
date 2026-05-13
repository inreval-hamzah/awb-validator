"use client";

import { motion } from "framer-motion";
import {
  KeyRound,
  Mail,
  QrCode,
  Warehouse,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";
import { useLogin } from "../../_hooks/use-login";
import { LOGIN_TEXTS } from "../../_constants";
import { ForgotPasswordModal } from "../../_modals/forgot-password-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Image from "next/image";
import Link from "next/link";

export default function DesktopLoginView() {
  const { form, onSubmit, isLoading, isForgotPasswordOpen, setIsForgotPasswordOpen } = useLogin();

  return (
    <div className="hidden lg:grid min-h-screen grid-cols-12 bg-background font-sans antialiased">
      {/* Sisi Kiri: Panel Form Kontrol Utama dengan animasi masuk */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="col-span-5 flex flex-col justify-between p-10 border-r border-border/60 bg-card/40 backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
            <Link href="http://localhost:3000" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <Image
                src="/inreval.webp"
                alt="Inreval Logo"
                width={32}
                height={32}
                className="rounded-lg object-cover"
                priority
              />
              <span className="text-base font-black tracking-tight text-foreground whitespace-nowrap">
                {LOGIN_TEXTS.title}
              </span>
            </Link>
        </div>

        <div className="w-full max-w-[380px] mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground">{LOGIN_TEXTS.subtitle}</h2>
            <p className="text-sm text-muted-foreground">Provide node keys to access operations center.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {/* Input Email */}
            <div className="space-y-1.5">
              <Label htmlFor="desktop-email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email Access Node
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="desktop-email"
                  type="email"
                  disabled={isLoading}
                  placeholder="name@inreval.com"
                  {...form.register("email")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.email && (
                <p className="text-xs font-medium text-destructive mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>

            {/* Input Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="desktop-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Security Passphrase
                </Label>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(true)}
                  className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  Forgot Pass?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="desktop-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="••••••••"
                  {...form.register("password")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.password && (
                <p className="text-xs font-medium text-destructive mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center space-x-2 py-1">
              <Checkbox
                id="desktop-remember"
                checked={form.watch("rememberMe")}
                onCheckedChange={(checked) => form.setValue("rememberMe", !!checked)}
                className="border-border text-primary focus-visible:ring-primary"
              />
              <label htmlFor="desktop-remember" className="text-xs font-medium text-muted-foreground cursor-pointer select-none">
                Remember this operational node
              </label>
            </div>

            {/* Tombol Submit */}
            <Button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-6 font-semibold shadow-md transition-all">
              {isLoading ? "Synchronizing Session..." : "Initialize Security Sign-In"}
            </Button>
          </form>
        </div>

        <p className="text-[10px] text-center text-muted-foreground leading-relaxed max-w-[340px] mx-auto">
          {LOGIN_TEXTS.footerNotice}
        </p>
      </motion.div>

      {/* Sisi Kanan: Panel Visual Branding Modern dengan Animasi */}
      <div className="relative col-span-7 flex flex-col items-center justify-center p-12 bg-gradient-to-br from-muted/30 to-muted/80 overflow-hidden">
        {/* Background grid ornamen */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.03)_1px,transparent_1px)] bg-[size:20px_20px] [mask:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        {/* Efek Glow */}
        <div className="absolute top-0 right-1/4 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl animate-pulse [animation-duration:5s]" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 w-full max-w-xl text-center space-y-8"
        >
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">{LOGIN_TEXTS.welcomeHeadline}</h1>
            <p className="text-md text-muted-foreground max-w-md mx-auto">{LOGIN_TEXTS.welcomeDesc}</p>
          </div>

          {/* Scanner Simulation Card (identik dengan halaman utama) */}
          <div className="group relative w-full max-w-[380px] mx-auto overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-xl transition-all duration-300 hover:shadow-2xl">
            {/* Animasi Garis Laser Pemindai */}
            <motion.div
              animate={{ y: [0, 360, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="pointer-events-none absolute left-0 z-10 h-0.5 w-full bg-rose-500 opacity-80 shadow-[0_0_12px_4px_#f43f5e]"
            />

            {/* Efek Gradasi Pencahayaan Atas */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-rose-500/4 to-transparent" />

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
            <div className="my-5 flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/30 p-5 text-center">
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

      {/* Modal Lupa Password */}
      <ForgotPasswordModal isOpen={isForgotPasswordOpen} onClose={setIsForgotPasswordOpen} />
    </div>
  );
}