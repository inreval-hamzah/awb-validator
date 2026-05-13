"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { loginSchema, LoginCredentials } from "../_types";
import { AUTH_KEYS } from "../_constants";
import { loginUser } from "../_services/auth-service";

/**
 * Custom hook untuk mengelola alur logika otentikasi pada halaman masuk.
 * Menggunakan React Hook Form, Zod, dan TanStack Query Mutation v5.
 */
export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = React.useState(false);

  // 1. Deteksi pengalihan akibat sesi kedaluwarsa dari middleware
  React.useEffect(() => {
    if (searchParams.get("reason") === "session_expired") {
      toast.error("Sesi Telah Berakhir", {
        description: "Masa aktif token Anda habis. Silakan login kembali untuk melanjutkan operasional.",
      });
    }
  }, [searchParams]);

  // 2. Inisialisasi konfigurasi React Hook Form & Resolver Zod
  const form = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // 3. Ambil data email tersimpan jika fitur "Remember Me" aktif sebelumnya
  React.useEffect(() => {
    const savedEmail = localStorage.getItem(AUTH_KEYS.REMEMBER_ME_EMAIL);
    if (savedEmail) {
      form.setValue("email", savedEmail);
      form.setValue("rememberMe", true);
    }
  }, [form]);

  // 4. Manajemen State Mutasi Pengiriman Form Menggunakan TanStack Query
  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (response, variables) => {
      // Fitur Remember Me: Sinkronisasi email ke penyimpanan lokal browser
      if (variables.rememberMe) {
        localStorage.setItem(AUTH_KEYS.REMEMBER_ME_EMAIL, variables.email);
      } else {
        localStorage.removeItem(AUTH_KEYS.REMEMBER_ME_EMAIL);
      }

      // Membongkar data nama pengguna dari struktur data atribut standar JSON:API
      const userName = (response.data.attributes as any)?.name || "Operator";

      toast.success("Otentikasi Berhasil", {
        description: `Selamat datang kembali, ${userName}. Membuka control center logistik...`,
      });

      // Alihkan rute secara aman dan bersihkan cache komponen lawas
      router.push("/dashboard");
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error("Otentikasi Gagal", {
        description: error.message || "Email atau sandi salah, silakan periksa kembali.",
      });
    }
  });

  // 5. Pembungkus fungsi kirim untuk dikonsumsi elemen JSX Form
  const onSubmit = (data: LoginCredentials) => {
    loginMutation.mutate(data);
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isLoading: loginMutation.isPending, // Mengambil status loading langsung dari TanStack Query
    isForgotPasswordOpen,
    setIsForgotPasswordOpen,
  };
}
