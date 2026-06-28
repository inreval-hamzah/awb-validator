import { ManifestListResponse, ManifestDetailResponse, ManifestFilter } from "../_types";

export const manifestService = {
  async getManifests(
    params: ManifestFilter & { page: number; limit: number }
  ): Promise<ManifestListResponse> {
    const query = new URLSearchParams();
    query.append("page", params.page.toString());
    query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.vendorId) query.append("vendorId", params.vendorId);
    if (params.dateFrom) query.append("dateFrom", params.dateFrom);
    if (params.dateTo) query.append("dateTo", params.dateTo);

    const res = await fetch(`/api/v1/manifest?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.errors?.[0]?.detail || "Gagal mengambil data manifest");
    return json;
  },

  async getManifestDetail(id: string): Promise<ManifestDetailResponse> {
    const res = await fetch(`/api/v1/manifest/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.errors?.[0]?.detail || "Gagal mengambil detail manifest");
    return json;
  },

  async getVendors(): Promise<{ id: string; name: string }[]> {
    const res = await fetch("/api/v1/master/vendors?limit=100&isActive=true");
    const json = await res.json();
    if (!res.ok) return [];
    return (json.data || []).map((d: any) => ({ id: d.id, name: d.attributes.name }));
  },
};
