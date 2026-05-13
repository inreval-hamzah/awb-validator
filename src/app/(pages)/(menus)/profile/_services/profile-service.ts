// src/app/(pages)/(menus)/profile/_services/profile-service.ts
import { ProfileFormValues, SecurityFormValues, ProfileNodePayload } from "../_types";

// ----------------------------------------------------------------------
// Tipe untuk response JSON:API dari helper kita
// ----------------------------------------------------------------------
interface JsonApiSuccessResponse<T = any> {
  jsonapi: { version: string };
  data?: T;
  meta: {
    code: number;
    success: boolean;
    message: string;
    timestamp: string;
    application: string;
    [key: string]: unknown;
  };
  links?: Record<string, string>;
}

interface JsonApiErrorResponse {
  jsonapi: { version: string };
  errors: Array<{
    status: string;
    title: string;
    detail: string;
    code?: string;
    source?: { pointer?: string; parameter?: string };
  }>;
  meta: {
    code: number;
    success: boolean;
    message: string;
    timestamp: string;
    application: string;
  };
}

// ----------------------------------------------------------------------
// 1. GET PROFILE - mengambil data profil pengguna yang sedang login
// ----------------------------------------------------------------------
export async function getProfile(): Promise<ProfileNodePayload> {
  const response = await fetch("/api/v1/profile", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const data = (await response.json()) as JsonApiSuccessResponse<{
    type: string;
    id: string;
    attributes: ProfileNodePayload;
    relationships?: any;
    links?: any;
    meta?: any;
  }>;

  if (!response.ok) {
    const errorData = data as JsonApiErrorResponse;
    throw new Error(
      errorData.errors?.[0]?.detail ||
        errorData.meta?.message ||
        "Failed to fetch profile"
    );
  }

  if (data.data?.attributes) {
    return data.data.attributes;
  }

  throw new Error("Invalid response structure from server");
}

// ----------------------------------------------------------------------
// 2. UPDATE PROFILE IDENTITY (name & email)
// ----------------------------------------------------------------------
export async function updateProfileIdentity(
  values: ProfileFormValues
): Promise<ProfileNodePayload> {
  const response = await fetch("/api/v1/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  const data = (await response.json()) as JsonApiSuccessResponse<{
    type: string;
    id: string;
    attributes: ProfileNodePayload;
  }>;

  if (!response.ok) {
    const errorData = data as JsonApiErrorResponse;
    throw new Error(
      errorData.errors?.[0]?.detail ||
        errorData.meta?.message ||
        "Failed to update profile identity"
    );
  }

  if (data.data?.attributes) {
    return data.data.attributes;
  }

  // Fallback: jika response tidak mengembalikan data (meskipun seharusnya iya), kita bisa re-fetch
  // Tapi lebih baik throw error agar konsisten
  throw new Error("No updated data returned from server");
}

// ----------------------------------------------------------------------
// 3. UPDATE PROFILE SECURITY (change password)
// ----------------------------------------------------------------------
export async function updateProfileSecurity(
  values: SecurityFormValues
): Promise<{ message: string }> {
  const response = await fetch("/api/v1/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  const data = (await response.json()) as JsonApiSuccessResponse;

  if (!response.ok) {
    const errorData = data as JsonApiErrorResponse;
    throw new Error(
      errorData.errors?.[0]?.detail ||
        errorData.meta?.message ||
        "Failed to update password"
    );
  }

  const message = (data.meta?.message as string) || "Password updated successfully";
  return { message };
}