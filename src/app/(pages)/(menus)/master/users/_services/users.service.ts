import { User, CreateUserPayload, UpdateUserPayload, UserPaginationMeta } from "../_types/users.types";

const BASE_URL = "/api/v1/master/users";

// Helper untuk unwrap struktur JSON:API menjadi format yang ramah Frontend
const unwrapUser = (userRes: any, included: any[] = []): User => {
  const warehouseId = userRes.relationships?.warehouse?.data?.id;
  const warehouse = included.find((inc: any) => inc.id === warehouseId)?.attributes;

  return {
    id: userRes.id,
    ...userRes.attributes,
    warehouse: warehouse ? { id: warehouseId, ...warehouse } : null,
  };
};

export const UserService = {
  /**
   * GET List Users
   */
  async fetchUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }): Promise<{ data: User[]; meta: UserPaginationMeta }> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.role && params.role !== "ALL") query.append("role", params.role);
    if (params.isActive !== undefined) query.append("isActive", params.isActive.toString());

    const res = await fetch(`${BASE_URL}?${query.toString()}`);
    if (!res.ok) throw new Error("Gagal mengambil daftar pengguna");

    const json = await res.json();
    const data = (json.data as any[]).map((u) => unwrapUser(u, json.included || []));

    return { data, meta: json.meta.pagination };
  },

  /**
   * GET User Detail
   */
  async fetchUserById(id: string): Promise<User> {
    const res = await fetch(`${BASE_URL}/${id}`);
    if (!res.ok) throw new Error("Gagal mengambil detail pengguna");

    const json = await res.json();
    return unwrapUser(json.data, json.included || []);
  },

  /**
   * POST Create User
   */
  async createUser(payload: CreateUserPayload) {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.errors?.[0]?.detail || "Gagal membuat pengguna");
    }
    return res.json();
  },

  /**
   * PATCH Update User
   */
  async updateUser(id: string, payload: UpdateUserPayload) {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.errors?.[0]?.detail || "Gagal memperbarui pengguna");
    }
    return res.json();
  },

  /**
   * DELETE (Soft Delete / Deactivate) User
   */
  async deleteUser(id: string) {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.errors?.[0]?.detail || "Gagal menghapus/menonaktifkan pengguna");
    }
    return res.json();
  },
};