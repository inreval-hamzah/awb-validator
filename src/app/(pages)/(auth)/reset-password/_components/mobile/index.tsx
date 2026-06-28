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

export default function MobileResetPasswordView({ token }: { token: string }) {
  const { form, onSubmit, isLoading } = useResetPassword(token);

  return (
    <div className="flex lg:hidden min-h-[100dvh] flex-col bg-background px-6 py-10 font-sans antialiased relative overflow-hidden">
      {/* Background ornamen untuk nuansa modern-clean */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.04)_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute top-0 right-0 -z-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />

      {/* Header Kecil */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2 mb-10"
      >
        <Link href="http://localhost:3000" className="flex items-center gap-2">
          <Image
            src="/inreval.webp"
            alt="Inreval Logo"
            width={28}
            height={28}
            className="rounded-lg object-cover"
          />
          <span className="text-sm font-black tracking-tight text-foreground">Inreval Validator</span>
        </Link>
      </motion.div>

      {/* Main Content Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto"
      >
        <div className="space-y-2 text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-muted border border-border shadow-md mb-3">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {RESET_PASSWORD_CONSTANTS.TITLE}
          </h1>
          <p className="text-sm text-muted-foreground">
            {RESET_PASSWORD_CONSTANTS.DESCRIPTION}
          </p>
        </div>

        <div className="bg-card/60 backdrop-blur-md rounded-3xl border border-border/80 p-6 shadow-xl shadow-black/5">
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Input New Password */}
            <div className="space-y-1.5">
              <Label htmlFor="mobile-new-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sandi Baru
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="mobile-new-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="Minimal 8 karakter"
                  {...form.register("newPassword")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary h-11"
                />
              </div>
              {form.formState.errors.newPassword && (
                <p className="text-[11px] font-medium text-destructive mt-1">{form.formState.errors.newPassword.message}</p>
              )}
            </div>

            {/* Input Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="mobile-confirm-password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Konfirmasi Sandi
              </Label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="mobile-confirm-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="Ketik ulang sandi baru"
                  {...form.register("confirmPassword")}
                  className="pl-10 bg-background border-border text-foreground focus-visible:ring-primary h-11"
                />
              </div>
              {form.formState.errors.confirmPassword && (
                <p className="text-[11px] font-medium text-destructive mt-1">{form.formState.errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wide rounded-xl mt-2">
              {isLoading ? "Menyimpan..." : "Simpan Sandi Baru"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
