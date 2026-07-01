// src\app\(pages)\(menus)\master\users\_constants\users.constants.ts
import { UserRole } from "@/generated/prisma";
import { FilterOption } from "@/components/main/filter";

/**
 * Filter untuk Role Pengguna
 * Digunakan pada prop 'statusOptions' di komponen Filter
 */
export const USER_ROLE_FILTERS: FilterOption[] = [
  { value: UserRole.SUPER_ADMIN, label: "Super Admin" },
  { value: UserRole.ADMIN, label: "Admin" },
  { value: UserRole.DISPATCHER, label: "Dispatcher" },
];

/**
 * Filter untuk Status Aktivasi
 * Digunakan pada prop 'vendorOptions' di komponen Filter (repurposing slot)
 */
export const USER_STATUS_FILTERS: FilterOption[] = [
  { value: "true", label: "Aktif" },
  { value: "false", label: "Nonaktif" },
];

/**
 * Konfigurasi Pagination Default
 */
export const USER_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Pesan-pesan standar aplikasi
 */
export const USER_MESSAGES = {
  CREATE_SUCCESS: "Pengguna baru berhasil ditambahkan.",
  UPDATE_SUCCESS: "Data pengguna berhasil diperbarui.",
  DELETE_SUCCESS: "Pengguna berhasil dinonaktifkan.",
  DELETE_CONFIRM: "Apakah Anda yakin ingin menonaktifkan pengguna ini?",
  ERROR_GENERIC: "Terjadi kesalahan pada sistem.",
  ERROR_EMAIL_EXISTS: "Email sudah terdaftar di sistem.",
};