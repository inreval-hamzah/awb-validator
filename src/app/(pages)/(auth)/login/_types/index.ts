import { z } from "zod";

// Skema Validasi Zod untuk Login Form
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

export interface LoginUserPayload {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "DISPATCHER";
  warehouse: {
    code: string;
    name: string;
  } | null;
}

export interface LoginResponse {
  success: boolean;
  user: LoginUserPayload;
  error?: string;
}
