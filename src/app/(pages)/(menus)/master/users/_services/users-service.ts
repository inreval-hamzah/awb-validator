import { JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";
import { UserFlat, UserFormValues } from "../_types";

const API_BASE = "/api/v1";

function extractError(data: any, fallback = "Terjadi kesalahan."): never {
  const errDoc = data as { errors?: JsonApiErrorObject[] };
  if (errDoc.errors && errDoc.errors.length > 0) {
    const e = errDoc.errors[0];
    throw new Error(e.detail || e.title || fallback);
  }
  throw new Error(fallback);
}

function flattenUsers(dataArr: JsonApiResource[], included: JsonApiResource[] = []): UserFlat[] {
  return dataArr.map((item) => {
    const warehouseRel = item.relationships?.warehouse?.data as { type: string; id: string } | null;
    const warehouseIncluded = warehouseRel
      ? included.find((inc) => inc.type === "warehouses" && inc.id === warehouseRel.id)
      : undefined;

    return {
      id: item.id,
      name: String(item.attributes?.name ?? ""),
      email: String(item.attributes?.email ?? ""),
      role: item.attributes?.role as any,
      isActive: Boolean(item.attributes?.isActive ?? true),
      createdAt: String(item.attributes?.createdAt ?? ""),
      warehouseId: warehouseRel?.id,
      warehouseName: warehouseIncluded
        ? String(warehouseIncluded.attributes?.name ?? "")
        : undefined,
    };
  });
}

export interface FetchUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: string;
}

export interface FetchUsersResult {
  users: UserFlat[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

export async function fetchUsers(params: FetchUsersParams = {}): Promise<FetchUsersResult> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.role) query.set("role", params.role);
  if (params.isActive !== undefined && params.isActive !== "") query.set("isActive", params.isActive);

  const response = await fetch(`${API_BASE}/master/users?${query.toString()}`, {
    headers: { "Accept": "application/vnd.api+json" },
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) extractError(data);

  const users = flattenUsers(data.data ?? [], data.included ?? []);
  return {
    users,
    meta: data.meta?.pagination ?? { page: 1, limit: 10, totalCount: 0, totalPages: 0 },
  };
}

export async function createUser(payload: UserFormValues): Promise<void> {
  const response = await fetch(`${API_BASE}/master/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      warehouseId: payload.warehouseId || null,
      isActive: payload.isActive,
    }),
  });
  const data = await response.json();
  if (!response.ok) extractError(data);
}

export async function updateUser(id: string, payload: Partial<UserFormValues>): Promise<void> {
  const body: Record<string, unknown> = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.email !== undefined) body.email = payload.email;
  if (payload.password) body.password = payload.password;
  if (payload.role !== undefined) body.role = payload.role;
  if (payload.warehouseId !== undefined) body.warehouseId = payload.warehouseId || null;
  if (payload.isActive !== undefined) body.isActive = payload.isActive;

  const response = await fetch(`${API_BASE}/master/users/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) extractError(data);
}

export async function toggleUserStatus(id: string, isActive: boolean): Promise<void> {
  const response = await fetch(`${API_BASE}/master/users/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({ isActive }),
  });
  const data = await response.json();
  if (!response.ok) extractError(data);
}

export interface WarehouseOption {
  id: string;
  name: string;
  code: string;
}

export async function fetchWarehouseOptions(): Promise<WarehouseOption[]> {
  const response = await fetch(`${API_BASE}/master/warehouses/options`, {
    headers: { "Accept": "application/vnd.api+json" },
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) extractError(data);
  return (data.data ?? []).map((item: JsonApiResource) => ({
    id: item.id,
    name: String(item.attributes?.name ?? ""),
    code: String(item.attributes?.code ?? ""),
  }));
}
