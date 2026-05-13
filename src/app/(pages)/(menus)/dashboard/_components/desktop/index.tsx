"use client";

import { Activity, BarChart3, Box, FileSpreadsheet, RefreshCw, Truck } from "lucide-react";
import { useDashboard } from "../../_hooks/use-dashboard";
import { DASHBOARD_METRICS_LABELS, DASHBOARD_TITLES } from "../../_constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function DesktopDashboardView() {
  const { metrics, batches, logs, isRefreshing, handleManualRefresh } = useDashboard();

  return (
    <div className="hidden lg:flex flex-col space-y-8 p-8 bg-background font-sans w-full min-h-screen">
      {/* Judul Kontrol Atas */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">{DASHBOARD_TITLES.header}</h1>
          <p className="text-sm text-muted-foreground">Real-time supply chain throughput and relational database logging matrix.</p>
        </div>
        <Button onClick={handleManualRefresh} disabled={isRefreshing} size="sm" variant="outline" className="gap-2">
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          Force Sync
        </Button>
      </div>

      {/* Grid Metrik Panel */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{DASHBOARD_METRICS_LABELS.ready}</CardTitle>
            <Box className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent><div className="text-3xl font-black">{metrics?.readyToShip ?? 0}</div></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{DASHBOARD_METRICS_LABELS.scanned}</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent><div className="text-3xl font-black">{metrics?.dispatchScanned ?? 0}</div></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{DASHBOARD_METRICS_LABELS.done}</CardTitle>
            <Truck className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent><div className="text-3xl font-black">{metrics?.handedOver ?? 0}</div></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{DASHBOARD_METRICS_LABELS.void}</CardTitle>
            <Box className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent><div className="text-3xl font-black">{metrics?.cancelled ?? 0}</div></CardContent>
        </Card>
        <Card className="border-border bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-bold uppercase tracking-wider opacity-80">Total Throughput</CardTitle>
            <BarChart3 className="h-4 w-4 opacity-80" />
          </CardHeader>
          <CardContent><div className="text-3xl font-black">{metrics?.totalProcessed ?? 0}</div></CardContent>
        </Card>
      </div>

      {/* Panel Data Grid Ganda (Manifes & Audit Log) */}
      <div className="grid grid-cols-12 gap-6">
        {/* Manifes Serah Terima Terbaru */}
        <Card className="col-span-7 border-border">
          <CardHeader className="flex flex-row items-center gap-2"><FileSpreadsheet className="h-5 w-5 text-muted-foreground" /><CardTitle className="text-lg font-bold">{DASHBOARD_TITLES.manifestSection}</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Courier</TableHead>
                  <TableHead className="text-center">Items</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-8">No transfer batches recorded today.</TableCell></TableRow>
                ) : (
                  batches.map((b) => (
                    <TableRow key={b.id} className="text-sm">
                      <TableCell className="font-mono font-bold text-primary">{b.code}</TableCell>
                      <TableCell>{b.vendor}</TableCell>
                      <TableCell className="text-muted-foreground">{b.courier} ({b.plate})</TableCell>
                      <TableCell className="text-center font-bold">{b.itemCount} AWB</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Live Audit Pemindaian */}
        <Card className="col-span-5 border-border">
          <CardHeader className="flex flex-row items-center gap-2"><Activity className="h-5 w-5 text-muted-foreground" /><CardTitle className="text-lg font-bold">{DASHBOARD_TITLES.logSection}</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {logs.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-8">No recent scan activity detected.</p>
              ) : (
                logs.map((l) => (
                  <div key={l.id} className="flex items-start justify-between p-3 rounded-lg border border-border/60 bg-muted/20 text-xs">
                    <div className="space-y-1">
                      <p className="font-mono font-bold text-foreground">{l.awbNumber}</p>
                      <p className="text-muted-foreground">Operator: {l.operator}</p>
                    </div>
                    <Badge variant={l.newStatus === "HANDED_OVER" ? "default" : "secondary"}>
                      {l.newStatus}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
