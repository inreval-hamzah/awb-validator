"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, LoginCredentials } from "../_types";
import { AUTH_KEYS } from "../_constants";
import { loginUser } from "../_services/auth-service";

export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

  // Deteksi jika dialihkan oleh middleware karena sesi habis
  useEffect(() => {
    if (searchParams.get("reason") === "session_expired") {
      toast.error("Session Expired", {
        description: "Your session has ended. Please log in again to resume tracking.",
      });
    }
  }, [searchParams]);

  // Inisialisasi React Hook Form dengan Zod Resolver
  const form = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Muat email tersimpan jika fitur "Remember Me" sebelumnya aktif
  useEffect(() => {
    const savedEmail = localStorage.getItem(AUTH_KEYS.REMEMBER_ME_EMAIL);
    if (savedEmail) {
      form.setValue("email", savedEmail);
      form.setValue("rememberMe", true);
    }
  }, [form]);

  const onSubmit = async (data: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await loginUser({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe
      });

      if (response.success) {
        // Kelola memori penyimpanan email
        if (data.rememberMe) {
          localStorage.setItem(AUTH_KEYS.REMEMBER_ME_EMAIL, data.email);
        } else {
          localStorage.removeItem(AUTH_KEYS.REMEMBER_ME_EMAIL);
        }

        toast.success("Authentication Successful", {
          description: `Welcome back, ${response.user.name}. Opening logistics hub...`,
        });

        router.push("/dashboard");
        router.refresh();
      }
    } catch (error: any) {
      toast.error("Authentication Failed", {
        description: error.message || "Invalid database connection or credentials.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isLoading,
    isForgotPasswordOpen,
    setIsForgotPasswordOpen,
  };
}
