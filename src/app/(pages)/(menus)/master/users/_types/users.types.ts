import { UserRole } from "@/generated/prisma";

// ============================================================================
// 1. DOMAIN MODELS (Digunakan di Frontend / State)
// ============================================================================

export interface WarehouseRef {
  id: string;
  name: string;
  code: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  warehouse?: WarehouseRef | null;
}

// ============================================================================
// 2. JSON:API STRUCTURES (Untuk parsing API Response)
// ============================================================================

export interface UserAttributes {
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface UserRelationships {
  warehouse: {
    data: {
      type: "warehouses";
      id: string;
    } | null;
  };
}

export interface UserResource {
  type: "users";
  id: string;
  attributes: UserAttributes;
  relationships?: UserRelationships;
}

// ============================================================================
// 3. API METADATA
// ============================================================================

export interface UserPaginationMeta {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

// ============================================================================
// 4. REQUEST PAYLOADS (Untuk form submission/update)
// ============================================================================

export interface CreateUserPayload {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  warehouseId?: string | null;
  isActive?: boolean;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  warehouseId?: string | null;
  isActive?: boolean;
}