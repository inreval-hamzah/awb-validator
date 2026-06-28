import { JsonApiErrorObject } from "@/lib/api-response";
import { ResetPasswordCredentials } from "../_types";

/**
 * Mengirimkan permintaan untuk mereset kata sandi.
 */
export async function resetPassword(credentials: ResetPasswordCredentials): Promise<{ message: string }> {
  const response = await fetch("/api/v1/reset-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({
      token: credentials.token,
      newPassword: credentials.newPassword,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorDocument = data as { errors?: JsonApiErrorObject[] };
    if (errorDocument.errors && errorDocument.errors.length > 0) {
      const firstError = errorDocument.errors[0];
      throw new Error(firstError.detail || firstError.title || "Failed to reset password.");
    }
    throw new Error(data.message || "Failed to reset password.");
  }

  return { message: data.message };
}
