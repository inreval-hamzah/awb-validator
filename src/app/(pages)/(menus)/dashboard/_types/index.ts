export interface DashboardStats {
  totalInboundToday: number;
  totalOutboundToday: number;
  activeWarehouses: number;
  activeOperators: number;
}

export interface StatusDistribution {
  status: string;
  count: number;
}

export interface TrendData {
  date: string;
  inbound: number;
  outbound: number;
}

export interface DashboardMetricsResponse {
  stats: DashboardStats;
  statusDistribution: StatusDistribution[];
  trend: TrendData[];
}

export interface ActivityLog {
  id: string;
  awbNumber: string;
  userName: string;
  userEmail?: string;
  actor: string;
  previousStatus?: string;
  newStatus: string;
  notes?: string;
  createdAt: string;
}