"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEffect } from "react";
import { warehouseSchema, WarehouseFlat, WarehouseFormValues } from "../_types";
import {
  createWarehouse, updateWarehouse, toggleWarehouseStatus,
} from "../_services/warehouses-service";
import { WAREHOUSES_QUERY_KEY } from "./use-warehouses";

export function useWarehouseMutation(onSuccess: () => void) {
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: WAREHOUSES_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: createWarehouse,
    onSuccess: () => {
      toast.success("Berhasil", { description: "Gudang baru berhasil ditambahkan." });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => toast.error("Gagal", { description: err.message }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<WarehouseFormValues> }) =>
      updateWarehouse(id, payload),
    onSuccess: () => {
      toast.success("Berhasil", { description: "Data gudang berhasil diperbarui." });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => toast.error("Gagal", { description: err.message }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      toggleWarehouseStatus(id, isActive),
    onSuccess: (_, variables) => {
      toast.success("Berhasil", {
        description: `Gudang berhasil ${variables.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
      });
      invalidate();
      onSuccess();
    },
    onError: (err: Error) => toast.error("Gagal", { description: err.message }),
  });

  return { createMutation, updateMutation, toggleStatusMutation };
}

const emptyDefaults: WarehouseFormValues = {
  code: "",
  name: "",
  address: "",
  timezone: "",
  isActive: true,
};

export function useWarehouseForm(warehouse?: WarehouseFlat | null) {
  const isEdit = !!warehouse;

  const form = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseSchema) as any,
    defaultValues: warehouse
      ? {
          code: warehouse.code,
          name: warehouse.name,
          address: warehouse.address ?? "",
          timezone: warehouse.timezone ?? "",
          isActive: warehouse.isActive,
        }
      : emptyDefaults,
  });

  useEffect(() => {
    if (warehouse) {
      form.reset({
        code: warehouse.code,
        name: warehouse.name,
        address: warehouse.address ?? "",
        timezone: warehouse.timezone ?? "",
        isActive: warehouse.isActive,
      });
    } else {
      form.reset(emptyDefaults);
    }
  }, [warehouse?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { form, isEdit };
}
