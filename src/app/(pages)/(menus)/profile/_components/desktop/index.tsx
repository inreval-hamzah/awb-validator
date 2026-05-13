"use client";

import { useProfile } from "../../_hooks/use-profile";
import { PROFILE_TEXTS, ROLE_BADGES } from "../../_constants";
import { ProfileNodePayload } from "../../_types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, ShieldBan, User, Warehouse } from "lucide-react";

interface DesktopProps {
  data: ProfileNodePayload;
}

export default function DesktopProfileView({ data }: DesktopProps) {
  const { identityForm, securityForm, isUpdatingIdentity, isUpdatingSecurity, handleIdentitySubmit, handleSecuritySubmit } = useProfile(data);
  const badgeConfig = ROLE_BADGES[data.role];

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
              <h2 className="text-lg font-black tracking-tight text-foreground">{data.name}</h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">{data.email}</p>
            </div>
            <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 mx-auto ${badgeConfig.className}`}>
              {badgeConfig.label}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center gap-2 pb-2"><Warehouse className="h-4 w-4 text-muted-foreground" /><CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{PROFILE_TEXTS.stationTitle}</CardTitle></CardHeader>
          <CardContent className="text-xs space-y-2.5 font-mono text-muted-foreground">
            <div className="flex justify-between border-b border-border/40 pb-1.5"><span className="font-sans">Station Code:</span><span className="font-bold text-foreground">{data.warehouse?.code || "UNBOUND"}</span></div>
            <div className="flex justify-between border-b border-border/40 pb-1.5"><span className="font-sans">Branch Name:</span><span className="font-bold text-foreground">{data.warehouse?.name || "N/A"}</span></div>
            <div className="flex justify-between"><span className="font-sans">Timezone Node:</span><span className="font-bold text-foreground">{data.warehouse?.timezone || "UTC"}</span></div>
          </CardContent>
        </Card>
      </div>

      {/* Kolom Kanan: Formulir Pembaruan Identitas & Keamanan */}
      <div className="col-span-8 space-y-6">
        {/* Form Identitas */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-md font-bold">{PROFILE_TEXTS.profileSectionTitle}</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">{PROFILE_TEXTS.profileSectionDesc}</CardDescription>
            </CardHeader>
          <CardContent>
            <form>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Operator Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Network Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  
                </div>
              </div>
              <Button>
                {isUpdatingIdentity ? "Saving node..." : "Save Identity Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Form Keamanan */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader><CardTitle className="text-md font-bold">{PROFILE_TEXTS.securitySectionTitle}</CardTitle><CardDescription className="text-xs text-muted-foreground">{PROFILE_TEXTS.securitySectionDesc}</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={handleSecuritySubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Current Passphrase</Label>
                  <div className="relative">
                    <ShieldBan className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input type="password" {...securityForm.register("currentPassword")} className="pl-10 text-xs bg-background" disabled={isUpdatingSecurity} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">New Passphrase</Label>
                  <Input type="password" {...securityForm.register("newPassword")} className="text-xs bg-background" disabled={isUpdatingSecurity} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Confirm Passphrase</Label>
                  <Input type="password" {...securityForm.register("confirmPassword")} className="text-xs bg-background" disabled={isUpdatingSecurity} />
                </div>
              </div>
              <Button type="submit" size="sm" className="w-fit ml-auto flex bg-primary text-primary-foreground font-semibold shadow-xs text-xs" disabled={isUpdatingSecurity}>
                {isUpdatingSecurity ? "Rotating..." : "Rotate Security Token"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
