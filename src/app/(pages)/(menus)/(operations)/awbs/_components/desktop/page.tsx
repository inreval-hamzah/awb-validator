"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { Datatable } from "@/components/main/datatable";
import Header from "@/components/main/header";
import Stats, { StatItem } from "@/components/main/stats";
import Filter from "@/components/main/filter";
import { ColumnDef } from "@tanstack/react-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Awb } from "../../_types";
import { fetchAwbs, registerAwbs } from "../../_services/awb-service";
import { useAwbFilters } from "../../_hooks/use-awb-filters";
import { AWB_STATUS_OPTIONS, VENDOR_OPTIONS } from "../../_constants";

const columns: ColumnDef<Awb>[] = [
  { accessorKey: "awbNumber", header: "Nomor AWB" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "vendorName", header: "Vendor" },
  { accessorKey: "createdAt", header: "Dibuat Pada", cell: ({ row }) => new Date(row.original.createdAt).toLocaleString("id-ID") },
];

export default function DesktopView() {
  const { 
    statusFilter, setStatusFilter, 
    vendorFilter, setVendorFilter, 
    search, setSearch, 
    currentPage, setCurrentPage, 
    pageSize, setPageSize,
    resetFilters
  } = useAwbFilters();

  // --- Logic Scanner (Cache via localStorage) ---
  const [scannedList, setScannedList] = useState<{ awbNumber: string; scannedAt: string }[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("awb_inbound_cache");
    if (saved) try { setScannedList(JSON.parse(saved)); } catch (e) {}
  }, []);

  useEffect(() => {
    localStorage.setItem("awb_inbound_cache", JSON.stringify(scannedList));
  }, [scannedList]);

  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ["awbs", statusFilter, vendorFilter, search, currentPage, pageSize],
    queryFn: async () => {
      const params = new URLSearchParams({
        status: statusFilter,
        vendor: vendorFilter,
        search,
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
      });
      return fetchAwbs(params);
    },
  });

  const data = response?.data || [];
  const meta = response?.meta;

  const stats: StatItem[] = [
    { label: "Total AWB", value: meta?.total || 0, icon: Package, colorClass: "text-blue-500" },
    { label: "Ready", value: meta?.ready || 0, icon: CheckCircle2, colorClass: "text-green-500" },
    { label: "Cancelled", value: meta?.cancelled || 0, icon: XCircle, colorClass: "text-red-500" },
  ];

  const handleSubmit = async () => {
    if (scannedList.length === 0) return;
    setIsSubmitting(true);
    try {
      const resUser = await fetch("/api/v1/me");
      const jsonUser = await resUser.json();
      await registerAwbs({
        awbNumbers: scannedList.map(s => s.awbNumber),
        userId: jsonUser.data.id,
        warehouseId: jsonUser.data.relationships?.warehouse?.data?.id
      });
      toast.success("Registrasi Berhasil");
      setScannedList([]);
      localStorage.removeItem("awb_inbound_cache");
      refetch();
    } catch (e: any) { toast.error("Gagal", { description: e.message }); }
    finally { setIsSubmitting(false); }
  };

  const handleAdd = () => {
    toast.info("Fitur tambah AWB akan segera hadir");
  };

  return (
    <div className="flex flex-col h-full gap-4 p-6">
      <Header title="Daftar AWB" onRefresh={refetch} onAdd={handleAdd} />
      
      <Tabs defaultValue="list" className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="list">Daftar Resi</TabsTrigger>
          <TabsTrigger value="scan">Scanner Resi</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="flex-1 flex flex-col gap-4">
          <Stats items={stats} />
          <Filter 
            statusOptions={AWB_STATUS_OPTIONS}
            vendorOptions={VENDOR_OPTIONS}
            selectedStatus={statusFilter}
            selectedVendor={vendorFilter}
            onStatusChange={setStatusFilter}
            onVendorChange={setVendorFilter}
            onReset={resetFilters}
          />
          <div className="flex-1 bg-card border border-border rounded-2xl shadow-sm p-4 overflow-hidden">
            <Datatable 
              columns={columns} data={data} isLoading={isLoading}
              pageCount={Math.ceil((meta?.total || 0) / pageSize)}
              currentPage={currentPage} onPageChange={setCurrentPage}
              pageSize={pageSize} onPageSizeChange={setPageSize}
            />
          </div>
        </TabsContent>

        <TabsContent value="scan" className="flex-1 bg-card border border-border rounded-2xl p-4">
          <div className="max-w-md mx-auto space-y-4">
            <Input
              ref={inputRef}
              placeholder="Scan Barcode..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setScannedList(prev => [{ awbNumber: inputValue.trim().toUpperCase(), scannedAt: new Date().toISOString() }, ...prev]);
                  setInputValue("");
                }
              }}
              className="h-14"
              autoFocus
            />
            <div className="h-64 overflow-y-auto border rounded-xl p-2 space-y-2">
              {scannedList.map(s => (
                <div key={s.awbNumber} className="flex justify-between p-2 bg-muted rounded-lg text-xs">
                  {s.awbNumber}
                  <Trash2 className="h-4 w-4 cursor-pointer" onClick={() => setScannedList(prev => prev.filter(i => i.awbNumber !== s.awbNumber))} />
                </div>
              ))}
            </div>
            <Button onClick={handleSubmit} disabled={isSubmitting || scannedList.length === 0} className="w-full">
              {isSubmitting ? "Menyimpan..." : `Simpan ${scannedList.length} Resi`}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
