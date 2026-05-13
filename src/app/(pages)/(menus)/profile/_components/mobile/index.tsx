// src/app/(pages)/(menus)/profile/_components/mobile/index.tsx
"use client";

import { useProfile } from "../../_hooks/use-profile";
import { PROFILE_TEXTS, ROLE_BADGES } from "../../_constants";
import { ProfileNodePayload } from "../../_types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, User, ShieldBan, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MobileProps {
  data?: ProfileNodePayload;
}

export default function MobileProfileView({ data }: MobileProps) {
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

  if (isLoading) {
    return (
      <div className="lg:hidden flex flex-col space-y-4 w-full pb-10">
        <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card/60">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <Card>
          <CardContent className="p-4">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="lg:hidden flex flex-col items-center justify-center p-8 text-center">
        <p className="text-muted-foreground">Failed to load profile data.</p>
        <Button onClick={refetchProfile} variant="outline" className="mt-4">
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const badgeConfig = ROLE_BADGES[profileData.role];

  return (
    <div className="lg:hidden flex flex-col space-y-4 w-full font-sans antialiased pb-10">
      {/* Profil Singkat Ringkas */}
      <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card/60 backdrop-blur-xs">
        <div className="h-12 w-12 rounded-full bg-primary/5 border border-border flex items-center justify-center shrink-0">
          <User className="h-6 w-6 text-primary" />
        </div>
        <div className="space-y-0.5 overflow-hidden">
          <h2 className="text-md font-black tracking-tight text-foreground truncate">{profileData.name}</h2>
          <p className="text-xs text-muted-foreground truncate">{profileData.email}</p>
          <Badge
            variant="outline"
            className={`text-[9px] font-bold uppercase tracking-wider py-0.5 px-1.5 ${badgeConfig.className}`}
          >
            {badgeConfig.label}
          </Badge>
        </div>
      </div>

      {/* Form Identitas */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="p-4">
          <CardTitle className="text-sm font-bold">{PROFILE_TEXTS.profileSectionTitle}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <form onSubmit={handleIdentitySubmit} className="space-y-3">
            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Operator Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  {...identityForm.register("name")}
                  className="pl-9 h-10 bg-background"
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

            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Network Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  {...identityForm.register("email")}
                  type="email"
                  className="pl-9 h-10 bg-background"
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

            <Button
              type="submit"
              className="w-full h-10 bg-primary text-primary-foreground font-bold text-xs"
              disabled={isUpdatingIdentity}
            >
              {isUpdatingIdentity ? "Syncing..." : "Update Identity"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Form Keamanan */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="p-4">
          <CardTitle className="text-sm font-bold">{PROFILE_TEXTS.securitySectionTitle}</CardTitle>
          <CardDescription className="text-[11px] text-muted-foreground">
            Update password keys.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <form onSubmit={handleSecuritySubmit} className="space-y-3">
            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Current Password
              </Label>
              <div className="relative">
                <ShieldBan className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  type="password"
                  {...securityForm.register("currentPassword")}
                  className="pl-9 h-10 bg-background"
                  disabled={isUpdatingSecurity}
                />
              </div>
              {securityForm.formState.errors.currentPassword && (
                <p className="text-xs text-destructive mt-1">
                  {securityForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                New Password
              </Label>
              <Input
                type="password"
                {...securityForm.register("newPassword")}
                className="h-10 bg-background"
                disabled={isUpdatingSecurity}
              />
              {securityForm.formState.errors.newPassword && (
                <p className="text-xs text-destructive mt-1">
                  {securityForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Confirm New Password
              </Label>
              <Input
                type="password"
                {...securityForm.register("confirmPassword")}
                className="h-10 bg-background"
                disabled={isUpdatingSecurity}
              />
              {securityForm.formState.errors.confirmPassword && (
                <p className="text-xs text-destructive mt-1">
                  {securityForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 bg-primary text-primary-foreground font-bold text-xs"
              disabled={isUpdatingSecurity}
            >
              {isUpdatingSecurity ? "Rotating..." : "Rotate Passphrase Token"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}