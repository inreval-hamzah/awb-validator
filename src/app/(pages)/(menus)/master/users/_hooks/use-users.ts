"use client";

import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchUsers, FetchUsersParams } from "../_services/users-service";

export const USERS_QUERY_KEY = ["master", "users"];
export const DEFAULT_PAGE_SIZE = 10;

export function useUsers() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const params: FetchUsersParams = {
    page,
    limit: pageSize,
    search: search || undefined,
    role: roleFilter !== "ALL" ? roleFilter : undefined,
    isActive: statusFilter !== "ALL" ? statusFilter : undefined,
  };

  const queryKey = [...USERS_QUERY_KEY, params];

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey,
    queryFn: () => fetchUsers(params),
    placeholderData: (prev) => prev,
  });

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleRoleFilterChange = useCallback((value: string) => {
    setRoleFilter(value);
    setPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value: string) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const handleReset = useCallback(() => {
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setSearch("");
    setPage(1);
  }, []);

  return {
    users: data?.users ?? [],
    meta: data?.meta,
    isLoading,
    isFetching,
    error,
    page,
    pageSize,
    setPage,
    setPageSize: handlePageSizeChange,
    search,
    onSearchChange: handleSearchChange,
    roleFilter,
    onRoleFilterChange: handleRoleFilterChange,
    statusFilter,
    onStatusFilterChange: handleStatusFilterChange,
    onReset: handleReset,
  };
}
