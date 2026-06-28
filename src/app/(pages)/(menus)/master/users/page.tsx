"use client";

import { useState } from "react";
import { Users, UserCheck, UserX, Shield } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import Header from "@/components/main/header";
import Stats, { StatItem } from "@/components/main/stats";
import Filter, { FilterOption } from "@/components/main/filter";
import { Datatable } from "@/components/main/datatable";
import { useUsers, USERS_QUERY_KEY } from "./_hooks/use-users";
import { getUserColumns } from "./_components/columns";
import { UserFlat } from "./_types";
import { UserFormModal } from "./_modals/user-form-modal";
import { UserStatusModal } from "./_modals/user-status-modal";
import { USER_ROLE_OPTIONS } from "./_constants";
import { UserRole } from "@/generated/prisma";

// Filter options mengikuti kontrak Filter component (value "ALL" = semua)
const STATUS_FILTER_OPTIONS: FilterOption[] = [
  { value: "true", label: "Aktif" },
  { value: "false", label: "Nonaktif" },
];

const ROLE_FILTER_OPTIONS: FilterOption[] = USER_ROLE_OPTIONS.map((opt) => ({
  value: opt.value,
  label: opt.label,
}));

export default function UsersPage() {
  const queryClient = useQueryClient();

  const {
    users,
    meta,
    isLoading,
    page,
    pageSize,
    setPage,
    setPageSize,
    onSearchChange,
    roleFilter,
    onRoleFilterChange,
    statusFilter,
    onStatusFilterChange,
    onReset,
  } = useUsers();

  const [selectedUser, setSelectedUser] = useState<UserFlat | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const handleAdd = () => {
    setSelectedUser(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (user: UserFlat) => {
    setSelectedUser(user);
    setIsFormModalOpen(true);
  };

  const handleToggleStatus = (user: UserFlat) => {
    setSelectedUser(user);
    setIsStatusModalOpen(true);
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
  };

  const columns = getUserColumns({ onEdit: handleEdit, onToggleStatus: handleToggleStatus });

  // Stat cards dihitung dari data yang ada
  const totalUsers = meta?.totalCount ?? 0;
  const activeUsers = users.filter((u) => u.isActive).length;
  const inactiveUsers = users.filter((u) => !u.isActive).length;
  const adminCount = users.filter(
    (u) => u.role === UserRole.ADMIN || u.role === UserRole.SUPER_ADMIN
  ).length;

  const stats: StatItem[] = [
    {
      label: "Total Pengguna",
      value: totalUsers,
      icon: Users,
      colorClass: "text-primary",
    },
    {
      label: "Aktif",
      value: activeUsers,
      icon: UserCheck,
      colorClass: "text-emerald-500",
    },
    {
      label: "Nonaktif",
      value: inactiveUsers,
      icon: UserX,
      colorClass: "text-zinc-400",
    },
    {
      label: "Admin / S. Admin",
      value: adminCount,
      icon: Shield,
      colorClass: "text-blue-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Header */}
      <Header
        title="Master Pengguna"
        onSearchChange={onSearchChange}
        onRefresh={handleRefresh}
        onAdd={handleAdd}
      />

      {/* 2. Stats */}
      <Stats items={stats} className="grid-cols-2 sm:grid-cols-4" />

      {/* 3. Filter */}
      <Filter
        statusOptions={STATUS_FILTER_OPTIONS}
        vendorOptions={ROLE_FILTER_OPTIONS}
        selectedStatus={statusFilter}
        selectedVendor={roleFilter}
        onStatusChange={onStatusFilterChange}
        onVendorChange={onRoleFilterChange}
        onReset={onReset}
      />

      {/* 4. Datatable */}
      <Datatable
        columns={columns}
        data={users}
        isLoading={isLoading}
        pageCount={meta?.totalPages ?? 0}
        currentPage={page}
        onPageChange={setPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        emptyMessage="Tidak ada pengguna ditemukan. Coba ubah filter atau tambah pengguna baru."
        enableColumnVisibility
      />

      {/* Modals */}
      <UserFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        user={selectedUser}
      />
      <UserStatusModal
        user={selectedUser}
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
      />
    </div>
  );
}
