import { JsonApiErrorObject } from "@/lib/api-response";
import { DashboardMetricsResponse, ActivityLog } from "../_types";

function extractError(data: any, fallback = "Terjadi kesalahan sistem."): never {
  const errDoc = data as { errors?: JsonApiErrorObject[] };
  if (errDoc.errors && errDoc.errors.length > 0) {
    const e = errDoc.errors[0];
    throw new Error(e.detail || e.title || fallback);
  }
  throw new Error(data?.message || fallback);
}

export async function fetchDashboardMetrics(warehouseId?: string): Promise<DashboardMetricsResponse> {
  const params = new URLSearchParams();
  if (warehouseId) params.append("warehouseId", warehouseId);

  const res = await fetch(`/api/v1/dashboard/metrics?${params.toString()}`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) extractError(data);
  return data.data.attributes as DashboardMetricsResponse;
}

export async function fetchDashboardActivities(warehouseId?: string): Promise<ActivityLog[]> {
  const params = new URLSearchParams();
  if (warehouseId) params.append("warehouseId", warehouseId);

  const res = await fetch(`/api/v1/dashboard/activities?${params.toString()}`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) extractError(data);
  
  return data.data.map((item: any) => ({
    id: item.id,
    ...item.attributes,
  })) as ActivityLog[];
}
