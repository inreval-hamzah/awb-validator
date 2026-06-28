"use client";

import { Datatable } from "@/components/main/datatable";
import { Vendor } from "../_types";
import { getVendorColumns } from "../_constants";

interface VendorTableProps {
  data: Vendor[];
  isLoading: boolean;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function VendorTable({
  data,
  isLoading,
  onEdit,
  onDelete,
  page,
  pageSize,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: VendorTableProps) {
  const columns = getVendorColumns(onEdit, onDelete);

  return (
    <Datatable
      columns={columns}
      data={data}
      isLoading={isLoading}
      currentPage={page}
      pageCount={totalPages}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      emptyMessage="Tidak ada data vendor yang ditemukan."
    />
  );
}
