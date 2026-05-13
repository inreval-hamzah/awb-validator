import { 
  DashboardApiResponse, 
  DashboardData, 
  JsonApiErrorDocument, 
  DashboardApiSuccessResponse 
} from "../_types";

/**
 * Mengambil data metrik dan log aktivitas dari endpoint API Dashboard.
 * Berfungsi mengekstrak struktur format JSON:API hibrida menjadi objek bersih siap konsumsi UI.
 * 
 * @throws {Error} Jika respons server gagal (4xx/5xx) dengan mengekstrak detail dari objek error JSON:API.
 * @returns {Promise<DashboardData>} Objek metrik, list batch, dan log aktivitas operasional.
 */
export async function fetchDashboardData(): Promise<DashboardData> {
  const response = await fetch("/api/v1/dashboard", {
    method: "GET",
    headers: { 
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json"
    },
    cache: "no-store",
  });

  const data = await response.json() as DashboardApiResponse;

  // 1. Validasi Skenario Gagal (Status Code 4xx / 5xx)
  if (!response.ok) {
    const errorDocument = data as JsonApiErrorDocument;
    
    if (errorDocument.errors && errorDocument.errors.length > 0) {
      const firstError = errorDocument.errors[0];
      // Utamakan detail yang manusiawi, jika kosong gunakan title, jika kosong gunakan fallback
      const errorMessage = firstError.detail || firstError.title || "Failed to fetch dashboard data";
      throw new Error(errorMessage);
    } else {
      throw new Error("Failed to fetch dashboard data");
    }
  }

  // 2. Validasi Integritas Struktur Konten Sukses
  if (!("meta" in data) || !data.meta?.metrics) {
    throw new Error("Invalid response structure from dashboard API");
  }

  // 3. Type Assertion & Transformasi Data Bersih (Flattening Payload)
  const apiResponse = data as DashboardApiSuccessResponse;

  return {
    metrics: apiResponse.meta.metrics,
    recentBatches: apiResponse.meta.recentBatches,
    recentLogs: apiResponse.meta.recentLogs,
  };
}
