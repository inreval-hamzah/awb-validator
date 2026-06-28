import { z } from "zod";
import { UserRole } from "@/generated/prisma";
import { JsonApiResource } from "@/lib/api-response";

// ==========================================
// FORM SCHEMAS
// ==========================================
export const userSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  // Zod v4: errorMap -> error (message shorthand)
  role: z.nativeEnum(UserRole, { error: "Pilih peran yang valid" }),
  // Password opsional saat edit — bisa kosong
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 8, {
      message: "Sandi minimal 8 karakter",
    }),
  warehouseId: z.string().optional().nullable(),
  isActive: z.boolean(),
}).superRefine((data, ctx) => {
  // Aturan bisnis: Dispatcher wajib punya gudang
  if (data.role === UserRole.DISPATCHER && !data.warehouseId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Gudang wajib dipilih untuk Dispatcher",
      path: ["warehouseId"],
    });
  }
});

export type UserFormValues = z.infer<typeof userSchema>;

// ==========================================
// API RESPONSE TYPES
// ==========================================
export interface UserFlat {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  warehouseId?: string;
  warehouseName?: string;
}

export interface UsersResponse {
  data: JsonApiResource[];
  included?: JsonApiResource[];
  meta?: {
    pagination: {
      page: number;
      limit: number;
      totalCount: number;
      totalPages: number;
    }
  }
}
