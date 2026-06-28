import { z } from "zod";

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is missing"),
  newPassword: z.string().min(8, "Sandi baru minimal 8 karakter"),
  confirmPassword: z.string().min(8, "Sandi konfirmasi minimal 8 karakter"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Kata sandi tidak cocok",
  path: ["confirmPassword"],
});

export type ResetPasswordCredentials = z.infer<typeof resetPasswordSchema>;
