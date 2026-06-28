import { LoginCredentials, LoginResponse } from "../_types";
import { JsonApiErrorObject } from "@/lib/api-response";
type JsonApiErrorDocument = { errors?: JsonApiErrorObject[] };

/**
 * Melakukan pengiriman data kredensial login pengguna ke Server API.
 * Mendukung pembongkaran error berbasis spesifikasi dokumen kesalahan JSON:API.
 * 
 * @throws {Error} Mengembalikan pesan deskripsi kesalahan spesifik dari database.
 * @returns {Promise<LoginResponse>} Objek data user hasil otentikasi sukses.
 */
export async function loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await fetch("/api/v1/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  // 1. Tangani Error Berbasis Kerangka Dokumen Kesalahan JSON:API
  if (!response.ok) {
    const errorDocument = data as JsonApiErrorDocument;
    if (errorDocument.errors && errorDocument.errors.length > 0) {
      const firstError = errorDocument.errors[0];
      const errorMessage = firstError.detail || firstError.title || "Authentication failed.";
      throw new Error(errorMessage);
    }
    throw new Error(data.message || "Authentication failed. Please check your inputs.");
  }

  // 2. Kembalikan data sukses (Jika tipe LoginResponse Anda ingin disesuaikan dengan skema JSON:API)
  return data as LoginResponse;
}

/**
 * Mengirimkan permintaan reset password ke Server API.
 */
export async function forgotPassword(email: string): Promise<{ message: string }> {
  const response = await fetch("/api/v1/forgot-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/vnd.api+json",
      "Accept": "application/vnd.api+json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorDocument = data as JsonApiErrorDocument;
    if (errorDocument.errors && errorDocument.errors.length > 0) {
      const firstError = errorDocument.errors[0];
      throw new Error(firstError.detail || firstError.title || "Failed to send reset link.");
    }
    throw new Error(data.message || "Failed to send reset link.");
  }

  return { message: data.message };
}
