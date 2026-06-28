import { z } from "zod";

export interface Vendor {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  handoverBatchCount?: number;
}

export const vendorSchema = z.object({
  name: z.string().min(2, "Nama vendor minimal 2 karakter").max(100, "Nama maksimal 100 karakter"),
  isActive: z.boolean(),
});

export type VendorFormData = z.infer<typeof vendorSchema>;

export interface VendorsResponse {
  data: {
    type: string;
    id: string;
    attributes: Vendor;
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

export interface VendorDetailResponse {
  data: {
    type: string;
    id: string;
    attributes: Vendor;
  };
}
