import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorService } from "../_services/vendor-service";
import { VendorFormData } from "../_types";
import { toast } from "sonner";

export function useVendors(params: { page: number; limit: number; search: string; isActive: string }) {
  const queryClient = useQueryClient();
  const queryKey = ["vendors", params];

  const query = useQuery({
    queryKey,
    queryFn: () => vendorService.getVendors(params),
  });

  const createMutation = useMutation({
    mutationFn: (data: VendorFormData) => vendorService.createVendor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error("Gagal menambahkan vendor", { description: error.message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: VendorFormData }) => vendorService.updateVendor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error("Gagal memperbarui vendor", { description: error.message });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vendorService.deleteVendor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error("Gagal menghapus vendor", { description: error.message });
    },
  });

  return {
    query,
    createMutation,
    updateMutation,
    deleteMutation,
  };
}
