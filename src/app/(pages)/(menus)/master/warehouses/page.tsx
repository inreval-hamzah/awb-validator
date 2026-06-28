"use client";

import { useState } from "react";
import { Warehouse, CheckCircle, XCircle, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import Header from "@/components/main/header";
import Stats, { StatItem } from "@/components/main/stats";
import Filter from "@/components/main/filter";
import { Datatable } from "@/components/main/datatable";
import { useWarehouses, WAREHOUSES_QUERY_KEY } from "./_hooks/use-warehouses";
import { getWarehouseColumns } from "./_components/columns";
import { WarehouseFlat } from "./_types";
import { WarehouseFormModal } from "./_modals/warehouse-form-modal";
import { WarehouseStatusModal } from "./_modals/warehouse-status-modal";
import { WAREHOUSE_STATUS_FILTER_OPTIONS } from "./_constants";
import { FilterOption } from "@/components/main/filter";

// Filter "vendorOptions" di-repurpose sebagai placeholder kosong (hanya 1 filter relevan)
const EMPTY_FILTER_OPTIONS: FilterOption[] = [];

export default function WarehousesPage() {
  const queryClient = useQueryClient();

  const {
    warehouses,
    meta,
    isLoading,
    page,
    pageSize,
    setPage,
    setPageSize,
    onSearchChange,
    statusFilter,
    onStatusFilterChange,
    onReset,
  } = useWarehouses();

  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseFlat | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const handleAdd = () => { setSelectedWarehouse(null); setIsFormOpen(true); };
  const handleEdit = (w: WarehouseFlat) => { setSelectedWarehouse(w); setIsFormOpen(true); };
  const handleToggleStatus = (w: WarehouseFlat) => { setSelectedWarehouse(w); setIsStatusOpen(true); };
  const handleRefresh = () => queryClient.invalidateQueries({ queryKey: WAREHOUSES_QUERY_KEY });

  const columns = getWarehouseColumns({ onEdit: handleEdit, onToggleStatus: handleToggleStatus });

  // Stats dihitung dari halaman aktif — total dari meta
  const totalWarehouses = meta?.totalCount ?? 0;
  const activeCount = warehouses.filter((w) => w.isActive).length;
  const inactiveCount = warehouses.filter((w) => !w.isActive).length;
  const totalOperators = warehouses.reduce((sum, w) => sum + w.userCount, 0);

  const stats: StatItem[] = [
    { label: "Total Gudang", value: totalWarehouses, icon: Warehouse, colorClass: "text-primary" },
    { label: "Aktif", value: activeCount, icon: CheckCircle, colorClass: "text-emerald-500" },
    { label: "Nonaktif", value: inactiveCount, icon: XCircle, colorClass: "text-zinc-400" },
    { label: "Total Operator", value: totalOperators, icon: Users, colorClass: "text-blue-500" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Header */}
      <Header
        title="Master Gudang"
        onSearchChange={onSearchChange}
        onRefresh={handleRefresh}
        onAdd={handleAdd}
      />

      {/* 2. Stats */}
      <Stats items={stats} className="grid-cols-2 sm:grid-cols-4" />

      {/* 3. Filter */}
      <Filter
        statusOptions={WAREHOUSE_STATUS_FILTER_OPTIONS}
        vendorOptions={EMPTY_FILTER_OPTIONS}
        selectedStatus={statusFilter}
        selectedVendor="ALL"
        onStatusChange={onStatusFilterChange}
        onVendorChange={() => {}}
        onReset={onReset}
      />

      {/* 4. Datatable */}
      <Datatable
        columns={columns}
        data={warehouses}
        isLoading={isLoading}
        pageCount={meta?.totalPages ?? 0}
        currentPage={page}
        onPageChange={setPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        emptyMessage="Tidak ada gudang ditemukan. Tambahkan gudang pertama Anda."
        enableColumnVisibility
      />

      {/* Modals */}
      <WarehouseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        warehouse={selectedWarehouse}
      />
      <WarehouseStatusModal
        warehouse={selectedWarehouse}
        isOpen={isStatusOpen}
        onClose={() => setIsStatusOpen(false)}
      />
    </div>
  );
}
