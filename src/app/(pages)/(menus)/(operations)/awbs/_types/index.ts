export interface Awb {
  id: string;
  awbNumber: string;
  status: string;
  vendorName: string;
  createdAt: string;
}

export interface AwbsResponse {
  data: Awb[];
  meta: {
    total: number;
    ready: number;
    cancelled: number;
  };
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
