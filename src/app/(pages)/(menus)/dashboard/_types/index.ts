// src/app/(pages)/(menus)/dashboard/_types/index.ts
import { AwbStatus, ScanActor } from "@/generated/prisma";

// ============================================================
// Metric & Data Payloads
// ============================================================
export interface DashboardMetrics {
  readyToShip: number;
  dispatchScanned: number;
  handedOver: number;
  cancelled: number;
  totalProcessed: number;
}

export interface RecentBatch {
  id: string;
  handoverCode: string;
  courierName: string;
  vehiclePlate: string;
  handedOverAt: string; // ISO timestamp
  notes: string | null;
  vendor: {
    id: string;
    name: string;
  };
  dispatcher: {
    id: string;
    name: string;
  };
  itemCount: number;
  links: {
    self: string;
  };
}

export interface RecentLog {
  id: string;
  awbNumber: string;
  awbId: string;
  operator: string;
  operatorId: string | null;
  actor: ScanActor;
  previousStatus: AwbStatus | null;
  newStatus: AwbStatus;
  notes: string | null;
  createdAt: string; // ISO timestamp
  links: {
    self: string;
    related: string;
  };
}

// ============================================================
// JSON:API Standard Response Types
// ============================================================

// Error Object (sesuai spesifikasi JSON:API)
export interface JsonApiErrorObject {
  id?: string;
  status?: string;    // HTTP status code sebagai string (contoh "400")
  code?: string;      // Application-specific error code
  title?: string;     // Judul error yang human-readable
  detail?: string;    // Penjelasan detail error
  source?: {          // (opsional) Lokasi sumber error
    pointer?: string; // JSON Pointer ke lokasi di dokumen request (RFC 6901)
    parameter?: string; // Parameter query string yang bermasalah
  };
  meta?: Record<string, unknown>; // Metadata tambahan untuk error
}

// Base Document Structure untuk Error Response (JSON:API)
export interface JsonApiErrorDocument {
  jsonapi?: { version: string };  // Versi JSON:API (1.1)
  errors: JsonApiErrorObject[];   // Array error objects (wajib ada, minimal 1)
  meta?: Record<string, unknown>; // (opsional) Metadata tambahan untuk seluruh error document
}

// Standard Success Response untuk Dashboard
export interface DashboardApiSuccessResponse {
  code: number;
  success: true;
  message: string;
  timestamp: string;
  application: string;
  links: {
    self: string;
  };
  meta: {
    metrics: DashboardMetrics;
    recentBatches: RecentBatch[];
    recentLogs: RecentLog[];
  };
}

// Union Type untuk response (bisa sukses atau error)
export type DashboardApiResponse = DashboardApiSuccessResponse | JsonApiErrorDocument;

// Data yang sudah diekstrak (hanya yang diperlukan komponen)
export interface DashboardData {
  metrics: DashboardMetrics;
  recentBatches: RecentBatch[];
  recentLogs: RecentLog[];
}