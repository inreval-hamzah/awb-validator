import { AwbsResponse, RegisterAwbsPayload, RegisterAwbsResponse } from "../_types";
import { JsonApiErrorObject } from "@/lib/api-response";

export async function fetchAwbs(params: URLSearchParams): Promise<AwbsResponse> {
  const res = await fetch(`/api/v1/awbs?${params}`);
  if (!res.ok) throw new Error("Gagal mengambil data AWB");
  return res.json();
}

function extractError(data: any, fallback = "Terjadi kesalahan sistem."): never {
  const errDoc = data as { errors?: JsonApiErrorObject[] };
  if (errDoc.errors && errDoc.errors.length > 0) {
    const e = errDoc.errors[0];
    throw new Error(e.detail || e.title || fallback);
  }
  throw new Error(data?.message || fallback);
}

export async function registerAwbs(payload: RegisterAwbsPayload): Promise<RegisterAwbsResponse> {
  const res = await fetch("/api/v1/awbs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
  });
  
  const data = await res.json();
  if (!res.ok) extractError(data);

  return {
    message: data.message,
    meta: data.meta || { registeredCount: 0, duplicateCount: 0 },
  };
}
