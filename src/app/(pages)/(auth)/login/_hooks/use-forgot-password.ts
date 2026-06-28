"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { forgotPasswordSchema, ForgotPasswordCredentials } from "../_types";
import { forgotPassword } from "../_services/auth-service";

export function useForgotPassword(onSuccessCallback: () => void) {
  const form = useForm<ForgotPasswordCredentials>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: ForgotPasswordCredentials) => forgotPassword(data.email),
    onSuccess: (response, variables) => {
      toast.success("Reset Link Dispatched", {
        description: `Instructions have been transmitted to ${variables.email}.`,
      });
      form.reset();
      onSuccessCallback();
    },
    onError: (error: Error) => {
      toast.error("Transmission Error", {
        description: error.message || "Failed to connect to gateway services.",
      });
    },
  });

  const onSubmit = (data: ForgotPasswordCredentials) => {
    mutation.mutate(data);
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSending: mutation.isPending,
  };
}
