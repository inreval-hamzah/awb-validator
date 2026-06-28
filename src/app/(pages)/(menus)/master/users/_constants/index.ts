import { UserRole } from "@/generated/prisma";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.SUPER_ADMIN]: "Super Admin",
  [UserRole.ADMIN]: "Admin",
  [UserRole.DISPATCHER]: "Dispatcher",
};

export const USER_ROLE_COLORS: Record<UserRole, string> = {
  [UserRole.SUPER_ADMIN]: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400",
  [UserRole.ADMIN]: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400",
  [UserRole.DISPATCHER]: "bg-violet-500/10 text-violet-600 border-violet-500/20 dark:text-violet-400",
};

export const USER_ROLE_OPTIONS = Object.values(UserRole).map((role) => ({
  value: role,
  label: USER_ROLE_LABELS[role],
}));

export const USER_STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "true", label: "Aktif" },
  { value: "false", label: "Nonaktif" },
];

export const USERS_PAGE_SIZE = 10;
