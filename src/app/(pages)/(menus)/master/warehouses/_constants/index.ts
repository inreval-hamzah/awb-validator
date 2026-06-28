import { FilterOption } from "@/components/main/filter";

export const WAREHOUSE_STATUS_FILTER_OPTIONS: FilterOption[] = [
  { value: "true", label: "Aktif" },
  { value: "false", label: "Nonaktif" },
];

// Timezone umum Indonesia + UTC
export const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB — Asia/Jakarta (UTC+7)" },
  { value: "Asia/Makassar", label: "WITA — Asia/Makassar (UTC+8)" },
  { value: "Asia/Jayapura", label: "WIT — Asia/Jayapura (UTC+9)" },
  { value: "UTC", label: "UTC" },
];
