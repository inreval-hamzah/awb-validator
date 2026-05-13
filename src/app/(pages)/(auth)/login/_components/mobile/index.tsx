"use client";

import { KeyRound, Mail, QrCode } from "lucide-react";
import { useLogin } from "../../_hooks/use-login";
import { LOGIN_TEXTS } from "../../_constants";
import { ForgotPasswordModal } from "../../_modals/forgot-password-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

export default function MobileLoginView() {
  const { form, onSubmit, isLoading, isForgotPasswordOpen, setIsForgotPasswordOpen } = useLogin();

  return (
    <div className="lg:hidden min-h-screen flex flex-col justify-center p-4 bg-background font-sans antialiased">
      {/* Latar Belakang Desain Ornamen Grid Ringan */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,120,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,120,0.03)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,white,transparent_80%)]" />

      <Card className="w-full max-w-[440px] mx-auto border-border/80 bg-card/60 backdrop-blur-lg shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto p-2.5 rounded-xl shadow-xs w-fit">
            <Link href="http://localhost:3000" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <Image
                src="/inreval.webp"
                alt="Inreval Logo"
                width={32}
                height={32}
                className="rounded-lg object-cover"
                priority
              />
            </Link>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl font-black tracking-tight text-foreground">{LOGIN_TEXTS.title}</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">{LOGIN_TEXTS.subtitle}</CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Input Email */}
            <div className="space-y-1">
              <Label htmlFor="mobile-email" className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Operator Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="mobile-email"
                  type="email"
                  disabled={isLoading}
                  placeholder="operator@inreval.com"
                  {...form.register("email")}
                  className="pl-10 h-11 bg-background border-border text-foreground text-sm focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.email && (
                <p className="text-[11px] font-medium text-destructive mt-0.5">{form.formState.errors.email.message}</p>
              )}
            </div>

            {/* Input Password */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="mobile-password" className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Security Passphrase
                </Label>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(true)}
                  className="text-[11px] font-semibold text-muted-foreground hover:text-primary active:text-primary transition-colors"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="mobile-password"
                  type="password"
                  disabled={isLoading}
                  placeholder="••••••••"
                  {...form.register("password")}
                  className="pl-10 h-11 bg-background border-border text-foreground text-sm focus-visible:ring-primary"
                />
              </div>
              {form.formState.errors.password && (
                <p className="text-[11px] font-medium text-destructive mt-0.5">{form.formState.errors.password.message}</p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center space-x-2 pt-1">
              <Checkbox
                id="mobile-remember"
                checked={form.watch("rememberMe")}
                onCheckedChange={(checked) => form.setValue("rememberMe", !!checked)}
                className="h-4 w-4 rounded-sm border-border text-primary focus-visible:ring-primary"
              />
              <label htmlFor="mobile-remember" className="text-xs font-medium text-muted-foreground cursor-pointer select-none">
                Keep node session active
              </label>
            </div>

            {/* Tombol Login */}
            <Button type="submit" disabled={isLoading} className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wide mt-2 shadow-xs transition-colors">
              {isLoading ? "Authenticating Node..." : "Sign-In to Hub"}
            </Button>
          </form>
        </CardContent>

        <CardFooter>
          <p className="text-[9px] text-center text-muted-foreground leading-normal w-full px-2">
            {LOGIN_TEXTS.footerNotice}
          </p>
        </CardFooter>
      </Card>

      {/* Modal Lupa Password */}
      <ForgotPasswordModal isOpen={isForgotPasswordOpen} onClose={setIsForgotPasswordOpen} />
    </div>
  );
}
