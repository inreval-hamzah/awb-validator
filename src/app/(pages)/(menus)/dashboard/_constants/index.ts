export const DASHBOARD_METRICS_LABELS = {
  ready: "Ready To Ship",
  scanned: "Dispatch Scanned",
  done: "Handed Over to Courier",
  void: "Cancelled Items",
} as const;

export const DASHBOARD_TITLES = {
  header: "Operations Control Center",
  manifestSection: "Recent Handover Manifests",
  logSection: "Live Scan Audit Feed",
} as const;
