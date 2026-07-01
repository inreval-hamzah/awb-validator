"use client";

import * as React from "react";
import { Users, UserCheck, UserX } from "lucide-react";

// Components
import Header from "@/components/main/header";
import Stats from "@/components/main/stats";
import Filter from "@/components/main/filter";
import { UserTable } from "./_components/desktop";
import { UserFormModal } from "./_modals/user-form-modal";

// Hooks & Constants
import { useUsers } from "./_hooks/use-users";
import { USER_ROLE_FILTERS, USER_STATUS_FILTERS } from "./_constants/users.constants";
import { User } from "./_types/users.types";

export default function UsersPage() {
  const { 
    data, 
    meta, 
    isLoading, 
    filters, 
    updateFilters, 
    setPage, 
    setLimit, 
    refetch 
  } = useUsers();

  const [showFilter, setShowFilter] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);

  // Handlers
  const handleOpenAdd = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleModalSuccess = () => {
    refetch();
    setIsModalOpen(false);
  };

  // Derive Data
  const activeCount = data.filter((u) => u.isActive).length;
  const inactiveCount = data.filter((u) => !u.isActive).length;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Sticky Header */}
      <Header
        title="Manajemen Pengguna"
        onRefresh={refetch}
        onAdd={handleOpenAdd}
        isFilterOpen={showFilter}
        onToggleFilter={() => setShowFilter(!showFilter)}
        onSearch={(value) => updateFilters({ search: value })}
      />

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats Section */}
        <Stats
          items={[
            { label: "Total Pengguna", value: meta.totalCount, icon: Users, colorClass: "text-blue-500" },
            { label: "Aktif", value: activeCount, icon: UserCheck, colorClass: "text-emerald-500" },
            { label: "Nonaktif", value: inactiveCount, icon: UserX, colorClass: "text-rose-500" },
          ]}
        />

        {/* Filter Section */}
        {showFilter && (
          <Filter
            statusOptions={USER_ROLE_FILTERS}
            vendorOptions={USER_STATUS_FILTERS}
            selectedStatus={filters.role}
            selectedVendor={filters.isActive !== undefined ? filters.isActive.toString() : "ALL"}
            onStatusChange={(val) => updateFilters({ role: val })}
            onVendorChange={(val) => 
              updateFilters({ isActive: val === "ALL" ? undefined : val === "true" })
            }
            onReset={() => updateFilters({ role: "ALL", isActive: undefined })}
          />
        )}

        {/* Data Grid */}
        <UserTable
          data={data}
          isLoading={isLoading}
          pageCount={meta.totalPages}
          currentPage={meta.page}
          pageSize={meta.limit}
          onPageChange={setPage}
          onPageSizeChange={setLimit}
          onRefresh={refetch}
          onEdit={handleOpenEdit}
        />
      </div>

      {/* Persistence Layer (Modals) */}
      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        user={selectedUser}
      />
    </div>
  );
}