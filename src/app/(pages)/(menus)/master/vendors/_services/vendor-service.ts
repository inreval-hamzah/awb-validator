import { VendorFormData, VendorsResponse, VendorDetailResponse } from "../_types";

export const vendorService = {
  async getVendors(params: { page: number; limit: number; search: string; isActive: string }): Promise<VendorsResponse> {
    const query = new URLSearchParams();
    query.append("page", params.page.toString());
    query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.isActive) query.append("isActive", params.isActive);

    const res = await fetch(`/api/v1/master/vendors?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.errors?.[0]?.detail || "Gagal mengambil data vendor");
    return json;
  },

  async createVendor(data: VendorFormData): Promise<VendorDetailResponse> {
    const res = await fetch("/api/v1/master/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.errors?.[0]?.detail || "Gagal membuat vendor");
    return json;
  },

  async updateVendor(id: string, data: VendorFormData): Promise<VendorDetailResponse> {
    const res = await fetch(`/api/v1/master/vendors/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.errors?.[0]?.detail || "Gagal mengubah vendor");
    return json;
  },

  async deleteVendor(id: string): Promise<void> {
    const res = await fetch(`/api/v1/master/vendors/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.errors?.[0]?.detail || "Gagal menghapus vendor");
    }
  },
};
