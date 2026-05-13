"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { DashboardMetrics, RecentBatchPayload, RecentLogPayload } from "../_types";
import { fetchDashboardData } from "../_services/dashboard-service";

export function useDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [batches, setBatches] = useState<RecentBatchPayload[]>([]);
  const [logs, setLogs] = useState<RecentLogPayload[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(true);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetchDashboardData();
      if (response.success) {
        setMetrics(response.metrics);
        setBatches(response.recentBatches);
        setLogs(response.recentLogs);
      }
    } catch (error: any) {
      toast.error("Telemetry Synchronization Failed", {
        description: error.message,
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Jalankan auto-refresh setiap 30 detik untuk kebutuhan live monitoring gudang
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  return { metrics, batches, logs, isRefreshing, handleManualRefresh: loadData };
}
