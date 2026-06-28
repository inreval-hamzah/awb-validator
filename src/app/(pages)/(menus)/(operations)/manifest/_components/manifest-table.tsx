"use client";

import { Datatable } from "@/components/main/datatable";
import { ManifestBatch } from "../_types";
import { getManifestColumns } from "../_constants";

interface ManifestTableProps {
  data: ManifestBatch[];
  isLoading: boolean;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onDetail: (manifest: ManifestBatch) => void;
  onPrint: (handoverCode: string) => void;
}

export function ManifestTable({
  data, isLoading, page, pageSize, totalPages,
  onPageChange, onPageSizeChange, onDetail, onPrint,
}: ManifestTableProps) {
  const columns = getManifestColumns(onDetail, onPrint);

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
      emptyMessage="Tidak ada data manifest yang ditemukan."
    />
  );
}
