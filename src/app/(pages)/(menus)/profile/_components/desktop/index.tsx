// src/app/(pages)/(menus)/profile/_components/desktop/index.tsx
"use client";

import { useProfile } from "../../_hooks/use-profile";
import { PROFILE_TEXTS, ROLE_BADGES } from "../../_constants";
import { ProfileNodePayload } from "../../_types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, ShieldBan, User, Warehouse, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DesktopProps {
  data?: ProfileNodePayload; // optional, bisa dikirim dari server component
}

export default function DesktopProfileView({ data }: DesktopProps) {
  const {
    profileData,
    isLoading,
    isUpdatingIdentity,
    isUpdatingSecurity,
    identityForm,
    securityForm,
    handleIdentitySubmit,
    handleSecuritySubmit,
    refetchProfile,
  } = useProfile(data);

  // Loading state
  if (isLoading) {
    return (
      <div className="hidden lg:grid grid-cols-12 gap-8 w-full font-sans antialiased">
        <div className="col-span-4 space-y-6">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="pt-6 text-center space-y-4">
              <Skeleton className="h-20 w-20 rounded-full mx-auto" />
              <Skeleton className="h-6 w-32 mx-auto" />
              <Skeleton className="h-4 w-48 mx-auto" />
              <Skeleton className="h-6 w-24 mx-auto" />
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        </div>
        <div className="col-span-8 space-y-6">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error / data tidak ada
  if (!profileData) {
    return (
      <div className="hidden lg:flex flex-col items-center justify-center p-8 text-center">
        <p className="text-muted-foreground">Failed to load profile data.</p>
        <Button onClick={refetchProfile} variant="outline" className="mt-4">
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const badgeConfig = ROLE_BADGES[profileData.role];

  return (
    <div className="hidden lg:grid grid-cols-12 gap-8 w-full font-sans antialiased">
      {/* Kolom Kiri: Ringkasan Status Node & Informasi Stasiun */}
      <div className="col-span-4 space-y-6">
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="h-20 w-20 rounded-full bg-primary/5 border border-border/80 mx-auto flex items-center justify-center">
              <User className="h-10 w-10 text-primary stroke-[1.5]" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-foreground">{profileData.name}</h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">{profileData.email}</p>
            </div>
            <Badge
              variant="outline"
              className={`text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 mx-auto ${badgeConfig.className}`}
            >
              {badgeConfig.label}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Warehouse className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {PROFILE_TEXTS.stationTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2.5 font-mono text-muted-foreground">
            <div className="flex justify-between border-b border-border/40 pb-1.5">
              <span className="font-sans">Station Code:</span>
              <span className="font-bold text-foreground">{profileData.warehouse?.code || "UNBOUND"}</span>
            </div>
            <div className="flex justify-between border-b border-border/40 pb-1.5">
              <span className="font-sans">Branch Name:</span>
              <span className="font-bold text-foreground">{profileData.warehouse?.name || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans">Timezone Node:</span>
              <span className="font-bold text-foreground">{profileData.warehouse?.timezone || "UTC"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Kolom Kanan: Formulir Pembaruan Identitas & Keamanan */}
      <div className="col-span-8 space-y-6">
        {/* Form Identitas */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-md font-bold">{PROFILE_TEXTS.profileSectionTitle}</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {PROFILE_TEXTS.profileSectionDesc}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIdentitySubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Operator Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    {...identityForm.register("name")}
                    className="pl-10 text-xs bg-background"
                    disabled={isUpdatingIdentity}
                    placeholder="Your full name"
                  />
                </div>
                {identityForm.formState.errors.name && (
                  <p className="text-xs text-destructive mt-1">
                    {identityForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Network Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input
                    {...identityForm.register("email")}
                    type="email"
                    className="pl-10 text-xs bg-background"
                    disabled={isUpdatingIdentity}
                    placeholder="user@example.com"
                  />
                </div>
                {identityForm.formState.errors.email && (
                  <p className="text-xs text-destructive mt-1">
                    {identityForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={isUpdatingIdentity}>
                {isUpdatingIdentity ? "Saving node..." : "Save Identity Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Form Keamanan */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-md font-bold">{PROFILE_TEXTS.securitySectionTitle}</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {PROFILE_TEXTS.securitySectionDesc}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSecuritySubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Current Passphrase
                  </Label>
                  <div className="relative">
                    <ShieldBan className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input
                      type="password"
                      {...securityForm.register("currentPassword")}
                      className="pl-10 text-xs bg-background"
                      disabled={isUpdatingSecurity}
                    />
                  </div>
                  {securityForm.formState.errors.currentPassword && (
                    <p className="text-xs text-destructive mt-1">
                      {securityForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    New Passphrase
                  </Label>
                  <Input
                    type="password"
                    {...securityForm.register("newPassword")}
                    className="text-xs bg-background"
                    disabled={isUpdatingSecurity}
                  />
                  {securityForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive mt-1">
                      {securityForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Confirm Passphrase
                  </Label>
                  <Input
                    type="password"
                    {...securityForm.register("confirmPassword")}
                    className="text-xs bg-background"
                    disabled={isUpdatingSecurity}
                  />
                  {securityForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive mt-1">
                      {securityForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="sm"
                className="w-fit ml-auto flex bg-primary text-primary-foreground font-semibold shadow-xs text-xs"
                disabled={isUpdatingSecurity}
              >
                {isUpdatingSecurity ? "Rotating..." : "Rotate Security Token"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}