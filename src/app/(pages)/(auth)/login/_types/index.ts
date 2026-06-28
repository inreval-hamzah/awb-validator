import { z } from "zod";
import { JsonApiResource } from "@/lib/api-response";

/**
 * Skema Validasi Zod untuk Kebutuhan Kontrol Form Login Klien.
 * Membantu React Hook Form dalam melakukan interupsi instan sebelum data dikirim ke API.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address format" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long" }),
  rememberMe: z.boolean(),
});

export type LoginCredentials = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address format" }),
});

export type ForgotPasswordCredentials = z.infer<typeof forgotPasswordSchema>;
/**
 * Interface Kustom hasil ekstraksi (flattening) JSON:API 
 * yang siap dipakai secara bersih di dalam state management / UI komponen.
 */
export interface LoginUserCleanPayload {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "DISPATCHER";
  warehouse: {
    code: string;
    name: string;
  } | null;
}

/**
 * Struktur Dokumen Sukses Login yang Akurat Sesuai Kembalian JSON:API 
 * dari route handler v1 terbaru kita.
 */
export interface LoginResponse {
  code: number;
  success: true;
  message: string;
  timestamp: string;
  application: string;
  data: JsonApiResource;       // Mengandung type: "users", id, attributes: { name, email, role }
  included?: JsonApiResource[]; // Mengandung data detail "warehouses" jika ada
}
