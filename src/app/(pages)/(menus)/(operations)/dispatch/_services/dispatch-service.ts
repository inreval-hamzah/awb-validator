import { JsonApiErrorObject } from "@/lib/api-response";
import { DispatchSubmitPayload, DispatchSubmitResponse } from "../_types";

function extractError(data: any, fallback = "Terjadi kesalahan sistem."): never {
  const errDoc = data as { errors?: JsonApiErrorObject[] };
  if (errDoc.errors && errDoc.errors.length > 0) {
    const e = errDoc.errors[0];
    throw new Error(e.detail || e.title || fallback);
  }
  throw new Error(data?.message || fallback);
}

export async function validateAwb(awbNumber: string, warehouseId: string): Promise<{ id: string; awbNumber: string }> {
  const res = await fetch("/api/v1/dispatch/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ awbNumber, warehouseId }),
  });
  const data = await res.json();
  if (!res.ok) extractError(data);
  return {
    id: data.data.id,
    awbNumber: data.data.attributes.awbNumber,
  };
}

export async function submitDispatch(payload: DispatchSubmitPayload): Promise<DispatchSubmitResponse> {
  const res = await fetch("/api/v1/dispatch", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) extractError(data);
  return {
    message: data.message,
    handoverCode: data.data.attributes.handoverCode,
  };
}

export async function fetchVendorOptions(): Promise<{ id: string; name: string }[]> {
  const res = await fetch("/api/v1/master/vendors/options", { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) extractError(data);
  return (data.data || []).map((v: any) => ({
    id: v.id,
    name: v.attributes.name,
  }));
}
