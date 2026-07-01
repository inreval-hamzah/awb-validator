"use client";

import { useState, useCallback, useEffect } from "react";
import { UserService } from "../_services/users.service";
import { User, UserPaginationMeta } from "../_types/users.types";
import { toast } from "sonner"; // Opsional: pastikan Anda memiliki sonner/toasting library

export const useUsers = () => {
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState<UserPaginationMeta>({
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 1,
  });

  // State untuk filter
  const [filters, setFilters] = useState({
    search: "",
    role: "ALL",
    isActive: undefined as boolean | undefined,
  });

  // Fungsi Fetching Data
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await UserService.fetchUsers({
        page: meta.page,
        limit: meta.limit,
        search: filters.search,
        role: filters.role,
        isActive: filters.isActive,
      });
      
      setData(response.data);
      setMeta(response.meta);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Gagal memuat data pengguna");
    } finally {
      setIsLoading(false);
    }
  }, [meta.page, meta.limit, filters]);

  // Efek untuk memicu fetch saat parameter berubah
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Handler untuk mengubah filter/pagination
  const setPage = (page: number) => setMeta((prev) => ({ ...prev, page }));
  const setLimit = (limit: number) => setMeta((prev) => ({ ...prev, limit, page: 1 }));
  
  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setMeta((prev) => ({ ...prev, page: 1 })); // Reset ke halaman 1 jika filter berubah
  };

  return {
    data,
    meta,
    isLoading,
    filters,
    updateFilters,
    setPage,
    setLimit,
    refetch: fetchUsers,
  };
};