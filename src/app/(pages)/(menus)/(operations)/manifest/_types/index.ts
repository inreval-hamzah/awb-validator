export interface ManifestVendor {
  id: string;
  name: string;
}

export interface ManifestWarehouse {
  id: string;
  name: string;
  code: string;
  address?: string | null;
}

export interface ManifestDispatcher {
  id: string;
  name: string;
}

export interface ManifestItem {
  id: string;
  awb: {
    id: string;
    awbNumber: string;
    status: string;
  };
}

export interface ManifestBatch {
  id: string;
  handoverCode: string;
  courierName: string;
  vehiclePlate: string;
  notes?: string | null;
  handedOverAt: string;
  createdAt: string;
  itemCount?: number;
  vendor: ManifestVendor;
  dispatcher: ManifestDispatcher;
  warehouse: ManifestWarehouse;
  items?: ManifestItem[];
}

export interface ManifestListResponse {
  data: {
    type: string;
    id: string;
    attributes: ManifestBatch;
  }[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      totalCount: number;
      totalPages: number;
    };
  };
}

export interface ManifestDetailResponse {
  data: {
    type: string;
    id: string;
    attributes: ManifestBatch;
  };
}

export interface ManifestFilter {
  search: string;
  vendorId: string;
  dateFrom: string;
  dateTo: string;
}
