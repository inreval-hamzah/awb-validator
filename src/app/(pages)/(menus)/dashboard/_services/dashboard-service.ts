import { DashboardDataResponse } from "../_types";

export async function fetchDashboardData(): Promise<DashboardDataResponse> {
  const response = await fetch("/api/v1/dashboard", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to sync node analytics state.");
  }
  return data as DashboardDataResponse;
}
