// Perbarui file src/app/(pages)/(menus)/profile/_services/profile-service.ts Anda menjadi seperti ini:

import { ProfileFormValues, SecurityFormValues, ProfileUpdateResponse } from "../_types";

export async function updateProfileIdentity(values: ProfileFormValues): Promise<ProfileUpdateResponse> {
  const response = await fetch("/api/v1/profile", { // Diarahkan ke file route tunggal terpadu di atas
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Failed to update node identity.");
  return data;
}

export async function updateProfileSecurity(values: SecurityFormValues): Promise<ProfileUpdateResponse> {
  const response = await fetch("/api/v1/profile", { // Diarahkan ke file route tunggal terpadu di atas
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Failed to update gateway passphrase.");
  return data;
}
