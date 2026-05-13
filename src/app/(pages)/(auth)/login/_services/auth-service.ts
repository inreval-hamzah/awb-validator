import { LoginCredentials, LoginResponse } from "../_types";

/**
 * Melakukan proses login data kredensial pengguna ke Server API
 */
export async function loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await fetch("/api/v1/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Authentication failed. Please check your inputs.");
  }

  return data as LoginResponse;
}
