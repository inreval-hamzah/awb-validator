import { useState } from "react";

export function useAwbFilters() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [vendorFilter, setVendorFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const resetFilters = () => {
    setStatusFilter("ALL");
    setVendorFilter("ALL");
    setSearch("");
    setCurrentPage(1);
  };

  return {
    statusFilter,
    setStatusFilter,
    vendorFilter,
    setVendorFilter,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    resetFilters
  };
}
