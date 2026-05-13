export interface DashboardMetrics {
  readyToShip: number;
  dispatchScanned: number;
  handedOver: number;
  cancelled: number;
  totalProcessed: number;
}

export interface RecentBatchPayload {
  id: string;
  code: string;
  courier: string;
  plate: string;
  vendor: string;
  dispatcher: string;
  itemCount: number;
  time: string;
}

export interface RecentLogPayload {
  id: string;
  awbNumber: string;
  operator: string;
  actor: "ADMIN" | "DISPATCHER" | "SYSTEM";
  previousStatus: string | null;
  newStatus: string;
  time: string;
}

export interface DashboardDataResponse {
  success: boolean;
  metrics: DashboardMetrics;
  recentBatches: RecentBatchPayload[];
  recentLogs: RecentLogPayload[];
  error?: string;
}
