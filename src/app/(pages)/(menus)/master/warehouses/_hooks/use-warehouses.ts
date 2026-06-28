"use client";

import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWarehouses, FetchWarehousesParams } from "../_services/warehouses-service";

export const WAREHOUSES_QUERY_KEY = ["master", "warehouses"];
export const DEFAULT_PAGE_SIZE = 10;

export function useWarehouses() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const params: FetchWarehousesParams = {
    page,
    limit: pageSize,
    search: search || undefined,
    isActive: statusFilter !== "ALL" ? statusFilter : undefined,
  };

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: [...WAREHOUSES_QUERY_KEY, params],
    queryFn: () => fetchWarehouses(params),
    placeholderData: (prev) => prev,
  });

  const onSearchChange = useCallback((val: string) => { setSearch(val); setPage(1); }, []);
  const onStatusFilterChange = useCallback((val: string) => { setStatusFilter(val); setPage(1); }, []);
  const onPageSizeChange = useCallback((size: number) => { setPageSize(size); setPage(1); }, []);
  const onReset = useCallback(() => { setStatusFilter("ALL"); setSearch(""); setPage(1); }, []);

  return {
    warehouses: data?.warehouses ?? [],
    meta: data?.meta,
    isLoading,
    isFetching,
    error,
    page,
    pageSize,
    setPage,
    setPageSize: onPageSizeChange,
    search,
    onSearchChange,
    statusFilter,
    onStatusFilterChange,
    onReset,
  };
}
