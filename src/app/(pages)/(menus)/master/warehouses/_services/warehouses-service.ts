import { JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";
import { WarehouseFlat, WarehouseFormValues } from "../_types";

const API_BASE = "/api/v1/master/warehouses";

function extractError(data: any, fallback = "Terjadi kesalahan."): never {
  const errDoc = data as { errors?: JsonApiErrorObject[] };
  if (errDoc.errors && errDoc.errors.length > 0) {
    const e = errDoc.errors[0];
    throw new Error(e.detail || e.title || fallback);
  }
  throw new Error(data?.message || fallback);
}

function flattenWarehouse(item: JsonApiResource): WarehouseFlat {
  return {
    id: item.id,
    code: String(item.attributes?.code ?? ""),
    name: String(item.attributes?.name ?? ""),
    address: item.attributes?.address as string | null,
    timezone: item.attributes?.timezone as string | null,
    isActive: Boolean(item.attributes?.isActive ?? true),
    createdAt: String(item.attributes?.createdAt ?? ""),
    userCount: Number(item.attributes?.userCount ?? 0),
    awbCount: Number(item.attributes?.awbCount ?? 0),
  };
}

export interface FetchWarehousesParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: string;
}

export interface FetchWarehousesResult {
  warehouses: WarehouseFlat[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

export async function fetchWarehouses(params: FetchWarehousesParams = {}): Promise<FetchWarehousesResult> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.isActive !== undefined && params.isActive !== "" && params.isActive !== "ALL") {
    query.set("isActive", params.isActive);
  }

  const res = await fetch(`${API_BASE}?${query.toString()}`, {
    headers: { "Accept": "application/vnd.api+json" },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) extractError(data);

  return {
    warehouses: (data.data ?? []).map(flattenWarehouse),
    meta: data.meta?.pagination ?? { page: 1, limit: 10, totalCount: 0, totalPages: 0 },
  };
}

export async function createWarehouse(payload: WarehouseFormValues): Promise<void> {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({
      code: payload.code.toUpperCase(),
      name: payload.name,
      address: payload.address || null,
      timezone: payload.timezone || null,
      isActive: payload.isActive,
    }),
  });
  const data = await res.json();
  if (!res.ok) extractError(data);
}

export async function updateWarehouse(id: string, payload: Partial<WarehouseFormValues>): Promise<void> {
  const body: Record<string, unknown> = {};
  if (payload.code !== undefined) body.code = payload.code.toUpperCase();
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.address !== undefined) body.address = payload.address || null;
  if (payload.timezone !== undefined) body.timezone = payload.timezone || null;
  if (payload.isActive !== undefined) body.isActive = payload.isActive;

  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) extractError(data);
}

export async function toggleWarehouseStatus(id: string, isActive: boolean): Promise<void> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({ isActive }),
  });
  const data = await res.json();
  if (!res.ok) extractError(data);
}
