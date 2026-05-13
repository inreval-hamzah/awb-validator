"use client";

import { Activity, Box, RefreshCw, Truck } from "lucide-react";
import { useDashboard } from "../../_hooks/use-dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MobileDashboardView() {
  const { metrics, batches, logs, isRefreshing, handleManualRefresh } = useDashboard();

  return (
    <div className="lg:hidden flex flex-col space-y-5 p-4 bg-background font-sans w-full min-h-screen pb-12">
      {/* Header Kecil Mobile */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h2 className="text-lg font-black tracking-tight text-foreground">Station Hub</h2>
          <p className="text-[11px] text-muted-foreground">Handheld logging workspace node.</p>
        </div>
        <Button onClick={handleManualRefresh} disabled={isRefreshing} size="icon" variant="ghost" className="h-9 w-9">
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Grid Ringkas Metrik Statis Mobile */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-1"><CardHeader className="p-3 pb-1 flex flex-row items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">Ready<Box className="h-3.5 w-3.5 text-amber-500" /></CardHeader><CardContent className="p-3 pt-0"><span className="text-xl font-black">{metrics?.readyToShip ?? 0}</span></CardContent></Card>
        <Card className="p-1"><CardHeader className="p-3 pb-1 flex flex-row items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">Scanned<Activity className="h-3.5 w-3.5 text-blue-500" /></CardHeader><CardContent className="p-3 pt-0"><span className="text-xl font-black">{metrics?.dispatchScanned ?? 0}</span></CardContent></Card>
        <Card className="p-1"><CardHeader className="p-3 pb-1 flex flex-row items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">Handover<Truck className="h-3.5 w-3.5 text-emerald-500" /></CardHeader><CardContent className="p-3 pt-0"><span className="text-xl font-black">{metrics?.handedOver ?? 0}</span></CardContent></Card>
        <Card className="p-1 bg-primary text-primary-foreground"><CardHeader className="p-3 pb-1 flex flex-row items-center justify-between text-[11px] font-bold uppercase opacity-80">Total</CardHeader><CardContent className="p-3 pt-0"><span className="text-xl font-black">{metrics?.totalProcessed ?? 0}</span></CardContent></Card>
      </div>

      {/* List Antrean Manifes Mobile-First */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-foreground px-0.5">Active Manifests</h3>
        {batches.slice(0, 3).map((b) => (
          <div key={b.id} className="p-3 rounded-xl border border-border bg-card space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono font-black text-primary">{b.code}</span>
              <span className="font-bold text-foreground">{b.itemCount} Items</span>
            </div>
            <p className="text-[11px] text-muted-foreground">Courier: {b.courier} | {b.vendor}</p>
          </div>
        ))}
      </div>

      {/* Real-time Scan Feed Mobile-First */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-foreground px-0.5">Live Terminal Feeds</h3>
        {logs.slice(0, 3).map((l) => (
          <div key={l.id} className="flex justify-between items-center p-3 rounded-xl border border-border/60 bg-muted/40 text-[11px]">
            <div>
              <p className="font-mono font-bold text-foreground">{l.awbNumber}</p>
              <p className="text-[10px] text-muted-foreground">{l.operator}</p>
            </div>
            <Badge className="text-[9px] px-1.5 py-0" variant={l.newStatus === "HANDED_OVER" ? "default" : "secondary"}>
              {l.newStatus}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
