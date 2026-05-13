"use client";

import * as React from "react";
import { useDashboard } from "../../_hooks/use-dashboard";
import { DASHBOARD_TITLES, METRICS_VISUAL_CONFIG } from "../../_constants";
import Stats from "@/components/main/stats";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export default function MobileDashboard() {
  const { 
    metrics, 
    batches, 
    logs, 
    isLoading, 
    isRefreshing, 
    handleManualRefresh 
  } = useDashboard();

  // Gunakan status loading TanStack Query untuk kestabilan rendering kerangka skeleton
  if (isLoading) {
    return <MobileSkeleton />;
  }

  // Pemetaan data metrik secara dinamis memanfaatkan objek METRICS_VISUAL_CONFIG terpusat
  const metricItems = metrics ? [
    { label: METRICS_VISUAL_CONFIG.readyToShip.label, value: metrics.readyToShip, icon: METRICS_VISUAL_CONFIG.readyToShip.icon, colorClass: METRICS_VISUAL_CONFIG.readyToShip.colorClass },
    { label: METRICS_VISUAL_CONFIG.dispatchScanned.label, value: metrics.dispatchScanned, icon: METRICS_VISUAL_CONFIG.dispatchScanned.icon, colorClass: METRICS_VISUAL_CONFIG.dispatchScanned.colorClass },
    { label: METRICS_VISUAL_CONFIG.handedOver.label, value: metrics.handedOver, icon: METRICS_VISUAL_CONFIG.handedOver.icon, colorClass: METRICS_VISUAL_CONFIG.handedOver.colorClass },
    { label: METRICS_VISUAL_CONFIG.cancelled.label, value: metrics.cancelled, icon: METRICS_VISUAL_CONFIG.cancelled.icon, colorClass: METRICS_VISUAL_CONFIG.cancelled.colorClass },
    { label: METRICS_VISUAL_CONFIG.totalProcessed.label, value: metrics.totalProcessed, icon: METRICS_VISUAL_CONFIG.totalProcessed.icon, colorClass: METRICS_VISUAL_CONFIG.totalProcessed.colorClass },
  ] : [];

  return (
    <div className="lg:hidden space-y-5 pb-10">
      {/* Bagian Atas / Mobile Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black tracking-tight text-foreground">{DASHBOARD_TITLES.header}</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">Live warehouse operational telemetry</p>
        </div>
        <Button 
          variant="outline" 
          size="icon" 
          onClick={handleManualRefresh} 
          disabled={isRefreshing} 
          className="h-9 w-9 rounded-xl shadow-xs cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 text-muted-foreground ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Grid Komponen Komparasi Kartu Statistik (Responsif Grid Mobile) */}
      {metricItems.length > 0 && <Stats items={metricItems} />}

      {/* Sektor Manifes Serah Terima Logistik - Versi Mobile Cards */}
      <Card className="border-border bg-card shadow-xs overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {DASHBOARD_TITLES.manifestSection}
          </CardTitle>
          <CardDescription className="text-[10px] text-muted-foreground/80 mt-0.5">
            Manifes berkas serah terima kurir ekspedisi terluar.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border/50 px-4 py-0">
          {batches.map((batch) => (
            <div key={batch.id} className="py-3.5 first:pt-1 last:pb-4">
              <div className="flex justify-between items-start gap-2">
                <div className="space-y-0.5">
                  <p className="font-mono text-xs font-bold text-foreground tracking-tight">{batch.handoverCode}</p>
                  <p className="text-xs font-semibold text-foreground/90">{batch.courierName}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{batch.vehiclePlate} • {batch.vendor.name}</p>
                </div>
                <a 
                  href={batch.links.self} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-muted-foreground hover:text-foreground active:scale-95 transition-transform p-2 bg-muted/60 border border-border/60 rounded-lg inline-flex items-center justify-center"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-dashed border-border/40 text-[11px]">
                <Badge variant="secondary" className="text-[10px] font-bold px-1.5 py-0 rounded">
                  {batch.itemCount} Items
                </Badge>
                <span className="text-muted-foreground font-medium">
                  {formatDistanceToNow(new Date(batch.handedOverAt), { addSuffix: true, locale: id })}
                </span>
              </div>
            </div>
          ))}
          {batches.length === 0 && (
            <div className="text-center text-muted-foreground text-xs py-8 font-medium">
              Belum ada data manifes tercatat hari ini.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sektor Audit Trail Riwayat Pemindaian Resi - Versi Mobile Cards */}
      <Card className="border-border bg-card shadow-xs overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {DASHBOARD_TITLES.logSection}
          </CardTitle>
          <CardDescription className="text-[10px] text-muted-foreground/80 mt-0.5">
            Arus aktivitas perekaman pemindaian AWB real-time.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border/50 px-4 py-0">
          {logs.map((log) => (
            <div key={log.id} className="py-3.5 first:pt-1 last:pb-4 space-y-1.5">
              <div className="flex justify-between items-center gap-2">
                <p className="font-mono text-xs font-black text-foreground tracking-tight">{log.awbNumber}</p>
                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-muted/30">
                  {log.newStatus.replace(/_/g, ' ')}
                </Badge>
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground pt-0.5">
                <div>
                  <span>Operator: </span>
                  <span className="font-bold text-foreground/90">{log.operator}</span>
                  <span className="text-[9px] font-mono uppercase bg-muted px-1 py-0.2 rounded ml-1">{log.actor.toLowerCase()}</span>
                </div>
                <span className="text-[10px] font-medium whitespace-nowrap">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: id })}
                </span>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="text-center text-muted-foreground text-xs py-8 font-medium">
              Belum ada log pemindaian masuk.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Komponen Kerangka Loading Screen Mobile (Skeleton Shimmer)
 */
function MobileSkeleton() {
  return (
    <div className="lg:hidden space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <Skeleton className="h-6 w-36 bg-muted/60" />
          <Skeleton className="h-3.5 w-48 mt-1.5 bg-muted/40" />
        </div>
        <Skeleton className="h-9 w-9 rounded-xl bg-muted/60" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl bg-muted/50" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-xl bg-muted/40" />
      <Skeleton className="h-56 rounded-xl bg-muted/40" />
    </div>
  );
}
