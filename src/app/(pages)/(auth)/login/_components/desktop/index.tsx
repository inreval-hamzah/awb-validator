"use client";

import { KeyRound, Mail, QrCode } from "lucide-react";
import { useLogin } from "../../_hooks/use-login";
import { LOGIN_TEXTS } from "../../_constants";
import { ForgotPasswordModal } from "../../_modals/forgot-password-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function DesktopLoginView() {
  const { form, onSubmit, isLoading, isForgotPasswordOpen, setIsForgotPasswordOpen } = useLogin();

  return (
    <div className="hidden lg:grid min-h-screen grid-cols-12 bg-background font-sans antialiased">
      {/* Sisi Kiri: Panel Form Kontrol Utama */}
      <div className="col-span-5 flex flex-col justify-between p-10 border-r border-border/60 bg-card/40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-sm">
            <QrCode className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">{LOGIN_TEXTS.title}</span>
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
      </div>

      {/* Sisi Kanan: Panel Visual Branding Modern */}
      <div className="relative col-span-7 flex flex-col items-center justify-center p-12 bg-linear-to-br from-muted/30 to-muted/80 overflow-hidden">
        {/* Grid Ornamen Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(120,120,120,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        <div className="relative z-10 w-full max-w-xl text-center space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">{LOGIN_TEXTS.welcomeHeadline}</h1>
            <p className="text-md text-muted-foreground max-w-md mx-auto">{LOGIN_TEXTS.welcomeDesc}</p>
          </div>

          {/* Animasi Scanner Laser Box */}
          <div className="relative w-[340px] h-[180px] mx-auto rounded-xl border border-border/80 bg-card p-6 shadow-2xl flex flex-col justify-between overflow-hidden group">
            <div className="absolute left-0 w-full h-[2px] bg-destructive shadow-[0_0_8px_#ef4444] animate-scan pointer-events-none z-10" />
            <div className="flex items-center justify-between border-b border-border/40 pb-2">
              <span className="text-[10px] font-mono font-bold tracking-wider text-muted-foreground">GATEWAY_ACTIVE</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="flex flex-col items-center justify-center space-y-1 my-3">
              <span className="text-xs font-mono tracking-widest text-muted-foreground">MANIFEST-ID-2026</span>
              <span className="text-sm font-black text-primary">SCANNER_READY</span>
            </div>
            <div className="border-t border-border/40 pt-2 text-[10px] text-muted-foreground text-left">
              Secure SQL connection via Prisma Pg Driver Adapter
            </div>
          </div>
        </div>
      </div>

      {/* Modal Lupa Password */}
      <ForgotPasswordModal isOpen={isForgotPasswordOpen} onClose={setIsForgotPasswordOpen} />
    </div>
  );
}
