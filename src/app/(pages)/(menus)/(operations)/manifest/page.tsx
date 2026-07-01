"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Header from "@/components/main/header";
import Stats from "@/components/main/stats";
import { FileText, Package, Truck } from "lucide-react";
import { useManifests, useManifestDetail, useVendorOptions } from "./_hooks/use-manifests";
import { ManifestFilterBar } from "./_components/manifest-filter";
import { ManifestTable } from "./_components/manifest-table";
import { ManifestDetailModal } from "./_modals/manifest-detail-modal";
import { ManifestBatch } from "./_types";
import { useDebounce } from "@/hooks/use-debounce";

export default function ManifestPage() {
  const router = useRouter();

  // Filter state
  const [search, setSearch] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal state
  const [selectedManifestId, setSelectedManifestId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Data fetching
  const manifestsQuery = useManifests({
    page,
    limit: pageSize,
    search: debouncedSearch,
    vendorId,
    dateFrom,
    dateTo,
  });

  const detailQuery = useManifestDetail(selectedManifestId);
  const vendorsQuery = useVendorOptions();

  const batches = manifestsQuery.data?.data?.map((d) => ({ ...d.attributes, id: d.id })) ?? [];
  const pagination = manifestsQuery.data?.meta.pagination;
  const totalCount = pagination?.totalCount ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  const handleDetail = (manifest: ManifestBatch) => {
    setSelectedManifestId(manifest.id);
    setIsDetailOpen(true);
  };

  const handlePrint = (handoverCode: string) => {
    router.push(`/print/manifest/${handoverCode}`);
  };

  const handleAdd = () => {
    toast.info("Fitur buat manifest akan segera hadir");
  };

  const handleReset = () => {
    setSearch("");
    setVendorId("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const statsItems = [
    {
      label: "Total Manifest",
      value: totalCount,
      icon: FileText,
      colorClass: "text-primary",
    },
    {
      label: "Total Resi",
      value: batches.reduce((sum, b) => sum + (b.itemCount ?? 0), 0),
      icon: Package,
      colorClass: "text-emerald-500",
    },
    {
      label: "Ekspedisi Aktif",
      value: vendorsQuery.data?.length ?? 0,
      icon: Truck,
      colorClass: "text-blue-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Header
        title="Manifest Serah Terima"
        onRefresh={() => manifestsQuery.refetch()}
        onAdd={handleAdd}
      />

      <Stats items={statsItems} className="grid-cols-2 md:grid-cols-3" />
  // ...

      <ManifestFilterBar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        vendorId={vendorId}
        onVendorChange={(v) => { setVendorId(v); setPage(1); }}
        dateFrom={dateFrom}
        onDateFromChange={(v) => { setDateFrom(v); setPage(1); }}
        dateTo={dateTo}
        onDateToChange={(v) => { setDateTo(v); setPage(1); }}
        vendors={vendorsQuery.data ?? []}
        onReset={handleReset}
      />

      <ManifestTable
        data={batches}
        isLoading={manifestsQuery.isLoading}
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        onDetail={handleDetail}
        onPrint={handlePrint}
      />

      <ManifestDetailModal
        isOpen={isDetailOpen}
        onClose={() => { setIsDetailOpen(false); setSelectedManifestId(null); }}
        manifest={
          detailQuery.data
            ? { ...detailQuery.data.data.attributes, id: detailQuery.data.data.id }
            : null
        }
        onPrint={handlePrint}
      />
    </div>
  );
}
