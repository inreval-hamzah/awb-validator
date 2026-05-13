// src/app/(pages)/(menus)/profile/_types/index.ts
import { z } from "zod";

// Schema validasi untuk update profil
export const profileSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email format" }),
});

// Schema validasi untuk ganti password
export const securitySchema = z.object({
  currentPassword: z.string().min(1, { message: "Current password is required" }),
  newPassword: z.string().min(6, { message: "New password must be at least 6 characters long" }),
  confirmPassword: z.string().min(1, { message: "Please confirm your new password" }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

// Type inference untuk form values
export type ProfileFormValues = z.infer<typeof profileSchema>;
export type SecurityFormValues = z.infer<typeof securitySchema>;

// Response payload untuk GET profile (sesuai dengan data dari database)
// Berdasarkan schema.prisma:
// - User: id, name, email, role, isActive, createdAt, warehouseId (optional)
// - Warehouse: id, code, name, timezone (optional)
export interface ProfileNodePayload {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "DISPATCHER";
  isActive: boolean;
  createdAt: string; // ISO 8601 string
  warehouse: {
    id: string;
    code: string;
    name: string;
    timezone: string | null;
  } | null;
}

// Untuk response update (backward compatibility, tidak wajib digunakan karena sudah pakai JsonApiResponse)
export interface ProfileUpdateResponse {
  success: boolean;
  message?: string;
  error?: string;
}