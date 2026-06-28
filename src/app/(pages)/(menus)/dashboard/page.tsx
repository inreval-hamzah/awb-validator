"use client";

import { useQuery } from "@tanstack/react-query";
import { PackageOpen, Truck, Building2, Users, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchDashboardMetrics, fetchDashboardActivities } from "./_services/dashboard-service";
import { StatCard } from "./_components/stat-card";
import { TrendChart } from "./_components/charts/trend-chart";
import { StatusDonut } from "./_components/charts/status-donut";
import { RecentActivities } from "./_components/recent-activities";
import { useViewport } from "@/providers/app-provider";

export default function DashboardPage() {
  const { isMobile } = useViewport();

  const { data: metrics, isLoading: loadingMetrics, refetch: refetchMetrics, isRefetching: refetchingM } = useQuery({
    queryKey: ["dashboard-metrics"],
    queryFn: () => fetchDashboardMetrics(),
    refetchInterval: 30000, // Auto refresh setiap 30 detik
  });

  const { data: activities, isLoading: loadingActivities, refetch: refetchActivities, isRefetching: refetchingA } = useQuery({
    queryKey: ["dashboard-activities"],
    queryFn: () => fetchDashboardActivities(),
    refetchInterval: 15000, // Log lebih cepat di-refresh (15 detik)
  });

  const handleRefresh = () => {
    refetchMetrics();
    refetchActivities();
  };

  const isRefreshing = refetchingM || refetchingA;

  return (
    <div className="flex flex-col gap-6 h-full pb-6">
      {/* HEADER UTAMA */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Ikhtisar operasional logistik secara realtime.</p>
        </div>
        <Button 
          variant="outline" 
          size={isMobile ? "icon" : "default"} 
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="rounded-full bg-background hover:bg-muted"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-primary" : ""} ${!isMobile ? "mr-2" : ""}`} />
          {!isMobile && <span>Segarkan Data</span>}
        </Button>
      </div>

      {/* SECTION 1: STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {loadingMetrics ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-[120px] rounded-2xl bg-muted/60" />)
        ) : (
          <>
            <StatCard 
              title="Resi Inbound (Hari Ini)" 
              value={metrics?.stats.totalInboundToday || 0} 
              icon={PackageOpen} 
              colorClass="text-blue-500"
              delay={0.1}
            />
            <StatCard 
              title="Resi Outbound (Hari Ini)" 
              value={metrics?.stats.totalOutboundToday || 0} 
              icon={Truck} 
              colorClass="text-emerald-500"
              delay={0.2}
            />
            <StatCard 
              title="Gudang Aktif" 
              value={metrics?.stats.activeWarehouses || 0} 
              icon={Building2} 
              colorClass="text-purple-500"
              delay={0.3}
            />
            <StatCard 
              title="Operator Aktif" 
              value={metrics?.stats.activeOperators || 0} 
              icon={Users} 
              colorClass="text-orange-500"
              delay={0.4}
            />
          </>
        )}
      </div>

      {/* SECTION 2: CHARTS & ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
        
        {/* KOLOM KIRI (Tren & Distribusi) - Memakan 2 kolom di layar besar */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          {/* Trend Chart */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 flex-1 min-h-[380px]">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Tren Pemrosesan (7 Hari)</h3>
              <p className="text-xs text-muted-foreground">Perbandingan volume resi masuk dan diserahterimakan.</p>
            </div>
            {loadingMetrics ? (
              <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" />
            ) : (
              <TrendChart data={metrics?.trend || []} />
            )}
          </div>
          
          {/* Status Donut (Tampil di grid di mobile, menyatu di kiri di desktop) */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 lg:hidden">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Distribusi Status AWB</h3>
              <p className="text-xs text-muted-foreground">Persentase resi berdasarkan status operasional terakhir.</p>
            </div>
            {loadingMetrics ? (
              <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" />
            ) : (
              <StatusDonut data={metrics?.statusDistribution || []} />
            )}
          </div>
        </div>

        {/* KOLOM KANAN (Status Donut Desktop & Recent Activities) */}
        <div className="space-y-6 flex flex-col">
          {/* Status Donut khusus Desktop */}
          <div className="hidden lg:block rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Distribusi Status</h3>
              <p className="text-xs text-muted-foreground">Posisi resi secara keseluruhan.</p>
            </div>
            {loadingMetrics ? (
              <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" />
            ) : (
              <StatusDonut data={metrics?.statusDistribution || []} />
            )}
          </div>

          {/* Recent Activities */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 flex-1 min-h-[380px]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-foreground">Log Aktivitas</h3>
                <p className="text-xs text-muted-foreground">10 riwayat pemindaian terakhir.</p>
              </div>
              <div className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Live Update Aktif" />
            </div>
            {loadingActivities ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-9 w-9 rounded-full bg-muted/60 shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4 bg-muted/60" />
                      <Skeleton className="h-3 w-1/2 bg-muted/40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <RecentActivities activities={activities || []} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
