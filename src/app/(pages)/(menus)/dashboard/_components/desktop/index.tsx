"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useDashboard } from "../../_hooks/use-dashboard";
import { DASHBOARD_TITLES, METRICS_VISUAL_CONFIG } from "../../_constants";
import { RecentBatch, RecentLog } from "../../_types";
import Stats from "@/components/main/stats";
import { Datatable } from "@/components/main/datatable";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

// Opsi array statis terdefinisi di luar komponen untuk mencegah instansiasi referensi memori baru [1]
const DASHBOARD_FEED_SIZE_OPTIONS = [5];

const batchColumns: ColumnDef<RecentBatch>[] = [
  {
    accessorKey: "handoverCode",
    header: "Code",
    cell: ({ row }) => (
      <span className="font-mono text-xs font-bold text-foreground">
        {row.original.handoverCode}
      </span>
    ),
  },
  {
    accessorKey: "courierName",
    header: "Courier / Vendor",
    cell: ({ row }) => (
      <div className="text-xs">
        <div className="font-bold text-foreground">{row.original.courierName}</div>
        <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
          {row.original.vehiclePlate} • {row.original.vendor.name}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "itemCount",
    header: "Items",
    cell: ({ row }) => (
      <span className="font-black text-primary tabular-nums">
        {row.original.itemCount.toLocaleString("id-ID")} Pcs
      </span>
    ),
  },
  {
    accessorKey: "handedOverAt",
    header: "Time",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs whitespace-nowrap">
        {formatDistanceToNow(new Date(row.original.handedOverAt), { addSuffix: true, locale: id })}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <a 
        href={row.original.links.self} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-muted-foreground hover:text-foreground transition-colors inline-block p-1"
      >
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    ),
  }
];

const logColumns: ColumnDef<RecentLog>[] = [
  {
    accessorKey: "awbNumber",
    header: "AWB Number",
    cell: ({ row }) => (
      <span className="font-mono text-xs font-bold text-foreground tracking-tight">
        {row.original.awbNumber}
      </span>
    ),
  },
  {
    accessorKey: "operator",
    header: "Operator",
    cell: ({ row }) => (
      <div className="text-xs">
        <div className="font-medium text-foreground">{row.original.operator}</div>
        <div className="text-[10px] text-muted-foreground font-semibold mt-0.5 uppercase tracking-wide">
          {row.original.actor.toLowerCase()}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "newStatus",
    header: "Activity Status",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-muted/30 border-border">
        {row.original.newStatus.replace(/_/g, ' ')}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Time",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs whitespace-nowrap">
        {formatDistanceToNow(new Date(row.original.createdAt), { addSuffix: true, locale: id })}
      </span>
    ),
  }
];

export default function DesktopDashboard() {
  const { 
    metrics, 
    batches, 
    logs, 
    isLoading, 
    isRefreshing, 
    handleManualRefresh 
  } = useDashboard();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const metricItems = metrics ? [
    { label: METRICS_VISUAL_CONFIG.readyToShip.label, value: metrics.readyToShip, icon: METRICS_VISUAL_CONFIG.readyToShip.icon, colorClass: METRICS_VISUAL_CONFIG.readyToShip.colorClass },
    { label: METRICS_VISUAL_CONFIG.dispatchScanned.label, value: metrics.dispatchScanned, icon: METRICS_VISUAL_CONFIG.dispatchScanned.icon, colorClass: METRICS_VISUAL_CONFIG.dispatchScanned.colorClass },
    { label: METRICS_VISUAL_CONFIG.handedOver.label, value: metrics.handedOver, icon: METRICS_VISUAL_CONFIG.handedOver.icon, colorClass: METRICS_VISUAL_CONFIG.handedOver.colorClass },
    { label: METRICS_VISUAL_CONFIG.cancelled.label, value: metrics.cancelled, icon: METRICS_VISUAL_CONFIG.cancelled.icon, colorClass: METRICS_VISUAL_CONFIG.cancelled.colorClass },
    { label: METRICS_VISUAL_CONFIG.totalProcessed.label, value: metrics.totalProcessed, icon: METRICS_VISUAL_CONFIG.totalProcessed.icon, colorClass: METRICS_VISUAL_CONFIG.totalProcessed.colorClass },
  ] : [];

  return (
    <div className="hidden lg:block space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">{DASHBOARD_TITLES.header}</h1>
          <p className="text-xs text-muted-foreground mt-1">{DASHBOARD_TITLES.subheader}</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleManualRefresh} 
          disabled={isRefreshing}
          className="shadow-xs cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
          Synchronize
        </Button>
      </div>

      {metricItems.length > 0 && (
        <Stats 
          items={metricItems} 
          className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" 
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sektor Tabel Manifes Serah Terima Logistik */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {DASHBOARD_TITLES.manifestSection}
            </CardTitle>
            <CardDescription className="text-[11px] text-muted-foreground/80 mt-0.5">
              Manifes berkas keluar untuk penyerahan paket ke kurir eksternal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Datatable
              columns={batchColumns}
              data={batches}
              isLoading={isRefreshing && batches.length === 0}
              pageCount={1}
              currentPage={1}
              onPageChange={() => {}} 
              pageSize={5}
              onPageSizeChange={() => {}}
              pageSizeOptions={DASHBOARD_FEED_SIZE_OPTIONS}
              emptyMessage="Belum ada manifes penyerahan yang tercatat hari ini."
            />
          </CardContent>
        </Card>

        {/* Sektor Tabel Audit Trail Riwayat Pemindaian Resi */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {DASHBOARD_TITLES.logSection}
            </CardTitle>
            <CardDescription className="text-[11px] text-muted-foreground/80 mt-0.5">
              Arus data aktivitas pelacakan pemindaian kode resi AWB di stasiun.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Datatable
              columns={logColumns}
              data={logs}
              isLoading={isRefreshing && logs.length === 0}
              pageCount={1}
              currentPage={1}
              onPageChange={() => {}} 
              pageSize={5}
              onPageSizeChange={() => {}}
              pageSizeOptions={DASHBOARD_FEED_SIZE_OPTIONS}
              emptyMessage="Belum ada aktivitas perekaman pemindaian resi masuk/keluar."
            />
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="hidden lg:block space-y-6">
      <div className="flex justify-between">
        <div>
          <Skeleton className="h-7 w-56 bg-muted/60" />
          <Skeleton className="h-4 w-72 mt-2 bg-muted/40" />
        </div>
        <Skeleton className="h-9 w-28 bg-muted/60" />
      </div>
      <div className="grid grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl bg-muted/50" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Skeleton className="h-80 rounded-xl bg-muted/40" />
        <Skeleton className="h-80 rounded-xl bg-muted/40" />
      </div>
    </div>
  );
}
