"use client";

import { useQuery } from "@tanstack/react-query";
import { PackageOpen, Truck, Building2, Users, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchDashboardMetrics, fetchDashboardActivities } from "./_services/dashboard-service";
import Header from "@/components/main/header";
import Stats, { StatItem } from "@/components/main/stats";
import { TrendChart } from "./_components/charts/trend-chart";
import { StatusDonut } from "./_components/charts/status-donut";
import { RecentActivities } from "./_components/recent-activities";

export default function DashboardPage() {
  const { data: metrics, isLoading: loadingMetrics, refetch: refetchMetrics, isRefetching: refetchingM } = useQuery({
    queryKey: ["dashboard-metrics"],
    queryFn: () => fetchDashboardMetrics(),
    refetchInterval: 30000,
  });

  const { data: activities, isLoading: loadingActivities, refetch: refetchActivities, isRefetching: refetchingA } = useQuery({
    queryKey: ["dashboard-activities"],
    queryFn: () => fetchDashboardActivities(),
    refetchInterval: 15000,
  });

  const handleRefresh = () => {
    refetchMetrics();
    refetchActivities();
  };

  const handleAdd = () => {
    // Dashboard might not have a direct 'add' action, but Header requires it.
  };

  const isRefreshing = refetchingM || refetchingA;

  const stats: StatItem[] = [
    { label: "Resi Inbound", value: metrics?.stats.totalInboundToday || 0, icon: PackageOpen, colorClass: "text-blue-500" },
    { label: "Resi Outbound", value: metrics?.stats.totalOutboundToday || 0, icon: Truck, colorClass: "text-emerald-500" },
    { label: "Gudang Aktif", value: metrics?.stats.activeWarehouses || 0, icon: Building2, colorClass: "text-purple-500" },
    { label: "Operator Aktif", value: metrics?.stats.activeOperators || 0, icon: Users, colorClass: "text-orange-500" },
  ];

  return (
    <div className="flex flex-col gap-6 h-full pb-6">
      <Header 
        title="Dashboard" 
        onRefresh={handleRefresh}
        onAdd={handleAdd}
      />

      {loadingMetrics ? (
        <Skeleton className="h-[120px] rounded-2xl bg-muted/60" />
      ) : (
        <Stats items={stats} />
      )}

      {/* SECTION CHARTS & ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 flex-1 min-h-[380px]">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Tren Pemrosesan (7 Hari)</h3>
            </div>
            {loadingMetrics ? <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" /> : <TrendChart data={metrics?.trend || []} />}
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Distribusi Status</h3>
            </div>
            {loadingMetrics ? <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" /> : <StatusDonut data={metrics?.statusDistribution || []} />}
          </div>

          <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 flex-1 min-h-[380px]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-foreground">Log Aktivitas</h3>
            </div>
            {loadingActivities ? <Skeleton className="h-[300px] w-full rounded-xl bg-muted/40" /> : <RecentActivities activities={activities || []} />}
          </div>
        </div>
      </div>
    </div>
  );
}
