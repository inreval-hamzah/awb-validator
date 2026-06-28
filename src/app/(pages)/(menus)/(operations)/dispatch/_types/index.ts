import { z } from "zod";

export interface DispatchedAwb {
  id: string;
  awbNumber: string;
  scannedAt: string;
}

export const dispatchFormSchema = z.object({
  vendorId: z.string().min(1, "Silakan pilih vendor logistik"),
  courierName: z.string().min(2, "Nama kurir wajib diisi"),
  vehiclePlate: z.string().min(2, "Plat nomor kendaraan wajib diisi"),
  notes: z.string().optional(),
});

export type DispatchFormValues = z.infer<typeof dispatchFormSchema>;

export interface DispatchSubmitPayload {
  awbIds: string[];
  vendorId: string;
  courierName: string;
  vehiclePlate: string;
  notes?: string;
  warehouseId: string;
  dispatcherId: string;
}

export interface DispatchSubmitResponse {
  message: string;
  handoverCode: string;
}
