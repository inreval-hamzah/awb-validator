import { z } from "zod";

// ==========================================
// FORM SCHEMA
// ==========================================
export const warehouseSchema = z.object({
  code: z
    .string()
    .min(2, "Kode minimal 2 karakter")
    .max(10, "Kode maksimal 10 karakter")
    .regex(/^[A-Z0-9]+$/i, "Kode hanya boleh huruf dan angka"),
  name: z.string().min(2, "Nama gudang minimal 2 karakter"),
  address: z.string().optional().nullable(),
  timezone: z.string().optional().nullable(),
  isActive: z.boolean(),
});

export type WarehouseFormValues = z.infer<typeof warehouseSchema>;

// ==========================================
// FLAT TYPE (UI)
// ==========================================
export interface WarehouseFlat {
  id: string;
  code: string;
  name: string;
  address?: string | null;
  timezone?: string | null;
  isActive: boolean;
  createdAt: string;
  userCount: number;
  awbCount: number;
}
