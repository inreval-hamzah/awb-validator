"use client";

import { motion } from "framer-motion";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Link from "next/link";
import { useResetPassword } from "../../_hooks/use-reset-password";
import { RESET_PASSWORD_CONSTANTS } from "../../_constants";

export default function DesktopResetPasswordView({ token }: { token: string }) {
  const { form, onSubmit, isLoading } = useResetPassword(token);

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
                Inreval Validator
              </span>
            </Link>
        </div>

        <div className="w-full max-w-[380px] mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground">{RESET_PASSWORD_CONSTANTS.TITLE}</h2>
            <p className="text-sm text-muted-foreground">{RESET_PASSWORD_CONSTANTS.DESCRIPTION}</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {/* Input New Password */}
            <div className="space-y-1.5">
              <Label htmlFor="new-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sandi Baru
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="new-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="Minimal 8 karakter"
                  {...form.register("newPassword")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.newPassword && (
                <p className="text-xs font-medium text-destructive mt-1">{form.formState.errors.newPassword.message}</p>
              )}
            </div>

            {/* Input Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Konfirmasi Sandi
              </Label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="confirm-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="Ketik ulang sandi baru"
                  {...form.register("confirmPassword")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.confirmPassword && (
                <p className="text-xs font-medium text-destructive mt-1">{form.formState.errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Tombol Submit */}
            <Button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-6 font-semibold shadow-md transition-all mt-4">
              {isLoading ? "Memperbarui Sandi..." : "Simpan Sandi Baru"}
            </Button>
          </form>
        </div>

        <p className="text-[10px] text-center text-muted-foreground leading-relaxed max-w-[340px] mx-auto">
          Tautan ini hanya berlaku sekali. Jika Anda tidak merasa melakukan permintaan reset sandi, harap abaikan proses ini.
        </p>
      </motion.div>

      {/* Sisi Kanan: Panel Visual Branding Modern dengan Animasi */}
      <div className="relative col-span-7 flex flex-col items-center justify-center p-12 bg-gradient-to-br from-muted/30 to-muted/80 overflow-hidden">
        {/* Background grid ornamen */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.03)_1px,transparent_1px)] bg-[size:20px_20px] [mask:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-0 right-1/4 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl animate-pulse [animation-duration:5s]" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative z-10 w-full max-w-xl text-center space-y-6"
        >
          <div className="inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-background border border-border shadow-2xl mx-auto">
            <ShieldCheck className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Pemulihan Akun</h1>
            <p className="text-md text-muted-foreground max-w-md mx-auto">Kami memastikan setiap akses ke sistem inti dilindungi oleh metode kriptografi terkini demi menjaga keutuhan logistik Anda.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
