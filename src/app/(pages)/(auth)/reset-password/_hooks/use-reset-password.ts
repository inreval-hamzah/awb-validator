"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { resetPasswordSchema, ResetPasswordCredentials } from "../_types";
import { resetPassword } from "../_services/auth-service";
import { RESET_PASSWORD_CONSTANTS } from "../_constants";

export function useResetPassword(token: string) {
  const router = useRouter();

  const form = useForm<ResetPasswordCredentials>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      toast.success("Success", {
        description: RESET_PASSWORD_CONSTANTS.SUCCESS_MESSAGE,
      });
      router.push("/login");
    },
    onError: (error: Error) => {
      toast.error("Error", {
        description: error.message || "Gagal mereset sandi.",
      });
    },
  });

  const onSubmit = (data: ResetPasswordCredentials) => {
    mutation.mutate(data);
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isLoading: mutation.isPending,
  };
}
