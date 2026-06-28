export interface ScannedAwb {
  awbNumber: string;
  scannedAt: string;
  status: "pending" | "success" | "duplicate" | "error";
  errorMessage?: string;
}

export interface RegisterAwbsPayload {
  awbNumbers: string[];
  userId: string;
  warehouseId: string;
}

export interface RegisterAwbsResponse {
  message: string;
  meta: {
    registeredCount: number;
    duplicateCount: number;
  };
}
