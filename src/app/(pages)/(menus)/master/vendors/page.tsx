"use client";

import { useState } from "react";
import Header from "@/components/main/header";
import Stats from "@/components/main/stats";
import { Truck, CheckCircle } from "lucide-react";
import { VendorFilter } from "./_components/vendor-filter";
import { VendorTable } from "./_components/vendor-table";
import { VendorFormModal } from "./_modals/vendor-form-modal";
import { VendorDeleteModal } from "./_modals/vendor-delete-modal";
import { useVendors } from "./_hooks/use-vendors";
import { Vendor, VendorFormData } from "./_types";
import { useDebounce } from "@/hooks/use-debounce";

export default function MasterVendorsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [isActive, setIsActive] = useState("all");

  const { query, createMutation, updateMutation, deleteMutation } = useVendors({
    page,
    limit: pageSize,
    search: debouncedSearch,
    isActive: isActive === "all" ? "" : isActive,
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const handleCreate = () => {
    setSelectedVendor(null);
    setIsFormOpen(true);
  };

  const handleEdit = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setIsFormOpen(true);
  };

  const handleDelete = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setIsDeleteOpen(true);
  };

  const onFormSubmit = (data: VendorFormData) => {
    if (selectedVendor) {
      updateMutation.mutate(
        { id: selectedVendor.id, data },
        { onSuccess: () => setIsFormOpen(false) }
      );
    } else {
      createMutation.mutate(data, { onSuccess: () => setIsFormOpen(false) });
    }
  };

  const onDeleteConfirm = (id: string) => {
    deleteMutation.mutate(id, { onSuccess: () => setIsDeleteOpen(false) });
  };

  const vendors = query.data?.data?.map((d) => ({ ...d.attributes, id: d.id })) || [];
  const pagination = query.data?.meta.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const totalCount = pagination?.totalCount ?? 0;
  const activeCount = vendors.filter((v) => v.isActive).length;

  const isPending = createMutation.isPending || updateMutation.isPending;

  const statsItems = [
    {
      label: "Total Ekspedisi",
      value: totalCount,
      icon: Truck,
      colorClass: "text-primary",
    },
    {
      label: "Aktif",
      value: activeCount,
      icon: CheckCircle,
      colorClass: "text-emerald-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Header
        title="Master Ekspedisi"
        onAdd={handleCreate}
        onRefresh={() => query.refetch()}
      />

      <Stats items={statsItems} className="grid-cols-2 md:grid-cols-2" />

      <VendorFilter
        search={search}
        setSearch={(v) => { setSearch(v); setPage(1); }}
        isActive={isActive}
        setIsActive={(v) => { setIsActive(v); setPage(1); }}
      />

      <VendorTable
        data={vendors}
        isLoading={query.isLoading}
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <VendorFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={onFormSubmit}
        isLoading={isPending}
        initialData={selectedVendor}
      />

      <VendorDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={onDeleteConfirm}
        isLoading={deleteMutation.isPending}
        vendor={selectedVendor}
      />
    </div>
  );
}
