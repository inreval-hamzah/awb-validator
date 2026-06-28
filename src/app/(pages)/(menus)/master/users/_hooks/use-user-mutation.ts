"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEffect } from "react";
import { userSchema, UserFlat, UserFormValues } from "../_types";
import { createUser, updateUser, toggleUserStatus, fetchWarehouseOptions } from "../_services/users-service";
import { USERS_QUERY_KEY } from "./use-users";

export function useWarehouseOptions() {
  return useQuery({
    queryKey: ["warehouse-options"],
    queryFn: fetchWarehouseOptions,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUserMutation(onSuccess: () => void) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
  };

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      toast.success("Berhasil", { description: "Pengguna baru berhasil didaftarkan." });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => {
      toast.error("Gagal Mendaftarkan", { description: err.message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<UserFormValues> }) =>
      updateUser(id, payload),
    onSuccess: () => {
      toast.success("Berhasil", { description: "Data pengguna berhasil diperbarui." });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => {
      toast.error("Gagal Memperbarui", { description: err.message });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      toggleUserStatus(id, isActive),
    onSuccess: (_, variables) => {
      toast.success("Berhasil", {
        description: `Pengguna berhasil ${variables.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
      });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => {
      toast.error("Gagal", { description: err.message });
    },
  });

  return { createMutation, updateMutation, toggleStatusMutation };
}

const emptyDefaults: UserFormValues = {
  name: "",
  email: "",
  password: "",
  role: undefined as any,
  warehouseId: "",
  isActive: true,
};

export function useUserForm(user?: UserFlat | null) {
  const isEdit = !!user;

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema) as any,
    defaultValues: user
      ? {
          name: user.name,
          email: user.email,
          password: "",
          role: user.role,
          warehouseId: user.warehouseId ?? "",
          isActive: user.isActive,
        }
      : emptyDefaults,
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
        warehouseId: user.warehouseId ?? "",
        isActive: user.isActive,
      });
    } else {
      form.reset(emptyDefaults);
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { form, isEdit };
}
