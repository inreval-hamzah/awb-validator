import { useQuery } from "@tanstack/react-query";
import { manifestService } from "../_services/manifest-service";
import { ManifestFilter } from "../_types";

export function useManifests(params: ManifestFilter & { page: number; limit: number }) {
  return useQuery({
    queryKey: ["manifests", params],
    queryFn: () => manifestService.getManifests(params),
  });
}

export function useManifestDetail(id: string | null) {
  return useQuery({
    queryKey: ["manifest", id],
    queryFn: () => manifestService.getManifestDetail(id!),
    enabled: !!id,
  });
}

export function useVendorOptions() {
  return useQuery({
    queryKey: ["vendor-options"],
    queryFn: () => manifestService.getVendors(),
    staleTime: 1000 * 60 * 10,
  });
}
