"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchDashboardData } from "../_services/dashboard-service";

/**
 * Custom Hook untuk mengelola data telemetri operasional Gudang (Dashboard).
 * Menggunakan TanStack Query v5 untuk otomatisasi sinkronisasi data real-time,
 * caching yang optimal, dan pencegahan duplikasi request jaringan.
 */
export function useDashboard() {
  // Integrasi query utama dari TanStack Query
  const {
    data,
    isLoading,
    isRefetching,
    error,
    refetch
  } = useQuery({
    queryKey: ["dashboard", "telemetry"],
    queryFn: fetchDashboardData,
    // Sinkronisasi otomatis (polling) setiap 30 detik untuk live monitoring
    refetchInterval: 30000,
    // Jaga agar data background refresh tidak mengacaukan layout UI yang sedang aktif
    refetchIntervalInBackground: false,
    // Mencegah request berulang secara agresif ketika window browser kehilangan fokus
    refetchOnWindowFocus: false,
    // Batas toleransi percobaan ulang request sebelum melempar error ke UI
    retry: 1,
  });

  // Efek samping untuk menampilkan notifikasi jika sinkronisasi background gagal
  React.useEffect(() => {
    if (error) {
      toast.error("Telemetry Synchronization Failed", {
        description: error instanceof Error ? error.message : "Failed to load dashboard data",
      });
    }
  }, [error]);

  // Fungsi penangan interaksi penyegaran data secara manual oleh operator
  const handleManualRefresh = React.useCallback(async () => {
    try {
      await refetch();
      toast.success("Dashboard data updated", {
        description: "Latest warehouse metrics successfully synchronized."
      });
    } catch (err) {
      // Error penanganan global sudah di-cover oleh useEffect di atas
    }
  }, [refetch]);

  return {
    // Ekstraksi data murni dengan fallback nilai default agar UI tidak pecah saat loading
    metrics: data?.metrics ?? null,
    batches: data?.recentBatches ?? [],
    logs: data?.recentLogs ?? [],
    
    // Status indikator untuk kebutuhan UI Skeleton Loader
    isLoading,
    // Status indikator khusus saat proses re-fetch background/manual berjalan
    isRefreshing: isRefetching,
    
    // Trigger aksi
    handleManualRefresh,
  };
}
